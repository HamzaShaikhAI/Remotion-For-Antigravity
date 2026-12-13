'use strict';

/**
 * Mandatory Phonetic Lexicon & Pronunciation Dictionary for REA TTS Synthesis.
 * Transforms spoken TTS scripts so Edge TTS & Gemini TTS never garble domains,
 * brand handles, or low-level hardware acronyms while keeping on-screen captions unchanged.
 */

const PHONETIC_RULES = [
  // Domains & Handles (longest/most specific first)
  [/https?:\/\/(www\.)?hamzashaikhai\.com\/?/gi, 'hum-zah shake A.I. dot com'],
  [/https?:\/\/(www\.)?hamzashaikhai\.github\.io\/?/gi, 'hum-zah shake A.I. dot github dot I O'],
  [/github\.com\/HamzaShaikhAI\/([A-Za-z0-9._-]+)/gi, 'github dot com slash hum-zah shake A.I. slash $1'],
  [/\bhamzashaikhai\.com\b/gi, 'hum-zah shake A.I. dot com'],
  [/\bhamzashaikhai\.github\.io\b/gi, 'hum-zah shake A.I. dot github dot I O'],
  [/@HamzaShaikhAI\b/gi, 'hum-zah shake A.I.'],
  [/\bHamzaShaikhAI\b/gi, 'hum-zah shake A.I.'],
  [/\bhamzashaikhai\b/gi, 'hum-zah shake A.I.'],
  [/\bHamza\s+Shaikh\b/gi, 'hum-zah shake'],

  // Flagship Repo & Product Names
  [/\bRemotion[-_\s]+For[-_\s]+Antigravity\b/gi, 'Ree-motion for Anti-gravity'],
  [/\bRemotion\b/gi, 'Ree-motion'],
  [/\bKeplerBridge\b/gi, 'Kepler Bridge'],
  [/\bAgentForge\b/gi, 'Agent Forge'],
  [/\bNotion[-_\s]+Block[-_\s]+Engine\b/gi, 'Notion Block Engine'],
  [/\bMeanArtDirectorQa\b|\bMeanArtDirector\b/g, 'Mean Art Director Q A'],

  // GPU / Graphics / AI Infrastructure Acronyms
  [/\bGTX\s+780\s+Ti\b/gi, 'G T X seven eighty T I'],
  [/\bGTX\s+750\s+Ti\b/gi, 'G T X seven fifty T I'],
  [/\bGTX\s+([0-9]{3,4})\b/gi, 'G T X $1'],
  [/\bGT\s+740\b/gi, 'G T seven forty'],
  [/\bGK107\b/gi, 'G K one oh seven'],
  [/\bGK104\b/gi, 'G K one oh four'],
  [/\bDXIL\b/g, 'D X I L'],
  [/\bDXBC\b/g, 'D X B C'],
  [/\bDXGI\b/g, 'D X G I'],
  [/\bD3D12\b/g, 'Direct 3 D 12'],
  [/\bD3D11\b/g, 'Direct 3 D 11'],
  [/\bDirect3D\b/gi, 'Direct 3 D'],
  [/\bEBU\s*R128\b/gi, 'E B U R one twenty eight'],
  [/\bLUFS\b/gi, 'luffs'],
  [/\bTTS\b/gi, 'T.T.S.'],
  [/\bOffthreadVideo\b/gi, 'off-thread video'],
  [/\boff[-\s]*thread\s+video\b/gi, 'off-thread video'],
  [/\bDPAPI\b/g, 'D P A P I'],
  [/\bPKCE\b/g, 'pixie'],
  [/\bOAuth\b/gi, 'O Auth'],
  [/\bMCP\b/g, 'M C P'],
  [/\bVRAM\b/g, 'V RAM'],
  [/\bHRESULT\b/g, 'H Result'],
  [/\bd3d12\.dll\b/gi, 'd 3 d 12 dot d l l'],
  [/\bkepler_bridge\.ini\b/gi, 'kepler bridge dot I N I'],
  // Next 10-Video Slate Technical & Brand Vocabulary
  [/\bAndroid[-_\s]+AI[-_\s]+Optimizer\b/gi, 'Android A.I. Optimizer'],
  [/\bagensi\.io\b/gi, 'uh-jen-see dot I O'],
  [/\bAgensi\b/gi, 'Uh-jen-see'],
  [/\bOppo\s+A57\b/gi, 'Opp-oh A fifty seven'],
  [/\bColorOS\b/gi, 'Color O S'],
  [/\bShizuku\b/gi, 'Shee-zoo-koo'],
  [/\bTermux\b/gi, 'Ter-mux'],
  [/\bUAD-NG\b/gi, 'U A D N G'],
  [/\bAppOps\b/gi, 'App Ops'],
  [/\bADB\b/g, 'A D B'],
  [/\bGlama\b/gi, 'Glah-mah'],
  [/\bdex2oat\b/gi, 'dex two oh at'],
  [/\bJSON-LD\b/gi, 'Jason L D'],
  [/\bCloudflare\b/gi, 'Cloud-flare'],
  [/--force\b/gi, 'dash dash force'],
  [/--dry-run\b|\bdry_run\b/gi, 'dry run'],
  [/\brm\s+-rf\b/gi, 'r m dash r f'],
  [/\bam\s+start\s+-W\b/g, 'A M start dash W'],
  [/(?<!\w)\.env\b|\bdotenv\b/gi, 'dot env'],
  [/\bSKILL\.md\b/gi, 'skill dot M D'],
  [/\bPermissionManager\b/g, 'Permission Manager'],
  [/\bmatchInputs\b/g, 'match inputs'],
  [/\bdelete-all\b/gi, 'delete all'],
  [/\blocalhost:(\d+)/gi, 'local host $1'],
  [/\blocalhost\b/gi, 'local host'],
];

/**
 * Applies spoken phonetic substitutions while preserving the caller's visual caption text.
 * @param {string} rawText
 * @param {Record<string, string>} [customOverrides]
 * @returns {{ spokenText: string, visualText: string, replacementsApplied: Array<{from: string, to: string}> }}
 */
function applyPhoneticLexicon(rawText, customOverrides = {}) {
  if (!rawText || typeof rawText !== 'string') {
    return { spokenText: '', visualText: rawText || '', replacementsApplied: [] };
  }

  let spoken = rawText;
  const replacementsApplied = [];

  for (const [pattern, replacement] of PHONETIC_RULES) {
    const before = spoken;
    spoken = spoken.replace(pattern, replacement);
    if (spoken !== before) {
      replacementsApplied.push({ from: pattern.source, to: replacement });
    }
  }

  for (const [key, val] of Object.entries(customOverrides)) {
    if (!key) continue;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const prefix = /^\w/.test(key) ? '\\b' : '(?<!\\w)';
    const suffix = /\w$/.test(key) ? '\\b' : '(?!\\w)';
    const rx = new RegExp(`${prefix}${escaped}${suffix}`, 'gi');
    const before = spoken;
    spoken = spoken.replace(rx, val);
    if (spoken !== before) {
      replacementsApplied.push({ from: key, to: val });
    }
  }

  // Collapse excess whitespace and double sentence dots introduced by A.I. abbreviations
  spoken = spoken.replace(/A\.I\.\./g, 'A.I.').replace(/[ \t]{2,}/g, ' ').trim();

  return {
    spokenText: spoken,
    visualText: rawText,
    replacementsApplied,
  };
}

module.exports = {
  PHONETIC_RULES,
  applyPhoneticLexicon,
};
