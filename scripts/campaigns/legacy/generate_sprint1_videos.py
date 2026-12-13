#!/usr/bin/env python3
"""
Synthesizes Vox-validated, phonetically rewritten voiceovers + 3s smoke checks
via `node bin/rea-cli.js voice --validate`, probes exact durations via Gyan ffprobe,
and emits frame-accurate JSON timelines for Video #1, Video #2, Short #5, and Short #9.
"""
import json
import math
import pathlib
import subprocess
import sys

REA_DIR = pathlib.Path(r"C:\Users\win10\Documents\antigravity-remotion-skills")
FFPROBE = str(REA_DIR / "bin" / "ffmpeg" / "ffprobe.exe")
OUT_JSON_DIR = REA_DIR / "src" / "compositions" / "sprint1_slate"
OUT_JSON_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_BASE = REA_DIR / "public" / "audio" / "sprint1"
AUDIO_BASE.mkdir(parents=True, exist_ok=True)

FPS = 30


def synth_and_probe(text: str, rel_audio_path: str, voice: str = "en-US-AndrewNeural") -> tuple[float, int]:
    abs_audio = REA_DIR / "public" / rel_audio_path
    abs_audio.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["node", "bin/rea-cli.js", "voice", text, str(pathlib.Path("public") / rel_audio_path), f"--voice={voice}", "--validate"]
    res = subprocess.run(cmd, cwd=str(REA_DIR), capture_output=True, text=True)
    if res.returncode != 0:
        print(f"VOICE FAIL ({rel_audio_path}):\n{res.stdout}\n{res.stderr}", file=sys.stderr)
        sys.exit(res.returncode)
    dur_str = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(abs_audio)],
        text=True
    ).strip()
    dur = float(dur_str)
    frames = math.ceil(dur * FPS)
    print(f"  OK {rel_audio_path}: {dur:.2f}s ({frames}f)")
    return dur, frames


def build_doc_timeline(spec: dict) -> dict:
    acts_meta = spec["acts"]
    themes = spec["themes"]
    shots_out = []
    global_cursor = 0
    act_frames: dict[int, int] = {}

    print(f"\n=== Building Documentary Audio & Timeline: {spec['videoId']} ===")
    for idx, sh in enumerate(spec["shots"], 1):
        rel_audio = f"audio/sprint1/{spec['audioFolder']}/shot_{idx:02d}.mp3"
        dur, vframes = synth_and_probe(sh["narration"], rel_audio)
        pre_roll = 6
        post_roll = 8
        total_f = pre_roll + vframes + post_roll
        act_num = sh["act"]
        act_id, act_title = acts_meta[act_num]
        act_start = act_frames.get(act_num, 0)
        act_frames[act_num] = act_start + total_f

        shots_out.append({
            "id": idx,
            "act": act_num,
            "actId": act_id,
            "actTitle": act_title,
            "title": sh["title"],
            "visualType": sh["visualType"],
            **({"clip": sh["clip"]} if sh.get("clip") else {}),
            **({"image": sh["image"]} if sh.get("image") else {}),
            **({"codeBadge": sh["codeBadge"]} if sh.get("codeBadge") else {}),
            "hudLabel": sh["hudLabel"],
            "calloutTitle": sh["calloutTitle"],
            "calloutSub": sh["calloutSub"],
            **({"metrics": sh["metrics"]} if sh.get("metrics") else {}),
            **({"steps": sh["steps"]} if sh.get("steps") else {}),
            "narration": sh["narration"],
            "audioFile": rel_audio,
            "audioDurationSec": round(dur, 3),
            "voiceFrames": vframes,
            "preRollFrames": pre_roll,
            "postRollFrames": post_roll,
            "durationFrames": total_f,
            "globalStartFrame": global_cursor,
            "globalEndFrame": global_cursor + total_f,
            "actStartFrame": act_start,
            "actEndFrame": act_start + total_f,
        })
        global_cursor += total_f

    acts_summary = [
        {
            "act": act_num,
            "actId": acts_meta[act_num][0],
            "actTitle": acts_meta[act_num][1],
            "durationFrames": act_frames[act_num],
            "durationSec": round(act_frames[act_num] / FPS, 2),
        }
        for act_num in sorted(acts_meta.keys())
    ]

    return {
        "videoId": spec["videoId"],
        "brandTag": spec["brandTag"],
        "repoSlug": spec["repoSlug"],
        "siteUrl": spec["siteUrl"],
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalFrames": global_cursor,
        "totalSeconds": round(global_cursor / FPS, 2),
        "musicTrack": "audio/music_library/minimal_tech_pulse_125bpm.wav",
        "themes": themes,
        "acts": acts_summary,
        "shots": shots_out,
    }


