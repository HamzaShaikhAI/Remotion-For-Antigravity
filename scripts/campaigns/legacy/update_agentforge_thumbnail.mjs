import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';
import { readFile } from 'node:fs/promises';

const VIDEO_ID = 'DxHQIwWyVzg';
const THUMB_PATH = 'C:/Users/win10/Documents/antigravity-remotion-skills/out/agentforge_sharp_thumb.png';

async function main() {
  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();
  const buf = await readFile(THUMB_PATH);

  console.log(`Uploading crisp lossless PNG Antigravity MCP thumbnail (${(buf.byteLength / 1024).toFixed(1)} KB) to video ${VIDEO_ID}...`);
  const resp = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(VIDEO_ID)}&uploadType=media`,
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

  if (!resp.ok) {
    throw new Error(`Thumbnail update failed HTTP ${resp.status}: ${await resp.text()}`);
  }
  const data = await resp.json();
  console.log('YouTube live thumbnail updated successfully!', JSON.stringify(data.items?.[0] || {}));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
