#!/usr/bin/env python3
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

def create_thumbnail():
    w, h = 1920, 1080
    thumb = Image.new("RGBA", (w, h), (20, 25, 20, 255))
    
    # 1. Base Cutting Mat Background
    mat_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/textures/green-cutting-mat.png"
    if os.path.exists(mat_path):
        mat = Image.open(mat_path).convert("RGBA").resize((w, h), Image.Resampling.LANCZOS)
        # Darken slightly for high contrast
        enhancer = ImageEnhance.Brightness(mat)
        mat = enhancer.enhance(0.7)
        thumb.paste(mat, (0, 0))
    
    # Paper noise overlay
    noise_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/textures/paper-rough.png"
    if os.path.exists(noise_path):
        noise = Image.open(noise_path).convert("RGBA").resize((w, h), Image.Resampling.LANCZOS)
        noise.putalpha(45)
        thumb.alpha_composite(noise)
        
    # Dark vignette gradient
    vignette = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    v_draw = ImageDraw.Draw(vignette)
    for i in range(120):
        alpha = int((i / 120) ** 2 * 160)
        v_draw.rectangle([i * 3, i * 2, w - i * 3, h - i * 2], outline=(0, 0, 0, alpha))
    thumb.alpha_composite(vignette)

    # 2. Left Side: Polaroid Hardware Card (NVIDIA GT 740)
    hw_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/images/kepler_hardware/gt740_isometric_hero.jpg"
    if os.path.exists(hw_path):
        hw_img = Image.open(hw_path).convert("RGBA").resize((600, 420), Image.Resampling.LANCZOS)
        # Create Polaroid frame (640 x 540)
        polaroid = Image.new("RGBA", (640, 540), (255, 253, 248, 255))
        p_draw = ImageDraw.Draw(polaroid)
        p_draw.rectangle([0, 0, 639, 539], outline=(200, 190, 175, 255), width=3)
        polaroid.paste(hw_img, (20, 20))
        
        # Polaroid label
        try:
            mono_font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 22)
        except:
            mono_font = ImageFont.load_default()
        p_draw.text((320, 480), "NVIDIA GT 740 (GK107 SILICON)", fill=(50, 60, 70, 255), font=mono_font, anchor="mm")
        
        # Red Abandoned Stamp
        stamp = Image.new("RGBA", (440, 90), (0, 0, 0, 0))
        s_draw = ImageDraw.Draw(stamp)
        s_draw.rectangle([4, 4, 435, 85], outline=(220, 38, 38, 240), width=6)
        try:
            stamp_font = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 44)
        except:
            stamp_font = ImageFont.load_default()
        s_draw.text((220, 45), "LOCKED: FL 11_0", fill=(220, 38, 38, 240), font=stamp_font, anchor="mm")
        stamp = stamp.rotate(18, expand=True, resample=Image.Resampling.BICUBIC)
        polaroid.alpha_composite(stamp, (100, 180))
        
        # Add yellow washi tape at top
        tape = Image.new("RGBA", (180, 40), (245, 158, 11, 220))
        polaroid.alpha_composite(tape, (230, -5))
        
        # Rotate polaroid slightly
        rot_polaroid = polaroid.rotate(4, expand=True, resample=Image.Resampling.BICUBIC)
        
        # Drop shadow for polaroid
        shadow = Image.new("RGBA", rot_polaroid.size, (0, 0, 0, 140))
        shadow = shadow.filter(ImageFilter.GaussianBlur(16))
        thumb.alpha_composite(shadow, (70, 480))
        thumb.alpha_composite(rot_polaroid, (60, 470))

    # 3. Right Side: Cascading Modern Game Posters (Cyberpunk, Elden Ring, Stray)
    posters = [
        ("cyberpunk2077.jpg", 1540, 520, 8),
        ("elden_ring.jpg", 1360, 470, -6),
        ("stray.jpg", 1180, 500, 5)
    ]
    for p_name, px, py, p_rot in posters:
        p_path = f"C:/Users/win10/Documents/antigravity-remotion-skills/public/assets/game_posters/{p_name}"
        if os.path.exists(p_path):
            p_img = Image.open(p_path).convert("RGBA").resize((260, 390), Image.Resampling.LANCZOS)
            p_card = Image.new("RGBA", (280, 420), (255, 255, 255, 255))
            p_c_draw = ImageDraw.Draw(p_card)
            p_c_draw.rectangle([0, 0, 279, 419], outline=(220, 225, 230, 255), width=2)
            p_card.paste(p_img, (10, 10))
            
            # Washi tape on poster
            tape = Image.new("RGBA", (80, 25), (56, 189, 248, 220)).rotate(-15, expand=True)
            p_card.alpha_composite(tape, (100, -5))
            
            p_rot_img = p_card.rotate(p_rot, expand=True, resample=Image.Resampling.BICUBIC)
            p_shadow = Image.new("RGBA", p_rot_img.size, (0, 0, 0, 130)).filter(ImageFilter.GaussianBlur(14))
            thumb.alpha_composite(p_shadow, (px + 10, py + 12))
            thumb.alpha_composite(p_rot_img, (px, py))

    # Green Verified Stamp on Game Side
    v_stamp = Image.new("RGBA", (460, 100), (0, 0, 0, 0))
    vs_draw = ImageDraw.Draw(v_stamp)
    vs_draw.rectangle([4, 4, 455, 95], outline=(22, 163, 74, 255), width=6)
    try:
        impact_font = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 46)
    except:
        impact_font = ImageFont.load_default()
    vs_draw.text((230, 50), "D3D12 WORKING (60 FPS)", fill=(22, 163, 74, 255), font=impact_font, anchor="mm")
    v_stamp = v_stamp.rotate(-12, expand=True, resample=Image.Resampling.BICUBIC)
    thumb.alpha_composite(v_stamp, (1260, 780))

    # 4. Center-Top High-CTR Typography Banner
    # Top Washi Tape Pill
    tape_banner = Image.new("RGBA", (760, 60), (251, 191, 36, 240))
    tb_draw = ImageDraw.Draw(tape_banner)
    try:
        sub_font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 26)
    except:
        sub_font = ImageFont.load_default()
    tb_draw.text((380, 30), "NVIDIA ABANDONED THEM IN 2021...", fill=(15, 23, 42, 255), font=sub_font, anchor="mm")
    tape_banner = tape_banner.rotate(-1.5, expand=True, resample=Image.Resampling.BICUBIC)
    thumb.alpha_composite(tape_banner, (580, 40))

    # Massive Main Headline: REVIVING DEAD GPUS
    # Use heavy impact typography with double drop-shadow
    try:
        title_font = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 140)
    except:
        title_font = ImageFont.load_default()
        
    draw = ImageDraw.Draw(thumb)
    
    # Line 1: REVIVING
    # Shadow
    for dx, dy in [(8, 8), (6, 6), (4, 4)]:
        draw.text((960 + dx, 170 + dy), "REVIVING", fill=(0, 0, 0, 255), font=title_font, anchor="mm")
    # Red stroke
    for ox in [-3, -2, -1, 0, 1, 2, 3]:
        for oy in [-3, -2, -1, 0, 1, 2, 3]:
            draw.text((960 + ox, 170 + oy), "REVIVING", fill=(220, 38, 38, 255), font=title_font, anchor="mm")
    # White fill
    draw.text((960, 170), "REVIVING", fill=(255, 255, 255, 255), font=title_font, anchor="mm")

    # Line 2: DEAD GPUS!
    # Shadow
    for dx, dy in [(10, 10), (8, 8), (6, 6)]:
        draw.text((960 + dx, 305 + dy), "DEAD GPUS!", fill=(0, 0, 0, 255), font=title_font, anchor="mm")
    # Dark border
    for ox in [-4, -2, 0, 2, 4]:
        for oy in [-4, -2, 0, 2, 4]:
            draw.text((960 + ox, 305 + oy), "DEAD GPUS!", fill=(15, 23, 42, 255), font=title_font, anchor="mm")
    # Gold/Yellow fill
    draw.text((960, 305), "DEAD GPUS!", fill=(250, 204, 21, 255), font=title_font, anchor="mm")

    # Bottom Cyan Ribbon Pill: KEPLERBRIDGE DIRECTX 12 ENGINE
    ribbon = Image.new("RGBA", (1120, 74), (2, 132, 199, 250))
    r_draw = ImageDraw.Draw(ribbon)
    r_draw.rectangle([3, 3, 1116, 70], outline=(255, 255, 255, 220), width=3)
    try:
        ribbon_font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 32)
    except:
        ribbon_font = ImageFont.load_default()
    r_draw.text((560, 37), "KEPLERBRIDGE: DIRECTX 12 TO 11 TRANSLATION ENGINE", fill=(255, 255, 255, 255), font=ribbon_font, anchor="mm")
    ribbon = ribbon.rotate(0.5, expand=True, resample=Image.Resampling.BICUBIC)
    thumb.alpha_composite(ribbon, (400, 395))

    # 5. Top Right Official Branding Pill
    logo_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/assets/brand/official_hs_logo.png"
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert("RGBA").resize((60, 60), Image.Resampling.LANCZOS)
        brand_card = Image.new("RGBA", (340, 80), (255, 253, 248, 240))
        bc_draw = ImageDraw.Draw(brand_card)
        bc_draw.rectangle([0, 0, 339, 79], outline=(200, 210, 220, 255), width=2)
        brand_card.paste(logo, (16, 10))
        try:
            b_font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 22)
            s_font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 13)
        except:
            b_font = ImageFont.load_default()
            s_font = ImageFont.load_default()
        bc_draw.text((88, 22), "@HamzaShaikhAI", fill=(15, 23, 42, 255), font=b_font)
        bc_draw.text((88, 48), "DEEP SYSTEMS LABS", fill=(2, 132, 199, 255), font=s_font)
        
        b_rot = brand_card.rotate(-2, expand=True, resample=Image.Resampling.BICUBIC)
        thumb.alpha_composite(b_rot, (1520, 30))

    # Convert to RGB and save
    out_dir = "C:/Users/win10/Documents/antigravity-remotion-skills/public/renders"
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "keplerbridge_master_thumbnail.png")
    final_rgb = thumb.convert("RGB")
    final_rgb.save(out_path, quality=95)
    print(f"Thumbnail successfully saved to: {out_path} ({os.path.getsize(out_path)} bytes)")
    
    # Copy to artifacts directory
    artifact_path = "C:/Users/win10/.gemini/antigravity/brain/29d5ca18-d502-4dd5-a0e1-3b92048c7f1a/keplerbridge_master_thumbnail.png"
    final_rgb.save(artifact_path, quality=95)
    print(f"Copied thumbnail to artifact directory: {artifact_path}")

if __name__ == "__main__":
    create_thumbnail()
