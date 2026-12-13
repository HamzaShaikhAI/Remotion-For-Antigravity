/**
 * scripts/build-cli.js
 * Cross-platform compiler for Node.js CLI CommonJS bindings (dist-cli/).
 * Ensures Node 18/20/24 can require any TS engine without native TS stripping issues.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const tscJs = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');

if (!fs.existsSync(tscJs)) {
  console.error('❌ TypeScript binary not found at node_modules/typescript/bin/tsc');
  process.exit(1);
}

execFileSync(process.execPath, [tscJs, '-p', path.join(repoRoot, 'tsconfig.cli.json')], {
  cwd: repoRoot,
  stdio: 'inherit',
});

// Copy JS runtime cores imported by compiled TS barrels (avoiding TS5055 allowJs collisions with backend.js)
const runtimeAssets = [
  ['src/engines/audio/wordTimingCore.js', 'dist-cli/engines/audio/wordTimingCore.js'],
  ['src/engines/audio/wordTimingCore.d.ts', 'dist-cli/engines/audio/wordTimingCore.d.ts'],
  ['src/engines/design/brandThemeCore.js', 'dist-cli/engines/design/brandThemeCore.js'],
  ['src/engines/design/brandThemeCore.d.ts', 'dist-cli/engines/design/brandThemeCore.d.ts'],
];

for (const [srcRel, dstRel] of runtimeAssets) {
  const srcAbs = path.join(repoRoot, srcRel);
  const dstAbs = path.join(repoRoot, dstRel);
  if (fs.existsSync(srcAbs)) {
    fs.mkdirSync(path.dirname(dstAbs), { recursive: true });
    fs.copyFileSync(srcAbs, dstAbs);
  }
}

console.log('✔ Built dist-cli CommonJS helpers successfully.');
