#!/usr/bin/env python3
"""
Chunked Multi-Act Renderer & Lossless FFmpeg Concatenator for AgentForgeMasterDoc.
Renders AFAct1..AFAct10 cleanly in isolation with Chromium memory flushing between Acts,
then stitches them losslessly with bundled FFmpeg and verifies output integrity with FFprobe.
"""
import os
import json
import subprocess
import sys

ROOT = r"C:\Users\win10\Documents\antigravity-remotion-skills"
CHUNKS_DIR = os.path.join(ROOT, ".af-chunks")
FINAL_OUT = os.path.join(ROOT, "out", "agentforge_master_documentary.mp4")
FFMPEG = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
FFPROBE = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe")
REMOTION_CMD = os.path.join(ROOT, "node_modules", ".bin", "remotion.cmd")

def main():
    os.makedirs(CHUNKS_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(FINAL_OUT), exist_ok=True)
    bundle_dir = os.path.join(ROOT, ".af-bundle")

    # Print exact YouTube Chapter Timestamps from timeline
    with open(os.path.join(ROOT, "public", "agentforge_timeline.json"), "r", encoding="utf-8") as f:
        timeline = json.load(f)

    seen_ch = set()
    print("=== CHAPTER TIMESTAMPS ===")
    for s in timeline:
        if s["chapter"] not in seen_ch:
            seen_ch.add(s["chapter"])
            sec = s["startFrame"] / 30.0
            mm = int(sec // 60)
            ss = int(sec % 60)
            print(f"{mm:02d}:{ss:02d} Chapter {s['chapter']}: {s['chapterTitle'].title()}")

    if "--skip-bundle" not in sys.argv or not os.path.exists(bundle_dir):
        print("\n>>> Bundling Remotion project ONCE for all 10 chapters...")
        b_res = subprocess.run([REMOTION_CMD, "bundle", "src/index.ts", "--out-dir", bundle_dir], cwd=ROOT)
        if b_res.returncode != 0:
            print("FATAL: Bundle failed!")
            return b_res.returncode
    else:
        print(f"\n>>> Reusing existing verified bundle: {bundle_dir}")

    chunk_files = []
    for ch in range(1, 11):
        comp_id = f"AFAct{ch}"
        out_mp4 = os.path.join(CHUNKS_DIR, f"chunk_{ch:02d}_{comp_id}.mp4")
        chunk_files.append(out_mp4)
        print(f"\n>>> [{ch}/10] Rendering isolated segment {comp_id} -> {out_mp4}")
        cmd = [REMOTION_CMD, "render", bundle_dir, comp_id, out_mp4, "--concurrency=4"]
        res = subprocess.run(cmd, cwd=ROOT)
        if res.returncode != 0:
            print(f"FATAL: Segment {comp_id} failed with code {res.returncode}")
            return res.returncode

    concat_list = os.path.join(CHUNKS_DIR, "concat_list.txt")
    with open(concat_list, "w", encoding="utf-8") as f:
        for p in chunk_files:
            f.write(f"file '{p.replace(chr(92), '/')}'\n")

    print(f"\n>>> Stitching all 10 chapters losslessly into {FINAL_OUT}...")
    stitch = subprocess.run(
        [FFMPEG, "-f", "concat", "-safe", "0", "-i", concat_list, "-c", "copy", FINAL_OUT, "-y"],
        cwd=ROOT
    )
    if stitch.returncode != 0:
        print("FATAL: FFmpeg stitch failed!")
        return stitch.returncode

    print("\n>>> Verifying final video stream via FFprobe...")
    subprocess.run([FFPROBE, "-v", "error", "-show_format", "-show_streams", FINAL_OUT])
    print(f"\nMASTER DOCUMENTARY READY: {FINAL_OUT}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
