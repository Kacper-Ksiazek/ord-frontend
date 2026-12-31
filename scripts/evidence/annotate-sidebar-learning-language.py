#!/usr/bin/env python3
"""Annotate sidebar learning-language evidence screenshots (orange #ff4d00)."""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ORANGE = "#ff4d00"
BADGE_RADIUS = 14
BADGE_GAP = 6
BOX_PADDING = 4

# Full screenshot crop: left, top, right, bottom (sidebar switcher, comparable BEFORE/AFTER).
DESKTOP_CROP_BOX = (12, 165, 372, 665)

# Box 1 is identical on BEFORE/AFTER; box 2 shares origin and width (menu height differs).
DESKTOP_TRIGGER_FRAME = (6, 4, 348, 54, '"Currently learning" trigger (English selected)')
DESKTOP_MENU_FRAME_HEIGHT = {
	"before-main": 428,
	"after-branch": 168,
}

DESKTOP_MENU_CAPTION = {
	"before-main": (
		"Open language menu — all platform languages (mock user has EN + DE proficiencies only)"
	),
	"after-branch": "Open language menu — only English and German",
}

MOBILE_FRAMES_BEFORE: dict[str, list[tuple[float, float, float, float, str]]] = {
	"mobile-390x844-switcher-open.png": [
		(0.0, 0.08, 0.72, 0.2, "Mobile drawer with language switcher"),
		(0.02, 0.28, 0.7, 0.35, "All platform languages visible in menu"),
	],
}

MOBILE_FRAMES_AFTER: dict[str, list[tuple[float, float, float, float, str]]] = {
	"mobile-390x844-switcher-open.png": [
		(0.0, 0.08, 0.72, 0.2, "Mobile drawer with language switcher"),
		(0.02, 0.28, 0.7, 0.22, "Only own languages in menu"),
	],
}


def crop_desktop(root: Path, name: str) -> Path:
	source = root / name
	image = Image.open(source)
	cropped = image.crop(DESKTOP_CROP_BOX)
	out = root / name.replace(".png", ".cropped.png")
	cropped.save(out)
	return out


def annotate_pixel_boxes(path: Path, frames: list[tuple[int, int, int, int, str]]) -> None:
	image = Image.open(path).convert("RGBA")
	draw = ImageDraw.Draw(image)
	try:
		font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
	except OSError:
		font = ImageFont.load_default()

	legend_lines: list[str] = []
	for index, (x, y, w, h, caption) in enumerate(frames, start=1):
		x0, y0 = x, y
		x1, y1 = x + w, y + h
		for offset in range(3):
			draw.rectangle((x0 - offset, y0 - offset, x1 + offset, y1 + offset), outline=ORANGE)

		# Badge outside top-left corner — does not cover box content.
		bx = x0 - BADGE_RADIUS * 2 - BADGE_GAP
		by = y0 - BADGE_RADIUS * 2 - BADGE_GAP
		draw.ellipse(
			(bx, by, bx + BADGE_RADIUS * 2, by + BADGE_RADIUS * 2),
			fill=ORANGE,
		)
		text = str(index)
		tw = draw.textlength(text, font=font)
		draw.text((bx + BADGE_RADIUS - tw / 2, by + BADGE_RADIUS - 10), text, fill="white", font=font)
		legend_lines.append(f"{index} {caption}")

	out = path.with_name(path.stem + ".annotated.png")
	rgb = Image.new("RGB", image.size, (255, 255, 255))
	rgb.paste(image, mask=image.split()[3] if image.mode == "RGBA" else None)
	rgb.save(out)
	path.with_name(path.stem + ".legend.txt").write_text("\n".join(legend_lines) + "\n", encoding="utf-8")
	print(out)


def annotate_fraction_boxes(
	path: Path, frames: list[tuple[float, float, float, float, str]]
) -> None:
	image = Image.open(path).convert("RGBA")
	draw = ImageDraw.Draw(image)
	width, height = image.size
	try:
		font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
	except OSError:
		font = ImageFont.load_default()

	legend_lines: list[str] = []
	for index, (fx, fy, fw, fh, caption) in enumerate(frames, start=1):
		x0, y0 = int(fx * width), int(fy * height)
		x1, y1 = int((fx + fw) * width), int((fy + fh) * height)
		for offset in range(3):
			draw.rectangle((x0 - offset, y0 - offset, x1 + offset, y1 + offset), outline=ORANGE)
		bx = x0 - BADGE_RADIUS * 2 - BADGE_GAP
		by = y0 - BADGE_RADIUS * 2 - BADGE_GAP
		draw.ellipse((bx, by, bx + BADGE_RADIUS * 2, by + BADGE_RADIUS * 2), fill=ORANGE)
		text = str(index)
		tw = draw.textlength(text, font=font)
		draw.text((bx + BADGE_RADIUS - tw / 2, by + BADGE_RADIUS - 10), text, fill="white", font=font)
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
	desktop_name = "desktop-1440x900-switcher-open.png"

	cropped = crop_desktop(root, desktop_name)
	menu_caption = DESKTOP_MENU_CAPTION[label]
	tx, ty, tw, th, t_cap = DESKTOP_TRIGGER_FRAME
	menu_h = DESKTOP_MENU_FRAME_HEIGHT[label]
	desktop_frames = [
		(tx, ty, tw, th, t_cap),
		(6, 62, 348, menu_h, menu_caption),
	]
	annotate_pixel_boxes(cropped, desktop_frames)

	mobile_spec = MOBILE_FRAMES_BEFORE if label == "before-main" else MOBILE_FRAMES_AFTER
	for name, frames in mobile_spec.items():
		source = root / name
		if source.exists():
			cropped_mobile = source.with_name(source.stem + ".cropped.png")
			if not cropped_mobile.exists():
				box = (0, 0, 390, 560)
				Image.open(source).crop(box).save(cropped_mobile)
			annotate_fraction_boxes(cropped_mobile, frames)


if __name__ == "__main__":
	main()