VIDEO01_SPEC = {
    "videoId": "Video01AndroidOptimizer",
    "audioFolder": "v1_android",
    "brandTag": "ANDROID AI OPTIMIZER",
    "repoSlug": "github.com/HamzaShaikhAI/android-ai-optimizer",
    "siteUrl": "https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=video&utm_campaign=v1_android",
    "acts": {
        1: ("V1Act1Bottleneck", "Act 1: Why Budget Android Phones Lag Without Root"),
        2: ("V1Act2ScopedMCP", "Act 2: Scoped Zero-Shell MCP Server Architecture"),
        3: ("V1Act3BootloopShield", "Act 3: UAD-NG Cross-Check & Hard Bootloop Shield"),
        4: ("V1Act4OppoBenchmarks", "Act 4: Verified Oppo A57 Before & After Telemetry"),
        5: ("V1Act5TermuxQuickstart", "Act 5: Termux + Shizuku & One-Click Rollback CTA"),
    },
    "themes": {
        1: {"bg": "#060B16", "grid": "rgba(56, 189, 248, 0.08)", "cardBg": "#0D1526", "cardBorder": "#1E3A5F", "accent": "#38BDF8", "accentAlt": "#34D399"},
        2: {"bg": "#061214", "grid": "rgba(16, 185, 129, 0.08)", "cardBg": "#0B1D20", "cardBorder": "#164E46", "accent": "#10B981", "accentAlt": "#38BDF8"},
        3: {"bg": "#120A0E", "grid": "rgba(245, 158, 11, 0.08)", "cardBg": "#1B1016", "cardBorder": "#78350F", "accent": "#F59E0B", "accentAlt": "#EF4444"},
        4: {"bg": "#070E19", "grid": "rgba(56, 189, 248, 0.08)", "cardBg": "#0E1729", "cardBorder": "#1D4ED8", "accent": "#38BDF8", "accentAlt": "#FACC15"},
        5: {"bg": "#070D17", "grid": "rgba(52, 211, 153, 0.08)", "cardBg": "#0D1926", "cardBorder": "#065F46", "accent": "#34D399", "accentAlt": "#38BDF8"},
    },
    "shots": [
        {
            "act": 1, "title": "Oppo A57 Cold Start Bottleneck", "visualType": "video-hero",
            "image": "assets/sprint1/plate_android_studio.png",
            "codeBadge": "OPPO CPH2387 // ANDROID 14 (SDK 34)",
            "hudLabel": "COLD OPEN · REAL DEVICE LOGS",
            "calloutTitle": "525.7 MB Freed Without Root",
            "calloutSub": "An entry-level Oppo A57 lost nearly three-quarters of free memory to hidden OEM daemons before scoped optimization.",
            "metrics": [
                {"label": "FREE RAM DELTA", "value": "1,118.3 MB -> 1,643.9 MB", "delta": "+525.7 MB", "color": "#34D399"},
                {"label": "YOUTUBE COLD START", "value": "3,475 ms -> 3,082 ms", "delta": "-393 ms", "color": "#38BDF8"},
            ],
            "narration": "A four gigabyte Oppo A57 freed over five hundred twenty five megabytes of memory without rooting the phone. YouTube cold starts dropped by three hundred ninety three milliseconds right after safely pruning hidden OEM background services."
        },
        {
            "act": 1, "title": "Why Generic Phone Boosters Fail", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_android_opt_proof_1080p.mp4",
            "codeBadge": "python -m unittest discover -s tests",
            "hudLabel": "PROBLEM · BLIND BACKGROUND KILLERS",
            "calloutTitle": "Task Killers Fight Android Memory",
            "calloutSub": "Store cleaner apps flush active app caches only for OEM wakeups like com.heytap.mcs to respawn within seconds.",
            "metrics": [
                {"label": "BEFORE WAKEUPS", "value": "com.heytap.mcs Alarms", "delta": "2,307 HITS", "color": "#EF4444"},
                {"label": "FACEBOOK UPDATER", "value": "Background CPU Drain", "delta": "7m 30s CPU", "color": "#F59E0B"},
            ],
            "narration": "Generic phone booster apps only kill foreground caches without touching what wakes the processor up. On our Oppo A57 trace, system services fired over two thousand background alarms alongside seven minutes of updater wakeups."
        },
        {
            "act": 1, "title": "Risk of Unbounded AI Shell Access", "visualType": "split-proof",
            "clip": "clips/sprint1/mobile_android_opt_430x932.mp4",
            "codeBadge": "hamzashaikhai.com/android-ai-optimizer/",
            "hudLabel": "ZERO-TRUST · WHY NO RAW SHELL",
            "calloutTitle": "Never Give LLMs Raw ADB Shell",
            "calloutSub": "Unconstrained adb shell commands can delete critical vendor daemons and brick non-rooted partitions into recovery loops.",
            "steps": ["No arbitrary shell string execution", "Every mutating call defaults to dry_run", "Every removal logs an exact undo command"],
            "narration": "Giving an autonomous coding agent raw ADB shell access is just as reckless. One wrong system package name on ColorOS or HyperOS can force an immediate recovery bootloop with zero built-in undo path."
        },
        {
            "act": 2, "title": "Ten Scoped MCP Tools Over Stdio", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_android_opt_proof_1080p.mp4",
            "codeBadge": "mcp_server/server.py (Zero External Deps)",
            "hudLabel": "ARCHITECTURE · JSON-RPC 2.0 STDIO",
            "calloutTitle": "Ten Strict Typed Tools Only",
            "calloutSub": "Built strictly on Python 3.10 standard library modules with schema validation, package cross-checks, and zero network telemetry.",
            "steps": ["audit_device & check_packages read state first", "backup_packages exports pre-flight package snapshot", "debloat_packages requires dry_run=false confirmation"],
            "narration": "Instead of raw shell prompts, Android AI Optimizer exposes ten typed tools over standard Python JSON-RPC. The AI agent inspects active wakeups, validates every package ID, and previews changes in dry run before touching Android."
        },
        {
            "act": 2, "title": "Pre-Flight Snapshot & Audit Contract", "visualType": "metric-board",
            "clip": "clips/sprint1/desktop_site_android_opt_1080p.mp4",
            "codeBadge": "logs/device_audit_20261125T174024+0000.json",
            "hudLabel": "STAGE 1 · AUDIT BEFORE WRITE",
            "calloutTitle": "Measure Memory & Wakeups First",
            "calloutSub": "Before any tweak, audit scripts capture exact PSS memory, service count, storage, and cold start timings via am start -W.",
            "metrics": [
                {"label": "ACTIVE SERVICE RECORDS", "value": "166 Running Daemons", "delta": "BASELINE", "color": "#38BDF8"},
                {"label": "USER-0 REMOVALS", "value": "36 / 37 Safe Targets", "delta": "DRY RUN FIRST", "color": "#34D399"},
            ],
            "narration": "Every session opens by writing a timestamped device baseline JSON file. We record total running service records, top memory processes, and repeated cold launch latency across real apps before proposing a single removal."
        },
        {
            "act": 3, "title": "UAD-NG Cross-Check & Hard Blocklist", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_android_opt_proof_1080p.mp4",
            "codeBadge": "safety/hard_blocklist.json + uad_lists.json",
            "hudLabel": "GUARDRAILS · BOOTLOOP SHIELD",
            "calloutTitle": "Blocked Danger Tiers & Sensitive Apps",
            "calloutSub": "Offline hard blocklists reject com.miui.securitycenter and UAD-NG Expert packages before any ADB uninstall executes.",
            "metrics": [
                {"label": "SECURITY CENTER", "value": "com.miui.securitycenter", "delta": "HARD BLOCKED", "color": "#EF4444"},
                {"label": "SENSITIVE FILTER", "value": "WhatsApp / UPI / Dialer", "delta": "SKIPPED AUTO", "color": "#F59E0B"},
            ],
            "narration": "Next, a deterministic safety gate filters candidates against the UAD-NG database and local blocklists. Critical OEM security packages, messaging apps, banking tools, and Expert tier components stay locked unless overridden manually."
        },
        {
            "act": 3, "title": "AppOps Fallback on Protected OEM Services", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_site_android_opt_1080p.mp4",
            "codeBadge": "scripts/tune_performance.py (AppOps Mode)",
            "hudLabel": "OEM COMPATIBILITY · NO INTERNAL ERROR",
            "calloutTitle": "Throttle What ColorOS Locks Down",
            "calloutSub": "When com.oplus vendor packages refuse user-zero uninstall, Optimizer pivots cleanly to AppOps standby throttling instead of crashing.",
            "steps": ["Detect DELETE_FAILED_INTERNAL_ERROR safely", "Apply standby restricted bucket + RUN_ANY_IN_BACKGROUND deny", "Record previous AppOps mode inside rollback_log.json"],
            "narration": "On ColorOS fourteen, certain vendor packages reject user zero removal completely. Rather than failing hard, the pipeline pivots to AppOps standby restrictions and records the prior permission flag so nothing breaks."
        },
        {
            "act": 4, "title": "Verified System Resource Impact", "visualType": "metric-board",
            "clip": "clips/sprint1/desktop_android_opt_proof_1080p.mp4",
            "codeBadge": "logs/optimization_report.md (Oppo A57)",
            "hudLabel": "VERIFIED TELEMETRY · BEFORE VS AFTER",
            "calloutTitle": "47% More Free RAM Measured",
            "calloutSub": "Verified JSON snapshots confirm free memory climbed from 1,118 MB to 1,643 MB while background services dropped by 18.",
            "metrics": [
                {"label": "FREE MEMORY GAIN", "value": "1,118.3 -> 1,643.9 MB", "delta": "+525.7 MB", "color": "#34D399"},
                {"label": "ACTIVE SERVICES", "value": "166 -> 148 Daemons", "delta": "-18 REMOVED", "color": "#38BDF8"},
            ],
            "narration": "Comparing before and after snapshots on our Oppo A57 shows free memory jumping over five hundred twenty five megabytes, used RAM falling by one hundred twenty six megabytes, and eighteen active background daemons eliminated."
        },
        {
            "act": 4, "title": "Cold Launch Timings & Honest Caveats", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_site_android_opt_1080p.mp4",
            "codeBadge": "am start -W TotalTime Comparison",
            "hudLabel": "HONEST BENCHMARKS · ZERO CHERRY-PICKING",
            "calloutTitle": "Faster Launches With Real Variance",
            "calloutSub": "YouTube sped up by 393 ms and Instagram by 103 ms, while WhatsApp fluctuated immediately after partial dex2oat compilation.",
            "metrics": [
                {"label": "YOUTUBE COLD START", "value": "3,475 ms -> 3,082 ms", "delta": "-393 ms", "color": "#34D399"},
                {"label": "WHATSAPP IMMEDIATE", "value": "3,325 ms -> 3,928 ms", "delta": "POST-DEX2OAT", "color": "#F59E0B"},
            ],
            "narration": "We publish the complete numbers, including cold start trade-offs. YouTube launched three hundred ninety three milliseconds faster and Instagram trimmed one hundred three milliseconds, whereas WhatsApp measured slower right after dex2oat re-compilation."
        },
        {
            "act": 5, "title": "SDK-Aware Tuning + Termux & Shizuku", "visualType": "split-proof",
            "clip": "clips/sprint1/mobile_android_opt_430x932.mp4",
            "codeBadge": "scripts/restore_package.py --undo-all",
            "hudLabel": "PORTABLE & REVERSIBLE · ANDROID 9 TO 15",
            "calloutTitle": "Run From PC or Inside Termux",
            "calloutSub": "Works over USB, Android 11+ Wireless ADB, or PC-less via Termux plus Shizuku—and one restore script undoes every change.",
            "steps": ["Wired USB or Wireless ADB debugging", "On-device Termux + Shizuku execution without a laptop", "restore_package.py --undo-all reverts packages & AppOps"],
            "narration": "You do not even need a PC to run the audit. Android AI Optimizer adapts automatically across Android nine through fifteen, runs directly inside Termux via Shizuku, and reverses every package or setting in one rollback command."
        },
        {
            "act": 5, "title": "Clone & Verify on GitHub", "visualType": "outro-cta",
            "image": "assets/sprint1/plate_android_studio.png",
            "hudLabel": "MIT OPEN SOURCE · GLAMA INDEXED",
            "calloutTitle": "Android AI Optimizer on GitHub",
            "calloutSub": "Inspect the 13 safety unit tests, real Oppo A57 logs, and setup guide at hamzashaikhai.com/android-ai-optimizer.",
            "narration": "Clone Android AI Optimizer from GitHub, inspect all thirteen unit tests locally, and review the full Oppo A57 logs on hamzashaikhai.com. Remember to always preview with dry run before modifying any device."
        },
    ],
}

