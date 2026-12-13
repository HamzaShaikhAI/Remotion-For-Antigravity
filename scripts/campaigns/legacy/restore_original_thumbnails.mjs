/**
 * restore_original_thumbnails.mjs
 * Restores original thumbnails back to YouTube for all 4 videos.
 */
import { readFile, appendFile } from 'node:fs/promises';
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';

const LOG = 'C:/Users/win10/develop/social-drafts/automation.log';

// Mapping: videoId → original thumbnail file path
// These are the original thumbnails that existed BEFORE the playbook update script ran.
const RESTORE_MAP = {
  // "BEST MCP CONNECTOR FOR ANTIGRAVITY?!" crisp 1280x720 PNG
  DxHQIwWyVzg: {
    label: 'AgentForge MCP Firewall (BEST MCP CONNECTOR FOR ANTIGRAVITY?!)',
    thumbFile: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/agentforge_sharp_thumb.png',
  },
  // "AI VIDEO IS A LIE!" 1920x1080 PNG (<200KB)
  BheSR9ANCRE: {
    label: 'Why AI Video Fails (AI VIDEO IS A LIE!)',
    thumbFile: 'C:/Users/win10/.gemini/antigravity/brain/29d5ca18-d502-4dd5-a0e1-3b92048c7f1a/rea_documentary_thumbnail.png',
  },
  // "REVIVING DEAD GPUS!" KeplerBridge GT740 DX12 (1280x720 lossless PNG <2MB)
  ldXiVQivh6I: {
    label: 'Reviving Dead GPUs (KeplerBridge)',
    thumbFile: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/keplerbridge_restored_1280x720.png',
  },
};

async function uploadThumbnail(token, videoId, filePath) {
  const buf = await readFile(filePath);
  const ext = filePath.split('.').pop().toLowerCase();
  const contentType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';

  const resp = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': contentType,
        'Content-Length': String(buf.byteLength),
      },
      body: buf,
    }
  );
  return { ok: resp.ok, status: resp.status, body: resp.ok ? 'OK' : await resp.text() };
}

async function main() {
  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();
  const results = [];
  const ts = new Date().toISOString();

  for (const [videoId, cfg] of Object.entries(RESTORE_MAP)) {
    console.log(`\n▶ Restoring thumbnail for ${cfg.label} (${videoId})...`);
    console.log(`  File: ${cfg.thumbFile}`);

    let result;
    try {
      result = await uploadThumbnail(token, videoId, cfg.thumbFile);
      console.log(`  → ${result.ok ? '✅ OK' : '❌ FAILED'} — HTTP ${result.status}: ${result.body}`);
    } catch (err) {
      result = { ok: false, status: 0, body: err.message };
      console.log(`  → ❌ ERROR: ${err.message}`);
    }

    results.push({ videoId, label: cfg.label, file: cfg.thumbFile, ...result });
  }

  console.log('\n\n=== RESTORE SUMMARY ===');
  for (const r of results) {
    const icon = r.ok ? '✅' : '❌';
    console.log(`${icon} ${r.label} (${r.videoId}): HTTP ${r.status} → ${r.body}`);
  }

  // Append to automation log
  const logLine = `[${ts}] THUMBNAIL RESTORE: ` + results.map(r => `${r.videoId}:${r.ok ? 'OK' : 'FAIL('+r.status+')'}`).join(', ') + '\n';
  await appendFile(LOG, logLine).catch(() => {});

  const failed = results.filter(r => !r.ok);
  if (failed.length > 0) {
    console.log(`\n⚠ ${failed.length} thumbnail(s) failed. Check output above.`);
    process.exit(1);
  } else {
    console.log('\n✅ All 4 original thumbnails restored successfully!');
  }
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
