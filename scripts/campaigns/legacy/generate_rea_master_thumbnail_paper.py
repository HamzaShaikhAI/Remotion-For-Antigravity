#!/usr/bin/env python3
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

def create_master_paper_thumbnail():
    w, h = 1920, 1080
    thumb = Image.new("RGBA", (w, h), (20, 25, 20, 255))
    
    # -------------------------------------------------------------------------
    # 1. Base Cutting Mat Background (Exact same texture as KeplerBridge)
    # -------------------------------------------------------------------------
    mat_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/textures/green-cutting-mat.png"
    if os.path.exists(mat_path):
        mat = Image.open(mat_path).convert("RGBA").resize((w, h), Image.Resampling.LANCZOS)
        enhancer = ImageEnhance.Brightness(mat)
        mat = enhancer.enhance(0.72)
        thumb.paste(mat, (0, 0))
    
    # Paper noise overlay
    noise_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/textures/paper-rough.png"
    if os.path.exists(noise_path):
        noise = Image.open(noise_path).convert("RGBA").resize((w, h), Image.Resampling.LANCZOS)
        noise.putalpha(45)
        thumb.alpha_composite(noise)
        
    # Dark vignette gradient for cinematic depth
    vignette = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    v_draw = ImageDraw.Draw(vignette)
    for i in range(120):
        alpha = int((i / 120) ** 2 * 160)
        v_draw.rectangle([i * 3, i * 2, w - i * 3, h - i * 2], outline=(0, 0, 0, alpha))
    thumb.alpha_composite(vignette)

    # -------------------------------------------------------------------------
    # 2. Left Side: Polaroid "AI Diffusion Collapse" Card
    # -------------------------------------------------------------------------
    polaroid_w, polaroid_h = 600, 480
    polaroid = Image.new("RGBA", (polaroid_w, polaroid_h), (255, 253, 248, 255))
    p_draw = ImageDraw.Draw(polaroid)
    p_draw.rectangle([0, 0, polaroid_w - 1, polaroid_h - 1], outline=(190, 180, 165, 255), width=3)
    
    # Terminal inside polaroid
    term_w, term_h = 560, 360
    term = Image.new("RGBA", (term_w, term_h), (14, 8, 12, 255))
    t_draw = ImageDraw.Draw(term)
    
    # Fake terminal header
    t_draw.rectangle([0, 0, term_w, 36], fill=(24, 12, 18, 255))
    t_draw.ellipse([14, 11, 24, 21], fill=(239, 68, 68))
    t_draw.ellipse([32, 11, 42, 21], fill=(245, 158, 11))
    t_draw.ellipse([50, 11, 60, 21], fill=(16, 185, 129))
    
    try:
        font_term = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 20)
        font_term_bold = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 22)
        font_mono = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 22)
    except:
        font_term = ImageFont.load_default()
        font_term_bold = font_term
        font_mono = font_term
        
    t_draw.text((80, 8), "diffusion_prompt_error.log", fill=(180, 140, 150), font=font_term)
    
    lines = [
        ("> sora.render(scene='React Terminal')", (240, 100, 120)),
        ("[ERR] §жΩ morphing character hallucination", (239, 68, 68)),
        ("[FATAL] Button coordinates: [NaN, NaN]", (245, 158, 11)),
        ("> runway.interpolate_frames(12, 18)", (240, 100, 120)),
        ("[!] Zero DOM hierarchy or state machine", (239, 68, 68)),
        ("[!] Architecture diagram dissolved into noise", (160, 160, 180)),
        ("STATUS: UNUSABLE FOR REAL SOFTWARE", (255, 60, 80)),
    ]
    ty = 52
    for l, col in lines:
        t_draw.text((18, ty), l, fill=col, font=font_term)
        ty += 40
        
    polaroid.paste(term, (20, 20))
    p_draw.text((polaroid_w // 2, 435), "AI DIFFUSION (SORA / RUNWAY)", fill=(60, 70, 80, 255), font=font_mono, anchor="mm")
    
    # Red "AI COLLAPSED!" Rubber Stamp
    stamp_w, stamp_h = 440, 95
    stamp = Image.new("RGBA", (stamp_w, stamp_h), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(stamp)
    s_draw.rectangle([4, 4, stamp_w - 5, stamp_h - 5], outline=(220, 38, 38, 245), width=6)
    try:
        font_stamp = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 48)
    except:
        font_stamp = ImageFont.load_default()
    s_draw.text((stamp_w // 2, stamp_h // 2), "AI COLLAPSE!", fill=(220, 38, 38, 245), font=font_stamp, anchor="mm")
    stamp = stamp.rotate(16, expand=True, resample=Image.Resampling.BICUBIC)
    polaroid.alpha_composite(stamp, (70, 150))
    
    # Yellow washi tape at top
    tape = Image.new("RGBA", (180, 42), (245, 158, 11, 230))
    polaroid.alpha_composite(tape, (210, -20))
    
    # Rotate polaroid slightly (organic craft feel)
    rot_polaroid = polaroid.rotate(3.5, expand=True, resample=Image.Resampling.BICUBIC)
    
    # Polaroid drop shadow
    shadow = Image.new("RGBA", rot_polaroid.size, (0, 0, 0, 150)).filter(ImageFilter.GaussianBlur(16))
    thumb.alpha_composite(shadow, (75, 495))
    thumb.alpha_composite(rot_polaroid, (65, 485))

    # -------------------------------------------------------------------------
    # 3. Right Side: Cascading Cards (Kepler Proof, Comments, Code)
    # -------------------------------------------------------------------------
    # Card A: TypeScript Remotion Code Card
    code_w, code_h = 540, 320
    code_card = Image.new("RGBA", (code_w, code_h), (11, 18, 34, 255))
    cc_draw = ImageDraw.Draw(code_card)
    cc_draw.rectangle([0, 0, code_w - 1, code_h - 1], outline=(56, 189, 248, 200), width=3)
    # Header
    cc_draw.rectangle([0, 0, code_w, 32], fill=(18, 28, 52, 255))
    cc_draw.ellipse([12, 10, 20, 18], fill=(239, 68, 68))
    cc_draw.ellipse([26, 10, 34, 18], fill=(245, 158, 11))
    cc_draw.ellipse([40, 10, 48, 18], fill=(16, 185, 129))
    cc_draw.text((64, 8), "ReaMasterShowcase.tsx", fill=(148, 163, 184), font=font_term)
    
    code_lines = [
        ("const frame = useCurrentFrame();", (96, 165, 250)),
        ("const springVal = spring({ frame, fps });", (52, 211, 153)),
        ("<AbsoluteFill style={{ scale: springVal }}>", (56, 189, 248)),
        ("  <HardwareDiagram die='GK208' />", (251, 191, 36)),
        ("  <AgentForgeBridge upload='yt' />", (168, 85, 247)),
        ("</AbsoluteFill>", (56, 189, 248)),
        ("// 100% DETERMINISTIC COMPILE", (16, 185, 129)),
    ]
    cy = 44
    for cl, col in code_lines:
        cc_draw.text((16, cy), cl, fill=col, font=font_term)
        cy += 38
        
    tape_blue = Image.new("RGBA", (110, 28), (56, 189, 248, 220)).rotate(-12, expand=True)
    code_card.alpha_composite(tape_blue, (220, -10))
    rot_code = code_card.rotate(-5, expand=True, resample=Image.Resampling.BICUBIC)
    s_code = Image.new("RGBA", rot_code.size, (0, 0, 0, 130)).filter(ImageFilter.GaussianBlur(14))
    thumb.alpha_composite(s_code, (1110, 440))
    thumb.alpha_composite(rot_code, (1100, 430))

    # Card B: KeplerBridge Proof Thumbnail Card
    kepler_thumb_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/assets/rea_showcase/keplerbridge_thumbnail.png"
    if os.path.exists(kepler_thumb_path):
        kt_img = Image.open(kepler_thumb_path).convert("RGBA").resize((440, 248), Image.Resampling.LANCZOS)
        kt_card = Image.new("RGBA", (464, 290), (255, 255, 255, 255))
        ktc_draw = ImageDraw.Draw(kt_card)
        ktc_draw.rectangle([0, 0, 463, 289], outline=(200, 210, 220, 255), width=2)
        kt_card.paste(kt_img, (12, 12))
        try:
            ktc_draw.text((232, 270), "KEPLERBRIDGE 13.5M DOCUMENTARY (100% CODE)", fill=(30, 41, 59, 255), font=font_term, anchor="mm")
        except:
            pass
        tape_yellow = Image.new("RGBA", (90, 26), (245, 158, 11, 220)).rotate(8, expand=True)
        kt_card.alpha_composite(tape_yellow, (180, -5))
        rot_kt = kt_card.rotate(4, expand=True, resample=Image.Resampling.BICUBIC)
        s_kt = Image.new("RGBA", rot_kt.size, (0, 0, 0, 140)).filter(ImageFilter.GaussianBlur(14))
        thumb.alpha_composite(s_kt, (1410, 520))
        thumb.alpha_composite(rot_kt, (1400, 510))

    # Card C: Real YouTube Community Comments Card
    comm_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/assets/rea_showcase/youtube_community_comments.png"
    if os.path.exists(comm_path):
        cm_img = Image.open(comm_path).convert("RGBA").resize((460, 200), Image.Resampling.LANCZOS)
        cm_card = Image.new("RGBA", (484, 240), (255, 255, 255, 255))
        cm_draw = ImageDraw.Draw(cm_card)
        cm_draw.rectangle([0, 0, 483, 239], outline=(168, 85, 247, 200), width=2)
        cm_card.paste(cm_img, (12, 12))
        try:
            cm_draw.text((242, 222), "REAL COMMUNITY ENGAGEMENT (@GreninjaEditz)", fill=(126, 34, 206, 255), font=font_term, anchor="mm")
        except:
            pass
        rot_cm = cm_card.rotate(-2, expand=True, resample=Image.Resampling.BICUBIC)
        s_cm = Image.new("RGBA", rot_cm.size, (0, 0, 0, 130)).filter(ImageFilter.GaussianBlur(14))
        thumb.alpha_composite(s_cm, (1260, 770))
        thumb.alpha_composite(rot_cm, (1250, 760))

    # Green Verified Stamp on Solution Side: 100% PURE CODE (60 FPS)
    v_stamp = Image.new("RGBA", (480, 105), (0, 0, 0, 0))
    vs_draw = ImageDraw.Draw(v_stamp)
    vs_draw.rectangle([4, 4, 475, 100], outline=(22, 163, 74, 255), width=6)
    try:
        font_vstamp = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 46)
    except:
        font_vstamp = ImageFont.load_default()
    vs_draw.text((240, 52), "100% PURE CODE (60 FPS)", fill=(22, 163, 74, 255), font=font_vstamp, anchor="mm")
    v_stamp = v_stamp.rotate(-11, expand=True, resample=Image.Resampling.BICUBIC)
    thumb.alpha_composite(v_stamp, (1080, 810))

    # -------------------------------------------------------------------------
    # 4. Center-Top High-CTR Typography Banner (Impact Font, 3D Drop Shadow)
    # -------------------------------------------------------------------------
    # Top Washi Tape Pill: NO PREMIERE • NO DAVINCI • ZERO EDITORS
    tape_banner = Image.new("RGBA", (880, 62), (251, 191, 36, 245))
    tb_draw = ImageDraw.Draw(tape_banner)
    try:
        font_pill = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 27)
    except:
        font_pill = ImageFont.load_default()
    tb_draw.text((440, 31), "NO PREMIERE • NO DAVINCI • ZERO EDITORS", fill=(15, 23, 42, 255), font=font_pill, anchor="mm")
    tape_banner = tape_banner.rotate(-1.5, expand=True, resample=Image.Resampling.BICUBIC)
    thumb.alpha_composite(tape_banner, (520, 38))

    # Massive Main Headline:
    # Line 1: VIDEO AS
    # Line 2: PURE CODE!
    try:
        title_font = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 146)
    except:
        title_font = ImageFont.load_default()
        
    draw = ImageDraw.Draw(thumb)
    
    # Line 1: VIDEO AS
    # Multi-layer Black Drop Shadow
    for dx, dy in [(9, 9), (7, 7), (5, 5)]:
        draw.text((960 + dx, 162 + dy), "VIDEO AS", fill=(0, 0, 0, 255), font=title_font, anchor="mm")
    # Red stroke
    for ox in [-4, -3, -2, -1, 0, 1, 2, 3, 4]:
        for oy in [-4, -3, -2, -1, 0, 1, 2, 3, 4]:
            draw.text((960 + ox, 162 + oy), "VIDEO AS", fill=(220, 38, 38, 255), font=title_font, anchor="mm")
    # Crisp White Fill
    draw.text((960, 162), "VIDEO AS", fill=(255, 255, 255, 255), font=title_font, anchor="mm")

    # Line 2: PURE CODE!
    # Multi-layer Black Drop Shadow
    for dx, dy in [(9, 9), (7, 7), (5, 5)]:
        draw.text((960 + dx, 296 + dy), "PURE CODE!", fill=(0, 0, 0, 255), font=title_font, anchor="mm")
    # Black stroke
    for ox in [-4, -3, -2, -1, 0, 1, 2, 3, 4]:
        for oy in [-4, -3, -2, -1, 0, 1, 2, 3, 4]:
            draw.text((960 + ox, 296 + oy), "PURE CODE!", fill=(15, 23, 42, 255), font=title_font, anchor="mm")
    # Bright Golden Yellow Fill
    draw.text((960, 296), "PURE CODE!", fill=(251, 191, 36, 255), font=title_font, anchor="mm")

    # Blue Paper Strip underneath headline:
    # "REMOTION + ANTIGRAVITY + AGENTFORGE AUTOPILOT"
    blue_strip = Image.new("RGBA", (1120, 56), (2, 132, 199, 255))
    bs_draw = ImageDraw.Draw(blue_strip)
    bs_draw.rectangle([0, 0, 1119, 55], outline=(125, 211, 252, 255), width=3)
    try:
        font_substrip = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 26)
    except:
        font_substrip = ImageFont.load_default()
    bs_draw.text((560, 27), "REMOTION + ANTIGRAVITY + AGENTFORGE AUTOPILOT", fill=(255, 255, 255, 255), font=font_substrip, anchor="mm")
    
    # Blue strip drop shadow
    s_bs = Image.new("RGBA", blue_strip.size, (0, 0, 0, 140)).filter(ImageFilter.GaussianBlur(10))
    thumb.alpha_composite(s_bs, (405, 385))
    thumb.alpha_composite(blue_strip, (400, 380))

    # -------------------------------------------------------------------------
    # 5. Top-Right Brand Badge: @HamzaShaikhAI | DEEP SYSTEMS LABS
    # -------------------------------------------------------------------------
    brand_w, brand_h = 360, 80
    brand_card = Image.new("RGBA", (brand_w, brand_h), (255, 255, 255, 255))
    bc_draw = ImageDraw.Draw(brand_card)
    bc_draw.rectangle([0, 0, brand_w - 1, brand_h - 1], outline=(200, 205, 215, 255), width=2)
    
    # Official logo paste
    logo_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/assets/brand/official_hs_logo.png"
    if os.path.exists(logo_path):
        try:
            logo = Image.open(logo_path).convert("RGBA").resize((56, 56), Image.Resampling.LANCZOS)
            brand_card.paste(logo, (14, 12), mask=logo)
        except Exception as e:
            print("Logo paste error:", e)
            
    try:
        font_author = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 24)
        font_lab = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 15)
    except:
        font_author = ImageFont.load_default()
        font_lab = font_author
        
    bc_draw.text((82, 18), "@HamzaShaikhAI", fill=(15, 23, 42, 255), font=font_author)
    bc_draw.text((82, 46), "DEEP SYSTEMS LABS", fill=(2, 132, 199, 255), font=font_lab)
    
    rot_brand = brand_card.rotate(-1, expand=True, resample=Image.Resampling.BICUBIC)
    s_brand = Image.new("RGBA", rot_brand.size, (0, 0, 0, 120)).filter(ImageFilter.GaussianBlur(10))
    thumb.alpha_composite(s_brand, (1515, 35))
    thumb.alpha_composite(rot_brand, (1510, 30))

    # -------------------------------------------------------------------------
    # 6. Bottom Washi Tape Callout Pill: "WANT THE FULL PIPELINE? COMMENT BELOW!"
    # -------------------------------------------------------------------------
    bot_pill = Image.new("RGBA", (780, 56), (245, 158, 11, 245))
    bp_draw = ImageDraw.Draw(bot_pill)
    bp_draw.rectangle([0, 0, 779, 55], outline=(255, 255, 255, 220), width=2)
    bp_draw.text((390, 28), "WANT THE FULL PIPELINE? COMMENT BELOW!", fill=(15, 23, 42, 255), font=font_pill, anchor="mm")
    bot_pill = bot_pill.rotate(-0.8, expand=True, resample=Image.Resampling.BICUBIC)
    s_bp = Image.new("RGBA", bot_pill.size, (0, 0, 0, 120)).filter(ImageFilter.GaussianBlur(8))
    thumb.alpha_composite(s_bp, (575, 995))
    thumb.alpha_composite(bot_pill, (570, 990))

    # -------------------------------------------------------------------------
    # Save Final Master Thumbnail
    # -------------------------------------------------------------------------
    out1 = "C:/Users/win10/Documents/antigravity-remotion-skills/public/renders/rea_master_thumbnail.png"
    out2 = "C:/Users/win10/.gemini/antigravity/brain/29d5ca18-d502-4dd5-a0e1-3b92048c7f1a/rea_master_thumbnail.png"
    
    thumb.convert("RGB").save(out1, quality=95)
    thumb.convert("RGB").save(out2, quality=95)
    print(f"Master Paper-Craft Thumbnail successfully saved to {out1} and {out2}")

if __name__ == '__main__':
    create_master_paper_thumbnail()