VIDEO02_SPEC = {
    "videoId": "Video02AgentForgeWipe",
    "audioFolder": "v2_agentforge",
    "brandTag": "AGENTFORGE FIREWALL",
    "repoSlug": "github.com/HamzaShaikhAI/AgentForge",
    "siteUrl": "https://hamzashaikhai.com/agentforge/?utm_source=youtube&utm_medium=video&utm_campaign=v2_agentforge",
    "acts": {
        1: ("V2Act1Threat", "Act 1: Stopping Rogue Agent Repo Wipes Live"),
        2: ("V2Act2PermissionTiers", "Act 2: Five-Tier Cryptographic Policy Engine"),
        3: ("V2Act3VaultIsolation", "Act 3: Windows DPAPI & AES-256 Secret Isolation"),
        4: ("V2Act4LiveGate", "Act 4: Live Manager Gate, 508 Tests & Agensi Skills"),
        5: ("V2Act5PreFlightOutro", "Act 5: Input-Bound Approvals & Open-Source Stack"),
    },
    "themes": {
        1: {"bg": "#12080A", "grid": "rgba(239, 68, 68, 0.08)", "cardBg": "#1C0D12", "cardBorder": "#7F1D1D", "accent": "#EF4444", "accentAlt": "#F59E0B"},
        2: {"bg": "#0B101B", "grid": "rgba(245, 158, 11, 0.08)", "cardBg": "#141B29", "cardBorder": "#78350F", "accent": "#F59E0B", "accentAlt": "#38BDF8"},
        3: {"bg": "#061114", "grid": "rgba(56, 189, 248, 0.08)", "cardBg": "#0C1A20", "cardBorder": "#155E75", "accent": "#38BDF8", "accentAlt": "#34D399"},
        4: {"bg": "#081210", "grid": "rgba(52, 211, 153, 0.08)", "cardBg": "#0D1E19", "cardBorder": "#065F46", "accent": "#34D399", "accentAlt": "#FACC15"},
        5: {"bg": "#080D16", "grid": "rgba(56, 189, 248, 0.08)", "cardBg": "#0F172A", "cardBorder": "#1E3A5F", "accent": "#38BDF8", "accentAlt": "#F59E0B"},
    },
    "shots": [
        {
            "act": 1, "title": "Halting Destructive Agent Commands", "visualType": "video-hero",
            "image": "assets/sprint1/plate_firewall_shield.png",
            "codeBadge": "AgentForge v1.1.0 // MCP Permission Firewall",
            "hudLabel": "COLD OPEN · ZERO-TRUST RUNTIME",
            "calloutTitle": "AI Agents Love Force Pushing",
            "calloutSub": "Prompt instructions alone never stop a hallucinated tool call—AgentForge intercepts destructive actions before execution.",
            "metrics": [
                {"label": "DESTRUCTIVE GATE", "value": "rm -rf / git push --force", "delta": "BLOCKED", "color": "#EF4444"},
                {"label": "TEST SUITE COVERAGE", "value": "Vitest Runtime Guard", "delta": "508 PASSING", "color": "#34D399"},
            ],
            "narration": "Prompt engineering cannot stop an autonomous coding agent from running rm -rf or force pushing over your main branch. Today we look at how AgentForge blocks destructive MCP tool calls cryptographically before they touch disk."
        },
        {
            "act": 1, "title": "PermissionManager Intercepts Delete-All", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_agentforge_firewall_1080p.mp4",
            "codeBadge": "npx vitest run src/permissions.test.ts",
            "hudLabel": "LIVE TEST PROOF · src/permissions.ts",
            "calloutTitle": "Allowed: False Until Approved",
            "calloutSub": "Calling delete-all returns requiresApproval: true and refuses execution unless an explicit matching approval record exists.",
            "metrics": [
                {"label": "READ & LOCAL-WRITE", "value": "Permitted by Policy", "delta": "ALLOWED", "color": "#34D399"},
                {"label": "EXTERNAL / DESTRUCTIVE", "value": "Blocked Without Match", "delta": "HALTS RUN", "color": "#EF4444"},
            ],
            "narration": "Watch what happens inside PermissionManager when an unapproved agent invokes delete-all. Local reads proceed smoothly, but any external write, publish action, or destructive trigger freezes cleanly with explicit rejection."
        },
        {
            "act": 2, "title": "Five-Tier Policy Enforcement Model", "visualType": "metric-board",
            "clip": "clips/ai_agent_demo/real_agentforge_manager.mp4",
            "codeBadge": "src/permissions.ts :: PERMISSION_HIERARCHY",
            "hudLabel": "POLICY TIERS · READ TO DESTRUCTIVE",
            "calloutTitle": "Five Deterministic Trust Levels",
            "calloutSub": "Every bridge declares explicit capability tiers: read, local-write, external-write, publish, and destructive.",
            "steps": ["Read & local-write operate inside project bounds", "External-write & publish require operator review", "Destructive operations bind strictly to verified inputs"],
            "narration": "Rather than coarse allow or deny toggles, every AgentForge bridge declares five explicit capability tiers. Publishing to YouTube, X, or LinkedIn and running destructive deletions stay separated cleanly from everyday file edits."
        },
        {
            "act": 2, "title": "Input-Bound Approval Anti-Spoofing", "visualType": "split-proof",
            "clip": "clips/sprint1/desktop_agentforge_firewall_1080p.mp4",
            "codeBadge": "PermissionManager.matchInputs(a.inputs, inputs)",
            "hudLabel": "ANTI-REPLAY · ARGUMENT BINDING",
            "calloutTitle": "Approvals Lock To Exact Arguments",
            "calloutSub": "Approving a draft post or commit for one repository never grants blanket wildcard access to wipe another target.",
            "steps": ["Approval records bind action plus exact input JSON", "Changing repo slug or filename invalidates cached approval", "Unknown bridge actions fail closed immediately"],
            "narration": "Better yet, approvals bind tightly to exact arguments. If an operator approves pushing one specific branch and the agent attempts to swap targets mid-turn, matchInputs fails closed and forces another review."
        },
        {
            "act": 3, "title": "OS Hardware Vault Secret Isolation", "visualType": "split-proof",
            "image": "assets/agentforge_doc/manager_security_vault.png",
            "codeBadge": "Windows DPAPI + AES-256-GCM Secret Vault",
            "hudLabel": "ZERO TOKEN LEAKS · HARDWARE SEALED",
            "calloutTitle": "Keep OAuth Tokens Out of Prompts",
            "calloutSub": "API credentials sit encrypted in OS hardware storage instead of plaintext .env files readable by coding agents or git commits.",
            "metrics": [
                {"label": "STORAGE BACKEND", "value": "Windows DPAPI / AES-256", "delta": "ENCRYPTED", "color": "#38BDF8"},
                {"label": "AGENT CONTEXT VISIBILITY", "value": "Zero Secret Injection", "delta": "0 LEAKS", "color": "#34D399"},
            ],
            "narration": "Stopping rogue commands is only half the problem when tokens sit inside plaintext dotenv files. AgentForge isolates OAuth credentials inside hardware-backed DPAPI storage so LLMs never inspect raw keys."
        },
        {
            "act": 3, "title": "38 Bridges & 52 Curated MCP Presets", "visualType": "split-proof",
            "image": "assets/agentforge_doc/manager_catalog.png",
            "codeBadge": "AgentForge Web Manager 2.0 (Catalog)",
            "hudLabel": "UNIFIED RUNTIME · LOCALHUB",
            "calloutTitle": "One Firewall Across All Tools",
            "calloutSub": "Unifies GitHub, Playwright, Win32 Desktop Control, YouTube, X, LinkedIn, and Cloudflare under identical permission checks.",
            "steps": ["38+ native TypeScript bridges with typed schemas", "52 curated MCP server presets inspected before run", "Shared audit logs trace every bridge call"],
            "narration": "That same policy layer wraps thirty eight native bridges and fifty two curated MCP presets. Whether the agent touches Playwright, Windows UI automation, or GitHub, every side effect crosses one audited gateway."
        },
        {
            "act": 4, "title": "Real-Time Web Manager Approval Flow", "visualType": "split-proof",
            "clip": "clips/ai_agent_demo/real_agentforge_manager.mp4",
            "codeBadge": "localhost:9470 // Manager Workflows",
            "hudLabel": "OPERATOR CONSOLE · LIVE INSPECTOR",
            "calloutTitle": "Visual Audit Before External Writes",
            "calloutSub": "Operators inspect bridge manifests, active OAuth accounts, and multi-step workflows inside the local React dashboard.",
            "metrics": [
                {"label": "WEB CONSOLE", "value": "React 19 @ localhost:9470", "delta": "LOCAL ONLY", "color": "#34D399"},
                {"label": "ACCOUNT SWITCHER", "value": "Multi-Account Labels", "delta": "ISOLATED", "color": "#38BDF8"},
            ],
            "narration": "Inside the local React web manager, every bridge integration, permission rule, and active OAuth account stays visible on one screen. Nothing leaves your machine unless you confirm the exact action."
        },
        {
            "act": 4, "title": "Connecting Safe Skills to Agensi", "visualType": "split-proof",
            "image": "assets/agentforge_doc/manager_dashboard.png",
            "codeBadge": "agensi.io/creators/hamzashaikhai (6 Skills)",
            "hudLabel": "REUSABLE SKILLS · PRODUCTION READY",
            "calloutTitle": "Packaged Safe Automations Live",
            "calloutSub": "Six reusable skills—including a free local MCP & SKILL.md Readiness Auditor—extend the same zero-leak posture across teams.",
            "steps": ["MCP & SKILL.md Readiness Audit catches .env keys locally", "Desktop Automator & YouTube Uploader enforce pre-flight gates", "MIT core runtime remains 100% open source"],
            "narration": "We also extracted six focused workflows—including the free MCP and SKILL.md readiness auditor—onto Agensi dot IO, letting teams catch leaked credentials and verify YAML skills before anything reaches git."
        },
        {
            "act": 5, "title": "Clone & Run 508 Verified Security Checks", "visualType": "outro-cta",
            "image": "assets/sprint1/plate_firewall_shield.png",
            "hudLabel": "MIT OPEN SOURCE · AGENTFORGE v1.1",
            "calloutTitle": "Stop Rogue Agent Writes Locally",
            "calloutSub": "Run npm install && npx vitest run on GitHub and inspect the full 5-tier security docs at hamzashaikhai.com/agentforge.",
            "narration": "Clone AgentForge from GitHub, run the permission test suite locally, and review the full five tier security documentation on hamzashaikhai.com. Never trust prompt warnings where a code firewall belongs."
        },
    ],
}

