"""Split a visually reviewed sheet into content-mapped WebP assets."""
import argparse
import io
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("batch")
parser.add_argument("source", nargs="?", type=Path)
args = parser.parse_args()
batches = {}
for manifest in sorted((ROOT / "illustration-workspace/batches").glob("level-*.json")):
    new_batches = json.loads(manifest.read_text())
    if duplicates := batches.keys() & new_batches.keys():
        parser.error(f"Duplicate batch IDs in {manifest.name}: {', '.join(sorted(duplicates))}")
    batches.update(new_batches)
if args.batch not in batches:
    parser.error(f"Unknown batch: {args.batch}")
batch = batches[args.batch]
folder = batch["type"]
content_key = {"words": "vocabulary", "sentences": "sentences", "units": "units", "dialogues": "dialogues"}[folder]
content_ids = {item["id"] for item in json.loads((ROOT / "src/content.json").read_text())[content_key]}
rows, cols = batch["rows"], batch["cols"]
ids = [("v-" + cell if folder == "words" else cell) if cell else None for cell in batch["cells"]]
used = [item for item in ids if item]
if len(ids) != rows * cols or len(used) != len(set(used)) or not set(used) <= content_ids:
    parser.error("Invalid batch grid or content IDs")
source = args.source or ROOT / f"illustration-workspace/incoming/{args.batch}.png"
with Image.open(source) as original:
    sheet = ImageOps.exif_transpose(original).convert("RGB")
width, height = sheet.size
ratio = (width / cols) / (height / rows)
if min(width // cols, height // rows) < 200 or (folder == "words" and not 0.9 < ratio < 1.1) or (folder != "words" and not 1.15 < ratio < 2.6):
    parser.error(f"Unexpected sheet size or aspect ratio: {sheet.size}")
output = ROOT / "public/illustrations" / folder
output.mkdir(parents=True, exist_ok=True)
files = {}
for index, item_id in enumerate(ids):
    if not item_id:
        continue
    row, col = divmod(index, cols)
    cell = sheet.crop((round(col * width / cols), round(row * height / rows),
                       round((col + 1) * width / cols), round((row + 1) * height / rows)))
    target_width = 384 if folder == "words" else 768
    asset = cell.resize((target_width, 384 if folder == "words" else round(target_width / ratio)), Image.Resampling.LANCZOS)
    target = io.BytesIO()
    asset.save(target, "WEBP", quality=84, method=6)
    files[output / f"{item_id}.webp"] = target.getvalue()
for file, content in files.items():
    tmp = file.with_suffix(".tmp")
    tmp.write_bytes(content)
    tmp.replace(file)
print(f"{args.batch}: {len(files)} images, {sum(map(len, files.values())):,} bytes")
