#!/usr/bin/env python3
"""
Renders 6 brand-new High-CTR 1280x720 lossless PNG thumbnails (UNPUBLISHED, staged for user approval)
combining what performs on @HamzaShaikhAI (tactile cutting-mat craft, tilted polaroid proof cards,
rubber stamps, 3D Impact type) with 2026 CTR best practices (zoomed razor-sharp real assets, zero tiny
blurry full-screen tables, clean bottom-right timestamp corner, verified 360px feed legibility).
"""
import os
import base64
from PIL import Image
from playwright.sync_api import sync_playwright

REA_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills"
ASSETS_DEMO = os.path.join(REA_DIR, "public", "assets", "ai_agent_demo")
ART_DIR = r"C:\Users\win10\.gemini\antigravity\brain\29d5ca18-d502-4dd5-a0e1-3b92048c7f1a"
OUT_DIR = os.path.join(REA_DIR, "out", "new_thumbnails_v3")
os.makedirs(OUT_DIR, exist_ok=True)


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def b64_mime(path):
    ext = os.path.splitext(path)[1].lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
    return f"data:{mime};base64,{b64(path)}"


# Preload real assets collected from this machine & repo
ASSET_CUTTING_MAT = b64_mime(os.path.join(REA_DIR, "public", "textures", "green-cutting-mat.png"))
ASSET_HS_LOGO = b64_mime(os.path.join(REA_DIR, "public", "assets", "brand", "official_hs_logo.png"))
ASSET_AF_ICON = b64_mime(os.path.join(REA_DIR, "public", "assets", "agentforge_doc", "agentforge-icon.png"))
ASSET_STUDIO_KEPLER = b64_mime(os.path.join(ASSETS_DEMO, "real_remotion_studio_kepler.png"))
ASSET_STUDIO_REA = b64_mime(os.path.join(ASSETS_DEMO, "real_remotion_studio_rea.png"))
ASSET_CLI_TERM = b64_mime(os.path.join(ASSETS_DEMO, "real_cli_terminal.png"))
ASSET_AF_CATALOG = b64_mime(os.path.join(ASSETS_DEMO, "real_af_catalog.png"))
ASSET_GT740 = b64_mime(os.path.join(REA_DIR, "public", "images", "kepler_hardware", "gt740_isometric_hero.jpg"))
ASSET_ELDEN = b64_mime(os.path.join(REA_DIR, "public", "assets", "game_posters", "elden_ring.jpg"))
ASSET_CP2077 = b64_mime(os.path.join(REA_DIR, "public", "assets", "game_posters", "cyberpunk2077.jpg"))
ASSET_DMC5 = b64_mime(os.path.join(REA_DIR, "public", "assets", "game_posters", "dmc5.jpg"))
ASSET_STRAY = b64_mime(os.path.join(REA_DIR, "public", "assets", "game_posters", "stray.jpg"))
ASSET_KEPLER_THUMB = b64_mime(os.path.join(REA_DIR, "public", "assets", "rea_showcase", "keplerbridge_thumbnail.png"))

BASE_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px; height: 720px; overflow: hidden;
    font-family: 'Segoe UI', system-ui, sans-serif;
    position: relative; color: #FFFFFF; background: #070C14;
  }
  .mat-bg {
    position: absolute; inset: 0;
    background-image: url('""" + ASSET_CUTTING_MAT + """');
    background-size: cover; filter: brightness(0.45) contrast(1.15);
  }
  .vignette {
    position: absolute; inset: 0;
    background: radial-gradient(circle at 50% 45%, rgba(16,185,129,0.12) 0%, rgba(4,7,14,0.86) 85%);
  }
  .headline {
    font-family: 'Impact', 'Arial Black', sans-serif;
    text-transform: uppercase;
    letter-spacing: 0.015em;
    line-height: 0.94;
    text-shadow: 0 7px 0 #020617, 0 14px 30px rgba(0,0,0,0.92);
  }
  .brand-pill {
    display: flex; align-items: center; gap: 10px;
    background: #FFFDF7; color: #0F172A; padding: 7px 15px 7px 9px;
    border-radius: 10px; border: 3px solid #CBD5E1;
    box-shadow: 0 10px 24px rgba(0,0,0,0.55);
    transform: rotate(-1.5deg);
  }
  .brand-pill img { width: 38px; height: 38px; border-radius: 7px; }