SHORTS_SPEC = {
    "oppo_short05": {
        "presetKey": "oppo_short05",
        "videoSrc": "clips/sprint1/mobile_android_opt_430x932.mp4",
        "audioSrc": "audio/sprint1/short05_oppo_a57.mp3",
        "repoSlug": "github.com/HamzaShaikhAI/android-ai-optimizer",
        "siteUrl": "https://hamzashaikhai.com/android-ai-optimizer/?utm_source=youtube&utm_medium=shorts&utm_campaign=v5_oppo",
        "accentColor": "#34D399",
        "topKicker": "ANDROID AI OPTIMIZER // NO ROOT",
        "narration": "My budget Oppo A57 freed 525.7 megabytes of RAM without root using Android AI Optimizer. YouTube launched 393 milliseconds faster across 10 scoped MCP tools with UAD-NG safety checks and 1-click rollback. Inspect real logs at hamzashaikhai.com.",
        "beats": [
            {"startSec": 0.0, "tag": "RAM DELTA", "headline": "FREE +525 MB RAM WITHOUT ROOT", "metricLabel": "OPPO A57 MEMORY", "metricValue": "+525.7 MB FREE", "barPct": 92, "zoomScale": 1.0},
            {"startSec": 3.4, "tag": "LAUNCH", "headline": "393 MS FASTER YOUTUBE START", "metricLabel": "APP COLD LAUNCH", "metricValue": "-393 ms DELTA", "barPct": 86, "zoomScale": 1.0},
            {"startSec": 6.8, "tag": "SAFETY", "headline": "SCOPED ZERO-SHELL MCP TOOLS", "metricLabel": "BOOTLOOP SHIELD", "metricValue": "10 TYPED TOOLS", "barPct": 95, "zoomScale": 1.0},
            {"startSec": 10.2, "tag": "ROLLBACK", "headline": "DRY RUN DEFAULT & 1-CLICK UNDO", "metricLabel": "SYSTEM REVERSAL", "metricValue": "--undo-all READY", "barPct": 100, "zoomScale": 1.0},
            {"startSec": 13.6, "tag": "OPEN SOURCE", "headline": "CLONE MIT TOOLKIT + FULL LOGS", "metricLabel": "GITHUB & DOCS", "metricValue": "Link in Pinned Comment", "barPct": 100, "zoomScale": 1.0},
        ],
    },
    "secret_short09": {
        "presetKey": "secret_short09",
        "videoSrc": "clips/sprint1/mobile_security_audit_430x932.mp4",
        "audioSrc": "audio/sprint1/short09_secret_scanner.mp3",
        "repoSlug": "github.com/HamzaShaikhAI/AgentForge",
        "siteUrl": "https://www.agensi.io/creators/hamzashaikhai",
        "accentColor": "#F59E0B",
        "topKicker": "AGENSI AUDITOR // ZERO CLOUD",
        "narration": "One stray .env secret inside an MCP skill folder leaks keys onto GitHub. Run AgentForge's free offline readiness scanner to catch exposed tokens and broken SKILL.md frontmatter in under a second. Grab the free auditor in pinned comment via hamzashaikhai.com.",
        "beats": [
            {"startSec": 0.0, "tag": "LEAK RISK", "headline": "STOP LEAKING MCP API KEYS", "metricLabel": "OFFLINE REGEX AUDIT", "metricValue": "8 KEY PATTERNS", "barPct": 88, "zoomScale": 1.0},
            {"startSec": 3.5, "tag": "SPEED", "headline": "SCANS SKILLS IN UNDER 1 SECOND", "metricLabel": "LOCAL NODE AUDIT", "metricValue": "0 CLOUD UPLOADS", "barPct": 94, "zoomScale": 1.0},
            {"startSec": 7.0, "tag": "REDACTION", "headline": "REDACTED CRITICAL .ENV ALERTS", "metricLabel": "SAFE REPORTING", "metricValue": "AUTO-MASKED OUTPUT", "barPct": 97, "zoomScale": 1.0},
            {"startSec": 10.5, "tag": "SCHEMA", "headline": "VERIFIES JSON & SKILL FRONTMATTER", "metricLabel": "PRE-PUBLISH CHECK", "metricValue": "HIGH / CRIT GATE", "barPct": 92, "zoomScale": 1.0},
            {"startSec": 14.0, "tag": "FREE SKILL", "headline": "FREE ON AGENSI & GITHUB MIT", "metricLabel": "OPEN INSPECTOR", "metricValue": "Link in Pinned Comment", "barPct": 100, "zoomScale": 1.0},
        ],
    },
}


