/**
 * run_youtube_ab_test.mjs
 * Manages 3-way A/B/C thumbnail experimentation for "This Video Was Rendered 100% by an AI Coding Agent (Live Code Demo)".
 *
 * Modes:
 *   --status                        Inspect enrolled A/B/C arms & verify PNG SHA-256 digests (read-only)
 *   --rotate --videoId=ID --arm=A|B|C --confirmed
 *                                   Executes a safety-gated thumbnail swap via YouTube Data API v3,
 *                                   records live views/statistics snapshot into ab_test_results.json,
 *                                   for automated multi-day A/B/C CTR/velocity comparison.
 */
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';
import { readFile, writeFile, appendFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const AB_MANIFEST = 'C:/Users/win10/Documents/antigravity-remotion-skills/public/metadata/ab_test_ai_demo.json';
const RESULTS_PATH = 'C:/Users/win10/develop/social-drafts/ab_test_results.json';
const LOG_PATH = 'C:/Users/win10/develop/social-drafts/automation.log';

async function main() {
  const manifest = JSON.parse(await readFile(AB_MANIFEST, 'utf8'));

  if (process.argv.includes('--status') || !process.argv.includes('--rotate')) {
    console.log(`\nA/B/C Experiment: ${manifest.videoTitle}`);
    console.log(`Experiment Type: ${manifest.experimentType}`);
    for (const arm of manifest.arms) {
      const exists = existsSync(arm.thumbnailPath);
      const sha = exists
        ? createHash('sha256').update(await readFile(arm.thumbnailPath)).digest('hex').slice(0, 12)
        : 'MISSING';
      console.log(`  Arm ${arm.arm} [${arm.id}] -> ${arm.hookAngle} | file=${exists ? 'OK' : 'MISSING'} (${sha})`);
    }
    if (existsSync(RESULTS_PATH)) {
      console.log('\nRecorded A/B Results:', await readFile(RESULTS_PATH, 'utf8'));
    } else {
      console.log('\nStatus: STAGED FOR A/B TESTING (awaiting video upload & explicit user confirmation).');
    }
    return;
  }

  if (!process.argv.includes('--confirmed')) {
    console.error('Refusing YouTube API write without --confirmed flag and explicit user approval.');
    process.exit(1);
  }

  const vidArg = process.argv.find((a) => a.startsWith('--videoId='));
  const armArg = process.argv.find((a) => a.startsWith('--arm='));
  if (!vidArg || !armArg) {
    console.error('Usage: node run_youtube_ab_test.mjs --rotate --videoId=<ID> --arm=A|B|C --confirmed');
    process.exit(1);
  }
  const videoId = vidArg.split('=')[1];
  const armCode = armArg.split('=')[1].toUpperCase();
  const arm = manifest.arms.find((a) => a.arm === armCode);
  if (!arm) throw new Error(`Unknown A/B arm: ${armCode}`);

  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();

  const statsResp = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${encodeURIComponent(videoId)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const statsJson = await statsResp.json();
  const currentStats = statsJson.items?.[0]?.statistics || {};

  const thumbBuf = await readFile(arm.thumbnailPath);
  const setResp = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'image/png',
        'Content-Length': String(thumbBuf.byteLength),
      },
      body: thumbBuf,
    }
  );
  if (!setResp.ok) throw new Error(`thumbnails/set HTTP ${setResp.status}: ${await setResp.text()}`);

  let history = [];
  if (existsSync(RESULTS_PATH)) {
    history = JSON.parse(await readFile(RESULTS_PATH, 'utf8'));
  }
  const entry = {
    timestamp: new Date().toISOString(),
    videoId,
    arm: arm.arm,
    armId: arm.id,
    hookAngle: arm.hookAngle,
    thumbnailPath: arm.thumbnailPath,
    statsSnapshotBeforeSwap: currentStats,
  };
  history.push(entry);
  await writeFile(RESULTS_PATH, JSON.stringify(history, null, 2), 'utf8');
  await appendFile(LOG_PATH, `[${entry.timestamp}] YOUTUBE A/B TEST SWAP: ${videoId} -> Arm ${arm.arm} (${arm.id})\n`, 'utf8');
  console.log(`Swapped ${videoId} to Arm ${arm.arm} (${arm.id}). Logged stats snapshot.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
