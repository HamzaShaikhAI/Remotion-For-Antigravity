#!/usr/bin/env python3
"""
Builds 3 high-CTR, SEO/GEO-optimized meme + developer-proof thumbnails (1280x720 PNG)
plus 360px mobile feed verification images & A/B/C testing manifests (UNPUBLISHED):
  A: v4_1_ae_done_bro.png         ("AFTER EFFECTS... YOU'RE DONE BRO!")
  B: v4_2_animators_danger.png    ("ANIMATORS IN DANGER?!" / After AI Coded This Video)
  C: v4_3_antigravity_remotion.png ("ANTIGRAVITY GOT REMOTION!" / Create Animations By Code)
"""
import os
import json
import base64
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REA_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills"
ASSETS_DEMO = os.path.join(REA_DIR, "public", "assets", "ai_agent_demo")
ART_DIR = r"C:\Users\win10\.gemini\antigravity\brain\29d5ca18-d502-4dd5-a0e1-3b92048c7f1a"
OUT_DIR = os.path.join(REA_DIR, "out", "new_thumbnails_v4")
os.makedirs(OUT_DIR, exist_ok=True)


def b64_mime(path):
    with open(path, "rb") as f:
        data = base64.b64encode(f.read()).decode("ascii")
    ext = os.path.splitext(path)[1].lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
    return f"data:{mime};base64,{data}"


PROP_AE_TRASH = b64_mime(os.path.join(ART_DIR, "prop_ae_done_bro_1795616421393.jpg"))
PROP_AGY_PRISM = b64_mime(os.path.join(ART_DIR, "prop_antigravity_remotion_1795616417521.jpg"))
CUTTING_MAT = b64_mime(os.path.join(REA_DIR, "public", "textures", "green-cutting-mat.png"))
HS_LOGO = b64_mime(os.path.join(REA_DIR, "public", "assets", "brand", "official_hs_logo.png"))
STUDIO_KEPLER = b64_mime(os.path.join(ASSETS_DEMO, "real_remotion_studio_kepler.png"))
STUDIO_HYBRID = b64_mime(os.path.join(ASSETS_DEMO, "real_remotion_studio_hybrid.png"))
STUDIO_REA = b64_mime(os.path.join(ASSETS_DEMO, "real_remotion_studio_rea.png"))
CLI_TERM = b64_mime(os.path.join(ASSETS_DEMO, "real_cli_terminal.png"))
LIVE_DEMO_FRAME1 = b64_mime(os.path.join(REA_DIR, "out", "final_demo_check_act1.png"))
LIVE_DEMO_FRAME2 = b64_mime(os.path.join(REA_DIR, "out", "final_demo_check_act2.png"))

BASE_STYLE = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px; height: 720px; overflow: hidden;
    font-family: 'Segoe UI', system-ui, sans-serif;
    position: relative; color: #FFFFFF; background: #050811;
  }
  .impact {
    font-family: 'Impact', 'Arial Black', sans-serif;
    text-transform: uppercase;
    letter-spacing: 0.015em;
    line-height: 0.92;
    text-shadow:
      -3px -3px 0 #020617, 3px -3px 0 #020617,
      -3px  3px 0 #020617, 3px  3px 0 #020617,
       0px  9px 0 #020617, 0px 18px 34px rgba(0,0,0,0.95);
  }
  .brand-pill {
    display: flex; align-items: center; gap: 10px;
    background: #FFFDF7; color: #0F172A; padding: 6px 14px 6px 8px;
    border-radius: 10px; border: 3px solid #E2E8F0;
    box-shadow: 0 10px 26px rgba(0,0,0,0.65);
  }
  .brand-pill img { width: 34px; height: 34px; border-radius: 7px; }
