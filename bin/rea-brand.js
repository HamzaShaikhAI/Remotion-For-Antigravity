#!/usr/bin/env node
/**
 * REA Brand Design System CLI (bin/rea-brand.js)
 * Manages brand/design.json + brand/design.md, WCAG contrast verification,
 * dated feedback rule capture, and interactive HTML design grill generation.
 */

const fs = require('fs');
const path = require('path');
const {
  BRAND_PRESETS,
  defaultBrandConfig,
  solveBrandTheme,
  auditThemeContrast,
  generateBrandMarkdown,
  generateGrillHtml,
} = require('../src/engines/design/brandThemeCore.js');

function parseFlag(args, name) {
  const prefix = `--${name}=`;
  const found = args.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

function getBrandPaths(rootDir = process.cwd()) {
  const brandDir = path.join(rootDir, 'brand');
  return {
    brandDir,
    jsonPath: path.join(brandDir, 'design.json'),
    mdPath: path.join(brandDir, 'design.md'),
    grillPath: path.join(brandDir, 'grill.html'),
  };
}

function loadOrCreateConfig(rootDir = process.cwd(), preset = 'editorialCream', ratio = '16:9') {
  const { jsonPath } = getBrandPaths(rootDir);
  if (fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  }
  return defaultBrandConfig(preset, ratio);
}

function saveBrandFiles(config, rootDir = process.cwd()) {
  const { brandDir, jsonPath, mdPath } = getBrandPaths(rootDir);
  fs.mkdirSync(brandDir, { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(config, null, 2), 'utf8');
  fs.writeFileSync(mdPath, generateBrandMarkdown(config), 'utf8');
  return { jsonPath, mdPath };
}

function runBrandCommand(subArgs = []) {
  const action = subArgs[0] || 'audit';
  const presetArg = parseFlag(subArgs, 'preset') || 'editorialCream';
  const ratioArg = parseFlag(subArgs, 'ratio') || '16:9';
  const nameArg = parseFlag(subArgs, 'name');
  const force = subArgs.includes('--force');

  if (action === 'presets') {
    console.log('\nREA Brand Design Presets:');
    Object.values(BRAND_PRESETS).forEach((p) => {
      console.log(`  - ${p.id}: ${p.name} (bg=${p.palette.bg}, accent=${p.palette.accent}, ink=${p.palette.ink})`);
    });
    return true;
  }

  if (action === 'init') {
    const { jsonPath } = getBrandPaths();
    if (fs.existsSync(jsonPath) && !force) {
      const existing = loadOrCreateConfig();
      const { mdPath } = saveBrandFiles(existing);
      console.log(`Brand system already exists at ${jsonPath}; synced ${mdPath} (pass --force to reset).`);
      return true;
    }
    const cfg = defaultBrandConfig(presetArg, ratioArg);
    if (nameArg) cfg.brandName = nameArg;
    const saved = saveBrandFiles(cfg);
    console.log(`Initialized REA Brand Design System:\n  - ${saved.jsonPath}\n  - ${saved.mdPath}`);
    return true;
  }

  if (action === 'add-rule') {
    const ruleText = subArgs.slice(1).filter((a) => !a.startsWith('--')).join(' ').trim();
    if (!ruleText) {
      console.error('Usage: rea brand add-rule "<dated lesson to enforce>"');
      return false;
    }
    const cfg = loadOrCreateConfig();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const entry = `${dateStamp} — ${ruleText}`;
    cfg.rules = Array.isArray(cfg.rules) ? cfg.rules : [];
    if (!cfg.rules.includes(entry)) cfg.rules.push(entry);
    const saved = saveBrandFiles(cfg);
    console.log(`Added dated rule to ${saved.mdPath}:\n  + ${entry}`);
    return true;
  }

  if (action === 'grill') {
    const cfg = loadOrCreateConfig(process.cwd(), presetArg, ratioArg);
    const outArg = parseFlag(subArgs, 'out');
    const outPath = outArg ? path.resolve(process.cwd(), outArg) : getBrandPaths().grillPath;
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, generateGrillHtml(cfg), 'utf8');
    console.log(`Interactive Brand Grill written to: ${outPath}`);
    return true;
  }

  if (action === 'audit') {
    const cfg = loadOrCreateConfig();
    const resolved = solveBrandTheme(cfg);
    const report = auditThemeContrast(resolved);
    console.log(`\nBrand Design Audit (${cfg.brandName || 'REA Studio'} / preset=${resolved.presetId})`);
    for (const c of report.checks) {
      const icon = c.passed ? 'PASS' : 'FAIL';
      console.log(`  [${icon}] ${c.name}: ${c.ratio}:1 (min ${c.minRequired}:1) [${c.fg} on ${c.bg}]`);
    }
    if (!report.passed) {
      console.error('Contrast audit failed.');
      return false;
    }
    console.log('All brand contrast tokens passed WCAG verification.');
    return true;
  }

  console.error('Usage: rea brand <init|audit|grill|add-rule|presets> [--preset=editorialCream] [--ratio=16:9] [--name="..."]');
  return false;
}

if (require.main === module) {
  const ok = runBrandCommand(process.argv.slice(2));
  process.exit(ok ? 0 : 1);
}

module.exports = { runBrandCommand, loadOrCreateConfig, saveBrandFiles, getBrandPaths };
