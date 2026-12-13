/**
 * publish_ai_agent_demo_and_thumbs.mjs
 * STAGED SCRIPT — DO NOT EXECUTE WITHOUT EXPLICIT USER APPROVAL ("if i like then i say to publish").
 *
 * Usage once user approves:
 *   1) Uploads "This Video Was Rendered 100% by an AI Coding Agent (Live Code Demo)" to YouTube
 *   2) Attaches user-selected thumbnail (A or B) + posts UTM pinned comment
 *   3) Optionally updates any existing channel video thumbnails the user selects
 */
import { YouTubeAdapter } from 'file:///C:/Users/win10/Documents/AgentForge/dist/adapters/youtube-adapter.js';
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';
import { readFile, stat, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const META_PATH = 'C:/Users/win10/Documents/antigravity-remotion-skills/public/metadata/ai_agent_live_code_demo_publish.json';
const LOG_PATH = 'C:/Users/win10/develop/social-drafts/automation.log';

const THUMB_UPDATES = {
  // Uncomment ONLY the channel video thumbnails the user explicitly approves to publish:
  // ldXiVQivh6I: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/new_thumbnails_v3/v3_keplerbridge_gt740.png',
  // DxHQIwWyVzg: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/new_thumbnails_v3/v3_agentforge_mcp.png',
  // 'MYL_TUff-3g': 'C:/Users/win10/Documents/antigravity-remotion-skills/out/new_thumbnails_v3/v3_video_as_pure_code.png',
  // BheSR9ANCRE: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/new_thumbnails_v3/v3_replaced_after_effects.png',
};

async function setThumbnail(token, videoId, pngPath) {
  const buf = await readFile(pngPath);
  const resp = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'image/png',
        'Content-Length': String(buf.byteLength),
      },
      body: buf,
    }
  );
  if (!resp.ok) throw new Error(`Thumb ${videoId} HTTP ${resp.status}: ${await resp.text()}`);
  return resp.json();
}

async function main() {
  if (!process.argv.includes('--confirmed')) {
    console.error('Refusing to publish without --confirmed flag and explicit user approval.');
    process.exit(1);
  }

  const meta = JSON.parse(await readFile(META_PATH, 'utf8'));
  const thumbChoice = process.argv.includes('--thumb=C')
    ? meta.thumbnailCandidateC
    : process.argv.includes('--thumb=B')
    ? meta.thumbnailCandidateB
    : meta.thumbnailCandidateA;

  const vidBuf = await readFile(meta.videoPath);
  const vidStat = await stat(meta.videoPath);
  const sha256 = createHash('sha256').update(vidBuf).digest('hex');

  const yt = new YouTubeAdapter();
  const ch = await yt.execute('channel-inspect', {});
  console.log(`Authenticated channel: ${ch.channel?.title} (${ch.channel?.id})`);

  const uploadRes = await yt.execute('video-upload', {
    filePath: meta.videoPath,
    title: meta.title,
    description: meta.description,
    tags: meta.tags,
    categoryId: meta.categoryId,
    privacyStatus: meta.privacyStatus || 'public',
    defaultLanguage: 'en',
    fileSha256: sha256,
    fileSize: vidStat.size,
  });
  console.log(`Uploaded video: ${uploadRes.videoUrl}`);

  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();
  await setThumbnail(token, uploadRes.videoId, thumbChoice);
  console.log(`Thumbnail uploaded from ${thumbChoice}`);

  // Post first comment for pinning
  const cResp = await fetch('https://www.googleapis.com/youtube/v3/commentThreads?part=snippet', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      snippet: {
        channelId: ch.channel?.id,
        videoId: uploadRes.videoId,
        topLevelComment: { snippet: { textOriginal: meta.pinnedComment } },
      },
    }),
  });
  console.log(`Comment status: HTTP ${cResp.status}`);

  for (const [vid, path] of Object.entries(THUMB_UPDATES)) {
    await setThumbnail(token, vid, path);
    console.log(`Updated existing video ${vid} -> ${path}`);
  }

  await appendFile(
    LOG_PATH,
    `[${new Date().toISOString()}] YOUTUBE PUBLISHED: "${meta.title}" -> ${uploadRes.videoUrl}\n`,
    'utf8'
  );
}

main().catch((err) => {
  console.error('PUBLISH ERROR:', err.message);
  process.exit(1);
});