"""

THUMBS = {}

# ---------------------------------------------------------------------------
# 1A. NEW VIDEO — Variant A: "0 KEYFRAMES. 100% AI CODE!" (Split Proof)
# ---------------------------------------------------------------------------
THUMBS["v3_new_ai_agent_demo_A.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 28px 42px; display: flex; flex-direction: column; justify-content: space-between; }}
  .blueprint {{ position:absolute; inset:0; background-image: linear-gradient(rgba(56,189,248,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(56,189,248,0.12) 2px, transparent 2px); background-size: 64px 64px; }}
  .cards {{ position:relative; z-index:4; display:grid; grid-template-columns: 1fr 1.15fr; gap:28px; align-items:center; flex:1; margin-top:12px; padding-bottom: 14px; }}
  .polaroid {{
    background:#FFFDF7; padding:12px 12px 16px; border-radius:14px; border:4px solid #38BDF8;
    box-shadow: 0 22px 48px rgba(0,0,0,0.85); transform: rotate(-1.8deg); position:relative;
  }}
  .polaroid-right {{
    background:#FFFDF7; padding:10px 10px 14px; border-radius:14px; border:4px solid #10B981;
    box-shadow: 0 22px 48px rgba(0,0,0,0.85); transform: rotate(1.6deg) translateY(-10px); position:relative;
    margin-bottom: 18px;
  }}
  .tape {{ position:absolute; top:-14px; left:38%; width:130px; height:26px; background:rgba(250,204,21,0.92); transform:rotate(-2deg); }}
  .stamp-red {{
    position:absolute; right:14px; top:14px; border:5px solid #EF4444; background:rgba(220,38,38,0.94);
    color:#FFFFFF; font-family:'Impact',sans-serif; font-size:34px; padding:5px 16px; border-radius:10px;
    transform: rotate(-8deg); box-shadow: 0 8px 24px rgba(239,68,68,0.65); letter-spacing:0.04em;
  }}
  .stamp-green {{
    position:absolute; left:18px; bottom:52px; border:5px solid #34D399; background:rgba(6,78,59,0.94);
    color:#6EE7B7; font-family:'Impact',sans-serif; font-size:36px; padding:6px 18px; border-radius:10px;
    transform: rotate(-7deg); box-shadow: 0 8px 24px rgba(16,185,129,0.55); letter-spacing:0.04em;
  }}
</style></head><body>
  <div class="mat-bg"></div><div class="blueprint"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#FACC15;color:#0F172A;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;transform:rotate(-1deg);box-shadow:0 8px 18px rgba(0,0,0,0.45);">NO PREMIERE &bull; NO AFTER EFFECTS</div>
    <div class="brand-pill"><img src="{ASSET_HS_LOGO}" /><div><div style="font-weight:900;font-size:18px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#0284C7;">LIVE CODE DEMO</div></div></div>
  </div>
  <div style="position:relative;z-index:4;margin-top:6px;">
    <div class="headline" style="font-size:92px;"><span style="color:#38BDF8;">0 KEYFRAMES.</span> <span style="color:#FACC15;">100% AI CODE!</span></div>
  </div>
  <div class="cards">
    <div class="polaroid">
      <div class="tape"></div>
      <div style="background:#0B111E;border-radius:8px;padding:18px 20px;font-family:Consolas,monospace;font-size:23px;line-height:1.45;font-weight:700;">
        <div style="color:#38BDF8;">$ npx tsc --noEmit</div>
        <div style="color:#34D399;">&check; 0 TypeScript Errors</div>
        <div style="color:#38BDF8;margin-top:6px;">$ rea art-director --video</div>
        <div style="color:#34D399;">&check; Grade A (&lt;3.0s Delta)</div>
        <div style="color:#FACC15;margin-top:6px;">$ rea render-long --auto</div>
        <div style="color:#E2E8F0;">&raquo; 10,080 Frames @ 1080p</div>
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">AI AGENT TERMINAL OUTPUT</div>
      <div class="stamp-red">0 TIMELINES</div>
    </div>
    <div class="polaroid-right">
      <div class="tape" style="background:rgba(56,189,248,0.92);transform:rotate(2deg);"></div>
      <div style="overflow:hidden;border-radius:8px;height:305px;border:2px solid #0F172A;">
        <img src="{ASSET_STUDIO_KEPLER}" style="width:118%;margin-left:-9%;margin-top:-4%;display:block;" />
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">REAL REMOTION STUDIO IN CHROMIUM</div>
      <div class="stamp-green">LIVE RENDER PROOF</div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# 1B. NEW VIDEO — Variant B: "AI RENDERED THIS VIDEO!" (Bold Hero + React Code)
# ---------------------------------------------------------------------------
THUMBS["v3_new_ai_agent_demo_B.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 28px 42px; display:flex; flex-direction:column; justify-content:space-between; }}
  .glow {{ position:absolute; inset:0; background: radial-gradient(circle at 68% 60%, rgba(16,185,129,0.22), transparent 60%); }}
  .hero-grid {{ position:relative; z-index:4; display:grid; grid-template-columns: 1.05fr 1fr; gap:28px; align-items:center; flex:1; }}
</style></head><body>
  <div class="mat-bg"></div><div class="glow"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#0284C7;border:3px solid #7DD3FC;color:#FFFFFF;padding:8px 22px;border-radius:10px;font-weight:900;font-size:22px;">REMOTION + ANTIGRAVITY MCP</div>
    <div class="brand-pill"><img src="{ASSET_HS_LOGO}" /><div><div style="font-weight:900;font-size:18px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#059669;">OPEN SOURCE MIT</div></div></div>
  </div>
  <div class="hero-grid">
    <div style="display:flex;flex-direction:column;gap:18px;">
      <div class="headline" style="font-size:96px;line-height:0.92;">
        <div style="color:#FFFFFF;">AI CODED</div>
        <div style="color:#FACC15;">THIS VIDEO!</div>
      </div>
      <div style="background:#0A0F1C;border:4px solid #38BDF8;border-radius:14px;padding:18px 22px;font-family:Consolas,monospace;font-size:24px;line-height:1.45;font-weight:700;box-shadow:0 20px 44px rgba(0,0,0,0.85);">
        <div><span style="color:#60A5FA;">&lt;Composition</span> <span style="color:#FACC15;">id</span>=<span style="color:#34D399;">"AiAgentDemo"</span></div>
        <div style="padding-left:20px;"><span style="color:#FACC15;">fps</span>=&#123;30&#125; <span style="color:#FACC15;">width</span>=&#123;1920&#125; /&gt;</div>
        <div style="color:#94A3B8;margin-top:6px;">// + Real CLI &amp; Browser Capture</div>
      </div>
    </div>
    <div style="position:relative;transform:rotate(1.8deg) translateY(-10px);margin-bottom:20px;">
      <div style="background:#FFFDF7;padding:12px 12px 16px;border-radius:16px;border:5px solid #10B981;box-shadow:0 24px 56px rgba(0,0,0,0.9);">
        <div style="overflow:hidden;border-radius:8px;height:360px;border:2px solid #0F172A;">
          <img src="{ASSET_STUDIO_REA}" style="width:125%;margin-left:-12%;margin-top:-3%;display:block;" />
        </div>
        <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:21px;margin-top:10px;">60/30 FPS REACT COMPILER LIVE</div>
      </div>
      <div style="position:absolute;top:-20px;right:-10px;background:#10B981;border:4px solid #D1FAE5;color:#022C22;font-family:'Impact',sans-serif;font-size:38px;padding:6px 20px;border-radius:10px;transform:rotate(-8deg);box-shadow:0 10px 26px rgba(16,185,129,0.6);">LIVE PROOF</div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# 2. KEPLERBRIDGE UPGRADED (ldXiVQivh6I) — Crisp macro GT740 + Game FPS Badges
# ---------------------------------------------------------------------------
THUMBS["v3_keplerbridge_gt740.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 26px 42px; display:flex; flex-direction:column; justify-content:space-between; }}
  .stage {{ position:relative; z-index:4; display:grid; grid-template-columns: 1fr 1.08fr; gap:28px; align-items:center; flex:1; }}
  .fps-card {{
    background:#0B121E; border:3px solid #34D399; border-radius:12px; padding:10px 16px;
    display:flex; align-items:center; justify-content:space-between; box-shadow:0 12px 26px rgba(0,0,0,0.75);
  }}
  .fps-card img {{ width:64px; height:84px; object-fit:cover; border-radius:6px; border:2px solid #CBD5E1; }}
</style></head><body>
  <div class="mat-bg"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#F59E0B;color:#0F172A;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;transform:rotate(-1deg);">NVIDIA DROPPED IT IN 2021...</div>
    <div class="brand-pill"><img src="{ASSET_HS_LOGO}" /><div><div style="font-weight:900;font-size:18px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#0284C7;">C++20 D3D12 PROXY</div></div></div>
  </div>
  <div style="position:relative;z-index:4;margin-top:4px;">
    <div class="headline" style="font-size:96px;"><span style="color:#FFFFFF;">DX12 ON</span> <span style="color:#FACC15;">12-YEAR GPU!</span></div>
  </div>
  <div class="stage">
    <div style="position:relative;background:#FFFDF7;padding:12px 12px 14px;border-radius:14px;border:4px solid #EF4444;transform:rotate(-2deg);box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <img src="{ASSET_GT740}" style="width:100%;height:310px;object-fit:cover;border-radius:8px;display:block;" />
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:21px;margin-top:10px;">NVIDIA GT 740 (GK107 SILICON)</div>
      <div style="position:absolute;top:40px;left:22px;border:5px solid #EF4444;background:rgba(153,27,27,0.92);color:#FFFFFF;font-family:'Impact',sans-serif;font-size:38px;padding:6px 18px;border-radius:10px;transform:rotate(-12deg);">NO NATIVE DX12</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:24px;position:relative;">
      <div class="fps-card">
        <div style="display:flex;align-items:center;gap:16px;"><img src="{ASSET_ELDEN}" /><div style="font-family:'Impact',sans-serif;font-size:34px;letter-spacing:0.02em;">ELDEN RING</div></div>
        <div style="background:#064E3B;color:#34D399;font-family:Consolas,monospace;font-weight:900;font-size:32px;padding:8px 16px;border-radius:8px;border:2px solid #10B981;">32 FPS</div>
      </div>
      <div class="fps-card">
        <div style="display:flex;align-items:center;gap:16px;"><img src="{ASSET_DMC5}" /><div style="font-family:'Impact',sans-serif;font-size:34px;letter-spacing:0.02em;">DEVIL MAY CRY 5</div></div>
        <div style="background:#064E3B;color:#34D399;font-family:Consolas,monospace;font-weight:900;font-size:32px;padding:8px 16px;border-radius:8px;border:2px solid #10B981;">48 FPS</div>
      </div>
      <div class="fps-card" style="border-color:#FACC15;">
        <div style="display:flex;align-items:center;gap:16px;"><img src="{ASSET_CP2077}" /><div style="font-family:'Impact',sans-serif;font-size:34px;letter-spacing:0.02em;">CYBERPUNK 2077</div></div>
        <div style="background:#422006;color:#FACC15;font-family:Consolas,monospace;font-weight:900;font-size:32px;padding:8px 16px;border-radius:8px;border:2px solid #F59E0B;">25 FPS</div>
      </div>
      <div style="position:absolute;bottom:-14px;left:18px;border:4px solid #34D399;background:#022C22;color:#6EE7B7;font-family:'Impact',sans-serif;font-size:30px;padding:4px 16px;border-radius:8px;transform:rotate(-3deg);">d3d12.dll WORKING!</div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# 3. AGENTFORGE UPGRADED (DxHQIwWyVzg) — Crisp Zero-Blur MCP Connector & Firewall
# ---------------------------------------------------------------------------
THUMBS["v3_agentforge_mcp.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 26px 42px; display:flex; flex-direction:column; justify-content:space-between; }}
  .grid-red {{ position:absolute; inset:0; background-image: linear-gradient(rgba(239,68,68,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(56,189,248,0.10) 2px, transparent 2px); background-size: 64px 64px; }}
  .stage {{ position:relative; z-index:4; display:grid; grid-template-columns: 1fr 0.25fr 1fr; gap:18px; align-items:center; flex:1; }}
</style></head><body>
  <div class="mat-bg"></div><div class="grid-red"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#DC2626;border:3px solid #FCA5A5;color:#FFFFFF;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;">FOR GOOGLE ANTIGRAVITY</div>
    <div style="background:#064E3B;border:3px solid #10B981;color:#34D399;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;">38 BRIDGES &bull; 508 TESTS</div>
  </div>
  <div style="position:relative;z-index:4;margin-top:4px;">
    <div class="headline" style="font-size:90px;"><span style="color:#FFFFFF;">STOP ROGUE AI</span> <span style="color:#FACC15;">WIPING REPOS!</span></div>
  </div>
  <div class="stage">
    <div style="position:relative;background:#FFFDF7;padding:12px 12px 14px;border-radius:14px;border:4px solid #EF4444;transform:rotate(-2deg);box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="background:#090D16;border-radius:8px;padding:18px 20px;font-family:Consolas,monospace;font-size:25px;font-weight:800;line-height:1.5;">
        <div style="color:#FCA5A5;">$ rm -rf / &amp;&amp;</div>
        <div style="color:#FCA5A5;">  git push --force</div>
        <div style="color:#34D399;margin-top:14px;">[FIREWALL HALTED]</div>
        <div style="color:#38BDF8;font-size:21px;">DPAPI Vault + SHA-256 Gate</div>
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">5-TIER LOCAL MCP GATE</div>
      <div style="position:absolute;top:16px;right:12px;border:5px solid #FCA5A5;background:#DC2626;color:#FFFFFF;font-family:'Impact',sans-serif;font-size:46px;padding:6px 22px;border-radius:10px;transform:rotate(-11deg);box-shadow:0 10px 30px rgba(239,68,68,0.75);">BLOCKED</div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
      <img src="{ASSET_AF_ICON}" style="width:128px;height:128px;border-radius:26px;border:4px solid #FACC15;background:#0B111E;padding:8px;box-shadow:0 0 36px rgba(250,204,21,0.45);" />
      <div style="background:#10B981;color:#022C22;font-weight:900;font-size:18px;padding:5px 14px;border-radius:99px;">0 LEAKS</div>
    </div>
    <div style="position:relative;background:#FFFDF7;padding:10px 10px 14px;border-radius:14px;border:4px solid #38BDF8;transform:rotate(1.6deg) translateY(-12px);margin-bottom:20px;box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="overflow:hidden;border-radius:8px;height:290px;border:2px solid #0F172A;">
        <!-- Crisp zoomed crop onto 2 cards (S3 + Brave + Cloudflare) so nothing blurs at 360px -->
        <img src="{ASSET_AF_CATALOG}" style="width:142%;margin-left:-18%;margin-top:-19%;display:block;" />
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">+56 MCP CONNECTORS READY</div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# 4. VIDEO AS PURE CODE UPGRADED (MYL_TUff-3g) — Real Remotion Studio + React
# ---------------------------------------------------------------------------
THUMBS["v3_video_as_pure_code.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 26px 42px; display:flex; flex-direction:column; justify-content:space-between; }}
  .stage {{ position:relative; z-index:4; display:grid; grid-template-columns: 1fr 1.1fr; gap:26px; align-items:center; flex:1; }}
</style></head><body>
  <div class="mat-bg"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#FACC15;color:#0F172A;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;transform:rotate(-1deg);">NO PREMIERE &bull; NO DAVINCI &bull; ZERO EDITORS</div>
    <div class="brand-pill"><img src="{ASSET_HS_LOGO}" /><div><div style="font-weight:900;font-size:18px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#0284C7;">REACT VIDEO ENGINE</div></div></div>
  </div>
  <div style="position:relative;z-index:4;margin-top:4px;">
    <div class="headline" style="font-size:94px;"><span style="color:#FFFFFF;">VIDEO AS</span> <span style="color:#38BDF8;">PURE CODE!</span></div>
  </div>
  <div class="stage">
    <div style="position:relative;background:#FFFDF7;padding:12px 12px 14px;border-radius:14px;border:4px solid #38BDF8;transform:rotate(-2deg);box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="background:#0B111E;border-radius:8px;padding:18px 20px;font-family:Consolas,monospace;font-size:24px;line-height:1.5;font-weight:700;">
        <div style="color:#60A5FA;">const frame = useCurrentFrame();</div>
        <div style="color:#34D399;">const s = spring(&#123; frame, fps &#125;);</div>
        <div style="color:#FACC15;margin-top:8px;">&lt;OffthreadVideo src=&#123;clip&#125; /&gt;</div>
        <div style="color:#E2E8F0;margin-top:8px;">// Compiles 60 FPS MP4</div>
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">REMOTION TSX TIMELINE</div>
      <div style="position:absolute;bottom:52px;right:16px;border:4px solid #10B981;background:#022C22;color:#6EE7B7;font-family:'Impact',sans-serif;font-size:34px;padding:4px 14px;border-radius:8px;transform:rotate(-6deg);">100% CODE</div>
    </div>
    <div style="position:relative;background:#FFFDF7;padding:10px 10px 14px;border-radius:14px;border:4px solid #FACC15;transform:rotate(1.8deg) translateY(-10px);margin-bottom:20px;box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="overflow:hidden;border-radius:8px;height:305px;border:2px solid #0F172A;">
        <img src="{ASSET_STUDIO_KEPLER}" style="width:120%;margin-left:-10%;margin-top:-3%;display:block;" />
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">440-VIEW KEPLERBRIDGE BUILT IN REACT</div>
    </div>
  </div>
</body></html>"""

