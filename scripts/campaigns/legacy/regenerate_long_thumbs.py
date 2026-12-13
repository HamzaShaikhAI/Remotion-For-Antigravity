#!/usr/bin/env python3
"""
Regenerates both Sprint 1 long-form YouTube thumbnails (1280x720 lossless PNG
downsampled Lanczos from 2x 2560x1440 Chromium captures) combining dramatic
left-side 3D focal art with detailed, high-contrast GitHub repo proof panels and
clickbait curiosity hooks, plus a 360px mobile feed legibility sheet.
"""
import base64
import html
import pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

REA_DIR = pathlib.Path(r"C:\Users\win10\Documents\antigravity-remotion-skills")
BRAIN_DIR = pathlib.Path(r"C:\Users\win10\.gemini\antigravity\brain\29d5ca18-d502-4dd5-a0e1-3b92048c7f1a")
THUMBS_OUT = REA_DIR / "out" / "sprint1_thumbnails"
THUMBS_OUT.mkdir(parents=True, exist_ok=True)
WALKTHROUGH_MEDIA = BRAIN_DIR / "sprint1_walkthrough_media"
WALKTHROUGH_MEDIA.mkdir(parents=True, exist_ok=True)

ANDROID_PROP = BRAIN_DIR / "thumb_prop_android_v2_1796474288908.jpg"
FIREWALL_PROP = BRAIN_DIR / "thumb_prop_firewall_v2_1796474267070.jpg"
HS_LOGO = REA_DIR / "public" / "assets" / "brand" / "official_hs_logo.png"


def b64_uri(p: pathlib.Path) -> str:
    ext = p.suffix.lower().lstrip(".")
    mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode('ascii')}"