def build_shorts() -> dict:
    out = {}
    print("\n=== Building Sprint 1 Vertical Shorts Audio & Presets ===")
    for key, sp in SHORTS_SPEC.items():
        dur, vframes = synth_and_probe(sp["narration"], sp["audioSrc"])
        # Hard cap silent end tail <= 0.20s after voice finishes!
        total_frames = math.ceil((dur + 0.18) * FPS)
        # Single full caption segment locked from 0.08s to voice end so Karaoke highlights match 1:1
        seg = [{"visualText": sp["narration"], "startSec": 0.08, "endSec": round(max(1.0, dur - 0.12), 2)}]
        # Align 5 beat timestamps proportionally to real probed voice duration so final beat gets full visibility
        scaled_beats = []
        n_beats = max(1, len(sp["beats"]))
        for i, b in enumerate(sp["beats"]):
            b_copy = dict(b)
            b_copy["startSec"] = round((dur * i) / n_beats, 2) if i > 0 else 0.0
            scaled_beats.append(b_copy)
        out[key] = {
            "durationInFrames": total_frames,
            "audioDurationSec": round(dur, 3),
            "props": {
                "videoSrc": sp["videoSrc"],
                "audioSrc": sp["audioSrc"],
                "repoSlug": sp["repoSlug"],
                "siteUrl": sp["siteUrl"],
                "accentColor": sp["accentColor"],
                "topKicker": sp["topKicker"],
                "narration": sp["narration"],
                "captionSegments": seg,
                "beats": scaled_beats,
            },
        }
    return out


def main():
    v1 = build_doc_timeline(VIDEO01_SPEC)
    (OUT_JSON_DIR / "video01_timeline.json").write_text(json.dumps(v1, indent=2), encoding="utf-8")
    print(f"Wrote video01_timeline.json: {v1['totalSeconds']}s ({v1['totalFrames']}f) across {len(v1['acts'])} Acts")

    v2 = build_doc_timeline(VIDEO02_SPEC)
    (OUT_JSON_DIR / "video02_timeline.json").write_text(json.dumps(v2, indent=2), encoding="utf-8")
    print(f"Wrote video02_timeline.json: {v2['totalSeconds']}s ({v2['totalFrames']}f) across {len(v2['acts'])} Acts")

    sh = build_shorts()
    (OUT_JSON_DIR / "short_presets_sprint1.json").write_text(json.dumps(sh, indent=2), encoding="utf-8")
    print("Wrote short_presets_sprint1.json cleanly!")


if __name__ == "__main__":
    main()
