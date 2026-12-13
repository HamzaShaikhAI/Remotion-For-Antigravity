#!/usr/bin/env python3
"""
Renders an ultra-sharp, zero-blur 1280x720 PNG YouTube thumbnail via headless Chromium.
Avoids JPEG 4:2:0 subsampling blur, avoids tiny unreadable UI screenshot text,
and leaves bottom-right clear of YouTube's duration timestamp badge.
"""
import os
import base64
from PIL import Image
from playwright.sync_api import sync_playwright

OUT_PNG = r"C:\Users\win10\Documents\antigravity-remotion-skills\out\agentforge_sharp_thumb.png"
FEED_PREVIEW = r"C:\Users\win10\Documents\antigravity-remotion-skills\out\agentforge_sharp_thumb_360p_check.png"
ICON_PATH = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\assets\agentforge_doc\agentforge-icon.png"

with open(ICON_PATH, "rb") as f:
    ICON_B64 = base64.b64encode(f.read()).decode("ascii")

HTML = f"""<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {{
    font-family: 'ThumbImpact';
    src: local('Impact'), local('Arial Black'), local('Segoe UI Black');
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    width: 1280px;
    height: 720px;
    overflow: hidden;
    background: #0B121E;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    position: relative;
    color: #FFFFFF;
  }}
  /* Clean low-noise blueprint mat grid (thick sparse lines prevent YouTube compression shimmer) */
  .grid-bg {{
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(56, 189, 248, 0.11) 2px, transparent 2px),
      linear-gradient(to bottom, rgba(56, 189, 248, 0.11) 2px, transparent 2px);
    background-size: 80px 80px;
  }}
  .vignette {{
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 52% 45%, rgba(16, 185, 129, 0.12) 0%, rgba(11, 18, 30, 0.45) 65%, rgba(4, 7, 13, 0.88) 100%);
  }}

  /* Top Header Strip */
  .top-bar {{
    position: relative;
    z-index: 10;
    padding: 34px 48px 0 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }}
  .kicker {{
    background: #0284C7;
    color: #FFFFFF;
    padding: 8px 24px;
    border-radius: 10px;
    font-weight: 900;
    font-size: 22px;
    letter-spacing: 0.06em;
    border: 3px solid #38BDF8;
    box-shadow: 0 8px 20px rgba(0,0,0,0.45);
  }}
  .badge-right {{
    background: #064E3B;
    color: #34D399;
    padding: 8px 22px;
    border-radius: 10px;
    font-weight: 900;
    font-size: 22px;
    letter-spacing: 0.05em;
    border: 3px solid #10B981;
    box-shadow: 0 8px 20px rgba(0,0,0,0.45);
  }}

  /* Giant Crisp Typography Hero */
  .hero-text {{
    position: relative;
    z-index: 10;
    padding: 16px 48px 0 48px;
    line-height: 0.96;
  }}
  .line1 {{
    font-family: 'Impact', 'Arial Black', sans-serif;
    font-size: 106px;
    letter-spacing: 0.015em;
    color: #FFFFFF;
    text-shadow: 0 8px 0 #020617, 0 14px 28px rgba(0,0,0,0.7);
  }}
  .line2 {{
    font-family: 'Impact', 'Arial Black', sans-serif;
    font-size: 106px;
    letter-spacing: 0.015em;
    color: #FACC15;
    text-shadow: 0 8px 0 #020617, 0 14px 28px rgba(0,0,0,0.7);
    margin-top: 4px;
  }}

  /* Lower Two-Column Stage (clean & huge elements readable at 320px width!) */
  .stage {{
    position: relative;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 26px 48px 0 48px;
    gap: 24px;
  }}

  /* Left Spec Polaroid */
  .left-card {{
    width: 560px;
    background: #FFFDF7;
    border-radius: 18px;
    padding: 14px;
    border: 5px solid #38BDF8;
    box-shadow: 0 22px 44px rgba(0,0,0,0.75);
    transform: rotate(-1.5deg);
  }}
  .term-box {{
    background: #0D1117;
    border-radius: 10px;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 13px;
  }}
  .term-row {{
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 27px;
    font-weight: 900;
  }}
  .pill-num {{
    padding: 3px 12px;
    border-radius: 7px;
    font-size: 24px;
    min-width: 78px;
    text-align: center;
  }}
  .card-footer {{
    text-align: center;
    padding-top: 10px;
    font-family: 'Consolas', monospace;
    font-weight: 900;
    font-size: 20px;
    color: #0F172A;
    letter-spacing: 0.03em;
  }}

  /* Center Logo Connector */
  .center-hub {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    transform: translateY(-10px);
  }}
  .hub-icon {{
    width: 148px;
    height: 148px;
    border-radius: 30px;
    border: 5px solid #FACC15;
    background: #0B121E;
    padding: 10px;
    box-shadow: 0 0 38px rgba(250, 204, 21, 0.35), 0 18px 34px rgba(0,0,0,0.8);
  }}
  .hub-icon img {{
    width: 100%;
    height: 100%;
    object-fit: contain;
  }}
  .arrow-badge {{
    background: #10B981;
    color: #051B12;
    font-weight: 900;
    font-size: 20px;
    padding: 5px 14px;
    border-radius: 99px;
    border: 3px solid #A7F3D0;
    box-shadow: 0 8px 18px rgba(0,0,0,0.6);
  }}

  /* Right Big Iconic Stack (ZERO tiny blurred screenshots! Crisp giant logos + labels!) */
  .right-stack {{
    width: 440px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    transform: translateY(-16px) rotate(1.2deg);
    margin-bottom: 34px; /* keeps bottom-right YouTube timestamp 10:37 completely clear! */
  }}
  .tool-tile {{
    background: #131E32;
    border: 3px solid #334155;
    border-radius: 16px;
    padding: 16px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 12px 24px rgba(0,0,0,0.55);
  }}
  .tool-tile.highlight {{
    background: #064E3B;
    border-color: #10B981;
  }}
  .tool-name {{
    font-size: 24px;
    font-weight: 900;
    color: #F8FAFC;
    letter-spacing: -0.01em;
  }}
  .svg-box {{
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="vignette"></div>

  <div class="top-bar">
    <div class="kicker">FOR GOOGLE ANTIGRAVITY</div>
    <div class="badge-right">OPEN SOURCE · ZERO LEAKS</div>
  </div>

  <div class="hero-text">
    <div class="line1">BEST MCP CONNECTOR</div>
    <div class="line2">FOR ANTIGRAVITY?!</div>
  </div>

  <div class="stage">
    <div class="left-card">
      <div class="term-box">
        <div class="term-row" style="color: #38BDF8;">
          <span class="pill-num" style="background: rgba(56,189,248,0.2); border: 2px solid #38BDF8;">56</span>
          <span>MCP SERVERS READY</span>
        </div>
        <div class="term-row" style="color: #34D399;">
          <span class="pill-num" style="background: rgba(16,185,129,0.2); border: 2px solid #10B981;">38</span>
          <span>BUILT-IN BRIDGES</span>
        </div>
        <div class="term-row" style="color: #FACC15;">
          <span class="pill-num" style="background: rgba(250,204,21,0.2); border: 2px solid #FACC15;">0</span>
          <span>ENV LEAKS (DPAPI)</span>
        </div>
        <div class="term-row" style="color: #FB7185;">
          <span class="pill-num" style="background: rgba(244,63,94,0.2); border: 2px solid #F43F5E;">5-TIER</span>
          <span>APPROVAL GUARDRAIL</span>
        </div>
      </div>
      <div class="card-footer">AGENTFORGE v1.1 · 508/508 TESTS PASSED</div>
    </div>

    <div class="center-hub">
      <div class="hub-icon">
        <img src="data:image/png;base64,{ICON_B64}" />
      </div>
      <div class="arrow-badge">1-CLICK &#x2192;</div>
    </div>

    <div class="right-stack">
      <div class="tool-tile" style="border-color: #38BDF8;">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="#FFFFFF" width="36" height="36"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
        </div>
        <span class="tool-name">GitHub</span>
      </div>

      <div class="tool-tile" style="border-color: #EF4444;">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="#EF4444" width="36" height="36"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
        </div>
        <span class="tool-name">YouTube</span>
      </div>

      <div class="tool-tile" style="border-color: #F97316;">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="#F97316" width="36" height="36"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        </div>
        <span class="tool-name">Cloudflare</span>
      </div>

      <div class="tool-tile" style="border-color: #60A5FA;">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="#60A5FA" width="34" height="34"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v6c0 1.66 4.03 3 9 3s9-1.34 9-3V5" fill="none" stroke="#60A5FA" stroke-width="2.2"/><path d="M3 11v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6" fill="none" stroke="#60A5FA" stroke-width="2.2"/></svg>
        </div>
        <span class="tool-name">Postgres</span>
      </div>

      <div class="tool-tile" style="border-color: #A855F7;">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="#C084FC" width="34" height="34"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </div>
        <span class="tool-name">Flow Veo</span>
      </div>

      <div class="tool-tile highlight">
        <div class="svg-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="3" width="34" height="34"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </div>
        <span class="tool-name" style="color: #6EE7B7;">+50 MCPs</span>
      </div>
    </div>
  </div>
</body>
</html>
"""

def main():
    os.makedirs(os.path.dirname(OUT_PNG), exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        )
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        page.set_content(HTML, wait_until="load")
        page.screenshot(path=OUT_PNG, type="png")
        browser.close()

    kb = os.path.getsize(OUT_PNG) / 1024
    print(f"Rendered ultra-sharp PNG thumbnail: {OUT_PNG} ({kb:.1f} KB)")

    # Save 336x189 feed simulation image so we can inspect readability at YouTube card size!
    im = Image.open(OUT_PNG).resize((336, 189), Image.Resampling.LANCZOS)
    im.save(FEED_PREVIEW)
    print(f"Saved feed-scale preview: {FEED_PREVIEW}")

if __name__ == "__main__":
    main()
