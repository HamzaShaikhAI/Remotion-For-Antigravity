#!/usr/bin/env node
/**
 * scripts/motion-lint.js
 * Static TypeScript Compiler AST + CSS Motion Quality & Zero-Slippage Linter.
 *
 * Usage:
 *   node scripts/motion-lint.js [--include-legacy] [--strict] [--file=path/to/file.tsx] [files...]
 *
 * Exits 1 on any rule error (or on warnings when --strict is set).
 */

'use strict';

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = process.cwd();
const INCLUDE_LEGACY = process.argv.includes('--include-legacy') || process.argv.includes('--all');
const STRICT_MODE = process.argv.includes('--strict');
const JSON_MODE = process.argv.includes('--json');

const explicitFiles = [];
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--file=')) {
    explicitFiles.push(path.resolve(ROOT, arg.slice('--file='.length)));
  } else if (!arg.startsWith('--') && fs.existsSync(path.resolve(ROOT, arg))) {
    explicitFiles.push(path.resolve(ROOT, arg));
  }
}

const ACTIVE_ENTRY_FILES = [
  'src/Root.tsx',
  'src/compositions/WordTimedEditorialProof.tsx',
  'src/compositions/CinematicVisualShowcase.tsx',
];

const ACTIVE_DIRS = [
  'src/engines',
  'src/schemas',
  'src/plugins',
  'src/components',
  'benchmarks/compositions',
];

function walkFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'dist-cli' || entry.name === 'out') {
        continue;
      }
      walkFiles(full, out);
    } else if (/\.(ts|tsx|js|jsx|css)$/i.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      out.push(full);
    }
  }
  return out;
}

function collectTargetFiles() {
  if (explicitFiles.length > 0) {
    const expanded = [];
    for (const target of explicitFiles) {
      if (fs.statSync(target).isDirectory()) {
        walkFiles(target, expanded);
      } else {
        expanded.push(target);
      }
    }
    return Array.from(new Set(expanded));
  }
  if (INCLUDE_LEGACY) {
    return Array.from(new Set([...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'benchmarks/compositions'))]));
  }
  const files = [];
  for (const rel of ACTIVE_ENTRY_FILES) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) files.push(abs);
  }
  for (const dir of ACTIVE_DIRS) {
    walkFiles(path.join(ROOT, dir), files);
  }
  return Array.from(new Set(files));
}

