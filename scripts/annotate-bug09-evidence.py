#!/usr/bin/env python3
"""Add orange #ff4d00 annotation frames to layout evidence PNGs."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"
LEGEND = {
    "390-words-mobile": [(1, "Words inbox view tabs (Recommendations label)")],
    "390-explain-mobile": [(1, "Explain composer placeholder")],
    "390-conversation-ratings-mobile": [(1, "Per-message rating chips row")],
    "680-conversation-sidepanel": [
        (1, "Sidebar rail width at narrow desktop"),
        (2, "Messages column width with side panel open"),
        (3, "Words to include chips row"),
    ],
}


def badge(draw: ImageDraw.ImageDraw, x: int, y: int, number: int, radius: int = 14) -> None:
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=ORANGE, outline=ORANGE)
    draw.text((x - 5, y - 9), str(number), fill="white")


def annotate_file(path: Path, frames: list[tuple[int, str]]) -> Path:
    image = Image.open(path).convert("RGBA")
    draw = ImageDraw.Draw(image)
    width, height = image.size

    # Frame regions are approximate highlights for mocked captures.
    presets: dict[int, tuple[int, int, int, int]] = {
        1: (12, int(height * 0.11), width - 12, int(height * 0.2)),
        2: (int(width * 0.22), int(height * 0.18), int(width * 0.62), int(height * 0.55)),
        3: (12, height - int(height * 0.22), width - 12, height - 58),
    }

    for number, _label in frames:
        x1, y1, x2, y2 = presets.get(number, presets[1])
        draw.rectangle((x1, y1, x2, y2), outline=ORANGE, width=4)
        badge(draw, x1 + 6, y2 - 6, number)

    out = path.with_name(f"{path.stem}.annotated.png")
    image.convert("RGB").save(out)
    legend_path = path.with_name(f"{path.stem}.legend.txt")
    legend_path.write_text("\n".join(f"{n}. {text}" for n, text in frames) + "\n", encoding="utf-8")

    return out


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: annotate-bug09-evidence.py <evidence-dir>", file=sys.stderr)

        return 1

    directory = Path(sys.argv[1])
    for stem, frames in LEGEND.items():
        source = directory / f"{stem}.png"
        if not source.exists():
            print(f"skip missing {source}")
            continue
        out = annotate_file(source, frames)
        print(out)

    meta = directory / "meta.json"
    if meta.exists():
        data = json.loads(meta.read_text(encoding="utf-8"))
        data["annotations"] = "orange #ff4d00 frames; see *.legend.txt"
        meta.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())