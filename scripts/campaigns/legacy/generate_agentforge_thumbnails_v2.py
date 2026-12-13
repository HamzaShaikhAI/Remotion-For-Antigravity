#!/usr/bin/env python3
"""
Generate 3 High-CTR YouTube Thumbnail Variants targeting Google Antigravity Developers
searching for the Best MCP Connector / Plugin (AgentForge).
All outputs strictly < 2MB JPEG (1920x1080) ready for YouTube Studio A/B/C Test & Compare + immediate live upload.
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

OUT_DIR = r"C:\Users\win10\Documents\antigravity-remotion-skills\out"
ASSETS = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\assets\agentforge_doc"
TEXTURES = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\textures"

def load_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

def save_yt_jpg(img, name):
    out = os.path.join(OUT_DIR, name)
    img.convert("RGB").save(out, "JPEG", quality=92, optimize=True)
    kb = os.path.getsize(out) / 1024
    print(f"Saved {name}: {kb:.1f} KB")
    return out

def draw_blueprint_base(W=1920, H=1080, bg=(10, 15, 26, 255), accent_rgb=(56, 189, 248)):
    canvas = Image.new("RGBA", (W, H), bg)
    draw = ImageDraw.Draw(canvas)
    for x in range(0, W, 60):
        col = (accent_rgb[0], accent_rgb[1], accent_rgb[2], 32 if x % 240 == 0 else 16)
        draw.line([(x, 0), (x, H)], fill=col, width=2 if x % 240 == 0 else 1)
    for y in range(0, H, 60):
        col = (accent_rgb[0], accent_rgb[1], accent_rgb[2], 32 if y % 240 == 0 else 16)
        draw.line([(0, y), (W, y)], fill=col, width=2 if y % 240 == 0 else 1)
    return canvas

def draw_stamp(text, border_rgb, bg_rgba, text_rgb, w, h, font_size=44, rotate_deg=-6):
    st = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(st)
    d.rounded_rectangle([3, 3, w - 4, h - 4], radius=14, fill=bg_rgba, outline=border_rgb + (255,), width=6)
    f = load_font(r"C:\Windows\Fonts\impact.ttf", font_size)
    d.text((w // 2, h // 2), text, fill=text_rgb + (255,), font=f, anchor="mm")
    return st.rotate(rotate_deg, expand=True, resample=Image.Resampling.BICUBIC)

def draw_screenshot_polaroid(img_name, label, border_rgb, w_img=920, h_img=575, rot_deg=-1.8):
    path = os.path.join(ASSETS, img_name)
    im = Image.open(path).convert("RGBA").resize((w_img, h_img), Image.Resampling.LANCZOS)
    pw, ph = w_img + 28, h_img + 64
    card = Image.new("RGBA", (pw, ph), (252, 250, 244, 255))
    cd = ImageDraw.Draw(card)
    cd.rectangle([0, 0, pw - 1, ph - 1], outline=border_rgb + (255,), width=5)
    card.paste(im, (14, 14))
    f_lbl = load_font(r"C:\Windows\Fonts\consolab.ttf", 22)
    cd.text((pw // 2, ph - 24), label, fill=(15, 23, 42, 255), font=f_lbl, anchor="mm")
    return card.rotate(rot_deg, expand=True, resample=Image.Resampling.BICUBIC)

# =============================================================================
# VARIANT A (PRIMARY HERO): "BEST MCP CONNECTOR FOR ANTIGRAVITY?!"
# =============================================================================
def make_variant_a():
    W, H = 1920, 1080
    canvas = draw_blueprint_base(W, H, (10, 15, 28, 255), (56, 189, 248))

    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([900, 180, 1950, 1080], fill=(14, 165, 233, 42))
    gd.ellipse([-80, 320, 820, 1100], fill=(16, 185, 129, 34))
    canvas.alpha_composite(glow.filter(ImageFilter.GaussianBlur(80)))

    draw = ImageDraw.Draw(canvas)
    f_impact = load_font(r"C:\Windows\Fonts\impact.ttf", 120)
    f_mono = load_font(r"C:\Windows\Fonts\consolab.ttf", 25)
    f_chip = load_font(r"C:\Windows\Fonts\seguisb.ttf", 23)
    f_bold = load_font(r"C:\Windows\Fonts\seguibl.ttf", 30)

    # Top Pills
    draw.rounded_rectangle([68, 52, 740, 114], radius=12, fill=(2, 132, 199, 255))
    draw.text((404, 83), "GOOGLE ANTIGRAVITY · UNIVERSAL GATEWAY", fill=(255, 255, 255, 255), font=f_mono, anchor="mm")

    draw.rounded_rectangle([1390, 52, 1852, 114], radius=12, fill=(16, 185, 129, 255))
    draw.text((1621, 83), "100% LOCAL · MIT OPEN SOURCE", fill=(6, 20, 14, 255), font=f_mono, anchor="mm")

    # Giant Crisp Headline
    draw.text((74, 144), "BEST MCP CONNECTOR", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((68, 138), "BEST MCP CONNECTOR", fill=(248, 250, 252, 255), font=f_impact)

    draw.text((74, 266), "FOR ANTIGRAVITY?!", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((68, 260), "FOR ANTIGRAVITY?!", fill=(250, 204, 21, 255), font=f_impact)

    # Left Hero Card: Visual Ecosystem Connectors Hub
    hw, hh = 650, 505
    hub = Image.new("RGBA", (hw, hh), (15, 23, 42, 245))
    hd = ImageDraw.Draw(hub)
    hd.rounded_rectangle([0, 0, hw - 1, hh - 1], radius=22, fill=(15, 23, 42, 250), outline=(56, 189, 248, 255), width=5)

    # Header inside Hub
    hd.rounded_rectangle([24, 22, hw - 24, 88], radius=12, fill=(30, 41, 59, 255), outline=(56, 189, 248, 160), width=2)
    hd.text((hw // 2, 55), "ONE BRIDGE HUB -> ALL YOUR TOOLS", fill=(56, 189, 248, 255), font=f_mono, anchor="mm")

    # Connector tool pills (2 columns x 4 rows)
    tools = [
        ("GitHub & Git", (56, 189, 248)),
        ("Google Flow Pro", (250, 204, 21)),
        ("Postgres / SQLite", (52, 211, 153)),
        ("Cloudflare Workers", (251, 146, 60)),
        ("Playwright Browser", (168, 85, 247)),
        ("YouTube & LinkedIn", (248, 113, 113)),
        ("Docker & AWS S3", (96, 165, 250)),
        ("+50 MCP PRESETS!", (16, 185, 129)),
    ]
    for idx, (tname, col) in enumerate(tools):
        c = idx % 2
        r = idx // 2
        x0 = 28 + c * 304
        y0 = 112 + r * 86
        x1 = x0 + 286
        y1 = y0 + 68
        fill_bg = (16, 185, 129, 230) if idx == 7 else (22, 33, 56, 255)
        txt_col = (6, 20, 14, 255) if idx == 7 else (248, 250, 252, 255)
        hd.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=fill_bg, outline=col + (255,), width=3)
        hd.ellipse([x0 + 16, y0 + 24, x0 + 34, y0 + 42], fill=txt_col if idx == 7 else col + (255,))
        hd.text((x0 + 48, y0 + 34), tname, fill=txt_col, font=f_chip, anchor="lm")

    hd.text((hw // 2, hh - 26), "ZERO ENV LEAKS  ·  DPAPI ENCRYPTED  ·  5-TIER GATE", fill=(148, 163, 184, 255), font=load_font(r"C:\Windows\Fonts\consolab.ttf", 19), anchor="mm")

    rot_hub = hub.rotate(1.8, expand=True, resample=Image.Resampling.BICUBIC)
    sh_hub = Image.new("RGBA", rot_hub.size, (0, 0, 0, 170)).filter(ImageFilter.GaussianBlur(18))
    canvas.alpha_composite(sh_hub, (72, 448))
    canvas.alpha_composite(rot_hub, (60, 436))

    # Right Hero Card: Real AgentForge Catalog Screenshot (Shows real bridges!)
    rot_cat = draw_screenshot_polaroid(
        "manager_catalog.png",
        "AGENTFORGE v1.1 · 38 BRIDGES & 56 MCP SERVERS",
        (16, 185, 129),
        w_img=920,
        h_img=575,
        rot_deg=-1.8,
    )
    sh_cat = Image.new("RGBA", rot_cat.size, (0, 0, 0, 185)).filter(ImageFilter.GaussianBlur(20))
    canvas.alpha_composite(sh_cat, (895, 385))
    canvas.alpha_composite(rot_cat, (880, 370))

    # Center AgentForge Icon Badge bridging both panels
    ic = Image.open(os.path.join(ASSETS, "agentforge-icon.png")).convert("RGBA").resize((172, 172), Image.Resampling.LANCZOS)
    badge = Image.new("RGBA", (196, 196), (11, 16, 28, 255))
    bd = ImageDraw.Draw(badge)
    bd.rounded_rectangle([0, 0, 195, 195], radius=32, fill=(11, 16, 28, 255), outline=(250, 204, 21, 255), width=6)
    badge.paste(ic, (12, 12), ic)
    canvas.alpha_composite(Image.new("RGBA", badge.size, (0, 0, 0, 190)).filter(ImageFilter.GaussianBlur(14)), (732, 608))
    canvas.alpha_composite(badge, (722, 598))

    # Punchy Bottom-Right Stamp
    st = draw_stamp("94+ TOOLS READY!", (16, 185, 129), (6, 78, 59, 250), (236, 253, 245), 400, 82, 42, -3)
    canvas.alpha_composite(st, (1435, 905))

    return save_yt_jpg(canvas, "agentforge_thumb_v2_A.jpg")

# =============================================================================
# VARIANT B (WARM CRAFT CUTTING MAT): "CONNECT 56 MCPs TO ANTIGRAVITY!"
# =============================================================================
def make_variant_b():
    W, H = 1920, 1080
    mat_path = os.path.join(TEXTURES, "green-cutting-mat.png")
    if os.path.exists(mat_path):
        canvas = Image.open(mat_path).convert("RGBA").resize((W, H), Image.Resampling.LANCZOS)
        canvas = ImageEnhance.Brightness(canvas).enhance(0.68)
    else:
        canvas = draw_blueprint_base(W, H, (16, 36, 28, 255), (52, 211, 153))

    noise_path = os.path.join(TEXTURES, "paper-rough.png")
    if os.path.exists(noise_path):
        n = Image.open(noise_path).convert("RGBA").resize((W, H), Image.Resampling.LANCZOS)
        n.putalpha(40)
        canvas.alpha_composite(n)

    draw = ImageDraw.Draw(canvas)
    f_impact = load_font(r"C:\Windows\Fonts\impact.ttf", 118)
    f_mono = load_font(r"C:\Windows\Fonts\consolab.ttf", 25)

    draw.rounded_rectangle([70, 52, 700, 114], radius=12, fill=(245, 158, 11, 255))
    draw.text((385, 83), "OPEN SOURCE · GOOGLE ANTIGRAVITY", fill=(20, 14, 6, 255), font=f_mono, anchor="mm")

    draw.rounded_rectangle([1420, 52, 1850, 114], radius=12, fill=(15, 23, 42, 245), outline=(56, 189, 248, 255), width=3)
    draw.text((1635, 83), "508/508 TESTS VERIFIED", fill=(56, 189, 248, 255), font=f_mono, anchor="mm")

    draw.text((76, 142), "CONNECT EVERYTHING TO", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((70, 136), "CONNECT EVERYTHING TO", fill=(255, 253, 248, 255), font=f_impact)

    draw.text((76, 264), "ANTIGRAVITY (56 MCPs!)", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((70, 258), "ANTIGRAVITY (56 MCPs!)", fill=(110, 231, 183, 255), font=f_impact)

    # Left: Real GitHub Hero Polaroid
    rot_gh = draw_screenshot_polaroid(
        "github_agentforge_hero.png",
        "GITHUB: HamzaShaikhAI/AgentForge",
        (56, 189, 248),
        w_img=760,
        h_img=475,
        rot_deg=2.6,
    )
    canvas.alpha_composite(Image.new("RGBA", rot_gh.size, (0, 0, 0, 165)).filter(ImageFilter.GaussianBlur(16)), (75, 455))
    canvas.alpha_composite(rot_gh, (60, 442))

    # Right: Real Manager Catalog UI
    rot_cat = draw_screenshot_polaroid(
        "manager_catalog.png",
        "1-CLICK MCP & 38 NATIVE BRIDGES",
        (245, 158, 11),
        w_img=880,
        h_img=550,
        rot_deg=-2.0,
    )
    canvas.alpha_composite(Image.new("RGBA", rot_cat.size, (0, 0, 0, 180)).filter(ImageFilter.GaussianBlur(18)), (930, 395))
    canvas.alpha_composite(rot_cat, (915, 380))

    st = draw_stamp("FREE · NO PROXY", (245, 158, 11), (28, 20, 8, 248), (253, 224, 71), 390, 82, 42, -4)
    canvas.alpha_composite(st, (1435, 845))

    return save_yt_jpg(canvas, "agentforge_thumb_v2_B.jpg")

# =============================================================================
# VARIANT C (BLOAT PROBLEM -> SOLUTION): "STOP WASTING 30K TOKENS IN MCP!"
# =============================================================================
def make_variant_c():
    W, H = 1920, 1080
    canvas = draw_blueprint_base(W, H, (16, 14, 18, 255), (225, 29, 72))

    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([50, 350, 850, 1080], fill=(225, 29, 72, 44))
    gd.ellipse([960, 320, 1880, 1080], fill=(16, 185, 129, 40))
    canvas.alpha_composite(glow.filter(ImageFilter.GaussianBlur(85)))

    draw = ImageDraw.Draw(canvas)
    f_impact = load_font(r"C:\Windows\Fonts\impact.ttf", 118)
    f_mono = load_font(r"C:\Windows\Fonts\consolab.ttf", 25)

    draw.rounded_rectangle([70, 52, 740, 114], radius=12, fill=(225, 29, 72, 255))
    draw.text((405, 83), "WHY YOUR ANTIGRAVITY MCPs ARE SLOW", fill=(255, 255, 255, 255), font=f_mono, anchor="mm")

    draw.text((76, 142), "THIS MCP PLUGIN SAVES", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((70, 136), "THIS MCP PLUGIN SAVES", fill=(248, 250, 252, 255), font=f_impact)

    draw.text((76, 264), "90% CONTEXT & ZERO LEAKS!", fill=(0, 0, 0, 210), font=f_impact)
    draw.text((70, 258), "90% CONTEXT & ZERO LEAKS!", fill=(52, 211, 153, 255), font=f_impact)

    # Left: Problem Terminal Card
    pw, ph = 640, 490
    pcard = Image.new("RGBA", (pw, ph), (255, 252, 245, 255))
    pd = ImageDraw.Draw(pcard)
    pd.rectangle([0, 0, pw - 1, ph - 1], outline=(239, 68, 68, 255), width=5)
    term = Image.new("RGBA", (600, 390), (14, 10, 12, 255))
    td = ImageDraw.Draw(term)
    td.rectangle([0, 0, 600, 38], fill=(32, 16, 20, 255))
    td.text((24, 9), "default_mcp_dump.json", fill=(252, 165, 165), font=load_font(r"C:\Windows\Fonts\consolab.ttf", 21))
    lines = [
        ("50 Static MCP Schemas Loaded", (248, 113, 113)),
        ("Token Tax: 30,000 / turn!", (251, 191, 36)),
        (".env keys readable by agent!", (248, 113, 113)),
        ("--------------------------------", (80, 60, 65)),
        ("WITH AGENTFORGE:", (52, 211, 153)),
        ("[OK] 56 Presets On-Demand", (16, 185, 129)),
        ("[OK] 5-Tier Gate + DPAPI Vault", (56, 189, 248)),
    ]
    ty = 56
    for txt, col in lines:
        td.text((20, ty), txt, fill=col, font=load_font(r"C:\Windows\Fonts\consolab.ttf", 22))
        ty += 45
    pcard.paste(term, (20, 20))
    pd.text((pw // 2, 448), "RAW MCP vs AGENTFORGE CONNECTOR", fill=(15, 23, 42, 255), font=load_font(r"C:\Windows\Fonts\consolab.ttf", 22), anchor="mm")
    pcard.alpha_composite(draw_stamp("30K WASTE!", (239, 68, 68), (15, 8, 10, 230), (248, 113, 113), 310, 82, 44, -8), (310, 110))

    rot_p = pcard.rotate(2.4, expand=True, resample=Image.Resampling.BICUBIC)
    canvas.alpha_composite(Image.new("RGBA", rot_p.size, (0, 0, 0, 175)).filter(ImageFilter.GaussianBlur(16)), (75, 448))
    canvas.alpha_composite(rot_p, (62, 436))

    # Right: Real Manager Workflows / MCP UI
    rot_m = draw_screenshot_polaroid(
        "manager_mcp_servers.png",
        "AGENTFORGE UNIVERSAL MCP CONNECTOR",
        (52, 211, 153),
        w_img=900,
        h_img=562,
        rot_deg=-1.8,
    )
    canvas.alpha_composite(Image.new("RGBA", rot_m.size, (0, 0, 0, 185)).filter(ImageFilter.GaussianBlur(18)), (910, 390))
    canvas.alpha_composite(rot_m, (895, 376))

    canvas.alpha_composite(draw_stamp("90% FASTER!", (16, 185, 129), (6, 78, 59, 250), (236, 253, 245), 340, 82, 44, -3), (1490, 902))

    return save_yt_jpg(canvas, "agentforge_thumb_v2_C.jpg")

if __name__ == "__main__":
    make_variant_a()
    make_variant_b()
    make_variant_c()
