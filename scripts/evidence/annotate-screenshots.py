#!/usr/bin/env python3
"""Add orange #ff4d00 numbered frames for PR evidence (max ~5 per image)."""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"
LABEL = sys.argv[1] if len(sys.argv) > 1 else "after-branch"
ROOT = Path("/opt/cursor/artifacts/highlight-tooltips") / LABEL

# x, y, w, h as fractions of image size
FRAMES: dict[str, list[tuple[float, float, float, float, str]]] = {
    "01-dual-hint-inline.png": [
        (0.02, 0.03, 0.35, 0.12, "1 Highlight indicator(s) beside phrase (mocked Storybook)"),
    ],
    "02-hover-popover-open.png": [
        (0.02, 0.02, 0.36, 0.08, "1 Inline highlight trigger"),
        (0.02, 0.1, 0.48, 0.55, "2 Popover opened on pointer hover (~250ms)"),
    ],
    "04-after-outside-click.png": [
        (0.75, 0.35, 0.2, 0.25, "1 Outside click target (wide margin)"),
        (0.02, 0.03, 0.36, 0.1, "2 Popover dismissed — only inline highlight remains"),
    ],
}


def annotate(path: Path, frames: list[tuple[float, float, float, float, str]]) -> None:
    image = Image.open(path).convert("RGBA")
    draw = ImageDraw.Draw(image)
    width, height = image.size
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except OSError:
        font = ImageFont.load_default()

    legend_lines: list[str] = []
    for index, (fx, fy, fw, fh, caption) in enumerate(frames, start=1):
        x0, y0 = int(fx * width), int(fy * height)
        x1, y1 = int((fx + fw) * width), int((fy + fh) * height)
        for offset in range(3):
            draw.rectangle((x0 - offset, y0 - offset, x1 + offset, y1 + offset), outline=ORANGE)
        badge_r = 16
        bx, by = x0 - 4, y0 - 4
        draw.ellipse((bx, by, bx + badge_r * 2, by + badge_r * 2), fill=ORANGE)
        draw.text((bx + 9, by + 5), str(index), fill="white", font=font)
        legend_lines.append(f"{index} {caption}")

    out = path.with_name(path.stem + ".annotated.png")
    rgb = Image.new("RGB", image.size, (255, 255, 255))
    rgb.paste(image, mask=image.split()[3] if image.mode == "RGBA" else None)
    rgb.save(out)
    legend_path = path.with_name(path.stem + ".legend.txt")
    legend_path.write_text("\n".join(legend_lines) + "\n", encoding="utf-8")
    print(out)


def main() -> None:
    for name, spec in FRAMES.items():
        source = ROOT / name
        if source.exists():
            annotate(source, spec)


if __name__ == "__main__":
    main()