def build_html(cfg: dict, prop_uri: str, logo_uri: str) -> str:
    rows_html = ""
    for file_lbl, tag_lbl, tag_col in cfg["rows"]:
        rows_html += (
            f'<div class="repo-row">'
            f'<span class="repo-file">{html.escape(file_lbl)}</span>'
            f'<span class="repo-tag" style="color:{tag_col};border-color:{tag_col}66;background:{tag_col}1A">{html.escape(tag_lbl)}</span>'
            f"</div>"
        )
    accent = cfg["accent"]
    hl_color = cfg["hl_color"]
    stamp_bg = cfg["stamp_bg"]
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{
  width:1280px;height:720px;overflow:hidden;
  background:#070B14;color:#FFFFFF;
  font-family:'Segoe UI',system-ui,sans-serif;
  position:relative;
}}
.bg-art{{
  position:absolute;inset:0;
  background:url('{prop_uri}') left center/cover no-repeat;
  filter:contrast(1.08) saturate(1.14);
}}
.scrim{{
  position:absolute;inset:0;
  background:
    linear-gradient(90deg, rgba(7,11,20,0.12) 0%, rgba(7,11,20,0.45) 45%, rgba(7,11,20,0.92) 64%, rgba(7,11,20,0.98) 100%),
    linear-gradient(180deg, rgba(5,8,16,0.92) 0%, rgba(5,8,16,0.18) 28%, rgba(5,8,16,0.0) 68%, rgba(5,8,16,0.75) 100%);
}}
.top-bar{{
  position:relative;z-index:4;
  padding:20px 36px 0 36px;
  display:flex;justify-content:space-between;align-items:center;
}}
.pills{{display:flex;gap:12px;align-items:center}}
.pill-main{{
  background:{cfg["pill_bg"]};color:{cfg["pill_fg"]};
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:20px;font-weight:900;padding:7px 16px;border-radius:10px;
  letter-spacing:0.03em;box-shadow:0 8px 24px rgba(0,0,0,0.8);
}}
.pill-sub{{
  background:#0F172AE8;border:2.5px solid {accent};color:#FFFFFF;
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:19px;font-weight:900;padding:6px 15px;border-radius:10px;
}}
.brand-badge{{
  display:flex;align-items:center;gap:10px;
  background:#FFFDF7;color:#0F172A;
  padding:6px 16px 6px 8px;border-radius:12px;
  font-weight:900;font-size:20px;box-shadow:0 10px 26px rgba(0,0,0,0.85);
}}
.brand-badge img{{width:34px;height:34px;border-radius:7px}}
.headline{{
  position:relative;z-index:4;
  margin:10px 36px 0 36px;
  font-family:'Impact','Arial Black',sans-serif;
  font-size:84px;line-height:0.98;letter-spacing:0.012em;
  text-transform:uppercase;white-space:nowrap;
  text-shadow:
    -4px -4px 0 #020617, 4px -4px 0 #020617,
    -4px  4px 0 #020617, 4px  4px 0 #020617,
     0   12px 28px rgba(0,0,0,0.95);
}}
.headline .hl{{color:{hl_color}}}
.main-split{{
  position:relative;z-index:4;
  display:flex;justify-content:space-between;align-items:flex-end;
  padding:16px 36px 30px 36px;height:520px;
}}
.left-zone{{
  display:flex;flex-direction:column;justify-content:flex-end;height:100%;
}}
.stamp{{
  transform:rotate(-3deg);
  background:{stamp_bg};color:#FFFFFF;
  border:3.5px solid #FACC15;
  padding:14px 26px;border-radius:14px;
  font-family:'Impact','Arial Black',sans-serif;
  font-size:38px;letter-spacing:0.03em;text-transform:uppercase;
  box-shadow:0 14px 36px rgba(0,0,0,0.92), 0 0 26px {stamp_bg}88;
  width:fit-content;
}}
.repo-card{{
  position:relative;
  width:650px;
  background:rgba(10,16,30,0.95);
  border:4px solid {accent};
  border-radius:20px;
  padding:22px 24px 20px 24px;
  transform:rotate(-1.2deg);
  box-shadow:0 26px 64px rgba(0,0,0,0.95), 0 0 36px {accent}40;
  display:flex;flex-direction:column;gap:14px;
}}
.ribbon{{
  position:absolute;top:-16px;right:20px;
  background:#10B981;color:#030712;
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:21px;font-weight:900;padding:7px 16px;border-radius:10px;
  border:2.5px solid #FFFDF7;transform:rotate(2deg);
  box-shadow:0 8px 22px rgba(0,0,0,0.85);
}}
.repo-hdr{{
  display:flex;align-items:center;gap:10px;
  background:#050914;border:1.5px solid #1E293B;
  border-radius:12px;padding:10px 14px;
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:21px;font-weight:900;color:#F8FAFC;
}}
.repo-dot{{width:12px;height:12px;border-radius:50%;background:{accent};flex-shrink:0}}
.repo-rows{{display:flex;flex-direction:column;gap:10px}}
.repo-row{{
  display:flex;justify-content:space-between;align-items:center;
  background:#0E1629;border:1.5px solid #1E293B;
  border-radius:11px;padding:10px 14px;
}}
.repo-file{{
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:22px;font-weight:800;color:#E2E8F0;
}}
.repo-tag{{
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:19px;font-weight:900;padding:4px 12px;
  border-radius:8px;border:2px solid;white-space:nowrap;
}}
.proof-bar{{
  background:{cfg["proof_bg"]};border:2.5px solid {cfg["proof_border"]};
  border-radius:13px;padding:13px 16px;
  display:flex;justify-content:space-between;align-items:center;
}}
.proof-left{{
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:24px;font-weight:900;color:#FFFFFF;
}}
.proof-right{{
  font-family:'Impact','Arial Black',sans-serif;
  font-size:32px;color:{cfg["proof_accent"]};letter-spacing:0.02em;
}}
.card-foot{{
  display:flex;justify-content:space-between;align-items:center;
  font-family:'Cascadia Code',Consolas,monospace;
  font-size:20px;font-weight:800;color:#94A3B8;padding:2px 4px 0 4px;
}}
</style></head><body>
<div class="bg-art"></div><div class="scrim"></div>
<div class="top-bar">
  <div class="pills">
    <span class="pill-main">{html.escape(cfg["pill_main"])}</span>
    <span class="pill-sub">{html.escape(cfg["pill_sub"])}</span>
  </div>
  <div class="brand-badge"><img src="{logo_uri}"/><span>@HamzaShaikhAI · MIT REPO</span></div>
</div>
<div class="headline">{html.escape(cfg["hl_pre"])}<span class="hl">{html.escape(cfg["hl_accent"])}</span></div>
<div class="main-split">
  <div class="left-zone"><div class="stamp">{html.escape(cfg["stamp"])}</div></div>
  <div class="repo-card">
    <div class="ribbon">{html.escape(cfg["ribbon"])}</div>
    <div class="repo-hdr"><span class="repo-dot"></span><span>{html.escape(cfg["repo_slug"])}</span></div>
    <div class="repo-rows">{rows_html}</div>
    <div class="proof-bar">
      <span class="proof-left">{html.escape(cfg["proof_left"])}</span>
      <span class="proof-right">{html.escape(cfg["proof_right"])}</span>
    </div>
    <div class="card-foot"><span>{html.escape(cfg["foot_left"])}</span><span style="color:{accent}">{html.escape(cfg["foot_right"])}</span></div>
  </div>
