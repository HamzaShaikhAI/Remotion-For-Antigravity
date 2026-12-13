import { readFile, appendFile } from 'node:fs/promises';
import { GoogleOAuthService } from 'file:///C:/Users/win10/Documents/AgentForge/dist/auth/google-oauth.js';

const CURRENT_JSON = 'C:/Users/win10/.gemini/antigravity/brain/29d5ca18-d502-4dd5-a0e1-3b92048c7f1a/scratch/yt_current_videos.json';
const THUMB_DIR = 'C:/Users/win10/Documents/antigravity-remotion-skills/out/playbook_thumbs';

const UPDATES = {
  ldXiVQivh6I: {
    newTitle: 'I Forced a 12-Year-Old GT 740 to Run DirectX 12 Games (Open Source)',
    line1Prefix:
      '⚡ Open-Source KeplerBridge Repo & Releases: https://github.com/HamzaShaikhAI/KeplerBridge?utm_source=youtube&utm_medium=video&utm_campaign=keplerbridge_gt740\n' +
      '🌐 Live GPU Benchmark Explorer & Setup Guide: https://hamzashaikhai.com/keplerbridge/?utm_source=youtube&utm_medium=video&utm_campaign=keplerbridge_gt740#benchmark-explorer\n\n',
    thumbFile: `${THUMB_DIR}/ldXiVQivh6I_dx12_gt740.png`,
    comment:
      '⚡ Download KeplerBridge v0.5.0-rc1 & read the full DXIL-to-DXBC guide:\n' +
      '• GitHub Repo (MIT): https://github.com/HamzaShaikhAI/KeplerBridge?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=keplerbridge_gt740\n' +
      '• Interactive GPU Benchmark Lookup: https://hamzashaikhai.com/keplerbridge/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=keplerbridge_gt740#benchmark-explorer\n\n' +
      '📌 Quick Install (3 steps):\n' +
      '1) Download KeplerBridge-0.5.0-rc1-Windows-x64.zip from Releases\n' +
      '2) Drop d3d12.dll + kepler_bridge.ini beside your game .exe\n' +
      '3) Note for Palworld (UE 5.1): use native -dx11 launch option for 30-45 FPS\n\n' +
      '💬 Which Kepler card (GT 740, GTX 750 Ti, GTX 770, GTX 780 Ti) and which DX12 game should I benchmark next?',
  },
  BheSR9ANCRE: {
    newTitle: 'I Replaced After Effects with an AI React Video Compiler (Open Source)',
    line1Prefix:
      '⚡ Open-Source Remotion-For-Antigravity (REA) Repo: https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=video&utm_campaign=rea_compiler\n' +
      '🌐 1-Click REA Template Gallery & Docs: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=video&utm_campaign=rea_compiler#rea-gallery\n\n',
    thumbFile: `${THUMB_DIR}/BheSR9ANCRE_code_to_video.png`,
    comment:
      '⚡ Try the open-source React video compiler yourself in 3 commands:\n' +
      '• GitHub Repo (MIT): https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=rea_compiler\n' +
      '• Interactive 1-Click Template Gallery: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=rea_compiler#rea-gallery\n\n' +
      'git clone https://github.com/HamzaShaikhAI/Remotion-For-Antigravity.git\n' +
      'cd Remotion-For-Antigravity && npm install\n' +
      'node bin/rea-cli.js preview\n\n' +
      '💬 What React component or automated developer demo do you want compiled next?',
  },
  DxHQIwWyVzg: {
    newTitle: 'How to Stop AI Agents from Deleting Your Repo (Local MCP Firewall)',
    line1Prefix:
      '⚡ Open-Source AgentForge Firewall & 52 MCP Presets: https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=video&utm_campaign=agentforge_firewall\n' +
      '🌐 Zero-Trust Docs & Security Architecture: https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=video&utm_campaign=agentforge_firewall\n\n',
    thumbFile: `${THUMB_DIR}/DxHQIwWyVzg_stop_rogue_ai.png`,
    comment:
      '🛡️ Lock down your autonomous coding agents locally in 3 commands:\n' +
      '• GitHub Repo (MIT, 508 Passing Tests): https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=agentforge_firewall\n' +
      '• Security Architecture & Docs: https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=agentforge_firewall\n\n' +
      'git clone https://github.com/HamzaShaikhAI/AgentForge.git\n' +
      'cd AgentForge && npm install && npm run build\n' +
      'npx vitest run\n\n' +
      '💬 Which MCP server or destructive shell command do you want gated behind cryptographic approvals first?',
  },
  b3c44DxPENY: {
    newTitle: 'Why Big AI Models Are Losing Coding Benchmarks (4x Faster Model) #Shorts',
    line1Prefix:
      '⚡ Route Multi-Tier Agents in AgentForge (Open Source): https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=shorts&utm_campaign=gemini4_neon\n' +
      '🌐 Full Benchmark & Routing Breakdown: https://hamzashaikhai.com/blog/gemini-4-hydrogen-sub-millisecond-edge-agents/?utm_source=youtube&utm_medium=shorts&utm_campaign=gemini4_neon\n\n',
    thumbFile: `${THUMB_DIR}/b3c44DxPENY_4x_faster.png`,
    comment:
      '⚡ Full open-source multi-model router + edge triage benchmarks:\n' +
      '• GitHub: https://github.com/HamzaShaikhAI/AgentForge?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=gemini4_neon\n' +
      '• Technical Write-Up: https://hamzashaikhai.com/blog/gemini-4-hydrogen-sub-millisecond-edge-agents/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=gemini4_neon',
  },
  'MYL_TUff-3g': {
    newTitle: null, // keep existing title; prepend Line-1 UTM links + add comment
    line1Prefix:
      '⚡ Open-Source Remotion-For-Antigravity (REA) Engine: https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=video&utm_campaign=video_as_pure_code\n' +
      '🌐 1-Click Template Gallery & Interactive Docs: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=video&utm_campaign=video_as_pure_code#rea-gallery\n\n',
    thumbFile: null,
    comment:
      '🎬 Clone the autonomous React video compiler shown in this video:\n' +
      '• GitHub: https://github.com/HamzaShaikhAI/Remotion-For-Antigravity?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=video_as_pure_code\n' +
      '• Live Gallery: https://hamzashaikhai.com/remotion/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=video_as_pure_code#rea-gallery\n\n' +
      'Say "I want the REA pipeline" below with the project you want to demo in React!',
  },
};

