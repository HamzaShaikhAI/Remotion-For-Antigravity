#!/usr/bin/env python3
"""
Script validator, Audio-First voiceover generator, and FFprobe frame-locked timeline compiler
for "This Video Was Rendered 100% by an AI Coding Agent (Live Code Demo)".
Enforces Vox Editorial Guardrails (zero cliches, 3.8-4.5 syl/s) + Phonetic Lexicon + 30fps lock.
"""
import os
import json
import subprocess

REA_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills"
AUDIO_REL_DIR = os.path.join("audio", "ai_agent_demo")
AUDIO_ABS_DIR = os.path.join(REA_DIR, "public", AUDIO_REL_DIR)
TIMELINE_OUT = os.path.join(REA_DIR, "src", "compositions", "ai_agent_demo", "ai_demo_timeline.json")
os.makedirs(AUDIO_ABS_DIR, exist_ok=True)
os.makedirs(os.path.dirname(TIMELINE_OUT), exist_ok=True)

FPS = 30
PRE_ROLL_FRAMES = 6
POST_ROLL_FRAMES = 15

SHOTS = [
    # ACT 1: COLD OPEN & 0-KEYFRAME HOOK (DemoAct1ColdOpen)
    {
        "id": 1, "act": 1, "actId": "DemoAct1ColdOpen", "actTitle": "0 KEYFRAMES HOOK",
        "title": "Zero Manual Keyframes",
        "visualType": "live_studio_pip",
        "clip": "clips/ai_agent_demo/real_remotion_studio.mp4",
        "clipStart": 0,
        "codeBadge": "src/Root.tsx",
        "narration": "You are not watching a manual edit from Premiere or After Effects. An AI coding agent wrote the React code, recorded these live screens, and compiled every frame you see right now."
    },
    {
        "id": 2, "act": 1, "actId": "DemoAct1ColdOpen", "actTitle": "0 KEYFRAMES HOOK",
        "title": "Compiled From Real Source",
        "visualType": "code_split_video",
        "clip": "clips/ai_agent_demo/real_cli_live_compile.mp4",
        "image": "assets/ai_agent_demo/real_code_root.png",
        "narration": "Every transition is a deterministic React component driven by frame numbers and spring physics inside Remotion-For-Antigravity."
    },
    {
        "id": 3, "act": 1, "actId": "DemoAct1ColdOpen", "actTitle": "0 KEYFRAMES HOOK",
        "title": "Why AI Diffusion Collapses on Code",
        "visualType": "diffusion_vs_code",
        "image": "assets/ai_agent_demo/real_cli_terminal.png",
        "narration": "Ask generative pixel models to film a real terminal or architecture graph, and fonts warp into nonsense glyphs. Compiling real DOM elements in Chromium fixes that permanently."
    },
    {
        "id": 4, "act": 1, "actId": "DemoAct1ColdOpen", "actTitle": "0 KEYFRAMES HOOK",
        "title": "Proof Tested on @HamzaShaikhAI",
        "visualType": "channel_proof",
        "image": "assets/ai_agent_demo/real_youtube_channel.png",
        "clip": "clips/ai_agent_demo/real_prev_kepler_3d.mp4",
        "narration": "This is not a lab toy. The open-source pipeline behind our 440-view KeplerBridge documentary just received four major upgrades."
    },
    {
        "id": 5, "act": 1, "actId": "DemoAct1ColdOpen", "actTitle": "0 KEYFRAMES HOOK",
        "title": "Four Agentic Upgrades Live",
        "visualType": "four_pillars_grid",
        "narration": "Today we run the upgraded stack live: real screen recording, crisp anti-jitter text hygiene, phonetic speech synthesis, and cryptographic AgentForge publishing gates."
    },

    # ACT 2: REAL ASSETS & LIVE SCREEN CAPTURE (DemoAct2RealAssets)
    {
        "id": 6, "act": 2, "actId": "DemoAct2RealAssets", "actTitle": "REAL SCREEN CAPTURE",
        "title": "Replacing Fake Synthetic UI",
        "visualType": "site_split_audit",
        "image": "assets/ai_agent_demo/real_site_rea_gallery.png",
        "narration": "Software engineers click away the second a coding video shows fake dark rectangles instead of working software. Real developer demos demand live execution."
    },
    {
        "id": 7, "act": 2, "actId": "DemoAct2RealAssets", "actTitle": "REAL SCREEN CAPTURE",
        "title": "Live Browser Capture on hamzashaikhai.com",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_site_and_github.mp4",
        "hudLabel": "PLAYWRIGHT CHROME // 1080p CAPTURE",
        "calloutTitle": "Interactive Live Gallery & GPU Matrix",
        "calloutSub": "Real Chromium DOM clicks captured on hamzashaikhai.com",
        "narration": "Our capture agent boots Chrome, opens hamzashaikhai.com, filters GPU benchmarks from the GT 740 to the GTX 780 Ti, and records real DOM frames straight into H.264 clips."
    },
    {
        "id": 8, "act": 2, "actId": "DemoAct2RealAssets", "actTitle": "REAL SCREEN CAPTURE",
        "title": "Driving Remotion Studio Headlessly",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_remotion_studio.mp4",
        "hudLabel": "REMOTION STUDIO // localhost:3311",
        "calloutTitle": "Real Timeline & Composition Scrubbing",
        "calloutSub": "Zero staged mockups — live React Player session",
        "narration": "It even launches Remotion Studio on localhost port 3311, switches between live compositions, scrubs frames directly on the timeline, and captures every frame cleanly."
    },
    {
        "id": 9, "act": 2, "actId": "DemoAct2RealAssets", "actTitle": "REAL SCREEN CAPTURE",
        "title": "Hardware Proof & Real Repo Footage",
        "visualType": "hardware_media_montage",
        "clip": "clips/ai_agent_demo/real_prev_kepler_3d.mp4",
        "image": "assets/ai_agent_demo/real_site_kepler_explorer.png",
        "narration": "Raw footage trims cleanly through rea cut. Verified GT 740 silicon renders sit right next to real GitHub commits inside a type-safe media folder."
    },
    {
        "id": 10, "act": 2, "actId": "DemoAct2RealAssets", "actTitle": "REAL SCREEN CAPTURE",
        "title": "Direct OffthreadVideo Compositing",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_prev_hybrid_kepler.mp4",
        "hudLabel": "<OffthreadVideo /> // GPU DECODE",
        "calloutTitle": "No Dropped Frames on Fast Cuts",
        "calloutSub": "FFmpeg Rust decoder bypasses main-thread video lag",
        "narration": "Inside React, OffthreadVideo decodes every H.264 frame off the main thread so spring callouts and glowing radar reticles lock onto buttons with zero frame drops."
    },

    # ACT 3: ANTI-JITTER TEXT HYGIENE AT 1080p (DemoAct3TypographyFix)
    {
        "id": 11, "act": 3, "actId": "DemoAct3TypographyFix", "actTitle": "1080p TEXT CLARITY",
        "title": "Spotting Subpixel Font Jitter",
        "visualType": "motion_md_callout",
        "image": "assets/ai_agent_demo/real_code_motion_md.png",
        "narration": "Early automated renders exposed a real readability bug. Wrapping terminal text inside slow fractional scale zooms forces Chromium to re-rasterize glyphs continuously."
    },
    {
        "id": 12, "act": 3, "actId": "DemoAct3TypographyFix", "actTitle": "1080p TEXT CLARITY",
        "title": "Locking Text Cards at 1.0 Scale",
        "visualType": "before_after_crisp",
        "narration": "Watch what happens without that rule versus with our patch. Settled code panels lock cleanly at scale 1.0 with zero fractional drift, keeping every monospace character sharp."
    },
    {
        "id": 13, "act": 3, "actId": "DemoAct3TypographyFix", "actTitle": "1080p TEXT CLARITY",
        "title": "Zero-Shift Word Captions",
        "visualType": "caption_hygiene_demo",
        "narration": "Even bottom subtitles avoid font-weight changes on active words. Instead of shifting surrounding words horizontally, highlights swap fill and pill contrast cleanly."
    },
    {
        "id": 14, "act": 3, "actId": "DemoAct3TypographyFix", "actTitle": "1080p TEXT CLARITY",
        "title": "Live Repo Code Inspection",
        "visualType": "code_highlighter_scan",
        "image": "assets/ai_agent_demo/real_code_art_director.png",
        "narration": "Real source code from mean-art-director.js renders at 21-pixel monospace directly inside Chromium so developers can read actual variable names from any phone screen."
    },

    # ACT 4: PHONETIC LEXICON, AUDIO & ART DIRECTOR QA (DemoAct4AudioQA)
    {
        "id": 15, "act": 4, "actId": "DemoAct4AudioQA", "actTitle": "VOICE & QA GATE",
        "title": "Stopping Broken URL Pronunciation",
        "visualType": "phonetic_lexicon_diff",
        "image": "assets/ai_agent_demo/real_code_phonetic.png",
        "narration": "Unfiltered speech engines used to butcher our domain and brand names on YouTube, twisting hamzashaikhai.com and KeplerBridge into unrecognizable audio leaks."
    },
    {
        "id": 16, "act": 4, "actId": "DemoAct4AudioQA", "actTitle": "VOICE & QA GATE",
        "title": "Dual Phonetic vs Caption Stream",
        "visualType": "phonetic_rule_cards",
        "narration": "Now rea voice rewrites spoken acronyms phonetically before Edge TTS or Gemini TTS runs, while exporting untouched visual text to the caption pipeline."
    },
    {
        "id": 17, "act": 4, "actId": "DemoAct4AudioQA", "actTitle": "VOICE & QA GATE",
        "title": "FFprobe Frame-Exact Timeline Lock",
        "visualType": "audio_lock_diagram",
        "narration": "Every audio clip is measured to the millisecond with ffprobe, setting exact sequence durations plus fifteen breathing frames so narration never clips mid-word."
    },
    {
        "id": 18, "act": 4, "actId": "DemoAct4AudioQA", "actTitle": "VOICE & QA GATE",
        "title": "Procedural 44.1 kHz Foley & -14 LUFS",
        "visualType": "waveform_lufs_meter",
        "narration": "Deterministic sound effects synthesize offline in pure Node with zero external MP3 dependencies, then FFmpeg normalizes final dialogue loudness to minus 14 LUFS."
    },
    {
        "id": 19, "act": 4, "actId": "DemoAct4AudioQA", "actTitle": "VOICE & QA GATE",
        "title": "Mean Art Director 3-Second Pixel Gate",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_prev_hybrid_rea.mp4",
        "hudLabel": "MEAN ART DIRECTOR // RGB DELTA QA",
        "calloutTitle": "Grade A Automated Verification",
        "calloutSub": "Rejects any composition staying flat >= 3.0 seconds",
        "narration": "Finally, the Mean Art Director decodes rendered MP4 frames every 1.5 seconds and hard-fails any video whose pixel delta drops flat for three seconds or fills under 75 percent of Shorts."
    },

    # ACT 5: LIVE COMPILE & AGENTFORGE MCP GATE (DemoAct5RenderMCP)
    {
        "id": 20, "act": 5, "actId": "DemoAct5RenderMCP", "actTitle": "CLI & MCP FIREWALL",
        "title": "Watch the Real CLI Suite Run",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_cli_live_compile.mp4",
        "hudLabel": "REAL SUBPROCESS // REMOTION CLI",
        "calloutTitle": "tsc --noEmit + 3/3 REA Gate Tests",
        "calloutSub": "Live stdout captured straight from PowerShell execution",
        "narration": "Look closely at this terminal capture. TypeScript compiles cleanly with zero errors, asset checks confirm every static file, and our Art Director gate passes Grade A live."
    },
    {
        "id": 21, "act": 5, "actId": "DemoAct5RenderMCP", "actTitle": "CLI & MCP FIREWALL",
        "title": "Chunked Long-Form Rendering",
        "visualType": "chunked_render_flow",
        "narration": "When runtimes cross two minutes, rea render-long compiles each Act inside an isolated Chromium process. Bundled FFmpeg then stitches segments without re-encoding."
    },
    {
        "id": 22, "act": 5, "actId": "DemoAct5RenderMCP", "actTitle": "CLI & MCP FIREWALL",
        "title": "Inside AgentForge Web Manager 2.0",
        "visualType": "full_video_hud",
        "clip": "clips/ai_agent_demo/real_agentforge_manager.mp4",
        "hudLabel": "AGENTFORGE v1.1 // localhost:9470",
        "calloutTitle": "38 Typed Bridges & 56 MCP Presets",
        "calloutSub": "Real React 19 UI isolating OAuth credentials",
        "narration": "Once the MP4 lands, publishing hands off to AgentForge. This local control plane unifies 38 typed bridges and 56 curated MCP servers across your entire dev stack."
    },
    {
        "id": 23, "act": 5, "actId": "DemoAct5RenderMCP", "actTitle": "CLI & MCP FIREWALL",
        "title": "DPAPI Vault & 5-Tier Approval Gate",
        "visualType": "mcp_security_gate",
        "image": "assets/ai_agent_demo/real_af_vault.png",
        "narration": "YouTube OAuth secrets stay encrypted inside the Windows DPAPI vault, while external publish actions halt deterministically until a human approves the exact payload hash."
    },

    # ACT 6: OPEN-SOURCE QUICKSTART & CALL TO ACTION (DemoAct6OutroCTA)
    {
        "id": 24, "act": 6, "actId": "DemoAct6OutroCTA", "actTitle": "OPEN SOURCE CTA",
        "title": "GitHub Architecture & Live Repos",
        "visualType": "github_showcase",
        "image": "assets/ai_agent_demo/real_github_rea.png",
        "narration": "Every engine running in this demo — Remotion-For-Antigravity, AgentForge, and KeplerBridge — lives open source under MIT on GitHub."
    },
    {
        "id": 25, "act": 6, "actId": "DemoAct6OutroCTA", "actTitle": "OPEN SOURCE CTA",
        "title": "Clone and Preview in Three Commands",
        "visualType": "quickstart_qr_cta",
        "narration": "Clone the repository, install dependencies, and run node bin/rea-cli.js preview to launch your own code-driven studio on localhost in under a minute."
    },
    {
        "id": 26, "act": 6, "actId": "DemoAct6OutroCTA", "actTitle": "OPEN SOURCE CTA",
        "title": "Browse Templates & Request Your Demo",
        "visualType": "final_brand_slate",
        "image": "assets/ai_agent_demo/real_site_rea_gallery.png",
        "narration": "Grab the one-click templates at hamzashaikhai.com, scan the repository code on screen, and drop a comment below telling me which developer workflow I should compile next."
    },
]