</div>
</body></html>"""


def main():
    prop_android = b64_uri(ANDROID_PROP)
    prop_firewall = b64_uri(FIREWALL_PROP)
    logo_uri = b64_uri(HS_LOGO)

    configs = [
        {
            "filename": "thumb_v1_android_optimizer.png",
            "prop": prop_android,
            "accent": "#38BDF8",
            "hl_color": "#FACC15",
            "pill_main": "PYTHON STDLIB + MCP",
            "pill_bg": "#34D399",
            "pill_fg": "#030712",
            "pill_sub": "$0 OPEN SOURCE",
            "hl_pre": "I LET AI CLEAN MY ",
            "hl_accent": "OLD ANDROID?!",
            "stamp": "NO ROOT • -18 DAEMONS",
            "stamp_bg": "#DC2626",
            "ribbon": "13/13 TESTS PASS",
            "repo_slug": "github.com/HamzaShaikhAI/android-ai-optimizer",
            "rows": [
                ("mcp_server/server.py", "10 MCP TOOLS", "#38BDF8"),
                ("safety/hard_blocklist.json", "UAD-NG SHIELD", "#F59E0B"),
                ("scripts/tune_performance.py", "APPOPS + UNDO", "#34D399"),
            ],
            "proof_bg": "#06212A",
            "proof_border": "#34D399",
            "proof_left": "OPPO A57 (NO ROOT)",
            "proof_right": "+525.7 MB RAM",
            "proof_accent": "#34D399",
            "foot_left": "YOUTUBE COLD START: -393 ms",
            "foot_right": "--undo-all READY",
        },
        {
            "filename": "thumb_v2_agentforge_wipe.png",
            "prop": prop_firewall,
            "accent": "#F59E0B",
            "hl_color": "#EF4444",
            "pill_main": "TYPESCRIPT MCP FIREWALL",
            "pill_bg": "#F59E0B",
            "pill_fg": "#030712",
            "pill_sub": "$0 MIT + DPAPI",
            "hl_pre": "MY AI TRIED TO ",
            "hl_accent": "WIPE MY REPO?!",
            "stamp": "WIPE HALTED BY CODE!",
            "stamp_bg": "#DC2626",
            "ribbon": "508 TESTS PASS",
            "repo_slug": "github.com/HamzaShaikhAI/AgentForge",
            "rows": [
                ("src/permissions.ts", "5-TIER GATE", "#EF4444"),
                ("Windows DPAPI + AES-256", "0 PROMPT LEAKS", "#38BDF8"),
                ("38 Bridges • 52 Presets", "matchInputs()", "#34D399"),
            ],
            "proof_bg": "#240A0D",
            "proof_border": "#EF4444",
            "proof_left": "$ git push --force",
            "proof_right": "BLOCKED!",
            "proof_accent": "#FACC15",
            "foot_left": "allowed: false | requiresApproval",
            "foot_right": "AGENTFORGE v1.1",
        },
    ]

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="msedge", headless=True)
        except Exception:
            browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1280, "height": 720}, device_scale_factor=2)
        page = ctx.new_page()

        out_paths = []
        for cfg in configs:
            doc = build_html(cfg, cfg["prop"], logo_uri)
            page.set_content(doc, wait_until="load")
            raw_2x = THUMBS_OUT / f"_tmp_{cfg['filename']}"
            final_1x = THUMBS_OUT / cfg["filename"]
            page.screenshot(path=str(raw_2x), type="png")
            with Image.open(raw_2x) as im:
                im.resize((1280, 720), Image.Resampling.LANCZOS).save(final_1x, format="PNG", optimize=True)
            raw_2x.unlink(missing_ok=True)
            out_paths.append(final_1x)
            # Also copy into walkthrough media directory
            (WALKTHROUGH_MEDIA / cfg["filename"]).write_bytes(final_1x.read_bytes())
            print("Saved crisp 1280x720 thumbnail:", final_1x, final_1x.stat().st_size, "B")

        ctx.close()
        browser.close()

    # Build 2x1 360px feed preview comparing both long thumbs + existing Short thumbs (2x2 sheet refreshed)
    all4 = [
        THUMBS_OUT / "thumb_v1_android_optimizer.png",
        THUMBS_OUT / "thumb_v2_agentforge_wipe.png",
        THUMBS_OUT / "thumb_v5_oppo_short.png",
        THUMBS_OUT / "thumb_v9_key_leaked.png",
    ]
    sheet = Image.new("RGB", (760, 444), (15, 15, 15))
    for idx, tp in enumerate(all4):
        r, c = divmod(idx, 2)
        with Image.open(tp) as im:
            sm = im.resize((360, 202), Image.Resampling.LANCZOS)
        sheet.paste(sm, (14 + c * 372, 14 + r * 214))
    sheet_path = THUMBS_OUT / "feed_preview_360px.png"
    sheet.save(sheet_path, format="PNG")
    (WALKTHROUGH_MEDIA / "feed_preview_360px.png").write_bytes(sheet_path.read_bytes())
    print("Updated 360px feed sheet:", sheet_path)


if __name__ == "__main__":
    main()