"""

THUMBS = {}

# ---------------------------------------------------------------------------
# VARIANT A: "AFTER EFFECTS... YOU'RE DONE BRO!" (Meme + Live Studio Proof)
# ---------------------------------------------------------------------------
THUMBS["v4_1_ae_done_bro.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_STYLE}
  .bg-art {{
    position: absolute; inset: 0;
    background-image: url('{PROP_AE_TRASH}');
    background-size: 108%;
    background-position: -90px 15px;
    filter: contrast(1.12) saturate(1.16);
  }}
  .scrim {{
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(4,6,14,0.86) 0%, rgba(4,6,14,0.22) 45%, rgba(4,6,14,0.45) 100%),
                linear-gradient(90deg, rgba(4,6,14,0.18) 0%, rgba(4,6,14,0.82) 56%, rgba(4,6,14,0.92) 100%);
  }}
  .ae-badge {{
    position: absolute; left: 266px; top: 318px; z-index: 6;
    width: 122px; height: 122px; border-radius: 24px;
    background: linear-gradient(145deg, #1E0B4B 0%, #090221 100%);
    border: 5px solid #A855F7;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Segoe UI', Arial, sans-serif; font-weight: 900; font-size: 62px; color: #C4B5FD;
    transform: rotate(-16deg);
    box-shadow: 0 0 36px rgba(168,85,247,0.75), 0 16px 32px rgba(0,0,0,0.9);
  }}
  .red-x {{
    position: absolute; left: 256px; top: 308px; z-index: 7; width: 142px; height: 142px; pointer-events: none;
  }}
  .stamp-done {{
    position: absolute; left: 48px; bottom: 44px; z-index: 9;
    background: #DC2626; color: #FFFFFF; border: 5px solid #FEF08A;
    font-family: 'Impact', sans-serif; font-size: 44px; padding: 6px 20px; border-radius: 12px;
    transform: rotate(-7deg); box-shadow: 0 12px 30px rgba(220,38,38,0.75);
    letter-spacing: 0.03em;
  }}
  .proof-card {{
    position: relative; background: #FFFDF7; padding: 10px 10px 12px; border-radius: 16px;
    border: 5px solid #10B981; transform: rotate(1.6deg);
    box-shadow: 0 26px 60px rgba(0,0,0,0.95);
  }}
</style></head><body>
  <div class="bg-art"></div>
  <div class="scrim"></div>

  <!-- Top Bar -->
  <div style="position:relative;z-index:8;display:flex;justify-content:space-between;align-items:center;padding:24px 38px 0;">
    <div style="display:flex;align-items:center;gap:12px;">
      <div style="background:#FACC15;color:#090D16;font-weight:900;font-size:21px;padding:7px 18px;border-radius:8px;box-shadow:0 8px 20px rgba(0,0,0,0.5);">AI CODING AGENT + REMOTION</div>
      <div style="background:#10B981;color:#022C22;font-weight:900;font-size:21px;padding:7px 16px;border-radius:8px;">$0 OPEN SOURCE</div>
    </div>
    <div class="brand-pill"><img src="{HS_LOGO}" /><div><div style="font-weight:900;font-size:17px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#059669;">LIVE CODE DEMO</div></div></div>
  </div>

  <!-- Giant Meme Headline -->
  <div style="position:relative;z-index:8;padding:12px 38px 0;">
    <div class="impact" style="font-size:84px;color:#FFFFFF;">
      AFTER EFFECTS... <span style="color:#FACC15;">YOU&rsquo;RE DONE BRO!</span>
    </div>
  </div>

  <!-- Shattered Ae Logo + Stamp Left + Real Remotion Code/Studio Proof Right -->
  <div class="ae-badge">Ae</div>
  <svg class="red-x" viewBox="0 0 100 100">
    <line x1="12" y1="12" x2="88" y2="88" stroke="#EF4444" stroke-width="13" stroke-linecap="round"/>
    <line x1="88" y1="12" x2="12" y2="88" stroke="#EF4444" stroke-width="13" stroke-linecap="round"/>
  </svg>
  <div class="stamp-done">RIP $59/MO TIMELINES</div>

  <div style="position:absolute;right:40px;top:210px;width:620px;z-index:8;display:flex;flex-direction:column;gap:14px;">
    <div class="proof-card">
      <div style="overflow:hidden;border-radius:10px;height:278px;border:2px solid #0F172A;position:relative;">
        <img src="{LIVE_DEMO_FRAME1}" style="width:104%;margin-left:-2%;margin-top:-2%;display:block;" />
        <div style="position:absolute;top:12px;right:12px;background:#022C22;border:3px solid #34D399;color:#6EE7B7;font-family:'Impact',sans-serif;font-size:30px;padding:4px 14px;border-radius:8px;transform:rotate(-4deg);">100% REACT CODE</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 8px 0;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:19px;">
        <span>$ rea render-long --auto</span>
        <span style="color:#059669;">GRADE A &bull; 1080p</span>
      </div>
    </div>
    <div style="background:rgba(10,16,30,0.94);border:3px solid #38BDF8;border-radius:12px;padding:10px 18px;font-family:Consolas,monospace;font-size:21px;font-weight:800;color:#E2E8F0;margin-right:108px;">
      <span style="color:#38BDF8;">0 Keyframes</span> &bull; <span style="color:#34D399;">AI Rendered Every Frame</span>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# VARIANT B: "ANIMATORS IN DANGER?!" (After AI Built This Video)
# ---------------------------------------------------------------------------
THUMBS["v4_2_animators_danger.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_STYLE}
  .mat-bg {{
    position: absolute; inset: 0;
    background-image: url('{CUTTING_MAT}');
    background-size: cover; filter: brightness(0.42) contrast(1.18);
  }}
  .split-glow {{
    position: absolute; inset: 0;
    background: linear-gradient(95deg, rgba(220,38,38,0.34) 0%, rgba(10,14,24,0.84) 48%, rgba(16,185,129,0.28) 100%);
  }}
  .hazard {{
    height: 18px; width: 100%; position: relative; z-index: 6;
    background: repeating-linear-gradient(-45deg, #FACC15, #FACC15 24px, #090D16 24px, #090D16 48px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.8);
  }}
  .panic-card {{
    background: #17080C; border: 4.5px solid #EF4444; border-radius: 18px;
    padding: 16px 20px; position: relative; transform: rotate(-1.5deg);
    box-shadow: 0 24px 54px rgba(0,0,0,0.92), 0 0 36px rgba(239,68,68,0.4);
  }}
  .ai-card {{
    background: #FFFDF7; border: 5px solid #10B981; border-radius: 18px;
    padding: 10px 10px 14px; position: relative; transform: rotate(1.6deg);
    box-shadow: 0 24px 54px rgba(0,0,0,0.95), 0 0 36px rgba(16,185,129,0.35);
    margin-bottom: 18px;
  }}
</style></head><body>
  <div class="mat-bg"></div>
  <div class="split-glow"></div>
  <div class="hazard"></div>

  <!-- Top Hook Header -->
  <div style="position:relative;z-index:8;padding:14px 40px 0;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#EF4444;border:3px solid #FEF08A;color:#FFFFFF;font-weight:900;font-size:21px;padding:6px 18px;border-radius:8px;">AFTER AI ANIMATION &bull; LIVE CODE DEMO</div>
    <div class="brand-pill"><img src="{HS_LOGO}" /><div><div style="font-weight:900;font-size:17px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#DC2626;">INDUSTRY SHIFT</div></div></div>
  </div>

  <!-- Massive Headline -->
  <div style="position:relative;z-index:8;padding:10px 40px 0;">
    <div class="impact" style="font-size:90px;">
      <span style="color:#FFFFFF;">ANIMATORS</span> <span style="color:#FACC15;">IN</span> <span style="color:#FF4747;">DANGER?!</span>
    </div>
  </div>

  <!-- Clash Grid -->
  <div style="position:relative;z-index:8;display:grid;grid-template-columns:0.95fr 1.12fr;gap:26px;padding:16px 40px 30px;align-items:center;">
    <!-- Left: Panicking Animator Meme Card -->
    <div class="panic-card">
      <div style="display:flex;align-items:center;gap:16px;">
        <!-- High-Contrast Panicking Designer SVG -->
        <svg width="144" height="144" viewBox="0 0 120 120" style="flex-shrink:0;">
          <circle cx="60" cy="64" r="46" fill="#FDE047" stroke="#090D16" stroke-width="5"/>
          <!-- Headphones -->
          <path d="M14,62 A46,46 0 0,1 106,62" fill="none" stroke="#1E293B" stroke-width="9"/>
          <rect x="6" y="48" width="14" height="32" rx="6" fill="#EF4444" stroke="#090D16" stroke-width="3"/>
          <rect x="100" y="48" width="14" height="32" rx="6" fill="#EF4444" stroke="#090D16" stroke-width="3"/>
          <!-- Wide Shocked Eyes -->
          <ellipse cx="43" cy="54" rx="11" ry="14" fill="#FFFFFF" stroke="#090D16" stroke-width="3.5"/>
          <ellipse cx="77" cy="54" rx="11" ry="14" fill="#FFFFFF" stroke="#090D16" stroke-width="3.5"/>
          <circle cx="45" cy="56" r="4" fill="#090D16"/>
          <circle cx="75" cy="56" r="4" fill="#090D16"/>
          <!-- Raised brows -->
          <path d="M31,34 Q43,26 53,34" fill="none" stroke="#090D16" stroke-width="4" stroke-linecap="round"/>
          <path d="M67,34 Q77,26 89,34" fill="none" stroke="#090D16" stroke-width="4" stroke-linecap="round"/>
          <!-- Screaming O-mouth -->
          <ellipse cx="60" cy="86" rx="14" ry="16" fill="#7F1D1D" stroke="#090D16" stroke-width="4"/>
          <path d="M51,92 Q60,84 69,92" fill="#FB7185"/>
          <!-- Sweat drop -->
          <path d="M102,26 Q110,40 102,46 Q94,40 102,26 Z" fill="#38BDF8" stroke="#090D16" stroke-width="2.5"/>
        </svg>
        <div>
          <div style="background:#DC2626;color:#FFFFFF;font-weight:900;font-size:19px;padding:4px 12px;border-radius:6px;display:inline-block;">MANUAL MOTION EDITOR</div>
          <div style="font-family:'Impact',sans-serif;font-size:38px;color:#FECACA;margin-top:6px;line-height:1;">14 HRS TIMELINE</div>
          <div style="font-family:Consolas,monospace;font-size:19px;font-weight:800;color:#FCA5A5;margin-top:6px;">9,400 Manual Keyframes</div>
        </div>
      </div>

      <!-- Fake cluttered broken keyframe mess -->
      <div style="margin-top:14px;background:#090407;border:2px solid #991B1B;border-radius:10px;padding:12px 14px 36px;font-family:Consolas,monospace;font-size:18px;font-weight:800;">
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <span style="flex:1;height:14px;background:#EF4444;border-radius:4px;"></span>
          <span style="flex:2;height:14px;background:#F59E0B;border-radius:4px;"></span>
          <span style="flex:1;height:14px;background:#EF4444;border-radius:4px;"></span>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <span style="flex:2;height:14px;background:#991B1B;border-radius:4px;"></span>
          <span style="flex:1;height:14px;background:#EF4444;border-radius:4px;"></span>
          <span style="flex:2;height:14px;background:#B91C1C;border-radius:4px;"></span>
        </div>
        <div style="color:#F87171;">[PAIN] Re-export #18 failed!</div>
      </div>

      <div style="position:absolute;bottom:-22px;right:20px;background:#DC2626;border:4px solid #FEF08A;color:#FFFFFF;font-family:'Impact',sans-serif;font-size:38px;padding:4px 18px;border-radius:10px;transform:rotate(-4deg);box-shadow:0 8px 24px rgba(0,0,0,0.8);">JOB AT RISK?!</div>
    </div>

    <!-- Center Meme Bolt -->
    <div style="position:absolute;left:554px;top:365px;z-index:12;width:72px;height:72px;border-radius:50%;background:#FACC15;border:5px solid #090D16;display:flex;align-items:center;justify-content:center;font-family:'Impact',sans-serif;font-size:36px;color:#090D16;box-shadow:0 12px 30px rgba(0,0,0,0.9);">VS</div>

    <!-- Right: Autonomous AI Code Compiler Proof -->
    <div class="ai-card">
      <div style="overflow:hidden;border-radius:10px;height:305px;border:2px solid #0F172A;position:relative;">
        <img src="{LIVE_DEMO_FRAME2}" style="width:104%;margin-left:-2%;margin-top:-2%;display:block;" />
        <div style="position:absolute;top:12px;left:12px;background:#022C22;border:3px solid #34D399;color:#6EE7B7;font-family:'Impact',sans-serif;font-size:32px;padding:5px 16px;border-radius:10px;transform:rotate(-6deg);">0 MANUAL EDITS</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 8px 0;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:19px;">
        <span>AI AGENT &rarr; REACT 1080p MP4</span>
        <span style="color:#059669;">OPEN SOURCE</span>
      </div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# VARIANT C: "ANTIGRAVITY GOT ITS OWN REMOTION!" (Ecosystem + GEO Discovery)
# ---------------------------------------------------------------------------
THUMBS["v4_3_antigravity_remotion.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_STYLE}
  .bg-art {{
    position: absolute; inset: 0;
    background-image: url('{PROP_AGY_PRISM}');
    background-size: 108%;
    background-position: center 45px;
    filter: contrast(1.14) saturate(1.18);
  }}
  .scrim {{
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(4,7,15,0.90) 0%, rgba(4,7,15,0.28) 42%, rgba(4,7,15,0.52) 100%);
  }}
  .float-card-left {{
    position: absolute; left: 36px; top: 274px; width: 410px; z-index: 8;
    background: rgba(8,14,28,0.94); border: 4px solid #38BDF8; border-radius: 16px;
    padding: 15px 20px; transform: rotate(-1.8deg);
    box-shadow: 0 24px 54px rgba(0,0,0,0.92), 0 0 28px rgba(56,189,248,0.35);
  }}
  .float-card-right {{
    position: absolute; right: 36px; top: 268px; width: 430px; z-index: 8;
    background: #FFFDF7; border: 5px solid #FACC15; border-radius: 16px;
    padding: 9px 9px 11px; transform: rotate(1.6deg);
    box-shadow: 0 24px 54px rgba(0,0,0,0.95), 0 0 32px rgba(250,204,21,0.35);
  }}
</style></head><body>
  <div class="bg-art"></div>
  <div class="scrim"></div>

  <!-- Top GEO / Ecosystem Pill + Brand -->
  <div style="position:relative;z-index:8;display:flex;justify-content:space-between;align-items:center;padding:22px 38px 0;">
    <div style="display:flex;align-items:center;gap:12px;">
      <!-- Antigravity Iridescent Triangle Delta Emblem -->
      <div style="width:42px;height:42px;border-radius:10px;background:#0F172A;border:2.5px solid #A855F7;display:flex;align-items:center;justify-content:center;">
        <svg width="26" height="26" viewBox="0 0 24 24">
          <defs><linearGradient id="ag" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#A855F7"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
          <path d="M12 3 L21 19 L16 19 L12 11.5 L8 19 L3 19 Z" fill="url(#ag)"/>
        </svg>
      </div>
      <div style="background:linear-gradient(90deg,#6D28D9,#0284C7);border:2.5px solid #7DD3FC;color:#FFFFFF;font-weight:900;font-size:21px;padding:6px 18px;border-radius:8px;">GOOGLE ANTIGRAVITY NATIVE SKILL</div>
    </div>
    <div class="brand-pill"><img src="{HS_LOGO}" /><div><div style="font-weight:900;font-size:17px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#0284C7;">REMOTION FOR AGY</div></div></div>
  </div>

  <!-- Massive Single-Line GEO Headline + Unobstructed Sub-Pill -->
  <div style="position:relative;z-index:8;padding:12px 26px 0;text-align:center;">
    <div class="impact" style="font-size:74px;">
      <span style="color:#38BDF8;">ANTIGRAVITY</span> <span style="color:#FFFFFF;">GOT ITS OWN</span> <span style="color:#FACC15;">REMOTION!</span>
    </div>
    <div style="display:inline-block;margin-top:12px;background:#022C22;border:3px solid #10B981;color:#34D399;font-family:Consolas,monospace;font-weight:900;font-size:22px;padding:6px 24px;border-radius:99px;box-shadow:0 8px 22px rgba(0,0,0,0.8);">
      CREATE PRO ANIMATIONS WITH 100% AI CODE
    </div>
  </div>

  <!-- Left CLI & Skill Card -->
  <div class="float-card-left">
    <div style="background:#38BDF8;color:#030712;font-weight:900;font-size:17px;padding:4px 12px;border-radius:6px;display:inline-block;margin-bottom:10px;">REA-CLI NATIVE ENGINE</div>
    <div style="font-family:Consolas,monospace;font-size:21px;line-height:1.5;font-weight:800;">
      <div style="color:#FACC15;">$ rea preview</div>
      <div style="color:#34D399;">&check; spring() + Audio Sync</div>
      <div style="color:#38BDF8;">$ rea art-director</div>
      <div style="color:#34D399;">&check; Grade A (&lt;3s QA)</div>
      <div style="color:#E2E8F0;margin-top:4px;">&raquo; 1080p -14 LUFS MP4</div>
    </div>
    <div style="margin-top:12px;background:#10B981;color:#022C22;font-family:'Impact',sans-serif;font-size:28px;padding:4px 14px;border-radius:8px;display:inline-block;">BUILT FOR CODERS</div>
  </div>

  <!-- Right Live Studio Preview Card (Clean clearance above 05:36 timestamp!) -->
  <div class="float-card-right">
    <div style="overflow:hidden;border-radius:10px;height:242px;border:2px solid #0F172A;position:relative;">
      <img src="{LIVE_DEMO_FRAME1}" style="width:105%;margin-left:-2%;margin-top:-2%;display:block;" />
      <div style="position:absolute;bottom:10px;left:10px;background:#DC2626;border:3px solid #FEF08A;color:#FFFFFF;font-family:'Impact',sans-serif;font-size:26px;padding:3px 12px;border-radius:8px;transform:rotate(-4deg);">NO TIMELINE EDITING</div>
    </div>
    <div style="display:flex;justify-content:space-between;padding:8px 6px 0;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:17px;">
      <span>REMOTION STUDIO LIVE</span>
      <span style="color:#0284C7;">MIT OPEN SOURCE</span>
    </div>
  </div>
</body></html>"""