function hasWaiverComment(sourceText, lineIdx, lines) {
  const prevLine = lineIdx > 0 ? lines[lineIdx - 1] : '';
  const curLine = lines[lineIdx] || '';
  return /@rea-waiver\s*\(/i.test(curLine) || /@rea-waiver\s*\(/i.test(prevLine) || /\/\*[\s\S]*?@rea-waiver\s*\(/i.test(sourceText.slice(0, 400));
}

const TYPOGRAPHY_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'span',
  'code',
  'pre',
  'label',
  'SafeTextContainer',
  'SyncedCaptions',
  'KineticHeadline',
  'ShikiCodeStage',
]);

function getJsxTagName(tagNameNode) {
  if (!tagNameNode) return '';
  if (ts.isIdentifier(tagNameNode)) return tagNameNode.text;
  if (ts.isPropertyAccessExpression(tagNameNode)) return tagNameNode.getText();
  return '';
}

function containsTypographyDescendant(jsxEl) {
  let found = false;
  function visit(node) {
    if (found) return;
    if (ts.isJsxElement(node)) {
      const tag = getJsxTagName(node.openingElement.tagName);
      if (TYPOGRAPHY_TAGS.has(tag)) {
        found = true;
        return;
      }
    } else if (ts.isJsxSelfClosingElement(node)) {
      const tag = getJsxTagName(node.tagName);
      if (TYPOGRAPHY_TAGS.has(tag)) {
        found = true;
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  if (ts.isJsxElement(jsxEl)) {
    for (const child of jsxEl.children) visit(child);
  }
  return found;
}

function getPropertyName(prop) {
  if (!prop || !prop.name) return null;
  if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) {
    return prop.name.text;
  }
  return null;
}

function isNoneStringLiteral(node) {
  if (!node) return false;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text.trim().toLowerCase() === 'none';
  }
  return false;
}

function getStyleObjectFromJsxAttributes(attributes) {
  if (!attributes || !attributes.properties) return null;
  for (const attr of attributes.properties) {
    if (ts.isJsxAttribute(attr) && attr.name && attr.name.text === 'style') {
      if (attr.initializer && ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
        if (ts.isObjectLiteralExpression(attr.initializer.expression)) {
          return attr.initializer.expression;
        }
      }
    }
  }
  return null;
}

function checkCssFile(filePath, content, findings) {
  const lines = content.split(/\r?\n/);
  const checks = [
    { rule: 'no-css-keyframes', severity: 'error', re: /@keyframes\b/, msg: 'CSS @keyframes breaks deterministic headless seek rendering.' },
    { rule: 'no-css-transition', severity: 'error', re: /\btransition(?:-property|-duration)?\s*:\s*(?!none\b)[^;]+;/i, msg: 'CSS transition breaks frame-exact Remotion seeks.' },
    { rule: 'no-css-animation', severity: 'error', re: /\banimation(?:-name|-duration)?\s*:\s*(?!none\b)[^;]+;/i, msg: 'CSS animation breaks frame-exact Remotion seeks.' },
  ];
  lines.forEach((line, idx) => {
    if (hasWaiverComment(content, idx, lines)) return;
    for (const c of checks) {
      if (c.re.test(line)) {
        findings.push({ file: path.relative(ROOT, filePath), line: idx + 1, severity: c.severity, rule: c.rule, message: c.msg });
      }
    }
  });
}

function lintTypeScriptAst(filePath, content, findings) {
  const ext = path.extname(filePath).toLowerCase();
  const scriptKind = ext === '.tsx' ? ts.ScriptKind.TSX : ext === '.jsx' ? ts.ScriptKind.JSX : ext === '.js' ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, scriptKind);
  const lines = content.split(/\r?\n/);
  const rel = path.relative(ROOT, filePath);
  const isCaptionModule = /caption|word|subtitle/i.test(path.basename(filePath));

  function report(node, rule, severity, message) {
    const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    if (hasWaiverComment(content, pos.line, lines)) return;
    findings.push({
      file: rel,
      line: pos.line + 1,
      column: pos.character + 1,
      severity,
      rule,
      message,
    });
  }

  function walk(node, ancestorStack = []) {
    // 1. CSS transition / animation in style object literals (or style sheets)
    if (ts.isPropertyAssignment(node)) {
      const propName = getPropertyName(node);
      if (
        propName === 'transition' ||
        propName === 'transitionProperty' ||
        propName === 'transitionDuration' ||
        propName === 'animation' ||
        propName === 'animationName' ||
        propName === 'animationDuration'
      ) {
        const init = node.initializer;
        const inJsxStyle = ancestorStack.some(
          (a) => ts.isJsxAttribute(a) && a.name && a.name.text === 'style'
        );
        const initText = init ? init.getText(sf) : '';
        const looksLikeCssString =
          ts.isStringLiteral(init) ||
          ts.isNoSubstitutionTemplateLiteral(init) ||
          ts.isTemplateExpression(init);

        if (!isNoneStringLiteral(init) && (inJsxStyle || (looksLikeCssString && /(ease|linear|cubic-bezier|ms|infinite|spin|all\s+\d|\d+s\b)/i.test(initText)))) {
          report(
            node,
            'no-css-transition',
            'error',
            `CSS '${propName}' (${initText}) breaks deterministic frame seeking; use spring() or interpolate().`
          );
        }
      }

      // 2. Dynamic fontWeight changes inside caption/subtitle files cause horizontal text jitter
      if (propName === 'fontWeight' && isCaptionModule) {
        const inJsxStyle = ancestorStack.some(
          (a) => ts.isJsxAttribute(a) && a.name && a.name.text === 'style'
        );
        if (inJsxStyle && node.initializer && (ts.isConditionalExpression(node.initializer) || ts.isBinaryExpression(node.initializer))) {
          report(
            node,
            'no-caption-fontweight-reflow',
            'error',
            'Dynamic fontWeight toggling inside captions causes per-word horizontal layout jitter; hold weight fixed and highlight with color/background.'
          );
        }
      }
    }

    // 3. JSX Element geometry / transform / typography checks
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const tagName = getJsxTagName(opening.tagName);
      const isDirectTypo = TYPOGRAPHY_TAGS.has(tagName);
      const isCodeStageOr3d = /^(Canvas|ThreeCanvas|DepthParallaxStage|WorldCameraRig|CinematicCameraStage|svg|g|path|VisualStreamDiagram)$/i.test(tagName);
      const styleObj = getStyleObjectFromJsxAttributes(opening.attributes);

      if (styleObj) {
        for (const prop of styleObj.properties) {
          if (!ts.isPropertyAssignment(prop)) continue;
          const propName = getPropertyName(prop);
          if (propName === 'transform' && prop.initializer) {
            const exprText = prop.initializer.getText(sf);
            const hasSinCos = /\bMath\.(sin|cos)\s*\(/.test(exprText);
            const hasTypographyText = isDirectTypo || (!isCodeStageOr3d && containsTypographyDescendant(node));

            if (hasSinCos && isDirectTypo) {
              report(
                prop,
                'no-text-wobble',
                'error',
                `Math.sin()/Math.cos() inside typography <${tagName}> transform causes sub-pixel text shimmer/blur.`
              );
            }

            if (isDirectTypo && /\bscale[XY]?\s*\(/.test(exprText)) {
              const hasSettleLock = /'none'|"none"|settle|Math\.min\s*\(\s*1|Math\.max\s*\(\s*1|>\s*\d+\s*\?/.test(exprText);
              if (!hasSettleLock) {
                report(
                  prop,
                  'no-unsettled-text-scale',
                  'warning',
                  `Typography <${tagName}> applies scale() without a 1.0x / transform: 'none' settle lock.`
                );
              }
            }
          }
        }
      }

      // 4. Require fontVariantNumeric: 'tabular-nums' on numeric ticker spans/divs
      if ((tagName === 'span' || tagName === 'div' || tagName === 'p' || tagName === 'code') && ts.isJsxElement(node)) {
        const directExprTexts = node.children
          .filter((c) => ts.isJsxExpression(c))
          .map((c) => c.getText(sf))
          .join(' ');
        const hasTickerFormat = /\.(toFixed|toLocaleString)\s*\(/.test(directExprTexts) && /(FPS|ms|%|MB|GB|KB|LUFS|\/)/.test(node.getText(sf).slice(0, 220));
        if (hasTickerFormat) {
          const stackStyles = [...ancestorStack, node]
            .filter((n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n))
            .map((n) => getStyleObjectFromJsxAttributes((ts.isJsxElement(n) ? n.openingElement : n).attributes))
            .filter(Boolean)
            .map((s) => s.getText(sf))
            .join(' ');
          if (!/tabular-nums|monospace|JetBrains Mono|Fira Code|SF Mono/i.test(stackStyles)) {
            report(
              node,
              'require-tabular-nums-ticker',
              'warning',
              'Numeric ticker should set fontVariantNumeric: "tabular-nums" (or monospace fontFamily) to prevent horizontal jitter.'
            );
          }
        }
      }
    }

    // 5. Unguarded division on .length or durationInFrames or uniform denominators inside GLSL
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.SlashToken) {
      const rightText = node.right.getText(sf);
      if (/\.length\b|\bdurationInFrames\b/.test(rightText)) {
        const safeRight = /Math\.max\s*\(|Math\.abs\s*\(|\|\|\s*[1-9]|\?\?\s*[1-9]|>\s*0\s*\?/.test(rightText);
        const enclosingLineIdx = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
        const enclosingLine = lines[enclosingLineIdx] || '';
        const prevLine = enclosingLineIdx > 0 ? lines[enclosingLineIdx - 1] : '';
        const hasLineGuard = /Math\.max\s*\(\s*1\s*,|\|\|\s*1\b|\b>=\s*1\b|\b>\s*0\b|\b===\s*0\b/.test(enclosingLine + ' ' + prevLine);
        if (!safeRight && !hasLineGuard) {
          report(
            node,
            'no-unguarded-division',
            'warning',
            `Division by potentially-zero denominator '${rightText}'; wrap divisor with Math.max(1, ${rightText}).`
          );
        }
      }
    }

    if ((ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node))) {
      const txt = node.getText(sf);
      if (/\bgl_FragColor\b/.test(txt) && /\/\s*(resolution|u_resolution|duration|u_count)\b(?!\s*\+)/i.test(txt) && !/max\s*\(/.test(txt)) {
        report(
          node,
          'no-unguarded-shader-division',
          'warning',
          'GLSL fragment shader divides by uniform without max(..., 0.0001) guard.'
        );
      }
    }

    ts.forEachChild(node, (child) => walk(child, [...ancestorStack, node]));
  }

  walk(sf, []);
}

function runMotionLint() {
  const files = collectTargetFiles();
  const findings = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.css')) {
      checkCssFile(file, content, findings);
    } else {
      lintTypeScriptAst(file, content, findings);
    }
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');
  const passed = errors.length === 0 && (!STRICT_MODE || warnings.length === 0);

  if (JSON_MODE) {
    console.log(JSON.stringify({
      scope: explicitFiles.length > 0 ? 'explicit' : (INCLUDE_LEGACY ? 'all-with-legacy' : 'active'),
      filesScanned: files.length,
      errorCount: errors.length,
      warningCount: warnings.length,
      passed,
      findings,
    }, null, 2));
  } else {
    console.log(`\n🎬 [REA Motion Linter - TS AST] Scanned ${files.length} files (${explicitFiles.length > 0 ? 'explicit' : (INCLUDE_LEGACY ? 'all + legacy' : 'active scope')})...`);
    if (findings.length === 0) {
      console.log('✅ Passed! 0 motion-discipline violations detected.\n');
    } else {
      for (const f of findings) {
        const tag = f.severity === 'error' ? '❌ [ERROR]' : '⚠️  [WARN] ';
        console.log(`${tag} ${f.file}:${f.line} [${f.rule}] ${f.message}`);
      }
      console.log(`\nSummary: ${errors.length} error(s), ${warnings.length} warning(s)\n`);
    }
  }

  return passed;
}

if (require.main === module) {
  const ok = runMotionLint();
  process.exit(ok ? 0 : 1);
}

module.exports = { runMotionLint };
