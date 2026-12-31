#!/usr/bin/env python3
"""Annotate sidebar learning-language evidence screenshots (orange #ff4d00)."""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"

FRAMES_BEFORE: dict[str, list[tuple[float, float, float, float, str]]] = {
	"desktop-1440x900-switcher-open.png": [
		(0.0, 0.05, 0.14, 0.18, "Sidebar learning-language control"),
		(0.0, 0.12, 0.14, 0.55, "Full platform language list (mocked user: EN + DE proficiencies)"),
	],
	"mobile-390x844-switcher-open.png": [
		(0.0, 0.08, 0.72, 0.2, "Mobile drawer with language switcher"),
		(0.02, 0.28, 0.7, 0.35, "All platform languages visible in menu"),
	],
}

FRAMES_AFTER: dict[str, list[tuple[float, float, float, float, str]]] = {
	"desktop-1440x900-switcher-open.png": [
		(0.0, 0.05, 0.14, 0.18, "Sidebar learning-language control"),
		(0.0, 0.12, 0.14, 0.28, "Only English + German (user proficiencies)"),
	],
	"mobile-390x844-switcher-open.png": [
		(0.0, 0.08, 0.72, 0.2, "Mobile drawer with language switcher"),
		(0.02, 0.28, 0.7, 0.22, "Only own languages in menu"),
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
	path.with_name(path.stem + ".legend.txt").write_text("\n".join(legend_lines) + "\n", encoding="utf-8")
	print(out)


def main() -> None:
	if len(sys.argv) < 2:
		print("usage: annotate-sidebar-learning-language.py <before-main|after-branch>", file=sys.stderr)
		sys.exit(1)

	label = sys.argv[1]
	root = Path("/opt/cursor/artifacts/sidebar-learning-language") / label
	spec = FRAMES_BEFORE if label == "before-main" else FRAMES_AFTER

	for name, frames in spec.items():
		source = root / name
		if source.exists():
			annotate(source, frames)


if __name__ == "__main__":
	main()