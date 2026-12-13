#!/usr/bin/env python3
"""
Collect real, verifiable screenshots and brand assets for the AgentForge full-form Remotion documentary.
"""
import os
import time
import shutil
import subprocess
from playwright.sync_api import sync_playwright

OUT_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\assets\agentforge_doc"
AF_DIR = r"C:\Users\win10\Documents\AgentForge"
os.makedirs(OUT_DIR, exist_ok=True)

def copy_brand_assets():
    copies = [
        (os.path.join(AF_DIR, "assets", "agentforge-icon.png"), os.path.join(OUT_DIR, "agentforge-icon.png")),
        (os.path.join(AF_DIR, "assets", "agentforge-icon-512-dark.png"), os.path.join(OUT_DIR, "agentforge-icon-dark.png")),
        (os.path.join(AF_DIR, "assets", "agentforge-banner.png"), os.path.join(OUT_DIR, "agentforge-banner.png")),
        (r"C:\Users\win10\Documents\antigravity-remotion-skills\public\assets\brand\official_hs_logo.png", os.path.join(OUT_DIR, "official_hs_logo.png")),
    ]
    for src, dst in copies:
        if os.path.exists(src):
            shutil.copy2(src, dst)
            print(f"Copied asset: {os.path.basename(dst)}")

def capture_screenshots():
    # Start local AgentForge Manager server on port 9470
    mgr_proc = subprocess.Popen(
        ["node", os.path.join(AF_DIR, "dist", "manager", "serve.js")],
        cwd=AF_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    time.sleep(2.8)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe"
            )
            ctx = browser.new_context(
                viewport={"width": 1440, "height": 900},
                color_scheme="dark",
                device_scale_factor=1,
            )
            page = ctx.new_page()

            local_routes = [
                ("http://localhost:9470/dashboard", "manager_dashboard.png"),
                ("http://localhost:9470/catalog", "manager_catalog.png"),
                ("http://localhost:9470/integrations/mcp", "manager_mcp_servers.png"),
                ("http://localhost:9470/workflows/studio", "manager_workflows.png"),
                ("http://localhost:9470/security/vault", "manager_security_vault.png"),
                ("http://localhost:9470/tutorials", "manager_tutorials.png"),
            ]
            for url, fname in local_routes:
                try:
                    page.goto(url, wait_until="networkidle", timeout=15000)
                    page.wait_for_timeout(900)
                    out_path = os.path.join(OUT_DIR, fname)
                    page.screenshot(path=out_path)
                    print(f"Captured local UI: {fname}")
                except Exception as e:
                    print(f"Warn capturing {url}: {e}")

            # Capture real GitHub repo & website pages
            external_pages = [
                ("https://github.com/HamzaShaikhAI/AgentForge", "github_agentforge_hero.png", 0),
                ("https://github.com/HamzaShaikhAI/AgentForge#key-highlights--new-in-v110-stable", "github_agentforge_readme.png", 1100),
                ("https://hamzashaikhai.com/agentforge/", "website_agentforge_portal.png", 0),
            ]
            for url, fname, scroll_y in external_pages:
                try:
                    page.goto(url, wait_until="domcontentloaded", timeout=20000)
                    page.wait_for_timeout(2200)
                    if scroll_y > 0:
                        page.evaluate(f"window.scrollTo(0, {scroll_y})")
                        page.wait_for_timeout(600)
                    out_path = os.path.join(OUT_DIR, fname)
                    page.screenshot(path=out_path)
                    print(f"Captured external: {fname}")
                except Exception as e:
                    print(f"Warn capturing {url}: {e}")

            browser.close()
    finally:
        mgr_proc.terminate()
        try:
            mgr_proc.wait(timeout=3)
        except Exception:
            mgr_proc.kill()

if __name__ == "__main__":
    copy_brand_assets()
    capture_screenshots()
    print("Asset collection finished!")