def main():
    # 1. Validate complete script via rea validate-script
    full_text = "\n\n".join(s["narration"] for s in SHOTS)
    script_txt = os.path.join(REA_DIR, "public", "metadata", "ai_agent_demo_script.txt")
    os.makedirs(os.path.dirname(script_txt), exist_ok=True)
    with open(script_txt, "w", encoding="utf-8") as f:
        f.write(full_text)

    print("Validating narration against Vox Editorial Guardrails...")
    subprocess.run(["node", "bin/rea-cli.js", "validate-script", script_txt], cwd=REA_DIR, check=True)

    # 2. Generate SFX presets needed
    for preset in ("whoosh", "pop", "typewriter", "riser"):
        sfx_path = os.path.join(REA_DIR, "public", "sfx", f"{preset}.wav")
        if not os.path.exists(sfx_path):
            subprocess.run(["node", "bin/rea-cli.js", "sfx", preset, sfx_path], cwd=REA_DIR, check=True)

    # 3. Synthesize each shot with phonetic lexicon via rea voice + probe exact frame count
    ffprobe_cmd = (
        "const p=require('path');"
        "const gm=require(p.join(process.cwd(),'node_modules/@remotion/renderer/dist/compositor/get-executable-path'));"
        "console.log(gm.getExecutablePath({type:'ffprobe'}));"
    )
    ffprobe_bin = subprocess.check_output(["node", "-e", ffprobe_cmd], cwd=REA_DIR, text=True).strip()

    cursor = 0
    act_cursors = {}
    timeline_shots = []

    for shot in SHOTS:
        sid = shot["id"]
        rel_mp3 = f"{AUDIO_REL_DIR.replace(os.sep, '/')}/shot_{sid:02d}.mp3"
        abs_mp3 = os.path.join(AUDIO_ABS_DIR, f"shot_{sid:02d}.mp3")
        if not os.path.exists(abs_mp3):
            subprocess.run(
                [
                    "node", "bin/rea-cli.js", "voice",
                    shot["narration"], abs_mp3,
                    "--voice=en-US-AndrewMultilingualNeural"
                ],
                cwd=REA_DIR,
                check=True,
            )

        dur_str = subprocess.check_output(
            [ffprobe_bin, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", abs_mp3],
            text=True,
        ).strip()
        dur_sec = float(dur_str)
        voice_frames = int(round(dur_sec * FPS))
        total_frames = PRE_ROLL_FRAMES + voice_frames + POST_ROLL_FRAMES

        act_num = shot["act"]
        act_start = act_cursors.get(act_num, 0)
        act_cursors[act_num] = act_start + total_frames

        entry = {
            **shot,
            "audioFile": rel_mp3,
            "audioDurationSec": round(dur_sec, 3),
            "voiceFrames": voice_frames,
            "preRollFrames": PRE_ROLL_FRAMES,
            "postRollFrames": POST_ROLL_FRAMES,
            "durationFrames": total_frames,
            "globalStartFrame": cursor,
            "globalEndFrame": cursor + total_frames,
            "actStartFrame": act_start,
            "actEndFrame": act_start + total_frames,
        }
        timeline_shots.append(entry)
        cursor += total_frames
        print(f"  Shot {sid:02d} (Act {act_num}): {dur_sec:.2f}s -> {total_frames} frames @ {FPS}fps")

    # Summary
    total_sec = cursor / FPS
    acts_summary = {}
    for s in timeline_shots:
        a = s["act"]
        if a not in acts_summary:
            acts_summary[a] = {"act": a, "actId": s["actId"], "actTitle": s["actTitle"], "durationFrames": 0, "durationSec": 0.0}
        acts_summary[a]["durationFrames"] += s["durationFrames"]
        acts_summary[a]["durationSec"] = round(acts_summary[a]["durationFrames"] / FPS, 2)

    payload = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalFrames": cursor,
        "totalSeconds": round(total_sec, 2),
        "acts": list(acts_summary.values()),
        "shots": timeline_shots,
    }
    with open(TIMELINE_OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    print(f"\nTimeline locked! {len(timeline_shots)} shots across {len(acts_summary)} acts | Total: {total_sec:.1f}s ({cursor} frames)")
    for a in acts_summary.values():
        print(f"  {a['actId']}: {a['durationFrames']} frames ({a['durationSec']}s)")


if __name__ == "__main__":
    main()
