import { readFile, stat, writeFile, appendFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { YouTubeAdapter } from 'file:///C:/Users/win10/Documents/AgentForge/dist/adapters/youtube-adapter.js';
import { GoogleOAuthService, YOUTUBE_UPLOAD_SCOPE } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';

const MANIFEST_PATH = 'C:/Users/win10/Documents/antigravity-remotion-skills/out/sprint1_publish_pack/sprint1_publish_manifest.json';
const RECEIPT_PATH = 'C:/Users/win10/Documents/antigravity-remotion-skills/out/sprint1_publish_pack/youtube_live_receipt.json';
const AUTOMATION_LOG = 'C:/Users/win10/develop/social-drafts/automation.log';

const SCHEDULE_PLAN = [
  { id: 'video01_android_optimizer', privacyStatus: 'public', publishAt: null, label: '2026-12-05 Immediate Public' },
  { id: 'short05_oppo_a57', privacyStatus: 'private', publishAt: '2026-12-06T13:30:00Z', label: '2026-12-06 19:00 IST' },
  { id: 'video02_agentforge_wipe', privacyStatus: 'private', publishAt: '2026-12-07T13:30:00Z', label: '2026-12-07 19:00 IST' },
  { id: 'short09_secret_scanner', privacyStatus: 'private', publishAt: '2026-12-08T13:30:00Z', label: '2026-12-08 19:00 IST' },
];

function sanitize(text, secret) {
  if (!text) return '';
  return secret ? String(text).split(secret).join('[REDACTED]') : String(text);
}

async function checkSessionRange(sessionUri, fileSize, token) {
  const resp = await fetch(sessionUri, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Length': '0',
      'Content-Range': `bytes */${fileSize}`,
    },
  });
  if (resp.status === 200 || resp.status === 201) {
    return { completed: true, bytesUploaded: fileSize, video: await resp.json() };
  }
  if (resp.status === 308) {
    const r = resp.headers.get('range');
    const m = r ? r.match(/bytes=(\d+)-(\d+)/) : null;
    return { completed: false, bytesUploaded: m ? parseInt(m[2], 10) + 1 : 0 };
  }
  return { completed: false, bytesUploaded: 0 };
}

async function resumableUpload({ filePath, title, description, tags, privacyStatus, publishAt, token }) {
  const fileBuffer = await readFile(filePath);
  const fileStat = await stat(filePath);
  const fileSize = fileStat.size;
  const sha256 = createHash('sha256').update(fileBuffer).digest('hex');

  // Keep tag string strictly under YouTube 500-char ceiling
  const trimmedTags = [];
  for (const t of tags || []) {
    const next = [...trimmedTags, t].join(',');
    if (next.length <= 490) trimmedTags.push(t);
  }

  const statusObj = {
    privacyStatus: publishAt ? 'private' : privacyStatus,
    selfDeclaredMadeForKids: false,
  };
  if (publishAt) statusObj.publishAt = publishAt;

  const initResp = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(fileSize),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify({
      snippet: {
        title: title.slice(0, 100),
        description: (description || '').slice(0, 5000),
        tags: trimmedTags,
        categoryId: '28',
        defaultLanguage: 'en',
      },
      status: statusObj,
    }),
  });

  if (!initResp.ok) {
    const errText = await initResp.text();
    throw new Error(`Session init HTTP ${initResp.status}: ${sanitize(errText, token)}`);
  }
  const sessionUri = initResp.headers.get('location');
  if (!sessionUri) throw new Error('Missing resumable upload Location URI');

  let startOffset = 0;
  let videoResource = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const slice = fileBuffer.subarray(startOffset);
    const putResp = await fetch(sessionUri, {
      method: 'PUT',
      headers: {
        'Content-Length': String(slice.length),
        'Content-Range': `bytes ${startOffset}-${fileSize - 1}/${fileSize}`,
        'Content-Type': 'video/mp4',
      },
      body: new Uint8Array(slice),
    });

    if (putResp.status === 200 || putResp.status === 201) {
      videoResource = await putResp.json();
      break;
    }
    if (putResp.status === 308) {
      const st = await checkSessionRange(sessionUri, fileSize, token);
      if (st.completed) {
        videoResource = st.video;
        break;
      }
      startOffset = st.bytesUploaded;
      continue;
    }
    const errBody = await putResp.text();
    if (attempt === 3) {
      throw new Error(`Upload PUT HTTP ${putResp.status}: ${sanitize(errBody, token)}`);
    }
    const st = await checkSessionRange(sessionUri, fileSize, token).catch(() => ({ completed: false, bytesUploaded: startOffset }));
    if (st.completed && st.video) {
      videoResource = st.video;
      break;
    }
    startOffset = st.bytesUploaded;
    await new Promise((r) => setTimeout(r, attempt * 1000));
  }

  return { videoResource, fileSize, sha256 };
}

