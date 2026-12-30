#!/usr/bin/env python3
"""Draw orange #ff4d00 frames from Playwright region JSON (element bounding boxes)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ORANGE = "#ff4d00"
BADGE_R = 14


def badge(draw: ImageDraw.ImageDraw, cx: int, cy: int, number: int) -> None:
    draw.ellipse(
        (cx - BADGE_R, cy - BADGE_R, cx + BADGE_R, cy + BADGE_R),
        fill=ORANGE,
        outline=ORANGE,
    )
    draw.text((cx - 6, cy - 10), str(number), fill="white")


def annotate_png(png_path: Path) -> Path | None:
    regions_path = png_path.with_name(f"{png_path.stem}.regions.json")
    if not regions_path.exists():
        print(f"skip no regions {regions_path}")
        return None

    data = json.loads(regions_path.read_text(encoding="utf-8"))
    legend: list[dict] = data.get("legend", [])
    boxes: list[dict] = data.get("boxes", [])

    image = Image.open(png_path).convert("RGBA")
    draw = ImageDraw.Draw(image)
    w, h = image.size

    legend_lines: list[str] = []
    by_n = {item["n"]: item["label"] for item in legend}

    max_right = max(
        (int(box["x"]) + int(box["width"]) for box in boxes),
        default=0,
    )
    scale = 2.0 if boxes and max_right <= w / 2 + 8 else 1.0

    for box in boxes:
        n = int(box["n"])
        x1 = int(int(box["x"]) * scale)
        y1 = int(int(box["y"]) * scale)
        x2 = min(w, x1 + int(int(box["width"]) * scale))
        y2 = min(h, y1 + int(int(box["height"]) * scale))
        draw.rectangle((x1, y1, x2, y2), outline=ORANGE, width=4)
        # Badge outside top-right of the frame — clear of titles and controls below.
        bx = min(w - BADGE_R, x2 + BADGE_R)
        by = max(BADGE_R, y1 - BADGE_R)
        badge(draw, bx, by, n)
        legend_lines.append(f"{n}. {by_n.get(n, 'Region')}")

    out = png_path.with_name(f"{png_path.stem}.annotated.png")
    image.convert("RGB").save(out)

    legend_path = png_path.with_name(f"{png_path.stem}.legend.txt")
    legend_path.write_text("\n".join(legend_lines) + "\n", encoding="utf-8")

    return out


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: annotate-bug09-evidence.py <evidence-dir>", file=sys.stderr)
        return 1

    directory = Path(sys.argv[1])
    for png in sorted(directory.glob("*.png")):
        if png.stem.endswith(".annotated"):
            continue
        out = annotate_png(png)
        if out:
            print(out)

    meta = directory / "meta.json"
    if meta.exists():
        data = json.loads(meta.read_text(encoding="utf-8"))
        data["annotations"] = "element-bound boxes from *.regions.json; badges outside frame corners"
        meta.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())