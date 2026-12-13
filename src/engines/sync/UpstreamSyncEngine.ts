import fs from 'fs';
import path from 'path';

export interface UpstreamAuditResult {
  remotionVersion: string;
  isUpstreamAligned: boolean;
  score: number; // 0 to 100
  checks: Array<{
    name: string;
    status: 'PASSED' | 'WARNING' | 'FAILED';
    details: string;
  }>;
}

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export class UpstreamSyncEngine {
  public static audit(): UpstreamAuditResult {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    let pkg: { dependencies?: Record<string, string>; devDependencies?: Record<string, string>; version?: string } = {
      dependencies: {},
      devDependencies: {},
      version: 'unknown',
    };

    if (fs.existsSync(pkgPath)) {
      pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    }

    const remotionVer =
      pkg.dependencies?.['remotion'] ||
      pkg.devDependencies?.['remotion'] ||
      pkg.dependencies?.['@remotion/cli'] ||
      'missing';
    const remotionPkgs = Object.entries({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })
      .filter(([name]) => name === 'remotion' || name.startsWith('@remotion/'));
    const normalizedVersions = new Set(remotionPkgs.map(([, v]) => String(v).replace(/^[~^]/, '')));
    const versionParityOk = remotionPkgs.length > 0 && normalizedVersions.size === 1;

    const srcRoot = path.resolve(process.cwd(), 'src');
    const sourceFiles = collectSourceFiles(srcRoot);

    const nonDetHits: string[] = [];
    const relativeAssetHits: string[] = [];

    for (const file of sourceFiles) {
      const rel = path.relative(process.cwd(), file);
      if (/engines[\\/]docs[\\/]/.test(rel)) continue;
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((rawLine, idx) => {
        const line = rawLine.trim();
        if (line.startsWith('//') || line.startsWith('*') || line.startsWith('/*')) return;
        const stripped = rawLine.replace(/(['"`]).*?\1/g, '');
        const isTeachingLabel = />\s*NO Math\.random\(\)|NO Math\.random\(\)\s*❌/i.test(rawLine);
        if (!isTeachingLabel && (/\bMath\.random\s*\(/.test(stripped) || /\bDate\.now\s*\(/.test(stripped))) {
          nonDetHits.push(`${rel}:${idx + 1}`);
        }
        const isDocProse = /REMOTION_DOCS|Never use relative string paths|Example:|bestPractices/i.test(rawLine);
        if (!isDocProse && /(['"`])\.\.\/public\//.test(rawLine)) {
          relativeAssetHits.push(`${rel}:${idx + 1}`);
        }
      });
    }

    const hasEffects = fs.existsSync(path.join(srcRoot, 'engines', 'effects', 'CanvasEffectsMatrix.tsx'));
    const hasShotEngine = fs.existsSync(path.join(srcRoot, 'engines', 'shots', 'ShotDispatcher.tsx'));
    const hasWordTiming = fs.existsSync(path.join(srcRoot, 'engines', 'audio', 'wordTimingCore.js'));
    const hasRules = fs.existsSync(path.resolve(process.cwd(), '.gemini', 'config', 'skills', 'remotion-dastras', 'rules'));
    const hasBrandSystem = fs.existsSync(path.resolve(process.cwd(), 'brand', 'design.json'));

    const checks: UpstreamAuditResult['checks'] = [
      {
        name: 'Remotion Core Dependency Check',
        status: remotionVer === 'missing' ? 'FAILED' : versionParityOk ? 'PASSED' : 'WARNING',
        details: remotionVer === 'missing'
          ? 'Remotion package not declared in package.json.'
          : versionParityOk
            ? `Detected aligned remotion packages (${remotionVer}) across ${remotionPkgs.length} packages.`
            : `Remotion package version skew detected across ${remotionPkgs.map(([k, v]) => `${k}=${v}`).join(', ')}.`,
      },
      {
        name: 'Deterministic Frame Derivation Scan (src/**/*.ts|tsx)',
        status: nonDetHits.length === 0 ? 'PASSED' : 'FAILED',
        details: nonDetHits.length === 0
          ? `Scanned ${sourceFiles.length} TypeScript files; 0 executable Math.random()/Date.now() calls.`
          : `Found ${nonDetHits.length} non-deterministic calls: ${nonDetHits.slice(0, 5).join(', ')}`,
      },
      {
        name: 'staticFile() Asset Discipline Scan',
        status: relativeAssetHits.length === 0 ? 'PASSED' : 'WARNING',
        details: relativeAssetHits.length === 0
          ? `Scanned ${sourceFiles.length} files; 0 hardcoded ../public/ paths.`
          : `Found ${relativeAssetHits.length} relative ../public/ refs: ${relativeAssetHits.slice(0, 5).join(', ')}`,
      },
      {
        name: 'REA Shot Metaphor & Word-Timing Engines',
        status: hasEffects && hasShotEngine && hasWordTiming ? 'PASSED' : 'WARNING',
        details: `CanvasEffectsMatrix=${hasEffects}, ShotDispatcher=${hasShotEngine}, WordTimingCore=${hasWordTiming}.`,
      },
      {
        name: 'Workspace Rules & Brand System',
        status: hasRules && hasBrandSystem ? 'PASSED' : hasRules ? 'WARNING' : 'FAILED',
        details: `RulesDir=${hasRules}, BrandDesignJson=${hasBrandSystem} (run "rea brand init" if false).`,
      },
    ];

    const passedCount = checks.filter((c) => c.status === 'PASSED').length;
    const warnCount = checks.filter((c) => c.status === 'WARNING').length;
    const score = Math.round(((passedCount * 1.0 + warnCount * 0.5) / checks.length) * 100);

    return {
      remotionVersion: remotionVer,
      isUpstreamAligned: checks.every((c) => c.status !== 'FAILED'),
      score,
      checks,
    };
  }
}

export function auditUpstreamSync(): UpstreamAuditResult {
  return UpstreamSyncEngine.audit();
}