async function main() {
  const manifest = JSON.parse(await readFile(MANIFEST_PATH, 'utf8'));
  const yt = new YouTubeAdapter();
  const ch = await yt.execute('channel-inspect', {});
  if (!ch.hasChannel || !ch.channel) {
    throw new Error('No YouTube channel connected on authenticated Google account.');
  }
  console.log(`Channel verified: ${ch.channel.title} (${ch.channel.id})`);

  const existingList = await yt.execute('video-list', { maxResults: 50 });
  const existingByTitle = new Map((existingList.videos || []).map((v) => [v.title.trim().toLowerCase(), v]));

  const oauth = new GoogleOAuthService();
  const hasUpload = await oauth.hasScopes([YOUTUBE_UPLOAD_SCOPE]);
  if (!hasUpload) throw new Error('Missing youtube.upload OAuth scope.');
  const token = await oauth.getValidAccessToken();

  const receipt = {
    channelId: ch.channel.id,
    channelTitle: ch.channel.title,
    executedAtIso: new Date().toISOString(),
    results: [],
  };

  for (const plan of SCHEDULE_PLAN) {
    const pkg = manifest.packages.find((p) => p.id === plan.id);
    if (!pkg) throw new Error(`Manifest missing package "${plan.id}"`);
    const meta = pkg.youtube;
    if (!existsSync(pkg.videoFile)) throw new Error(`Missing video file: ${pkg.videoFile}`);

    const duplicate = existingByTitle.get(meta.title.trim().toLowerCase());
    let videoId = duplicate?.videoId || null;
    let fileSize = (await stat(pkg.videoFile)).size;
    let sha256 = null;
    let uploadAction = 'skipped_existing';

    if (!videoId) {
      console.log(`\nUploading [${plan.id}] -> ${plan.label} (${(fileSize / (1024 * 1024)).toFixed(2)} MB)...`);
      const up = await resumableUpload({
        filePath: pkg.videoFile,
        title: meta.title,
        description: meta.description,
        tags: meta.tags,
        privacyStatus: plan.privacyStatus,
        publishAt: plan.publishAt,
        token,
      });
      videoId = up.videoResource.id;
      sha256 = up.sha256;
      uploadAction = plan.publishAt ? 'uploaded_scheduled' : 'uploaded_public';
      console.log(`  Video ID: ${videoId} (${uploadAction})`);
    } else {
      console.log(`\nAlready present [${plan.id}] -> ${videoId} (${meta.title})`);
    }

    let thumbnailStatus = 'none';
    if (pkg.thumbnailFile && existsSync(pkg.thumbnailFile)) {
      const thumbBuf = await readFile(pkg.thumbnailFile);
      const tResp = await fetch(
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
      thumbnailStatus = tResp.ok ? 'attached_png' : `http_${tResp.status}`;
      if (!tResp.ok) {
        const tErr = await tResp.text();
        console.warn(`  Thumbnail warning HTTP ${tResp.status}: ${sanitize(tErr, token)}`);
      } else {
        console.log('  Thumbnail attached OK.');
      }
    }

    let commentStatus = 'deferred_until_public_release';
    if (!plan.publishAt && meta.pinnedComment) {
      const existingThreads = await fetch(
        `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(videoId)}&maxResults=20`,
        { headers: { Authorization: `Bearer ${token}` } }
      ).then((r) => r.json()).catch(() => ({ items: [] }));

      const alreadyPosted = (existingThreads.items || []).some(
        (th) => th.snippet?.topLevelComment?.snippet?.authorChannelId?.value === ch.channel.id &&
                (th.snippet?.topLevelComment?.snippet?.textOriginal || '').includes('utm_source=youtube')
      );
      if (alreadyPosted) {
        commentStatus = 'already_exists';
      } else {
        const cResp = await fetch('https://www.googleapis.com/youtube/v3/commentThreads?part=snippet', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            snippet: {
              channelId: ch.channel.id,
              videoId,
              topLevelComment: { snippet: { textOriginal: meta.pinnedComment } },
            },
          }),
        });
        commentStatus = cResp.ok ? 'posted' : `http_${cResp.status}`;
        if (!cResp.ok) {
          const cErr = await cResp.text();
          console.warn(`  Comment warning HTTP ${cResp.status}: ${sanitize(cErr, token)}`);
        } else {
          console.log('  Top-level link comment posted OK (pin manually in Studio if desired).');
        }
      }
    }

    // Verify remote resource state via YouTube API
    const verResp = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,status,processingDetails&id=${encodeURIComponent(videoId)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const verJson = await verResp.json().catch(() => ({}));
    const item = verJson.items?.[0] || {};
    const watchUrl = pkg.format.includes('shorts')
      ? `https://youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`;

    receipt.results.push({
      id: plan.id,
      action: uploadAction,
      videoId,
      watchUrl,
      title: item.snippet?.title || meta.title,
      scheduledLabel: plan.label,
      verifiedPrivacyStatus: item.status?.privacyStatus || null,
      verifiedPublishAt: item.status?.publishAt || null,
      processingStatus: item.processingDetails?.processingStatus || null,
      thumbnailStatus,
      commentStatus,
      pendingCommentText: commentStatus === 'deferred_until_public_release' ? meta.pinnedComment : null,
      fileSizeBytes: fileSize,
      fileSha256: sha256,
    });
  }

  await writeFile(RECEIPT_PATH, JSON.stringify(receipt, null, 2), 'utf8');
  console.log(`\nWrote verified YouTube receipt -> ${RECEIPT_PATH}`);
  for (const r of receipt.results) {
    await appendFile(
      AUTOMATION_LOG,
      `[${new Date().toISOString()}] YOUTUBE ${r.action.toUpperCase()}: "${r.title}" -> ${r.watchUrl} (privacy=${r.verifiedPrivacyStatus}, publishAt=${r.verifiedPublishAt || 'immediate'}, thumb=${r.thumbnailStatus}, comment=${r.commentStatus})\n`,
      'utf8'
    );
  }
}

main().catch((err) => {
  console.error('SPRINT1 YOUTUBE PUBLISH ERROR:', err.message);
  process.exit(1);
});
