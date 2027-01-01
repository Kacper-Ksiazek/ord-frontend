#!/usr/bin/env python3
"""Draw orange frames from Playwright manifest bounding boxes (badges outside text)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"
BADGE_SIZE = 24
BADGE_OFFSET = 28
BADGE_PADDING = 4


def annotate(manifest_path: Path) -> None:
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    image_path = manifest_path.with_name(data["file"])

    if not image_path.exists():
        raise FileNotFoundError(image_path)

    image = Image.open(image_path).convert("RGBA")
    draw = ImageDraw.Draw(image)

    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except OSError:
        font = ImageFont.load_default()

    legend: list[str] = list(data.get("legend", []))

    for frame in sorted(data.get("frames", []), key=lambda item: item["id"]):
        x = float(frame["x"])
        y = float(frame["y"])
        width = float(frame["width"])
        height = float(frame["height"])
        label = frame["label"]
        index = frame["id"]

        for offset in range(3):
            draw.rectangle(
                (x - offset, y - offset, x + width + offset, y + height + offset),
                outline=ORANGE,
            )

        img_w, img_h = image.size
        badge_x = max(BADGE_PADDING, x - BADGE_OFFSET)
        badge_y = max(BADGE_PADDING, y - BADGE_OFFSET)
        badge_x = min(badge_x, img_w - BADGE_SIZE - BADGE_PADDING)
        badge_y = min(badge_y, img_h - BADGE_SIZE - BADGE_PADDING)
        draw.ellipse(
            (
                badge_x,
                badge_y,
                badge_x + BADGE_SIZE,
                badge_y + BADGE_SIZE,
            ),
            fill=ORANGE,
        )
        draw.text((badge_x + 7, badge_y + 3), str(index), fill="white", font=font)
        if not legend:
            legend.append(f"{index} {label}")

    overlay_lines: list[str] = list(data.get("overlay", []))
    if overlay_lines:
        img_w, img_h = image.size
        line_height = 18
        y = max(BADGE_PADDING, img_h - BADGE_PADDING - line_height * len(overlay_lines))
        for line in overlay_lines:
            draw.rectangle(
                (8, y - 2, img_w - 8, y + line_height),
                fill=(255, 255, 255, 220),
            )
            draw.text((12, y), line, fill=ORANGE, font=font)
            y += line_height

    out = image_path.with_name(image_path.stem + ".annotated.png")
    rgb = Image.new("RGB", image.size, (255, 255, 255))
    rgb.paste(image, mask=image.split()[3])
    rgb.save(out)

    legend_path = image_path.with_name(image_path.stem + ".legend.txt")
    legend_path.write_text("\n".join(legend) + "\n", encoding="utf-8")
    print(out)


def main() -> None:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("evidence/highlight-tooltips")

    for manifest in sorted(root.glob("**/*.manifest.json")):
        annotate(manifest)


if __name__ == "__main__":
    main()