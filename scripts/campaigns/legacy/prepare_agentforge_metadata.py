#!/usr/bin/env python3
"""
Builds and prepares the YouTube upload metadata JSON + JPEG thumbnail (< 2MB YouTube limit)
and executes resumable upload via AgentForge YouTubeExecutor + GoogleOAuthService.
"""
import os
import json
from PIL import Image

ROOT = r"C:\Users\win10\Documents\antigravity-remotion-skills"
PNG_THUMB = os.path.join(ROOT, "out", "agentforge_master_thumbnail.png")
JPG_THUMB = os.path.join(ROOT, "out", "agentforge_master_thumbnail.jpg")
META_PATH = os.path.join(ROOT, "out", "agentforge_youtube_metadata.json")

# Convert thumbnail PNG to crisp <2MB JPEG required by YouTube Data API v3
img = Image.open(PNG_THUMB).convert("RGB")
img.save(JPG_THUMB, "JPEG", quality=93, optimize=True)
thumb_kb = os.path.getsize(JPG_THUMB) / 1024
print(f"Prepared YouTube JPEG thumbnail ({thumb_kb:.1f} KB): {JPG_THUMB}")

# Compute dynamic exact chapter timestamps from agentforge_timeline.json
with open(os.path.join(ROOT, "public", "agentforge_timeline.json"), "r", encoding="utf-8") as f:
    timeline = json.load(f)

seen = set()
chapter_lines = []
for s in timeline:
    if s["chapter"] not in seen:
        seen.add(s["chapter"])
        sec = s["startFrame"] / 30.0
        mm = int(sec // 60)
        ss = int(sec % 60)
        chapter_lines.append(f"{mm:02d}:{ss:02d} Chapter {s['chapter']}: {s['chapterTitle'].title()}")

chapters_text = "\n".join(chapter_lines)

title = "AgentForge Full Architecture: Zero-Trust MCP & Autonomous AI Runtime (38 Bridges, 508 Tests)"
description = f"""AgentForge (v1.1.0 Stable, MIT License) is an open-source, local-first capability runtime and Model Context Protocol (MCP) security harness built natively for Google Antigravity and autonomous AI coding agents.

Why connect LLMs to unbounded shells and plaintext .env keys? AgentForge isolates reasoning from side effects with 5-tier cryptographic permission gates, Windows DPAPI / AES-256-GCM vaults, RFC 8252 PKCE OAuth, a CapabilityTruthEngine, 38 built-in bridges, 56 curated MCP server presets, Web Manager 2.0, and Google Flow Pro media pipelines.

🔗 Official Links & Source Code:
• GitHub Repository (MIT): https://github.com/HamzaShaikhAI/AgentForge
• Official Documentation Portal: https://hamzashaikhai.com/agentforge/
• Research Hub & 3D Explorer: https://hamzashaikhai.github.io/
• Author & Systems Lab: Hamza Shaikh (@HamzaShaikhAI)

⏱️ Chapters:
{chapters_text}

🛠️ Key Technical Specifications Covered:
- Windows DPAPI (CryptProtectData via Stdin) & Cross-Platform AES-256-GCM Credential Vault
- Deterministic 5-Tier Permission Engine (read, local-write, external-write, publish, destructive)
- Cryptographic Input-Hash Bound Approvals + Forward-Linked SHA-256 Audit Chain
- Universal MCP Gateway (56 Curated Presets + Pre-Flight CapabilityTruthEngine)
- Custom BridgeBuilder + Static AST Security Analyzer + Isolated Vitest Sandbox (40 Suites / 508 Passing Tests)
- Web Manager 2.0 React 19 UI on localhost:9470 & Google Flow Studio Integration

💬 Drop a comment below telling us which MCP bridge or automated workflow you want a full step-by-step tutorial for next!

🌍 Engineering Focus Regions:
San Francisco, Seattle, New York, London, Berlin, Zurich, Tokyo, Singapore, Bengaluru, Dubai (DIFC), Karachi

#AgentForge #MCP #ModelContextProtocol #AIAgents #GoogleAntigravity #OpenSource #DevSecOps #TypeScript #SoftwareArchitecture #Automation"""

tags = [
    "AgentForge", "Model Context Protocol", "MCP server", "Google Antigravity",
    "AI agent security", "zero trust AI agents", "DPAPI credential vault",
    "autonomous coding agents", "MCP permission gate", "TypeScript AI runtime",
    "Google Flow Studio", "LangChain alternative", "AutoGen alternative",
    "HamzaShaikhAI", "open source AI tools", "DAG workflow automation"
]

metadata = {
    "title": title,
    "description": description,
    "tags": tags,
    "categoryId": "28",  # Science & Technology
    "privacyStatus": "public",
    "thumbnailPath": JPG_THUMB,
    "videoPath": os.path.join(ROOT, "out", "agentforge_master_documentary.mp4"),
}

with open(META_PATH, "w", encoding="utf-8") as f:
    json.dump(metadata, f, indent=2)
print(f"Saved SEO & GEO YouTube metadata -> {META_PATH}")
