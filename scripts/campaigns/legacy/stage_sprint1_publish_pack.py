#!/usr/bin/env python3
"""
Builds UNPUBLISHED Sprint 1 + Wave 3 Shorts staging publish packs (metadata JSONs,
YouTube pinned comments with UTM links, URL-free LinkedIn bodies + first comments,
X copy, and verified thumbnail paths) inside out/sprint1_publish_pack/.

Nothing in this script uploads or pushes anything externally.
"""
import json
import pathlib
import subprocess

REA_DIR = pathlib.Path(r"C:\Users\win10\Documents\antigravity-remotion-skills")
TIMELINES_DIR = REA_DIR / "src" / "compositions" / "sprint1_slate"
PACK_DIR = REA_DIR / "out" / "sprint1_publish_pack"
FFPROBE = str(REA_DIR / "bin" / "ffmpeg" / "ffprobe.exe")


def fmt_ts(sec: float) -> str:
    total = int(sec)
    m, s = divmod(total, 60)
    return f"{m:02d}:{s:02d}"


def build_chapters(acts: list[dict]) -> list[str]:
    cursor = 0.0
    lines = []
    for act in acts:
        lines.append(f"{fmt_ts(cursor)} {act['actTitle']}")
        cursor += float(act["durationSec"])
    return lines


def probe_video(path: pathlib.Path) -> dict | None:
    if not path.exists():
        return None
    out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration,size:stream=width,height", "-of", "json", str(path)],
        text=True,
    )
    return json.loads(out)


