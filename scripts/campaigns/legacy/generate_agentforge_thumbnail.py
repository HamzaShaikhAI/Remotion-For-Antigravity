#!/usr/bin/env python3
"""
High-CTR Editorial / Architectural Workbench Thumbnail Generator for AgentForge.
Zero muddy AI gradients — crisp contrast, real UI dashboard capture, and readable typography at mobile scale.
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

OUT_PATH = r"C:\Users\win10\Documents\antigravity-remotion-skills\out\agentforge_master_thumbnail.png"
ASSETS_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\assets\agentforge_doc"

def load_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

def build_thumbnail():
    W, H = 1920, 1080
    # Crisp architectural obsidian-navy drafting mat base (high contrast, non-AI-slop)
    canvas = Image.new("RGBA", (W, H), (11, 16, 28, 255))
    draw = ImageDraw.Draw(canvas)

    # Subtle architectural blueprint grid
    for x in range(0, W, 60):
        col = (30, 48, 76, 85) if x % 240 == 0 else (24, 38, 62, 55)
        draw.line([(x, 0), (x, H)], fill=col, width=2 if x % 240 == 0 else 1)
    for y in range(0, H, 60):
        col = (30, 48, 76, 85) if y % 240 == 0 else (24, 38, 62, 55)
        draw.line([(0, y), (W, y)], fill=col, width=2 if y % 240 == 0 else 1)

    # Radial focal spotlight behind right showcase & left alert
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse([980, 120, 1980, 1040], fill=(16, 185, 129, 36))
    gdraw.ellipse([-100, 320, 780, 1140], fill=(225, 29, 72, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    canvas.alpha_composite(glow)

    font_impact = load_font(r"C:\Windows\Fonts\impact.ttf", 122)
    font_sub = load_font(r"C:\Windows\Fonts\seguibl.ttf", 48)
    font_mono = load_font(r"C:\Windows\Fonts\consolab.ttf", 26)
    font_mono_sm = load_font(r"C:\Windows\Fonts\consolab.ttf", 22)

    # -------------------------------------------------------------------------
    # TOP KICKER & MASSIVE HEADLINE (Mobile-readable)
    # -------------------------------------------------------------------------
    draw = ImageDraw.Draw(canvas)
    # Top Left Kicker Pill
    draw.rounded_rectangle([70, 56, 770, 118], radius=12, fill=(225, 29, 72, 255))
    draw.text((420, 87), "GOOGLE ANTIGRAVITY · ZERO-TRUST RUNTIME", fill=(255, 255, 255, 255), font=font_mono, anchor="mm")

    # Right Badge
    draw.rounded_rectangle([1410, 56, 1850, 118], radius=12, fill=(16, 185, 129, 255))
    draw.text((1630, 87), "508/508 TESTS · MIT OPEN SOURCE", fill=(6, 20, 14, 255), font=font_mono_sm, anchor="mm")

    # Massive Two-Line Hook Headline
    # Drop shadow then bright crisp fill
    draw.text((76, 152), "DON'T LET AI AGENTS", fill=(0, 0, 0, 200), font=font_impact)
    draw.text((70, 146), "DON'T LET AI AGENTS", fill=(248, 250, 252, 255), font=font_impact)

    draw.text((76, 272), "DESTROY YOUR CODE!", fill=(0, 0, 0, 200), font=font_impact)
    draw.text((70, 266), "DESTROY YOUR CODE!", fill=(250, 204, 21, 255), font=font_impact)

    # -------------------------------------------------------------------------
    # LEFT POLAROID: RAW AGENT DISASTER vs GATE BLOCKED
    # -------------------------------------------------------------------------
    pw, ph = 640, 485
    pcard = Image.new("RGBA", (pw, ph), (255, 252, 245, 255))
    pd = ImageDraw.Draw(pcard)
    pd.rectangle([0, 0, pw - 1, ph - 1], outline=(203, 213, 225, 255), width=4)

    # Dark terminal inside polaroid
    tw, th = 600, 380
    term = Image.new("RGBA", (tw, th), (12, 14, 20, 255))
    td = ImageDraw.Draw(term)
    td.rectangle([0, 0, tw, 38], fill=(24, 28, 38, 255))
    td.ellipse([14, 12, 26, 24], fill=(239, 68, 68))
    td.ellipse([34, 12, 46, 24], fill=(245, 158, 11))
    td.ellipse([54, 12, 66, 24], fill=(16, 185, 129))
    td.text((88, 9), "raw-agent-danger.log", fill=(148, 163, 184), font=font_mono_sm)

    term_lines = [
        ("$ git push origin main --force", (248, 113, 113)),
        ("[!] Read plaintext .env keys!", (251, 191, 36)),
        ("$ youtube.upload(public)", (248, 113, 113)),
        ("--------------------------------------", (71, 85, 105)),
        ("AGENTFORGE GATE TRIGGERED:", (52, 211, 153)),
        ("[WAIT] Operator sign-off required!", (56, 189, 248)),
        ("[OK] Keys sealed in Windows DPAPI", (16, 185, 129)),
    ]
    ty = 56
    for txt, col in term_lines:
        td.text((18, ty), txt, fill=col, font=font_mono_sm)
        ty += 44

    pcard.paste(term, (20, 20))
    pd.text((pw // 2, 442), "WITHOUT vs WITH AGENTFORGE GATE", fill=(30, 41, 59, 255), font=font_mono_sm, anchor="mm")

    # Heavy tilted Red Rubber Stamp positioned neatly below third line
    st_w, st_h = 370, 86
    st = Image.new("RGBA", (st_w, st_h), (0, 0, 0, 0))
    std = ImageDraw.Draw(st)
    std.rectangle([4, 4, st_w - 5, st_h - 5], fill=(15, 10, 12, 225), outline=(239, 68, 68, 255), width=7)
    st_font = load_font(r"C:\Windows\Fonts\impact.ttf", 48)
    std.text((st_w // 2, st_h // 2), "HALTED BY GATE!", fill=(239, 68, 68, 255), font=st_font, anchor="mm")
    st_rot = st.rotate(-9, expand=True, resample=Image.Resampling.BICUBIC)
    pcard.alpha_composite(st_rot, (240, 132))

    rot_p = pcard.rotate(2.8, expand=True, resample=Image.Resampling.BICUBIC)
    sh_p = Image.new("RGBA", rot_p.size, (0, 0, 0, 175)).filter(ImageFilter.GaussianBlur(18))
    canvas.alpha_composite(sh_p, (75, 455))
    canvas.alpha_composite(rot_p, (62, 442))

    # -------------------------------------------------------------------------
    # RIGHT HERO: REAL WEB MANAGER DASHBOARD + AGENTFORGE LOGO
    # -------------------------------------------------------------------------
    dash_path = os.path.join(ASSETS_DIR, "manager_dashboard.png")
    if os.path.exists(dash_path):
        dimg = Image.open(dash_path).convert("RGBA").resize((920, 575), Image.Resampling.LANCZOS)
        dcard = Image.new("RGBA", (948, 624), (248, 250, 252, 255))
        dcd = ImageDraw.Draw(dcard)
        dcd.rectangle([0, 0, 947, 623], outline=(16, 185, 129, 255), width=5)
        dcard.paste(dimg, (14, 14))
        dcd.text((474, 603), "38 BRIDGES  ·  56 MCP SERVERS  ·  DPAPI VAULT", fill=(15, 23, 42, 255), font=font_mono_sm, anchor="mm")

        rot_d = dcard.rotate(-1.8, expand=True, resample=Image.Resampling.BICUBIC)
        sh_d = Image.new("RGBA", rot_d.size, (0, 0, 0, 185)).filter(ImageFilter.GaussianBlur(20))
        canvas.alpha_composite(sh_d, (905, 385))
        canvas.alpha_composite(rot_d, (890, 370))

    # Floating Crisp AgentForge Icon Badge overlapping center gap cleanly
    icon_path = os.path.join(ASSETS_DIR, "agentforge-icon.png")
    if os.path.exists(icon_path):
        ic = Image.open(icon_path).convert("RGBA").resize((176, 176), Image.Resampling.LANCZOS)
        badge_bg = Image.new("RGBA", (200, 200), (11, 16, 28, 255))
        bd = ImageDraw.Draw(badge_bg)
        bd.rounded_rectangle([0, 0, 199, 199], radius=32, fill=(11, 16, 28, 255), outline=(56, 189, 248, 255), width=6)
        badge_bg.paste(ic, (12, 12), ic)
        sh_i = Image.new("RGBA", badge_bg.size, (0, 0, 0, 190)).filter(ImageFilter.GaussianBlur(14))
        canvas.alpha_composite(sh_i, (730, 620))
        canvas.alpha_composite(badge_bg, (720, 610))

    # Crisp Emerald Check Stamp bottom-right with generous padding so zero clipping occurs!
    g_w, g_h = 440, 84
    g_st = Image.new("RGBA", (g_w, g_h), (0, 0, 0, 0))
    gsd = ImageDraw.Draw(g_st)
    gsd.rounded_rectangle([3, 3, g_w - 4, g_h - 4], radius=14, fill=(6, 78, 59, 250), outline=(52, 211, 153, 255), width=5)
    gs_font = load_font(r"C:\Windows\Fonts\impact.ttf", 40)
    gsd.text((g_w // 2, g_h // 2), "ZERO LEAKS · 100% LOCAL", fill=(236, 253, 245, 255), font=gs_font, anchor="mm")
    g_rot = g_st.rotate(-3, expand=True, resample=Image.Resampling.BICUBIC)
    canvas.alpha_composite(g_rot, (1405, 895))

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    canvas.convert("RGB").save(OUT_PATH, quality=95)
    print(f"Saved high-CTR AgentForge thumbnail -> {OUT_PATH}")

if __name__ == "__main__":
    build_thumbnail()
