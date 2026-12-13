"""Split the provided transparent mascot reference into lossless WebP layers."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "orbit-fold-reference.png"
OUTPUTS = {
    "orbit.webp": (0, 900),
    "fold.webp": (900, 1774),
}


def main() -> None:
    image = Image.open(SOURCE).convert("RGBA")
    if image.size != (1774, 887):
        raise ValueError(f"Unexpected reference size: {image.size}")

    for filename, (left, right) in OUTPUTS.items():
        half = image.crop((left, 0, right, image.height))
        visible_alpha = half.getchannel("A").point(lambda value: 255 if value > 1 else 0)
        bounds = visible_alpha.getbbox()
        if bounds is None:
            raise ValueError(f"No visible pixels found for {filename}")

        mascot = half.crop(bounds)
        destination = Path(__file__).resolve().parent / filename
        mascot.save(destination, "WEBP", lossless=True, method=6)
        print(f"{filename}: {mascot.width}x{mascot.height}, {destination.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