def main():
    with sync_playwright() as p:
        exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        browser = (
            p.chromium.launch(headless=True, executable_path=exe)
            if os.path.exists(exe)
            else p.chromium.launch(channel="chrome", headless=True)
        )
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=2)

        full_paths = []
        feed_paths = []
        for fname, html_doc in THUMBS.items():
            hi = os.path.join(OUT_DIR, "_hi_" + fname)
            out_png = os.path.join(OUT_DIR, fname)
            art_png = os.path.join(ART_DIR, fname)
            feed_png = os.path.join(OUT_DIR, "feed360_" + fname)

            page.set_content(html_doc, wait_until="load")
            page.screenshot(path=hi, type="png")
            with Image.open(hi) as im:
                sharp = im.resize((1280, 720), Image.Resampling.LANCZOS)
                sharp.save(out_png, "PNG", optimize=True)
                sharp.save(art_png, "PNG", optimize=True)
                sharp.resize((360, 202), Image.Resampling.LANCZOS).save(feed_png, "PNG")
            os.remove(hi)
            kb = os.path.getsize(out_png) / 1024
            print(f"[AB THUMB] {fname}: {kb:.1f} KB (1280x720 PNG)")
            full_paths.append((fname, out_png))
            feed_paths.append((fname, feed_png))

        browser.close()

    # Build 3-up side-by-side contact sheet (1920x420 with A/B/C headers)
    sheet = Image.new("RGB", (1920, 420), (8, 12, 20))
    draw = ImageDraw.Draw(sheet)
    labels = [
        "ARM A: AFTER EFFECTS DONE BRO (MEME)",
        "ARM B: ANIMATORS IN DANGER?! (STAKES)",
        "ARM C: ANTIGRAVITY GOT REMOTION (GEO)",
    ]
    for i, (fname, pth) in enumerate(full_paths):
        tile = Image.open(pth).resize((620, 349), Image.Resampling.LANCZOS)
        x = 15 + i * 635
        sheet.paste(tile, (x, 54))
        draw.text((x + 8, 18), labels[i], fill=(250, 204, 21))
    sheet_out = os.path.join(OUT_DIR, "ab_test_sheet_v4.png")
    sheet_art = os.path.join(ART_DIR, "ab_test_sheet_v4.png")
    sheet.save(sheet_out, "PNG", optimize=True)
    sheet.save(sheet_art, "PNG", optimize=True)

    # Also build exact 360px YouTube Home Feed clarity simulation sheet
    feed_sheet = Image.new("RGB", (1140, 260), (15, 15, 15))
    fdraw = ImageDraw.Draw(feed_sheet)
    for i, (fname, fpth) in enumerate(feed_paths):
        im = Image.open(fpth)
        x = 15 + i * 375
        feed_sheet.paste(im, (x, 38))
        # Simulate YouTube 05:36 duration pill in bottom-right corner
        fdraw.rectangle([x + 306, 214, x + 354, 234], fill=(15, 15, 15))
        fdraw.text((x + 313, 218), "05:36", fill=(255, 255, 255))
        fdraw.text((x, 12), f"360p FEED TEST - ARM {'ABC'[i]}", fill=(56, 189, 248))
    feed_sheet_art = os.path.join(ART_DIR, "ab_test_360p_feed_sheet_v4.png")
    feed_sheet.save(feed_sheet_art, "PNG", optimize=True)

    # Emit standardized A/B testing matrix JSON
    ab_matrix = {
        "videoTitle": "This Video Was Rendered 100% by an AI Coding Agent (Live Code Demo)",
        "videoPath": os.path.join(REA_DIR, "out", "ai_agent_live_code_demo.mp4"),
        "experimentType": "YOUTUBE_AB_C_3_WAY_TEST",
        "metrics": ["Average Watch Time Share (YouTube Test & Compare)", "CTR @ First 48h", "Views/Impression"],
        "arms": [
            {
                "arm": "A",
                "id": "ae_done_bro_meme",
                "hookAngle": "Viral Meme Knockout (After Effects Done Bro)",
                "thumbnailPath": os.path.join(OUT_DIR, "v4_1_ae_done_bro.png"),
                "feedPreviewPath": os.path.join(OUT_DIR, "feed360_v4_1_ae_done_bro.png"),
                "companionTitle": "This Video Was Rendered 100% by an AI Coding Agent (After Effects Who?)",
                "seoGeoTags": ["After Effects alternative AI", "Remotion vs After Effects", "AI coding agent video"]
            },
            {
                "arm": "B",
                "id": "animators_in_danger",
                "hookAngle": "Industry Disruption Stakes (Animators In Danger?!)",
                "thumbnailPath": os.path.join(OUT_DIR, "v4_2_animators_danger.png"),
                "feedPreviewPath": os.path.join(OUT_DIR, "feed360_v4_2_animators_danger.png"),
                "companionTitle": "Animators in Danger? This Entire Video Was Rendered by an AI Coding Agent",
                "seoGeoTags": ["AI animation replacing animators", "AI motion graphics code", "autonomous AI video demo"]
            },
            {
                "arm": "C",
                "id": "antigravity_got_remotion",
                "hookAngle": "Google Antigravity Native Ecosystem Discovery (GEO)",
                "thumbnailPath": os.path.join(OUT_DIR, "v4_3_antigravity_remotion.png"),
                "feedPreviewPath": os.path.join(OUT_DIR, "feed360_v4_3_antigravity_remotion.png"),
                "companionTitle": "Antigravity Got Its Own Remotion! (100% AI Agent Rendered Live Code Demo)",
                "seoGeoTags": ["Google Antigravity Remotion", "Remotion For Antigravity", "Antigravity AI animations"]
            }
        ]
    }
    ab_json_out = os.path.join(OUT_DIR, "ab-matrix.json")
    ab_json_meta = os.path.join(REA_DIR, "public", "metadata", "ab_test_ai_demo.json")
    for pth in (ab_json_out, ab_json_meta):
        with open(pth, "w", encoding="utf-8") as f:
            json.dump(ab_matrix, f, indent=2)
    print(f"[AB MATRIX] {ab_json_out} & {ab_json_meta}")
    print(f"[SHEETS] {sheet_art} | {feed_sheet_art}")


if __name__ == "__main__":
    main()
