#!/usr/bin/env python3
"""Write a copy of an image tiled with the text "Andromeda design"."""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageSequence

TEXT = "Andromeda design"
FONT_PATH = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
TILE = (240, 96)


def stamp() -> Image.Image:
    font = ImageFont.truetype(FONT_PATH, 22)
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    left, top, right, bottom = probe.textbbox((0, 0), TEXT, font=font, stroke_width=2)
    text = Image.new("RGBA", (right - left + 8, bottom - top + 8), (0, 0, 0, 0))
    draw = ImageDraw.Draw(text)
    draw.text(
        (4 - left, 4 - top),
        TEXT,
        font=font,
        fill=(255, 255, 255, 148),
        stroke_width=2,
        stroke_fill=(0, 0, 0, 120),
    )
    return text.rotate(28, expand=True, resample=Image.Resampling.BICUBIC)


def tile_for(size: tuple[int, int], mark: Image.Image) -> Image.Image:
    overlay = Image.new("RGBA", size, (0, 0, 0, 0))
    step_x, step_y = TILE
    width, height = size
    y = -step_y
    row = 0
    while y < height + step_y:
        x = -step_x + (step_x // 2 if row % 2 else 0)
        while x < width + step_x:
            overlay.paste(mark, (x, y), mark)
            x += step_x
        y += step_y
        row += 1
    return overlay


def paint(frame: Image.Image, overlay: Image.Image) -> Image.Image:
    base = frame.convert("RGBA")
    if base.size != overlay.size:
        cover = tile_for(base.size, stamp())
    else:
        cover = overlay
    return Image.alpha_composite(base, cover)


def save_still(image: Image.Image, dest: Path, fmt: str) -> None:
    if fmt in {"JPEG", "JPG"}:
        image.convert("RGB").save(dest, format="JPEG", quality=86, optimize=True)
        return
    if fmt == "PNG":
        image.save(dest, format="PNG", optimize=True)
        return
    if fmt == "GIF":
        image.convert("P", palette=Image.Palette.ADAPTIVE, colors=255).save(dest, format="GIF")
        return
    image.save(dest, format="WEBP", quality=82, method=4)


def save_animation(source: Image.Image, frames: list[Image.Image], dest: Path, fmt: str) -> None:
    durations = []
    for index in range(len(frames)):
        source.seek(index)
        durations.append(int(source.info.get("duration", 100)))
    loop = int(source.info.get("loop", 0))
    if fmt == "GIF":
        palette = [frame.convert("P", palette=Image.Palette.ADAPTIVE, colors=255) for frame in frames]
        palette[0].save(
            dest,
            format="GIF",
            save_all=True,
            append_images=palette[1:],
            duration=durations,
            loop=loop,
            disposal=2,
        )
        return
    frames[0].save(
        dest,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=loop,
        quality=76,
        method=4,
    )


def main() -> None:
    src = Path(sys.argv[1])
    dest = Path(sys.argv[2])
    dest.parent.mkdir(parents=True, exist_ok=True)
    temporary = dest.with_suffix(dest.suffix + ".part")
    with Image.open(src) as image:
        fmt = (image.format or dest.suffix.removeprefix(".").upper()).upper()
        if fmt == "JPG":
            fmt = "JPEG"
        frames = [frame.copy() for frame in ImageSequence.Iterator(image)]
        mark = stamp()
        painted = [paint(frame, tile_for(frame.size, mark)) for frame in frames]
        if len(painted) > 1 and fmt in {"GIF", "WEBP"}:
            save_animation(image, painted, temporary, fmt)
        else:
            save_still(painted[0], temporary, fmt if fmt in {"JPEG", "PNG", "GIF", "WEBP"} else "WEBP")
    temporary.replace(dest)


if __name__ == "__main__":
    main()
