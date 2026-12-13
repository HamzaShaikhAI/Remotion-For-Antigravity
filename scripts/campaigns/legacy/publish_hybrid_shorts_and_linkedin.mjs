import { readFile, stat, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { YouTubeAdapter } from 'file:///C:/Users/win10/Documents/AgentForge/dist/adapters/youtube-adapter.js';
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';
import { LinkedInAdapter } from 'file:///C:/Users/win10/Documents/AgentForge/dist/adapters/linkedin.js';

const SHORTS = [
  {
    filePath: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/hybrid_kepler_short.mp4',
    title: 'GT 740 DirectX 12 Live Matrix + Honest Palworld Check #Shorts',
    description:
      '⚡ Full 13.5m Video: https://www.youtube.com/watch?v=ldXiVQivh6I\n' +
      '🌐 Live GPU Benchmark Explorer: https://hamzashaikhai.com/keplerbridge/?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_kepler#benchmark-explorer\n' +
      '💻 Open-Source KeplerBridge (MIT): https://github.com/HamzaShaikhAI/KeplerBridge?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_kepler\n\n' +
      'Drop-in C++20 d3d12.dll proxy with SHA-256 disk shader cache (~1.12ms cold to 0.03ms warm) + transparent UE5.1 Tier 3 native -dx11 boundaries.\n\n' +
      '#KeplerBridge #DirectX12 #GT740 #NVIDIA #OpenSource #Shorts #HamzaShaikhAI',
    tags: ['KeplerBridge', 'GT 740', 'DirectX 12', 'DX12', 'OpenSource', 'HamzaShaikhAI', 'Shorts'],
    comment:
      '⚡ Try the live GPU benchmark switcher & grab the open-source MIT repo:\n' +
      '• GitHub: https://github.com/HamzaShaikhAI/KeplerBridge?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=hybrid_kepler\n' +
      '• Live Matrix: https://hamzashaikhai.com/keplerbridge/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=hybrid_kepler#benchmark-explorer\n' +
      '• Full Breakdown Video: https://www.youtube.com/watch?v=ldXiVQivh6I',
  },
  {
    filePath: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/hybrid_agentforge_short.mp4',
    title: 'How to Block git push --force from AI Coding Agents #Shorts',
    description:
      '⚡ Full AgentForge Firewall Breakdown: https://www.youtube.com/watch?v=DxHQIwWyVzg\n' +
      '🛡️ Open-Source AgentForge Repo (508 Tests, MIT): https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_agentforge\n' +
      '🌐 Zero-Trust Docs: https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_agentforge\n\n' +
      '5-tier cryptographic permission firewall + Windows DPAPI / AES-256-GCM secret vault built for Google Antigravity, Claude Code & MCP workflows.\n\n' +
      '#AgentForge #MCP #AIAgents #DevSecOps #GoogleAntigravity #OpenSource #Shorts #HamzaShaikhAI',
    tags: ['AgentForge', 'MCP', 'AI Agents Firewall', 'Google Antigravity', 'OpenSource', 'HamzaShaikhAI', 'Shorts'],
    comment:
      '🛡️ Stop rogue commands locally with 508 verified Vitest security tests:\n' +
      '• GitHub: https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=hybrid_agentforge\n' +
      '• Full Firewall Deep Dive: https://www.youtube.com/watch?v=DxHQIwWyVzg',
  },
  {
    filePath: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/hybrid_rea_short.mp4',
    title: 'This React Compiler Rejects Boring Videos Automatically #Shorts',
    description:
      '⚡ Full AI Video Compiler Walkthrough: https://www.youtube.com/watch?v=BheSR9ANCRE\n' +
      '🎬 Open-Source Remotion-For-Antigravity (MIT): https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_rea\n' +
      '🌐 1-Click Template Gallery: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=shorts&utm_campaign=hybrid_rea#rea-gallery\n\n' +
      'Enforces sub-3s pixel-delta checks, 75%+ vertical Shorts viewport fill, phonetic TTS lexicons, and OffthreadVideo capture compositing.\n\n' +
      '#Remotion #ReactJS #VideoAsCode #AI #OpenSource #Shorts #HamzaShaikhAI',
    tags: ['Remotion', 'ReactJS', 'VideoAsCode', 'Antigravity', 'OpenSource', 'HamzaShaikhAI', 'Shorts'],
    comment:
      '🎬 Clone Remotion-For-Antigravity & browse the 1-Click Template Gallery:\n' +
      '• GitHub: https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=hybrid_rea\n' +
      '• Live Gallery: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=hybrid_rea#rea-gallery\n' +
      '• Full Video: https://www.youtube.com/watch?v=BheSR9ANCRE',
  },
];

async function main() {
  const yt = new YouTubeAdapter();
  const ch = await yt.execute('channel-inspect', {});
  const channelId = ch.channel.id;
  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();

  const ytUploaded = [];
  for (const s of SHORTS) {
    const buf = await readFile(s.filePath);
    const st = await stat(s.filePath);
    const sha256 = createHash('sha256').update(buf).digest('hex');

    const up = await yt.execute('video-upload', {
      filePath: s.filePath,
      title: s.title,
      description: s.description,
      tags: s.tags,
      categoryId: '28',
      privacyStatus: 'public',
      defaultLanguage: 'en',
      fileSha256: sha256,
      fileSize: st.size,
    });

    await fetch('https://www.googleapis.com/youtube/v3/commentThreads?part=snippet', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        snippet: {
          channelId,
          videoId: up.videoId,
          topLevelComment: { snippet: { textOriginal: s.comment } },
        },
      }),
    });

    ytUploaded.push({ title: s.title, videoId: up.videoId, videoUrl: up.videoUrl });
  }

  // Publish Week-4 Build-in-Public Update to LinkedIn
  const li = new LinkedInAdapter();
  const liImg = await li.uploadImage({
    filePath: 'C:/Users/win10/Documents/antigravity-remotion-skills/out/playbook_thumbs/BheSR9ANCRE_code_to_video.png',
    altText: 'Remotion-For-Antigravity & AgentForge Build-in-Public Architecture Comparison',
  });
  const liPost = await li.publishPost({
    commentary:
      'Build-in-Public Engineering Sprint (@HamzaShaikhAI — Systems & Local-First AI Engineer):\n\n' +
      'We just audited our entire open-source ecosystem and shipped 4 concrete upgrades across the stack:\n\n' +
      '1. Remotion-For-Antigravity (REA): Added a raw RGB 1.5s pixel-delta QA gate (fails any Short >3.0s static or <75% vertical fill), phonetic TTS lexicon (so domains/acronyms like D3D12 & hamzashaikhai.com never get garbled), and <OffthreadVideo> live screen capture compositing.\n' +
      '2. AgentForge MCP Firewall: 5-tier cryptographic gates & Windows DPAPI vault verified across 508 passing tests.\n' +
      '3. KeplerBridge: Added an interactive GT 740 -> GTX 780 Ti benchmark matrix & shader cache latency explorer (~1.12ms cold -> 0.03ms warm).\n' +
      '4. Consolidated canonical SEO cleanly into https://hamzashaikhai.com/?utm_source=linkedin&utm_medium=post&utm_campaign=build_in_public\n\n' +
      'All four codebases (KeplerBridge, AgentForge, Remotion-For-Antigravity, notion-block-engine) now include 3-command quickstarts and live architecture GIFs on GitHub.\n\n' +
      '#SystemsEngineering #OpenSource #ModelContextProtocol #React #DirectX12 #AIAgents #BuildInPublic',
    imageUrn: liImg.imageUrn,
    imageAltText: 'Code vs Diffusion Slop Architecture Comparison',
    visibility: 'PUBLIC',
  });

  const out = { ytUploaded, linkedin: { postUrn: liPost.postUrn, postUrl: liPost.postUrl, httpStatus: liPost.httpStatus } };
  console.log(JSON.stringify(out, null, 2));
  await appendFile('C:/Users/win10/develop/social-drafts/automation.log', `[${new Date().toISOString()}] HYBRID SHORTS & LINKEDIN PUBLISHED: ${JSON.stringify(out)}\n`, 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
