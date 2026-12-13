import { YouTubeAdapter } from 'file:///C:/Users/win10/Documents/AgentForge/dist/adapters/youtube-adapter.js';
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';
import { readFile, stat, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const META_PATH = 'C:/Users/win10/Documents/antigravity-remotion-skills/out/agentforge_youtube_metadata.json';

async function main() {
  const meta = JSON.parse(await readFile(META_PATH, 'utf8'));

  console.log('Verifying local video integrity (SHA-256)...');
  const vidBuf = await readFile(meta.videoPath);
  const vidStat = await stat(meta.videoPath);
  const sha256 = createHash('sha256').update(vidBuf).digest('hex');
  console.log(`Video size: ${(vidStat.size / (1024 * 1024)).toFixed(2)} MB | SHA-256: ${sha256}`);

  const yt = new YouTubeAdapter();
  console.log('\nChecking authenticated YouTube channel...');
  const ch = await yt.execute('channel-inspect', {});
  console.log(`Channel ready: ${ch.channel?.title} (${ch.channel?.id})`);

  console.log('\nUploading AgentForge full-form documentary via YouTubeAdapter...');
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

  console.log('\nVideo upload succeeded!');
  console.log(`Video ID:   ${uploadRes.videoId}`);
  console.log(`Watch URL:  ${uploadRes.videoUrl}`);
  console.log(`Status:     ${uploadRes.uploadStatus} / ${uploadRes.processingStatus}`);

  // Upload custom high-CTR JPEG thumbnail via YouTube Data API v3 thumbnails.set
  console.log('\nUploading custom JPEG thumbnail...');
  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();
  const thumbBuf = await readFile(meta.thumbnailPath);

  const thumbResp = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(uploadRes.videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'image/jpeg',
        'Content-Length': String(thumbBuf.byteLength),
      },
      body: thumbBuf,
    }
  );

  if (!thumbResp.ok) {
    const errText = await thumbResp.text();
    console.warn(`Thumbnail upload returned HTTP ${thumbResp.status}: ${errText}`);
  } else {
    const thumbJson = await thumbResp.json();
    console.log('Custom thumbnail attached successfully!', JSON.stringify(thumbJson.items?.[0]?.high || {}));
  }

  const logEntry = `[${new Date().toISOString()}] YOUTUBE PUBLISHED: "${meta.title}" -> ${uploadRes.videoUrl} (${uploadRes.privacyStatus}, ${vidStat.size} bytes)\n`;
  await appendFile('C:/Users/win10/develop/social-drafts/automation.log', logEntry, 'utf8');
  console.log('Recorded publication event to automation.log');
}

main().catch((err) => {
  console.error('YOUTUBE PUBLISH FAILED:', err.message);
  process.exit(1);
});
