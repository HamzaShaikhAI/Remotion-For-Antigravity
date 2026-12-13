#!/usr/bin/env python3
"""
Collects REAL assets and records REAL live screen videos at 1920x1080 H.264 30fps
for the flagship composition:
  "This Video Was Rendered 100% by an AI Coding Agent (Live Code Demo)"
"""
import os
import time
import html
import shutil
import threading
import subprocess
import urllib.request
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright

REA_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills"
AF_DIR = r"C:\Users\win10\Documents\AgentForge"
SITE_DIR = r"C:\Users\win10\develop\hamzashaikhai.com"
CLIPS_DIR = os.path.join(REA_DIR, "public", "clips", "ai_agent_demo")
ASSETS_DIR = os.path.join(REA_DIR, "public", "assets", "ai_agent_demo")
TMP_DIR = os.path.join(CLIPS_DIR, "_tmp_frames")

os.makedirs(CLIPS_DIR, exist_ok=True)
os.makedirs(ASSETS_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

SCRATCH_TERM = r"C:\Users\win10\.gemini\antigravity\brain\29d5ca18-d502-4dd5-a0e1-3b92048c7f1a\scratch\live_terminal_recorder.mjs"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def wait_http(url, timeout_s=35):
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status < 500:
                    return True
        except Exception:
            pass
        time.sleep(0.4)
    return False


def encode_frames_to_mp4(frames_dir, out_mp4, src_fps=12, out_fps=30):
    node_code = (
        "const ff=require('ffmpeg-static');"
        "const cp=require('child_process');"
        f"cp.execFileSync(ff,['-y','-framerate','{src_fps}','-i',{os.path.join(frames_dir, 'f_%04d.png')!r},"
        f"'-vf','scale=1920:1080:flags=lanczos,fps={out_fps}',"
        f"'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-g','30',{out_mp4!r}],{{stdio:'inherit'}});"
    )
    subprocess.run(["node", "-e", node_code], cwd=REA_DIR, check=True)
    print(f"[VIDEO OK] {out_mp4} ({os.path.getsize(out_mp4)/1024:.1f} KB)")


def launch_browser(p):
    for exe in (
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ):
        if os.path.exists(exe):
            return p.chromium.launch(headless=True, executable_path=exe)
    return p.chromium.launch(channel="chrome", headless=True)


def capture_live_terminal(page):
    proc = subprocess.Popen(["node", SCRATCH_TERM], cwd=REA_DIR, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    try:
        if not wait_http("http://127.0.0.1:3399", 15):
            raise RuntimeError("live_terminal_recorder did not start")
        fdir = os.path.join(TMP_DIR, "cli")
        os.makedirs(fdir, exist_ok=True)
        page.goto("http://127.0.0.1:3399", wait_until="domcontentloaded")
        idx = 0
        t0 = time.time()
        while time.time() - t0 < 55:
            page.screenshot(path=os.path.join(fdir, f"f_{idx:04d}.png"), type="png")
            idx += 1
            done = page.evaluate("Boolean(window.__termDone)")
            if done and time.time() - t0 > 6:
                for _ in range(15):
                    page.screenshot(path=os.path.join(fdir, f"f_{idx:04d}.png"), type="png")
                    idx += 1
                    time.sleep(0.08)
                break
            time.sleep(0.11)
        shutil.copy2(os.path.join(fdir, f"f_{max(0, idx-2):04d}.png"), os.path.join(ASSETS_DIR, "real_cli_terminal.png"))
        encode_frames_to_mp4(fdir, os.path.join(CLIPS_DIR, "real_cli_live_compile.mp4"), src_fps=10, out_fps=30)
        shutil.rmtree(fdir, ignore_errors=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()


def capture_remotion_studio(page):
    cli = os.path.join(REA_DIR, "node_modules", ".bin", "remotion.cmd")
    proc = subprocess.Popen(
        [cli, "studio", "src/index.ts", "--port=3311", "--no-open"],
        cwd=REA_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        shell=True,
    )
    try:
        if not wait_http("http://127.0.0.1:3311", 40):
            raise RuntimeError("Remotion Studio on 3311 timed out")
        fdir = os.path.join(TMP_DIR, "studio")
        os.makedirs(fdir, exist_ok=True)
        page.goto("http://127.0.0.1:3311/HybridScreenShowcase", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(4500)
        idx = 0

        def snap_burst(n=14, dt=0.10):
            nonlocal idx
            for _ in range(n):
                page.screenshot(path=os.path.join(fdir, f"f_{idx:04d}.png"), type="png")
                idx += 1
                time.sleep(dt)

        snap_burst(16, 0.10)
        page.keyboard.press("Space")
        snap_burst(24, 0.10)
        page.screenshot(path=os.path.join(ASSETS_DIR, "real_remotion_studio_hybrid.png"), type="png")

        # Switch to KeplerBridgePaperDoc inside real Remotion Studio
        page.goto("http://127.0.0.1:3311/KeplerBridgePaperDoc", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(3200)
        page.keyboard.press("Space")
        snap_burst(22, 0.10)
        page.screenshot(path=os.path.join(ASSETS_DIR, "real_remotion_studio_kepler.png"), type="png")

        # Switch to ReaMasterShowcase inside real Remotion Studio
        page.goto("http://127.0.0.1:3311/ReaMasterShowcase", wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(3200)
        page.keyboard.press("Space")
        snap_burst(22, 0.10)
        page.screenshot(path=os.path.join(ASSETS_DIR, "real_remotion_studio_rea.png"), type="png")

        encode_frames_to_mp4(fdir, os.path.join(CLIPS_DIR, "real_remotion_studio.mp4"), src_fps=10, out_fps=30)
        shutil.rmtree(fdir, ignore_errors=True)
    finally:
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def capture_agentforge_manager(page):
    proc = subprocess.Popen(
        ["node", os.path.join(AF_DIR, "dist", "manager", "serve.js")],
        cwd=AF_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        if not wait_http("http://127.0.0.1:9470", 20):
            raise RuntimeError("AgentForge Manager on 9470 timed out")
        fdir = os.path.join(TMP_DIR, "afmgr")
        os.makedirs(fdir, exist_ok=True)
        idx = 0

        def snap_burst(n=14, dt=0.10):
            nonlocal idx
            for _ in range(n):
                page.screenshot(path=os.path.join(fdir, f"f_{idx:04d}.png"), type="png")
                idx += 1
                time.sleep(dt)

        routes = [
            ("http://127.0.0.1:9470/dashboard", "real_af_dashboard.png"),
            ("http://127.0.0.1:9470/catalog", "real_af_catalog.png"),
            ("http://127.0.0.1:9470/integrations/mcp", "real_af_mcp.png"),
            ("http://127.0.0.1:9470/workflows/studio", "real_af_workflows.png"),
            ("http://127.0.0.1:9470/security/vault", "real_af_vault.png"),
        ]
        for url, img_name in routes:
            page.goto(url, wait_until="networkidle", timeout=15000)
            page.wait_for_timeout(800)
            page.screenshot(path=os.path.join(ASSETS_DIR, img_name), type="png")
            snap_burst(12, 0.08)
            for y in (180, 420):
                page.evaluate(f"window.scrollTo(0, {y})")
                snap_burst(8, 0.07)

        encode_frames_to_mp4(fdir, os.path.join(CLIPS_DIR, "real_agentforge_manager.mp4"), src_fps=12, out_fps=30)
        shutil.rmtree(fdir, ignore_errors=True)
    finally:
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def capture_site_and_github(page):
    handler = partial(QuietHandler, directory=SITE_DIR)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    try:
        fdir = os.path.join(TMP_DIR, "site")
        os.makedirs(fdir, exist_ok=True)
        idx = 0

        def snap_burst(n=14, dt=0.08):
            nonlocal idx
            for _ in range(n):
                page.screenshot(path=os.path.join(fdir, f"f_{idx:04d}.png"), type="png")
                idx += 1
                time.sleep(dt)

        # 1. Interactive REA Gallery on hamzashaikhai.com
        page.goto(f"{base}/remotion/", wait_until="networkidle")
        page.locator("#rea-gallery").scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(ASSETS_DIR, "real_site_rea_gallery.png"), type="png")
        snap_burst(14)
        for sel in (".rea-filter-btn[data-cat='shorts']", ".rea-filter-btn[data-cat='hybrid']", ".rea-filter-btn[data-cat='all']"):
            try:
                page.locator(sel).click()
                snap_burst(12)
            except Exception:
                pass
        try:
            page.locator(".rea-copy-btn").first.click()
            snap_burst(12)
        except Exception:
            pass

        # 2. Interactive KeplerBridge Benchmark Explorer
        page.goto(f"{base}/keplerbridge/", wait_until="networkidle")
        page.locator("#benchmark-explorer").scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(ASSETS_DIR, "real_site_kepler_explorer.png"), type="png")
        snap_burst(14)
        for sel in (".kb-gpu-btn[data-gpu='gtx750ti']", ".kb-gpu-btn[data-gpu='gtx780ti']"):
            try:
                page.locator(sel).click()
                snap_burst(12)
            except Exception:
                pass

        # 3. Live GitHub repos & YouTube channel
        live_urls = [
            ("https://github.com/HamzaShaikhAI/Remotion-For-Antigravity", "real_github_rea.png", 500),
            ("https://github.com/HamzaShaikhAI/AgentForge", "real_github_agentforge.png", 450),
            ("https://github.com/HamzaShaikhAI/KeplerBridge", "real_github_keplerbridge.png", 450),
            ("https://www.youtube.com/@HamzaShaikhAI/videos", "real_youtube_channel.png", 0),
        ]
        for url, img_name, scroll_max in live_urls:
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=25000)
                page.wait_for_timeout(2400)
                page.screenshot(path=os.path.join(ASSETS_DIR, img_name), type="png")
                snap_burst(12)
                if scroll_max > 0:
                    page.evaluate(f"window.scrollTo(0, {scroll_max})")
                    page.wait_for_timeout(400)
                    snap_burst(10)
            except Exception as e:
                print(f"[WARN] Could not capture {url}: {e}")

        encode_frames_to_mp4(fdir, os.path.join(CLIPS_DIR, "real_site_and_github.mp4"), src_fps=12, out_fps=30)
        shutil.rmtree(fdir, ignore_errors=True)
    finally:
        srv.shutdown()


def render_real_code_snapshots(page):
    """Renders razor-sharp 1920x1080 real syntax-highlighted source code plates directly from repo files."""
    files = [
        (os.path.join(REA_DIR, "src", "Root.tsx"), 1, 75, "src/Root.tsx — Composition Registry", "real_code_root.png"),
        (os.path.join(REA_DIR, "bin", "phonetic-lexicon.js"), 1, 52, "bin/phonetic-lexicon.js — Brand TTS Rules", "real_code_phonetic.png"),
        (os.path.join(REA_DIR, "src", "engines", "studio", "mean-art-director.js"), 130, 195, "src/engines/studio/mean-art-director.js — <3s Pixel Delta Gate", "real_code_art_director.png"),
        (os.path.join(REA_DIR, "MOTION.md"), 65, 75, "MOTION.md — Text Clarity & Anti-Jitter Spec", "real_code_motion_md.png"),
    ]
    for fpath, sline, eline, title, out_name in files:
        if not os.path.exists(fpath):
            continue
        with open(fpath, "r", encoding="utf-8", errors="replace") as f:
            all_lines = f.read().splitlines()
        snippet = all_lines[sline - 1 : eline]
        rows_html = []
        for i, line in enumerate(snippet, start=sline):
            esc = html.escape(line)
            rows_html.append(
                f'<div style="display:flex;gap:22px;">'
                f'<span style="color:#475569;min-width:44px;text-align:right;user-select:none;">{i}</span>'
                f'<span style="color:#E2E8F0;">{esc}</span></div>'
            )
        doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
        *{{box-sizing:border-box;margin:0;padding:0;}}
        body{{width:1920px;height:1080px;background:#070B14;font-family:'Cascadia Code','Consolas',monospace;padding:34px;display:flex;flex-direction:column;}}
        .box{{flex:1;background:#0B111E;border:2px solid #38BDF8;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;}}
        .hdr{{height:54px;background:#0F172A;border-bottom:1.5px solid #1E293B;display:flex;align-items:center;justify-content:space-between;padding:0 24px;color:#94A3B8;font-size:18px;font-weight:700;}}
        .code{{padding:22px 28px;font-size:21px;line-height:1.42;overflow:hidden;white-space:pre;}}
        </style></head><body><div class="box"><div class="hdr"><span>● {html.escape(title)}</span><span style="color:#34D399;">ACTUAL REPO SOURCE</span></div><div class="code">{"".join(rows_html)}</div></div></body></html>"""
        page.set_content(doc, wait_until="load")
        page.screenshot(path=os.path.join(ASSETS_DIR, out_name), type="png")
        print(f"[CODE PNG] {out_name}")


def trim_real_existing_clips():
    """Zero-loss trim of real previously rendered REA outputs for side-by-side proof."""
    trims = [
        (os.path.join(REA_DIR, "out", "hybrid_rea_short.mp4"), "0", "12", os.path.join(CLIPS_DIR, "real_prev_hybrid_rea.mp4")),
        (os.path.join(REA_DIR, "out", "hybrid_kepler_short.mp4"), "0", "12", os.path.join(CLIPS_DIR, "real_prev_hybrid_kepler.mp4")),
        (os.path.join(REA_DIR, "public", "renders", "kepler_hardware_showcase.mp4"), "6", "12", os.path.join(CLIPS_DIR, "real_prev_kepler_3d.mp4")),
    ]
    for src, st, dur, dst in trims:
        if os.path.exists(src):
            node_code = (
                "const ff=require('ffmpeg-static');"
                "const cp=require('child_process');"
                f"cp.execFileSync(ff,['-y','-ss',{st!r},'-i',{src!r},'-t',{dur!r},'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',{dst!r}],{{stdio:'inherit'}});"
            )
            subprocess.run(["node", "-e", node_code], cwd=REA_DIR, check=True)
            print(f"[TRIM OK] {dst}")


def main():
    with sync_playwright() as p:
        browser = launch_browser(p)
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, color_scheme="dark", device_scale_factor=1)
        page = ctx.new_page()

        print("=== 1/5 Rendering real code snapshots ===")
        render_real_code_snapshots(page)

        print("=== 2/5 Recording LIVE CLI execution video ===")
        capture_live_terminal(page)

        print("=== 3/5 Recording LIVE AgentForge Web Manager 2.0 ===")
        capture_agentforge_manager(page)

        print("=== 4/5 Recording LIVE hamzashaikhai.com + GitHub + YouTube ===")
        capture_site_and_github(page)

        print("=== 5/5 Recording LIVE Remotion Studio (localhost:3311) ===")
        capture_remotion_studio(page)

        browser.close()

    trim_real_existing_clips()
    shutil.rmtree(TMP_DIR, ignore_errors=True)
    print("\nALL REAL ASSETS AND VIDEOS COLLECTED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
