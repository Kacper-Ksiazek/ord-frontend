#!/usr/bin/env python3
"""Render labeled mock step-4 card + BEFORE/AFTER annotation for avatar-regen PR evidence."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"
OUT_DIR = Path(__file__).resolve().parents[2] / "docs" / "evidence" / "avatar-regen"


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    try:
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size)
    except OSError:
        return ImageFont.load_default()


def draw_card(draw: ImageDraw.ImageDraw, title: str, body: str, *, width: int) -> None:
    draw.rounded_rectangle((40, 60, width - 40, 340), radius=16, outline="#d4d4d4", width=2, fill="#fafafa")
    draw.ellipse((70, 100, 190, 220), fill="#e5e5e5", outline="#cccccc")
    draw.text((70, 240), "Mock AI name", fill="#111111", font=load_font(22))
    draw.text((220, 140), "↻ regenerate", fill="#444444", font=load_font(18))
    draw.text((50, 20), title, fill="#111111", font=load_font(20))
    draw.multiline_text((50, 360), body, fill="#333333", font=load_font(16), spacing=6)


def annotate(path: Path, frames: list[tuple[float, float, float, float, str]]) -> Path:
    image = Image.open(path).convert("RGBA")
    draw = ImageDraw.Draw(image)
    width, height = image.size
    font = load_font(20)
    legend: list[str] = []
    for index, (fx, fy, fw, fh, caption) in enumerate(frames, start=1):
        x0, y0 = int(fx * width), int(fy * height)
        x1, y1 = int((fx + fw) * width), int((fy + fh) * height)
        for offset in range(3):
            draw.rectangle((x0 - offset, y0 - offset, x1 + offset, y1 + offset), outline=ORANGE)
        badge_r = 14
        bx, by = max(4, x0 - 6), max(4, y0 - 6)
        draw.ellipse((bx, by, bx + badge_r * 2, by + badge_r * 2), fill=ORANGE)
        draw.text((bx + 8, by + 4), str(index), fill="white", font=font)
        legend.append(f"{index} {caption}")
    out = path.with_name(path.stem + "-annotated.png")
    rgb = Image.new("RGB", image.size, (255, 255, 255))
    rgb.paste(image, mask=image.split()[3])
    rgb.save(out)
    path.with_suffix(".legend.txt").write_text("\n".join(legend) + "\n", encoding="utf-8")
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    width, height = 900, 520

    before = Image.new("RGB", (width, height), "white")
    draw_before = ImageDraw.Draw(before)
    draw_card(
        draw_before,
        "BEFORE (main) — mocked step 4",
        "Request: recentInterlocutors only\nexcludeAvatarIds: omitted\nShown avatars (mock): A, A, B, C, C, D, C, D (4 distinct)",
        width=width,
    )
    before_path = OUT_DIR / "step4-before-mock.png"
    before.save(before_path)

    after = Image.new("RGB", (width, height), "white")
    draw_after = ImageDraw.Draw(after)
    draw_card(
        draw_after,
        "AFTER (branch) — mocked step 4",
        "Request: excludeAvatarIds grows per regenerate\nPool reset after 8: exclude current only\nShown avatars (mock): A→Θ all distinct",
        width=width,
    )
    after_path = OUT_DIR / "step4-after-mock.png"
    after.save(after_path)

    annotate(
        before_path,
        [
            (0.07, 0.18, 0.18, 0.28, "Repeats — no client excludeAvatarIds"),
            (0.72, 0.08, 0.25, 0.85, "Regenerate sends recentInterlocutors only"),
        ],
    )
    annotate(
        after_path,
        [
            (0.07, 0.18, 0.18, 0.28, "Distinct avatars — client sends excludeAvatarIds"),
            (0.72, 0.08, 0.25, 0.85, "Each click adds shown ids to excludeAvatarIds"),
        ],
    )

    comparison = {
        "images": {
            "before": "step4-before-mock-annotated.png",
            "after": "step4-after-mock-annotated.png",
        },
        "requestBodies": json.loads((OUT_DIR / "request-bodies-comparison.json").read_text()),
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(comparison, indent=2) + "\n", encoding="utf-8")
    print("Wrote evidence to", OUT_DIR)


if __name__ == "__main__":
    main()