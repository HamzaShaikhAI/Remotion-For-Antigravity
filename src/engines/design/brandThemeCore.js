/**
 * Semantic Brand Design System & WCAG Luminance Solver (CommonJS + Browser Safe)
 * Converts brand tokens (palette, fonts, motion policy, dated rules) into a mathematically
 * balanced, WCAG-audited token set across editorial cream, obsidian dark, or custom palettes.
 */

const BRAND_PRESETS = {
  editorialCream: {
    id: 'editorialCream',
    name: 'Warm Editorial Cream',
    isDark: false,
    palette: {
      bg: '#F5F4EE',
      surface: '#FCFBF7',
      ink: '#181715',
      inkMuted: '#57534A',
      accent: '#C4911C',
      accentSecondary: '#8A5F04',
      success: '#15803D',
      danger: '#B91C1C',
      warn: '#B45309',
      terminalBg: '#12151C',
      terminalInk: '#F4F4F0',
    },
    typography: {
      headingFont: "'Playfair Display', 'Georgia', serif",
      bodyFont: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
      monoFont: "'JetBrains Mono', 'Fira Code', monospace",
      headingWeight: 800,
      bodyWeight: 500,
    },
    radii: { card: 16, pill: 999, window: 14 },
  },
  darkObsidian: {
    id: 'darkObsidian',
    name: 'Obsidian Studio Slate',
    isDark: true,
    palette: {
      bg: '#0B1120',
      surface: '#111827',
      ink: '#F8FAFC',
      inkMuted: '#94A3B8',
      accent: '#38BDF8',
      accentSecondary: '#0EA5E9',
      success: '#22C55E',
      danger: '#F43F5E',
      warn: '#F59E0B',
      terminalBg: '#060913',
      terminalInk: '#E2E8F0',
    },
    typography: {
      headingFont: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
      bodyFont: "'Inter', -apple-system, sans-serif",
      monoFont: "'JetBrains Mono', 'Fira Code', monospace",
      headingWeight: 800,
      bodyWeight: 500,
    },
    radii: { card: 16, pill: 999, window: 14 },
  },
  swissBlueprint: {
    id: 'swissBlueprint',
    name: 'Swiss CAD Blueprint',
    isDark: false,
    palette: {
      bg: '#F4F6FA',
      surface: '#FFFFFF',
      ink: '#0F172A',
      inkMuted: '#475569',
      accent: '#2563EB',
      accentSecondary: '#1D4ED8',
      success: '#15803D',
      danger: '#DC2626',
      warn: '#D97706',
      terminalBg: '#0B1120',
      terminalInk: '#F1F5F9',
    },
    typography: {
      headingFont: "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
      bodyFont: "'Plus Jakarta Sans', 'Inter', sans-serif",
      monoFont: "'JetBrains Mono', 'Fira Code', monospace",
      headingWeight: 800,
      bodyWeight: 500,
    },
    radii: { card: 12, pill: 999, window: 10 },
  },
  cyberNight: {
    id: 'cyberNight',
    name: 'High-Contrast Cyber Night',
    isDark: true,
    palette: {
      bg: '#050811',
      surface: '#0F172A',
      ink: '#F1F5F9',
      inkMuted: '#94A3B8',
      accent: '#22D3EE',
      accentSecondary: '#06B6D4',
      success: '#4ADE80',
      danger: '#FB7185',
      warn: '#FBBF24',
      terminalBg: '#03060D',
      terminalInk: '#E2E8F0',
    },
    typography: {
      headingFont: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
      bodyFont: "'Inter', sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      headingWeight: 800,
      bodyWeight: 500,
    },
    radii: { card: 14, pill: 999, window: 12 },
  },
};

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHex(hex) {
  const clean = String(hex || '#000000').trim().replace(/^#/, '');
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  const full = clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0, g: 0, b: 0 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function toHex({ r, g, b }) {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

function mixHex(hexA, hexB, weightB = 0.5) {
  const t = Math.max(0, Math.min(1, weightB));
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  return toHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

function hexToRgba(hex, alpha) {
  const { r, g, b } = parseHex(hex);
  const a = Math.max(0, Math.min(1, Number(alpha)));
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')})`;
}

function channelLum(c255) {
  const s = c255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
}

function getContrastRatio(fgHex, bgHex) {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function pickReadableInk(bgHex, darkInk = '#111111', lightInk = '#FAF9F6') {
  return getContrastRatio(darkInk, bgHex) >= getContrastRatio(lightInk, bgHex)
    ? darkInk
    : lightInk;
}

/**
 * Adjusts fgHex toward black or white so its contrast against bgHex meets minRatio.
 */
function ensureContrast(fgHex, bgHex, minRatio = 4.5) {
  if (getContrastRatio(fgHex, bgHex) >= minRatio) {
    return fgHex;
  }
  const bgLum = getRelativeLuminance(bgHex);
  const targetHex = bgLum > 0.35 ? '#0A0A0A' : '#FFFFFF';
  let best = targetHex;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    const cand = mixHex(fgHex, targetHex, mid);
    if (getContrastRatio(cand, bgHex) >= minRatio) {
      best = cand;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

function defaultBrandConfig(presetId = 'editorialCream', aspectRatio = '16:9') {
  const preset = BRAND_PRESETS[presetId] || BRAND_PRESETS.editorialCream;
  return {
    schemaVersion: '1.0.0',
    brandName: 'REA Studio',
    preset: preset.id,
    aspectRatio,
    palette: { ...preset.palette },
    typography: { ...preset.typography },
    radii: { ...preset.radii },
    motionPolicy: {
      landedTitlesHoldStill: true,
      maxStaticSec: 3.0,
      settleOverlapPct: 0.35,
      sfxDebounceSec: 0.35,
      allowAmbientDrift: true,
      ambientDriftScale: 0.015,
    },
    rules: [
      'Landed titles stay legible and settled at 1.0x scale after spring arrival; never apply jittery blur-inducing text scale.',
      'Hold continuous micro-motion on non-text props, progress markers, or soft background warmth so no 3s span hits zero pixel delta.',
      'Space procedural SFX by >=0.35s and duck background music cleanly under spoken voiceover.',
      'Never draw browser URL chrome or generic rounded gradients around captured screen UI; spotlight real regions cleanly.',
    ],
  };
}

/**
 * Computes full resolved tokens + WCAG contrast verification from a BrandConfig.
 */
function solveBrandTheme(config = {}) {
  const preset = BRAND_PRESETS[config.preset] || BRAND_PRESETS.editorialCream;
  const rawPalette = { ...preset.palette, ...(config.palette || {}) };
  const typography = { ...preset.typography, ...(config.typography || {}) };
  const radii = { ...preset.radii, ...(config.radii || {}) };

  const bg = rawPalette.bg;
  const bgLum = getRelativeLuminance(bg);
  const isDark = bgLum < 0.25;

  const surface = rawPalette.surface || (isDark ? mixHex(bg, '#FFFFFF', 0.05) : mixHex(bg, '#FFFFFF', 0.72));
  const bgSoft = isDark ? mixHex(bg, '#FFFFFF', 0.09) : mixHex(bg, rawPalette.ink, 0.055);
  const bgElevated = isDark ? mixHex(surface, '#FFFFFF', 0.05) : '#FFFFFF';
  const border = isDark ? mixHex(bg, '#FFFFFF', 0.16) : mixHex(bg, rawPalette.ink, 0.14);
  const borderStrong = isDark ? mixHex(bg, '#FFFFFF', 0.28) : mixHex(bg, rawPalette.ink, 0.28);

  const ink = ensureContrast(rawPalette.ink, bg, 7.0);
  const inkMuted = ensureContrast(rawPalette.inkMuted, bg, 4.5);
  const inkSubtle = ensureContrast(mixHex(ink, bg, 0.42), bg, 3.0);

  const accent = rawPalette.accent;
  const accentSecondary = rawPalette.accentSecondary || (isDark ? mixHex(accent, '#FFFFFF', 0.2) : mixHex(accent, '#000000', 0.25));
  const accentText = ensureContrast(accent, bg, 4.5);
  const accentOnSurface = ensureContrast(accent, surface, 4.5);
  const accentInk = pickReadableInk(accent, '#141210', '#FFFFFF');

  const success = ensureContrast(rawPalette.success || '#15803D', surface, 4.5);
  const danger = ensureContrast(rawPalette.danger || '#B91C1C', surface, 4.5);
  const warn = ensureContrast(rawPalette.warn || '#B45309', surface, 4.5);

  const terminalBg = rawPalette.terminalBg || '#11141B';
  const terminalHeaderBg = mixHex(terminalBg, '#FFFFFF', 0.06);
  const terminalInk = ensureContrast(rawPalette.terminalInk || '#F4F4F0', terminalBg, 7.0);
  const terminalMuted = ensureContrast('#94A3B8', terminalBg, 4.5);
  const terminalBorder = mixHex(terminalBg, '#FFFFFF', 0.15);

  const resolved = {
    presetId: preset.id,
    isDark,
    colors: {
      bg,
      surface,
      bgSoft,
      bgElevated,
      border,
      borderStrong,
      ink,
      inkMuted,
      inkSubtle,
      accent,
      accentSecondary,
      accentText,
      accentOnSurface,
      accentInk,
      accentWash: hexToRgba(accent, isDark ? 0.16 : 0.12),
      accentBorder: hexToRgba(accent, isDark ? 0.45 : 0.35),
      accentGlow: hexToRgba(accent, isDark ? 0.22 : 0.16),
      accentGradient: `linear-gradient(135deg, ${accentText} 0%, ${accent} 55%, ${accentSecondary} 100%)`,
      highlightMarkBg: hexToRgba(accent, isDark ? 0.28 : 0.24),
      success,
      successWash: hexToRgba(success, isDark ? 0.16 : 0.11),
      danger,
      dangerWash: hexToRgba(danger, isDark ? 0.16 : 0.11),
      warn,
      warnWash: hexToRgba(warn, isDark ? 0.16 : 0.12),
      gridStroke: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(24, 23, 21, 0.055)',
      terminalBg,
      terminalHeaderBg,
      terminalInk,
      terminalMuted,
      terminalBorder,
      shadowCard: isDark
        ? '0 16px 40px rgba(0, 0, 0, 0.45)'
        : '0 14px 36px rgba(24, 23, 21, 0.075), 0 2px 6px rgba(24, 23, 21, 0.04)',
      shadowElevated: isDark
        ? '0 24px 64px rgba(0, 0, 0, 0.65)'
        : '0 24px 56px rgba(24, 23, 21, 0.12), 0 4px 12px rgba(24, 23, 21, 0.05)',
    },
    typography,
    radii,
    motionPolicy: {
      landedTitlesHoldStill: true,
      maxStaticSec: 3.0,
      settleOverlapPct: 0.35,
      sfxDebounceSec: 0.35,
      allowAmbientDrift: true,
      ambientDriftScale: 0.015,
      ...(config.motionPolicy || {}),
    },
  };

  return resolved;
}

function auditThemeContrast(resolved) {
  const c = resolved.colors;
  const rawChecks = [
    { name: 'Body Ink on Canvas', fg: c.ink, bg: c.bg, minRequired: 7.0 },
    { name: 'Muted Ink on Canvas', fg: c.inkMuted, bg: c.bg, minRequired: 4.5 },
    { name: 'Accent Text on Canvas', fg: c.accentText, bg: c.bg, minRequired: 4.5 },
    { name: 'Accent Text on Card Surface', fg: c.accentOnSurface, bg: c.surface, minRequired: 4.5 },
    { name: 'Ink on Accent Badge', fg: c.accentInk, bg: c.accent, minRequired: 4.5 },
    { name: 'Success Text on Card Surface', fg: c.success, bg: c.surface, minRequired: 4.5 },
    { name: 'Danger Text on Card Surface', fg: c.danger, bg: c.surface, minRequired: 4.5 },
    { name: 'Terminal Ink on Terminal Bg', fg: c.terminalInk, bg: c.terminalBg, minRequired: 7.0 },
  ];

  const checks = rawChecks.map((item) => {
    const ratio = getContrastRatio(item.fg, item.bg);
    return {
      ...item,
      ratio,
      passed: ratio >= item.minRequired,
    };
  });

  return {
    passed: checks.every((x) => x.passed),
    checks,
  };
}

function generateBrandMarkdown(config) {
  const resolved = solveBrandTheme(config);
  const audit = auditThemeContrast(resolved);
  const rules = Array.isArray(config.rules) ? config.rules : [];

  return [
    `# ${config.brandName || 'REA Studio'} — Brand Design System`,
    ``,
    `- **Preset:** \`${config.preset || 'editorialCream'}\` (${resolved.isDark ? 'Dark' : 'High-Key Light'})`,
    `- **Primary Aspect Ratio:** \`${config.aspectRatio || '16:9'}\``,
    `- **WCAG Contrast Audit:** ${audit.passed ? 'PASSED' : 'NEEDS ADJUSTMENT'}`,
    ``,
    `## Palette Tokens`,
    `- **Canvas Background (\`bg\`):** \`${resolved.colors.bg}\``,
    `- **Card Surface (\`surface\`):** \`${resolved.colors.surface}\``,
    `- **Primary Ink (\`ink\`):** \`${resolved.colors.ink}\` (${getContrastRatio(resolved.colors.ink, resolved.colors.bg)}:1)`,
    `- **Muted Ink (\`inkMuted\`):** \`${resolved.colors.inkMuted}\` (${getContrastRatio(resolved.colors.inkMuted, resolved.colors.bg)}:1)`,
    `- **Brand Accent (\`accent\`):** \`${resolved.colors.accent}\` (accessible text shade: \`${resolved.colors.accentText}\`)`,
    `- **Terminal Chrome (\`terminalBg\`):** \`${resolved.colors.terminalBg}\``,
    ``,
    `## Typography`,
    `- **Heading:** ${resolved.typography.headingFont} (weight ${resolved.typography.headingWeight})`,
    `- **Body / UI:** ${resolved.typography.bodyFont} (weight ${resolved.typography.bodyWeight})`,
    `- **Mono / Code:** ${resolved.typography.monoFont}`,
    ``,
    `## Living Production Rules`,
    ...rules.map((r) => `- ${r}`),
    ``,
  ].join('\n');
}

function generateGrillHtml(config) {
  const presetsJson = JSON.stringify(BRAND_PRESETS, null, 2);
  const configJson = JSON.stringify(config, null, 2);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>REA Interactive Brand Design Grill</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #101216; color: #f5f5f4; display: grid; grid-template-columns: 380px 1fr; min-height: 100vh; }
  aside { padding: 24px; border-right: 1px solid #27272a; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
  main { padding: 36px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; transition: background 200ms ease; }
  h1 { font-size: 18px; margin: 0; letter-spacing: -0.02em; }
  label { font-size: 12px; color: #a1a1aa; display: block; margin-bottom: 6px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  button.choice { background: #18181b; color: #e4e4e7; border: 1px solid #3f3f46; border-radius: 10px; padding: 10px; cursor: pointer; text-align: left; font-size: 13px; }
  button.choice.active { border-color: #f59e0b; background: #27272a; }
  input[type="color"] { width: 100%; height: 36px; border: 1px solid #3f3f46; border-radius: 8px; background: transparent; cursor: pointer; }
  input[type="text"], select { width: 100%; padding: 8px 10px; background: #18181b; color: #fff; border: 1px solid #3f3f46; border-radius: 8px; font-size: 13px; }
  .stage { width: 100%; max-width: 860px; aspect-ratio: 16/9; border-radius: 18px; padding: 40px; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 24px 60px rgba(0,0,0,0.45); }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .card { padding: 20px; border-radius: 14px; }
  pre { background: #09090b; border: 1px solid #27272a; padding: 12px; border-radius: 10px; font-size: 11px; max-height: 180px; overflow: auto; color: #cbd5e1; }
  .copy-btn { background: #eab308; color: #111; border: none; border-radius: 10px; padding: 12px; font-weight: 700; cursor: pointer; }
</style>
</head>
<body>
<aside>
  <h1>REA Brand Design Grill</h1>
  <div><label>Brand / Channel Name</label><input id="brandName" type="text" value="REA Studio" /></div>
  <div>
    <label>Visual Direction Preset</label>
    <div class="grid" id="presetGrid"></div>
  </div>
  <div class="grid">
    <div><label>Canvas BG</label><input id="bgPicker" type="color" /></div>
    <div><label>Accent</label><input id="accentPicker" type="color" /></div>
  </div>
  <div>
    <label>Aspect Ratio Target</label>
    <select id="ratioSelect">
      <option value="16:9">16:9 Landscape (YouTube)</option>
      <option value="9:16">9:16 Vertical (Shorts / Reels)</option>
      <option value="1:1">1:1 Square</option>
    </select>
  </div>
  <button class="copy-btn" id="copyBtn">Copy brand/design.json</button>
  <pre id="jsonOut"></pre>
</aside>
<main>
  <div class="stage" id="stagePreview">
    <div>
      <div id="pill" style="display:inline-block;padding:6px 14px;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.06em;">WORD-TIMED SHOT ENGINE</div>
      <h2 id="headline" style="font-size:44px;margin:16px 0 8px;line-height:1.08;">Zero Guesswork.<br/><span id="accentSpan">Frame-Locked Polish.</span></h2>
      <p id="sub" style="font-size:18px;margin:0;max-width:560px;">Contrast-audited tokens derived mathematically from your chosen canvas and ink.</p>
    </div>
    <div class="cards">
      <div class="card" id="cardLeft"><strong>Before: Static Box</strong><div style="font-size:14px;margin-top:6px;opacity:0.75;">Paragraph walls &amp; blind timer bells.</div></div>
      <div class="card" id="cardRight"><strong>After: Metaphor Shots</strong><div style="font-size:14px;margin-top:6px;opacity:0.75;">Cue-snapped diagrams &amp; clean spacing.</div></div>
    </div>
  </div>
</main>
<script>
const PRESETS = ${presetsJson};
const state = ${configJson};
const presetGrid = document.getElementById('presetGrid');
const bgPicker = document.getElementById('bgPicker');
const accentPicker = document.getElementById('accentPicker');
const brandName = document.getElementById('brandName');
const ratioSelect = document.getElementById('ratioSelect');

function syncInputs() {
  bgPicker.value = state.palette.bg;
  accentPicker.value = state.palette.accent;
  brandName.value = state.brandName || 'REA Studio';
  ratioSelect.value = state.aspectRatio || '16:9';
}

function renderPresets() {
  presetGrid.innerHTML = '';
  Object.values(PRESETS).forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'choice' + (state.preset === p.id ? ' active' : '');
    btn.innerHTML = '<div style="font-weight:700">' + p.name + '</div><div style="font-size:11px;opacity:0.7">' + p.palette.bg + ' / ' + p.palette.accent + '</div>';
    btn.onclick = () => {
      state.preset = p.id;
      state.palette = { ...p.palette };
      state.typography = { ...p.typography };
      syncInputs();
      renderPresets();
      updatePreview();
    };
    presetGrid.appendChild(btn);
  });
}

function updatePreview() {
  const stage = document.getElementById('stagePreview');
  stage.style.background = state.palette.bg;
  stage.style.color = state.palette.ink;
  stage.style.fontFamily = state.typography.bodyFont;
  document.getElementById('headline').style.fontFamily = state.typography.headingFont;
  document.getElementById('accentSpan').style.color = state.palette.accent;
  document.getElementById('sub').style.color = state.palette.inkMuted;
  const pill = document.getElementById('pill');
  pill.style.background = state.palette.accent + '22';
  pill.style.color = state.palette.accent;
  [document.getElementById('cardLeft'), document.getElementById('cardRight')].forEach((c, idx) => {
    c.style.background = state.palette.surface;
    c.style.border = '1px solid ' + (idx === 1 ? state.palette.accent : state.palette.inkMuted + '44');
  });
  document.getElementById('jsonOut').textContent = JSON.stringify(state, null, 2);
}

bgPicker.oninput = (e) => { state.palette.bg = e.target.value; updatePreview(); };
accentPicker.oninput = (e) => { state.palette.accent = e.target.value; updatePreview(); };
brandName.oninput = (e) => { state.brandName = e.target.value; updatePreview(); };
ratioSelect.onchange = (e) => { state.aspectRatio = e.target.value; updatePreview(); };
document.getElementById('copyBtn').onclick = () => {
  navigator.clipboard.writeText(JSON.stringify(state, null, 2));
  document.getElementById('copyBtn').textContent = 'Copied brand/design.json!';
  setTimeout(() => { document.getElementById('copyBtn').textContent = 'Copy brand/design.json'; }, 1500);
};
syncInputs();
renderPresets();
updatePreview();
</script>
</body>
</html>`;
}

module.exports = {
  BRAND_PRESETS,
  parseHex,
  toHex,
  mixHex,
  hexToRgba,
  getRelativeLuminance,
  getContrastRatio,
  pickReadableInk,
  ensureContrast,
  defaultBrandConfig,
  solveBrandTheme,
  auditThemeContrast,
  generateBrandMarkdown,
  generateGrillHtml,
};
