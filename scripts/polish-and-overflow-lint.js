#!/usr/bin/env node
/**
 * scripts/polish-and-overflow-lint.js
 * Structural Motion, Wrapper-Traced Acoustic Coverage & Zero-Overflow Auditor.
 *
 * Traces imported wrapper components (e.g. ShotDispatcher, WordTimedMovie,
 * CinematicShots, AiDemoScenes) so composition wrappers are never false-flagged
 * as muted, while strictly enforcing audio presence and determinism.
 *
 * Flags:
 *   --include-legacy   Also audit legacy INCLUDE_LEGACY compositions in src/Root.tsx
 *   --allow-muted      Downgrade unwaived muted compositions from ERROR to WARN
 *   --file=<path>      Audit a specific composition/file (repeatable)
 *   --json             Emit structured JSON report
 */

'use strict';

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = process.cwd();
const INCLUDE_LEGACY = process.argv.includes('--include-legacy');
const ALLOW_MUTED = process.argv.includes('--allow-muted');
const JSON_MODE = process.argv.includes('--json');

const explicitFiles = [];
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--file=')) {
    explicitFiles.push(path.resolve(ROOT, arg.slice('--file='.length)));
  }
}

const OVERFLOW_RULES = [
  {
    name: 'Hardcoded Desktop Text px Over 9:16 Overflow Risk',
    test: (line) => {
      const m = line.match(/fontSize:\s*(\d+)/);
      if (m && parseInt(m[1], 10) > 68 && /\b(subtitle|caption|label|pill|headline|bodyText)\b/i.test(line)) {
        return `fontSize ${m[1]}px exceeds safe sub-label limit without responsive wrap check.`;
      }
      return null;
    },
  },
  {
    name: 'Raw CSS Animations/Transitions Outside Remotion',
    test: (line, contentLines, lineIdx) => {
      if (/@keyframes\b/.test(line)) {
        return 'CSS @keyframes breaks Remotion frame determinism. Use spring()/interpolate().';
      }
      if (/\b(transition|animation)\s*:\s*['"`](?!none\b)[^'"`]+['"`]/i.test(line)) {
        return 'CSS transition/animation breaks frame-exact Remotion seeks.';
      }
      void contentLines;
      void lineIdx;
      return null;
    },
  },
];

function findAstMathRandomCalls(filePath, contentText) {
  const sf = ts.createSourceFile(filePath, contentText, ts.ScriptTarget.Latest, true, filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = contentText.split(/\r?\n/);
  const hits = [];
  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === 'Math' &&
      node.expression.name.text === 'random'
    ) {
      const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
      const lineText = lines[pos.line] || '';
      const prevLine = pos.line > 0 ? lines[pos.line - 1] : '';
      if (!/@rea-waiver\s*\(/i.test(lineText) && !/@rea-waiver\s*\(/i.test(prevLine)) {
        hits.push({
          line: pos.line + 1,
          message: 'Use Remotion random(seed) or deterministic LCG ((((seed * 1664525 + 1013904223) >>> 0) / 4294967296)).',
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return hits;
}

function walkTsFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist-cli' || entry.name === 'out') continue;
      walkTsFiles(full, out);
    } else if ((entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) && !entry.name.endsWith('.d.ts')) {
      out.push(full);
    }
  }
  return out;
}

function resolveImportPath(fromFile, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [
    base,
    `${base}.tsx`,
    `${base}.ts`,
    `${base}.jsx`,
    `${base}.js`,
    path.join(base, 'index.tsx'),
    path.join(base, 'index.ts'),
    path.join(base, 'index.js'),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
  }
  return null;
}

function extractLocalImports(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const src = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(filePath, src, ts.ScriptTarget.Latest, true, filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const resolved = [];
  for (const stmt of sf.statements) {
    if ((ts.isImportDeclaration(stmt) || ts.isExportDeclaration(stmt)) && stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const hit = resolveImportPath(filePath, stmt.moduleSpecifier.text);
      if (hit) resolved.push(hit);
    }
  }
  return resolved;
}

function collectImportClosure(entryFile, maxDepth = 6) {
  const visited = new Set();
  const queue = [{ file: path.resolve(entryFile), depth: 0 }];
  while (queue.length > 0) {
    const { file, depth } = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);
    if (depth >= maxDepth) continue;
    for (const next of extractLocalImports(file)) {
      if (!visited.has(next)) {
        queue.push({ file: next, depth: depth + 1 });
      }
    }
  }
  return Array.from(visited);
}

/**
 * Inspect src/Root.tsx via TypeScript AST to distinguish active vs legacy compositions
 * and resolve their exact defining source files.
 */
function discoverRootCompositions(includeLegacy) {
  const rootPath = path.join(ROOT, 'src/Root.tsx');
  if (!fs.existsSync(rootPath)) return [];
  const src = fs.readFileSync(rootPath, 'utf8');
  const sf = ts.createSourceFile(rootPath, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

  // Map imported symbol -> filePath
  const importMap = new Map();
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier) && stmt.importClause) {
      const modFile = resolveImportPath(rootPath, stmt.moduleSpecifier.text);
      if (!modFile) continue;
      if (stmt.importClause.name) {
        importMap.set(stmt.importClause.name.text, modFile);
      }
      if (stmt.importClause.namedBindings && ts.isNamedImports(stmt.importClause.namedBindings)) {
        for (const el of stmt.importClause.namedBindings.elements) {
          importMap.set(el.name.text, modFile);
        }
      }
    }
  }

  const comps = [];
  function visit(node, underLegacyGate) {
    let nextLegacy = underLegacyGate;
    if (ts.isJsxExpression(node) && node.expression && ts.isBinaryExpression(node.expression)) {
      if (/\bINCLUDE_LEGACY\b/.test(node.expression.left.getText(sf))) {
        nextLegacy = true;
      }
    }
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(sf);
      if (tag === 'Composition') {
        let id = null;
        let compName = null;
        for (const attr of node.attributes.properties) {
          if (!ts.isJsxAttribute(attr)) continue;
          const attrName = attr.name.text;
          if (attrName === 'id' && attr.initializer && ts.isStringLiteral(attr.initializer)) {
            id = attr.initializer.text;
          }
          if (attrName === 'component' && attr.initializer && ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
            compName = attr.initializer.expression.getText(sf);
          }
        }
        if (id && compName && importMap.has(compName) && (!nextLegacy || includeLegacy)) {
          comps.push({
            id,
            component: compName,
            file: importMap.get(compName),
            legacy: nextLegacy,
          });
        }
      }
    }
    ts.forEachChild(node, (child) => visit(child, nextLegacy));
  }
  visit(sf, false);
  return comps;
}

function hasAudioInFileText(src) {
  return (
    /<Audio\b/.test(src) ||
    /<Html5Audio\b/.test(src) ||
    /\bMicroSfxEngine\b/.test(src) ||
    /\bStudioFoleyEngine\b/.test(src) ||
    /\bSoundLayer\b/.test(src) ||
    /\bAudioTrack\b/.test(src) ||
    /playSound|audioSrc|sfxEvents|master_sfx|vo_tight\.wav/i.test(src)
  );
}

function hasMotionInFileText(src) {
  return /\buseCurrentFrame\b|\bspring\b|\binterpolate\b|\bWorldCameraRig\b|\bCinematicCameraStage\b|\bCinematicShots\b/.test(src);
}

function hasSafeTypographyInFileText(src) {
  return /\bSafeTextContainer\b|\bSyncedCaptions\b|\bShikiCodeStage\b|\bShotDispatcher\b/.test(src);
}

function runAudit() {
  const targetFiles = explicitFiles.length > 0
    ? Array.from(new Set(explicitFiles))
    : Array.from(new Set([
        ...walkTsFiles(path.join(ROOT, 'src')),
        ...walkTsFiles(path.join(ROOT, 'benchmarks/compositions')),
      ]));

  // Filter out pure non-component infrastructure/test helpers for CSS/Math.random scan where appropriate
  const determinismIssues = [];
  const overflowIssues = [];

  for (const file of targetFiles) {
    const contentText = fs.readFileSync(file, 'utf8');
    const lines = contentText.split(/\r?\n/);
    const relFile = path.relative(ROOT, file);
    const isActiveFile =
      !relFile.startsWith('src' + path.sep + 'compositions') ||
      relFile.endsWith('WordTimedEditorialProof.tsx') ||
      relFile.endsWith('CinematicVisualShowcase.tsx');

    // Never skip executable AST Math.random() determinism check on any TS/TSX file
    for (const hit of findAstMathRandomCalls(file, contentText)) {
      determinismIssues.push({
        file: relFile,
        line: hit.line,
        rule: 'Prohibited Math.random() in Render Loop',
        message: hit.message,
      });
    }

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      const waived = /@rea-waiver\s*\(/i.test(line) || (i > 0 && /@rea-waiver\s*\(/i.test(lines[i - 1]));
      if (waived) return;

      if (isActiveFile || INCLUDE_LEGACY || explicitFiles.length > 0) {
        for (const rule of OVERFLOW_RULES) {
          const err = rule.test(line, lines, i, file);
          if (err) {
            overflowIssues.push({ file: relFile, line: i + 1, rule: rule.name, message: err });
          }
        }
      }
    });
  }

  // Wrapper-traced composition audit (real registered <Composition> entries in Root.tsx, plus explicit benchmark files)
  let compTargets = [];
  if (explicitFiles.length > 0) {
    compTargets = explicitFiles.map((f) => ({
      id: path.basename(f, path.extname(f)),
      component: path.basename(f, path.extname(f)),
      file: f,
      legacy: false,
    }));
  } else {
    compTargets = discoverRootCompositions(INCLUDE_LEGACY);
    // Deduplicate by (id + file)
  }

  const audioReports = [];
  let unwaivedMutedCount = 0;

  for (const comp of compTargets) {
    const closureFiles = collectImportClosure(comp.file, 6);
    const matchedAudioFiles = [];
    let hasMotion = false;
    let hasSafeTypo = false;
    let waivedMuted = false;

    for (const f of closureFiles) {
      const txt = fs.readFileSync(f, 'utf8');
      if (/@rea-waiver\s*\([^)]*muted/i.test(txt)) waivedMuted = true;
      if (hasAudioInFileText(txt)) matchedAudioFiles.push(path.relative(ROOT, f));
      if (hasMotionInFileText(txt)) hasMotion = true;
      if (hasSafeTypographyInFileText(txt)) hasSafeTypo = true;
    }

    const hasAudio = matchedAudioFiles.length > 0;
    if (!hasAudio && !waivedMuted) {
      unwaivedMutedCount++;
    }

    audioReports.push({
      id: comp.id,
      file: path.relative(ROOT, comp.file),
      tracedFiles: closureFiles.length,
      hasAudio,
      waivedMuted,
      matchedAudioSource: matchedAudioFiles[0] || null,
      hasMotion,
      hasSafeTypo,
    });
  }

  const passed =
    determinismIssues.length === 0 &&
    overflowIssues.length === 0 &&
    (ALLOW_MUTED || unwaivedMutedCount === 0);

  if (JSON_MODE) {
    console.log(JSON.stringify({
      passed,
      filesScanned: targetFiles.length,
      compositionsAudited: audioReports.length,
      determinismViolations: determinismIssues.length,
      overflowViolations: overflowIssues.length,
      unwaivedMutedCount,
      allowMutedFlag: ALLOW_MUTED,
      determinismIssues,
      overflowIssues,
      compositions: audioReports,
    }, null, 2));
  } else {
    console.log('\n💎 [REA Polish & Zero-Overflow Linter] Auditing determinism, wrapper-traced audio, & layout safety...');
    console.log(`   Files Scanned: ${targetFiles.length} | Compositions Audited: ${audioReports.length} (${INCLUDE_LEGACY ? 'active + legacy' : 'active scope'})`);

    for (const d of determinismIssues) {
      console.log(`   ❌ [DETERMINISM] ${d.file}:${d.line} -> ${d.message}`);
    }
    for (const o of overflowIssues) {
      console.log(`   ❌ [POLISH/CSS]  ${o.file}:${o.line} -> ${o.message}`);
    }

    if (audioReports.length > 0) {
      console.log('\n🔊 [Wrapper-Traced Composition Acoustic & Motion Audit]');
      for (const r of audioReports) {
        if (r.hasAudio) {
          console.log(`   ✔  [AUDIO] ${r.id} (${r.file}) <- traced ${r.tracedFiles} imports (audio via ${r.matchedAudioSource})`);
        } else if (r.waivedMuted) {
          console.log(`   ⚠  [WAIVED_MUTED] ${r.id} (${r.file}) <- @rea-waiver(muted)`);
        } else {
          const prefix = ALLOW_MUTED ? '⚠️  [MUTED - ALLOWED]' : '❌ [MUTED]';
          console.log(`   ${prefix} ${r.id} (${r.file}) <- traced ${r.tracedFiles} imports, no <Audio>/SFX found`);
        }
      }
    }

    console.log('\n======================================================');
    console.log('📊 Audit Summary:');
    console.log(`   Determinism Violations: ${determinismIssues.length}`);
    console.log(`   Polish/CSS Violations:  ${overflowIssues.length}`);
    console.log(`   Unwaived Muted Comps:   ${unwaivedMutedCount}/${audioReports.length}`);
    console.log('======================================================\n');
    if (passed) {
      console.log('✅ Polish & Zero-Overflow audit PASSED!\n');
    } else {
      console.log('❌ Polish & Zero-Overflow audit FAILED! Fix violations or pass --allow-muted for intentional silent loops.\n');
    }
  }

  return passed;
}

if (require.main === module) {
  const ok = runAudit();
  process.exit(ok ? 0 : 1);
}

module.exports = { runAudit, runPolishAndOverflowLint: runAudit };