# ---------------------------------------------------------------------------
# 5. REPLACED AFTER EFFECTS (BheSR9ANCRE) — Sharp vs Sora Failure + Real Studio
# ---------------------------------------------------------------------------
THUMBS["v3_replaced_after_effects.png"] = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
  body {{ padding: 26px 42px; display:flex; flex-direction:column; justify-content:space-between; }}
  .stage {{ position:relative; z-index:4; display:grid; grid-template-columns: 1fr 1fr; gap:28px; align-items:center; flex:1; }}
</style></head><body>
  <div class="mat-bg"></div><div class="vignette"></div>
  <div style="position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;">
    <div style="background:#EF4444;border:3px solid #FCA5A5;color:#FFFFFF;padding:7px 22px;border-radius:8px;font-weight:900;font-size:22px;">I REPLACED AFTER EFFECTS...</div>
    <div class="brand-pill"><img src="{ASSET_HS_LOGO}" /><div><div style="font-weight:900;font-size:18px;">@HamzaShaikhAI</div><div style="font-size:11px;font-weight:800;color:#0284C7;">REACT COMPILER</div></div></div>
  </div>
  <div style="position:relative;z-index:4;margin-top:4px;">
    <div class="headline" style="font-size:96px;"><span style="color:#FFFFFF;">AI VIDEO</span> <span style="color:#EF4444;">IS A LIE!</span></div>
  </div>
  <div class="stage">
    <div style="position:relative;background:#FFFDF7;padding:12px 12px 14px;border-radius:14px;border:4px solid #EF4444;transform:rotate(-2deg);box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="background:#17090E;border-radius:8px;padding:18px 20px;font-family:Consolas,monospace;font-size:24px;line-height:1.5;font-weight:800;">
        <div style="color:#FCA5A5;">&gt; sora.render('terminal')</div>
        <div style="color:#EF4444;filter:blur(0.8px);">[ERR] §жΩ MELTED TEXT</div>
        <div style="color:#F59E0B;">[FATAL] 54s / FRAME</div>
        <div style="color:#F87171;">CAN'T SHIP LIVE CODE</div>
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">DIFFUSION SLOP (SORA/RUNWAY)</div>
      <div style="position:absolute;top:16px;right:16px;border:5px solid #FCA5A5;background:#DC2626;color:#FFFFFF;font-family:'Impact',sans-serif;font-size:40px;padding:6px 18px;border-radius:10px;transform:rotate(-10deg);">100% FAKE</div>
    </div>
    <div style="position:relative;background:#FFFDF7;padding:10px 10px 14px;border-radius:14px;border:4px solid #10B981;transform:rotate(1.6deg) translateY(-10px);margin-bottom:20px;box-shadow:0 22px 46px rgba(0,0,0,0.85);">
      <div style="overflow:hidden;border-radius:8px;height:290px;border:2px solid #0F172A;">
        <img src="{ASSET_STUDIO_REA}" style="width:124%;margin-left:-12%;margin-top:-4%;display:block;" />
      </div>
      <div style="text-align:center;color:#0F172A;font-family:Consolas,monospace;font-weight:900;font-size:20px;margin-top:10px;">OPEN-SOURCE REACT COMPILER (60 FPS)</div>
      <div style="position:absolute;top:16px;left:16px;border:4px solid #34D399;background:#022C22;color:#6EE7B7;font-family:'Impact',sans-serif;font-size:36px;padding:5px 16px;border-radius:10px;transform:rotate(-7deg);">REAL CODE &check;</div>
    </div>
  </div>
