import csv
import json
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCREENS = ROOT / "assets" / "screens"
SCREENS.mkdir(parents=True, exist_ok=True)


def main():
    # 1. STACK112 clean screens
    for src_name, dst_name in [("stack112_home.png", "stack112_1.png"), ("stack112_summary.png", "stack112_2.png")]:
        Image.open(f"/Users/acertainromance401/Developer/acertainromance401/portfolio/typst/assets/{src_name}").convert("RGB").save(SCREENS / dst_name)

    # 2. WEASHION clean screens
    for src_name, dst_name in [("IMG_7825.PNG", "weashion_1.png"), ("IMG_7822.PNG", "weashion_2.png"), ("IMG_7820.PNG", "weashion_cover_clean.png")]:
        im = Image.open(f"/Users/acertainromance401/Developer/Weashion/{src_name}").convert("RGB")
        im.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
        im.save(SCREENS / dst_name)

    # 3. Project: NULL clean screens (crop inner game viewport without marketing header + native Wanderer portrait)
    for src_name, dst_name in [("null_arena.png", "null_arena_clean.png"), ("null_slash.png", "null_slash_clean.png")]:
        im = Image.open(f"/Users/acertainromance401/Developer/acertainromance401/portfolio/typst/assets/{src_name}").convert("RGB")
        im.crop((190, 90, 1210, 627)).save(SCREENS / dst_name)

    im_wanderer = Image.open("/Users/acertainromance401/Developer/ACTION_GAME/Art/main-menu-portrait.png").convert("RGB")
    im_wanderer.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    im_wanderer.save(SCREENS / "null_wanderer.png")
    subprocess.run(["cwebp", "-quiet", "-q", "88", str(SCREENS / "null_wanderer.png"), "-o", str(SCREENS / "null_wanderer.webp")], check=True)

    # 4. RIVAL clean 4K frame 34 from counter-4k60.mp4 + clean HUD combat crop
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", "/Users/acertainromance401/Developer/RIVAL/GAME/ios-pixel-boxing/PromotionAssets/Captures/2026-10-12/counter-4k60.mp4",
        "-vf", "select=eq(n\\,34),scale=1600:-1", "-frames:v", "1",
        str(SCREENS / "rival_counter_4k.png")
    ], check=True)

    im_rc = Image.open("/Users/acertainromance401/Developer/acertainromance401/portfolio/typst/assets/rival_counter.png").convert("RGB")
    arr = np.array(im_rc)
    start_y = 118
    for y in range(95, 160):
        if np.percentile(arr[y, :, :], 50) > 8:
            start_y = y
            break
    im_rc.crop((0, start_y, im_rc.width, im_rc.height)).save(SCREENS / "rival_hud_clean.png")

    # 5. YUGEN / SentiVision clean screen crops
    im_sv = Image.open("/Users/acertainromance401/Developer/YUGEN/Project_Descriptions/images/sentivision-home-screen.png").convert("RGB")
    im_sv.crop((0, 0, 394, 854)).save(SCREENS / "yugen_app_1.png")
    im_sv.crop((0, 680, 394, 1534)).save(SCREENS / "yugen_app_2.png")

    # 6. WAVY clean screens
    for src_p, dst_name in [
        ("/Users/acertainromance401/Developer/acertainromance401/portfolio/typst/assets/wavy_globe.png", "wavy_1.png"),
        ("/Users/acertainromance401/Developer/WAVY/docs/app-store-screenshots-localized/en/ranking.png", "wavy_2.png"),
    ]:
        im = Image.open(src_p).convert("RGB")
        im.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
        im.save(SCREENS / dst_name)

    # 7. Export real YUGEN 113 base + 249 augmented samples to js/data/yugen-samples.js
    with open("/Users/acertainromance401/Developer/YUGEN/base_model/color_emotion_labeled_updated.csv", encoding="utf-8-sig") as f:
        base_rows = list(csv.DictReader(f))
    with open("/Users/acertainromance401/Developer/YUGEN/test/color_emotion_labeled_augmented_with_family.csv", encoding="utf-8-sig") as f:
        aug_rows = list(csv.DictReader(f))
    base_keys = {(r["emotion"].strip(), int(float(r["R"])), int(float(r["G"])), int(float(r["B"]))) for r in base_rows}

    samples = []
    for r in aug_rows:
        em = r["emotion"].strip()
        R, G, B = int(float(r["R"])), int(float(r["G"])), int(float(r["B"]))
        samples.append({
            "e": em,
            "r": R, "g": G, "b": B,
            "c": r["color_name"].strip(),
            "f": r["family"].strip(),
            "s": 0 if (em, R, G, B) in base_keys else 1,
        })

    base_count = sum(1 for x in samples if x["s"] == 0)
    aug_count = sum(1 for x in samples if x["s"] == 1)
    print(f"Prepared screens and exported {len(samples)} YUGEN samples (base={base_count}, aug={aug_count})")
    with open(ROOT / "js/data/yugen-samples.js", "w", encoding="utf-8") as fp:
        fp.write("export const YUGEN_SAMPLES = " + json.dumps(samples, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    main()