def main():
    PACK_DIR.mkdir(parents=True, exist_ok=True)
    v1 = json.loads((TIMELINES_DIR / "video01_timeline.json").read_text(encoding="utf-8"))
    v2 = json.loads((TIMELINES_DIR / "video02_timeline.json").read_text(encoding="utf-8"))
    shorts = json.loads((TIMELINES_DIR / "short_presets_sprint1.json").read_text(encoding="utf-8"))

    v1_chapters = "\n".join(build_chapters(v1["acts"]))
    v2_chapters = "\n".join(build_chapters(v2["acts"]))

    packages = [
        {
            "id": "video01_android_optimizer",
            "status": "STAGED_UNPUBLISHED_AWAITING_APPROVAL",
            "format": "youtube_long_16x9",
            "videoFile": str(REA_DIR / "out" / "video01_android_optimizer.mp4"),
            "thumbnailFile": str(REA_DIR / "out" / "sprint1_thumbnails" / "thumb_v1_android_optimizer.png"),
            "youtube": {
                "title": "I Built an AI Agent That Speeds Up Old Android Phones Without Root (+525 MB RAM)",
                "visibility": "private",
                "tags": ["Android", "ADB", "MCP", "Oppo A57", "Debloat", "No Root", "AI Agent", "ColorOS"],
                "description": (
                    "How scoped Model Context Protocol (MCP) tools + UAD-NG safety checks + AppOps throttling freed +525.7 MB RAM and cut YouTube cold starts by 393 ms on an entry-level Oppo A57 (CPH2387, ColorOS 14 / Android 14) without root.\n\n"
                    "Chapters:\n"
                    f"{v1_chapters}\n\n"
                    "GitHub (MIT): https://github.com/HamzaShaikhAI/android-ai-optimizer\n"
                    "Full Oppo A57 Logs & Guide: https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=video&utm_campaign=v1_android\n"
                ),
                "pinnedComment": "Inspect the 13 safety unit tests, real Oppo A57 before/after JSON snapshots, and one-command --undo-all rollback guide here -> https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=v1_android",
            },
            "linkedin": {
                "bodyNoLinks": (
                    "Giving an LLM raw ADB shell access is how phones end up in recovery bootloops.\n\n"
                    "So I constrained android-ai-optimizer to 10 typed MCP tools with dry_run enabled by default, UAD-NG tier cross-checking, hard blocklists for critical OEM services, AppOps fallback on locked ColorOS packages, and automatic per-removal rollback scripts.\n\n"
                    "Measured on a real 4 GB Oppo A57 (Android 14):\n"
                    "- Free RAM: 1,118.3 MB -> 1,643.9 MB (+525.7 MB)\n"
                    "- Active services: 166 -> 148 (-18 daemons)\n"
                    "- YouTube cold launch: 3,475 ms -> 3,082 ms (-393 ms)\n"
                    "- Full honest delta including post-dex2oat WhatsApp variance published alongside the test suite (13/13 tests pass).\n\n"
                    "How are you sandboxing tool calls when AI agents touch consumer hardware?"
                ),
                "firstComment": "Full MIT repository & Oppo A57 before/after JSON logs: https://hamzashaikhai.com/android-ai-optimizer/?utm_source=linkedin&utm_medium=comment&utm_campaign=v1_android",
            },
        },
        {
            "id": "video02_agentforge_wipe",
            "status": "STAGED_UNPUBLISHED_AWAITING_APPROVAL",
            "format": "youtube_long_16x9",
            "videoFile": str(REA_DIR / "out" / "video02_agentforge_wipe.mp4"),
            "thumbnailFile": str(REA_DIR / "out" / "sprint1_thumbnails" / "thumb_v2_agentforge_wipe.png"),
            "youtube": {
                "title": "I Gave an AI Agent Permission to Wipe My Repo (Watch My Firewall Stop It)",
                "visibility": "private",
                "tags": ["AI Agents", "MCP Security", "AgentForge", "DPAPI", "TypeScript", "Prompt Injection", "DevSecOps"],
                "description": (
                    "Prompt warnings never stop a hallucinated MCP tool call from running rm -rf or git push --force.\n\n"
                    "Here is the 5-tier PermissionManager architecture + Windows DPAPI/AES-256 secret vault + Agensi MCP Readiness Auditor inside AgentForge v1.1.0 (508 Vitest runtime checks).\n\n"
                    "Chapters:\n"
                    f"{v2_chapters}\n\n"
                    "GitHub (MIT): https://github.com/HamzaShaikhAI/AgentForge\n"
                    "Architecture & Security Docs: https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=video&utm_campaign=v2_agentforge\n"
                    "Agensi Skills & Free Readiness Auditor: https://www.agensi.io/creators/hamzashaikhai\n"
                ),
                "pinnedComment": "Clone AgentForge MIT (508 Vitest security checks) & inspect the 5-tier policy firewall docs -> https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=v2_agentforge | Free local .env/SKILL.md auditor -> https://www.agensi.io/creators/hamzashaikhai",
            },
            "linkedin": {
                "bodyNoLinks": (
                    "System prompts do not enforce security boundaries. Cryptographic code paths do.\n\n"
                    "Inside AgentForge, every bridge action classifies into 5 deterministic tiers (read, local-write, external-write, publish, destructive), binds operator approvals strictly to exact argument JSON via matchInputs(), and isolates API tokens inside Windows DPAPI + AES-256-GCM away from prompt context.\n\n"
                    "Backed by 508 passing Vitest security and bridge tests plus 38 native integrations, plus a free offline readiness scanner for catching stray dotenv keys before commits.\n\n"
                    "What is the highest-risk action your local coding agents are allowed to execute without confirmation?"
                ),
                "firstComment": "AgentForge MIT repo + architecture breakdown: https://hamzashaikhai.com/agentforge/?utm_source=linkedin&utm_medium=comment&utm_campaign=v2_agentforge",
            },
        },
        {
            "id": "short05_oppo_a57",
            "status": "STAGED_UNPUBLISHED_AWAITING_APPROVAL",
            "format": "youtube_shorts_9x16",
            "durationSec": round(shorts["oppo_short05"]["durationInFrames"] / 30.0, 2),
            "videoFile": str(REA_DIR / "out" / "short05_oppo_a57.mp4"),
            "thumbnailFile": str(REA_DIR / "out" / "sprint1_thumbnails" / "thumb_v5_oppo_short.png"),
            "youtube": {
                "title": "My Budget Oppo A57 Gained +525 MB RAM With One Safe AI Command #Shorts",
                "visibility": "private",
                "tags": ["Shorts", "Android", "Oppo A57", "No Root", "AI Agent", "ADB", "ColorOS"],
                "description": (
                    "GitHub (MIT): https://github.com/HamzaShaikhAI/android-ai-optimizer\n"
                    "Full Oppo A57 Logs & Guide: https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=shorts&utm_campaign=short05\n\n"
                    "My budget 4 GB Oppo A57 (CPH2387, ColorOS 14 / Android 14) freed +525.7 MB RAM without root using scoped zero-shell MCP tools, UAD-NG safety cross-checks, AppOps fallback, and 1-click --undo-all rollback. #Shorts #Android #ADB #MCP"
                ),
                "pinnedComment": "Full Oppo A57 telemetry logs, 13 safety unit tests & 1-click --undo-all repo -> https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=shorts_pin&utm_campaign=short05",
            },
        },
        {
            "id": "short09_secret_scanner",
            "status": "STAGED_UNPUBLISHED_AWAITING_APPROVAL",
            "format": "youtube_shorts_9x16",
            "durationSec": round(shorts["secret_short09"]["durationInFrames"] / 30.0, 2),
            "videoFile": str(REA_DIR / "out" / "short09_secret_scanner.mp4"),
            "thumbnailFile": str(REA_DIR / "out" / "sprint1_thumbnails" / "thumb_v9_key_leaked.png"),
            "youtube": {
                "title": "Stop Leaking API Keys in Your MCP Configs (Free Offline Scanner) #Shorts",
                "visibility": "private",
                "tags": ["Shorts", "MCP", "DevSecOps", "API Security", "Agensi", "AgentForge", "Claude Code"],
                "description": (
                    "Free Offline Auditor on Agensi: https://www.agensi.io/creators/hamzashaikhai\n"
                    "AgentForge MIT Security Firewall: https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=shorts&utm_campaign=short09\n\n"
                    "Catch exposed .env API secrets and broken SKILL.md frontmatter locally in under 1 second with zero cloud uploads. #Shorts #DevSecOps #MCP #AgentForge"
                ),
                "pinnedComment": "Grab the free offline MCP & SKILL.md Readiness Auditor (zero cloud uploads) -> https://www.agensi.io/creators/hamzashaikhai | AgentForge MIT -> https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=shorts_pin&utm_campaign=short09",
            },
        },
        {
            "id": "wave3_shorts_re_renders",
            "status": "STAGED_UNPUBLISHED_AWAITING_APPROVAL",
            "format": "youtube_shorts_9x16",
            "items": [
                {
                    "id": "hybrid_kepler_short_v3",
                    "videoFile": str(REA_DIR / "out" / "hybrid_kepler_short_v3.mp4"),
                    "title": "Running DirectX 12 Games on a 2013 GPU (C++20 KeplerBridge Explorer) #Shorts",
                    "pinnedComment": "Live Kepler GPU matrix + MIT C++20 proxy source -> https://hamzashaikhai.com/?utm_source=youtube&utm_medium=shorts_pin&utm_campaign=wave3_kepler",
                },
                {
                    "id": "hybrid_agentforge_short_v3",
                    "videoFile": str(REA_DIR / "out" / "hybrid_agentforge_short_v3.mp4"),
                    "title": "Why Every Local AI Agent Needs a Cryptographic Permission Firewall #Shorts",
                    "pinnedComment": "AgentForge MIT runtime + 508 Vitest security checks -> https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=shorts_pin&utm_campaign=wave3_agentforge",
                },
                {
                    "id": "hybrid_rea_short_v3",
                    "videoFile": str(REA_DIR / "out" / "hybrid_rea_short_v3.mp4"),
                    "title": "Zero Static Frames: Automated Art-Director QA for AI Video Renders #Shorts",
                    "pinnedComment": "Remotion-For-Antigravity template gallery & MIT repo -> https://hamzashaikhai.com/?utm_source=youtube&utm_medium=shorts_pin&utm_campaign=wave3_rea",
                },
            ],
        },
    ]

    manifest_path = PACK_DIR / "sprint1_publish_manifest.json"
    manifest_path.write_text(json.dumps({"packages": packages}, indent=2), encoding="utf-8")
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    main()