</body></html>"""


def main():
    with sync_playwright() as p:
        exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        browser = p.chromium.launch(headless=True, executable_path=exe) if os.path.exists(exe) else p.chromium.launch(channel="chrome", headless=True)
        # Render @2x HiDPI then LANCZOS downsample to exact 1280x720 lossless PNG for crispest possible fonts!
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=2)

        rendered_paths = []
        for fname, doc in THUMBS.items():
            hi_path = os.path.join(OUT_DIR, "_hi_" + fname)
            out_path = os.path.join(OUT_DIR, fname)
            art_path = os.path.join(ART_DIR, fname)
            feed_path = os.path.join(OUT_DIR, "feed360_" + fname)

            page.set_content(doc, wait_until="load")
            page.screenshot(path=hi_path, type="png")
            with Image.open(hi_path) as im:
                sharp_1280 = im.resize((1280, 720), Image.Resampling.LANCZOS)
                sharp_1280.save(out_path, "PNG", optimize=True)
                sharp_1280.save(art_path, "PNG", optimize=True)
                sharp_1280.resize((360, 202), Image.Resampling.LANCZOS).save(feed_path, "PNG")
            os.remove(hi_path)

            kb = os.path.getsize(out_path) / 1024
            print(f"[THUMB READY - UNPUBLISHED] {fname}: {kb:.1f} KB (1280x720 PNG)")
            rendered_paths.append(out_path)

        browser.close()

    # Build a single 2x3 visual contact sheet so user can compare all 6 side-by-side at a glance
    imgs = [Image.open(p).resize((640, 360), Image.Resampling.LANCZOS) for p in rendered_paths]
    # 5 thumbnails in THUMBS dict (2x3 grid with slot 6 showing 360p mobile clarity badge or blank dark label)
    sheet = Image.new("RGB", (1920, 720), (8, 12, 20))
    for i, im in enumerate(imgs):
        col = i % 3
        row = i // 3
        sheet.paste(im, (col * 640, row * 360))
    sheet_art = os.path.join(ART_DIR, "new_thumbnails_v3_sheet.png")
    sheet.save(sheet_art, "PNG", optimize=True)
    print(f"[SHEET] {sheet_art}")


if __name__ == "__main__":
    main()