async function main() {
  const oauth = new GoogleOAuthService();
  const token = await oauth.getValidAccessToken();
  const currentItems = JSON.parse(await readFile(CURRENT_JSON, 'utf8'));
  const results = [];

  for (const item of currentItems) {
    const id = item.id;
    const cfg = UPDATES[id];
    if (!cfg) continue;

    const existingDesc = item.snippet.description || '';
    const cleanedDesc = existingDesc.startsWith('⚡ Open-Source') || existingDesc.startsWith('⚡ Route Multi-Tier')
      ? existingDesc
      : cfg.line1Prefix + existingDesc.replace(/https:\/\/hamzashaikhai\.github\.io\/?/g, 'https://hamzashaikhai.com/');

    const snippet = {
      title: cfg.newTitle || item.snippet.title,
      description: cleanedDesc,
      tags: Array.from(new Set([...(item.snippet.tags || []), 'HamzaShaikhAI', 'OpenSource'])).slice(0, 30),
      categoryId: item.snippet.categoryId || '28',
      defaultLanguage: item.snippet.defaultLanguage || 'en',
    };

    const updResp = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, snippet }),
    });
    const updData = await updResp.json();
    const updOk = updResp.ok;

    let thumbOk = null;
    if (cfg.thumbFile) {
      const thumbBuf = await readFile(cfg.thumbFile);
      const tResp = await fetch(
        `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(id)}&uploadType=media`,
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
      thumbOk = tResp.ok ? 'OK' : `HTTP ${tResp.status}: ${await tResp.text()}`;
    }

    // Check if @HamzaShaikhAI already commented to avoid duplicates
    const existingThreads = await fetch(
      `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(id)}&maxResults=20`,
      { headers: { Authorization: `Bearer ${token}` } }
    ).then((r) => r.json());
    const alreadyCommented = (existingThreads.items || []).some(
      (th) => th.snippet?.topLevelComment?.snippet?.authorChannelId?.value === item.snippet.channelId &&
              (th.snippet?.topLevelComment?.snippet?.textOriginal || '').includes('utm_source=youtube')
    );

    let commentStatus = 'already_exists';
    if (!alreadyCommented) {
      const cResp = await fetch('https://www.googleapis.com/youtube/v3/commentThreads?part=snippet', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          snippet: {
            channelId: item.snippet.channelId,
            videoId: id,
            topLevelComment: { snippet: { textOriginal: cfg.comment } },
          },
        }),
      });
      commentStatus = cResp.ok ? 'posted' : `HTTP ${cResp.status}: ${await cResp.text()}`;
    }

    results.push({
      id,
      titleUpdated: updOk ? updData.snippet?.title : `ERR ${updResp.status}: ${JSON.stringify(updData)}`,
      thumbOk,
      commentStatus,
    });
  }

  console.log(JSON.stringify(results, null, 2));
  await appendFile('C:/Users/win10/develop/social-drafts/automation.log', `[${new Date().toISOString()}] YOUTUBE PLAYBOOK REPACKAGE: ${JSON.stringify(results)}\n`, 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
