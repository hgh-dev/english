from pathlib import Path
import shutil
import zipfile
root=Path(__file__).resolve().parents[1]
target=root/'public/downloads'
target.mkdir(parents=True,exist_ok=True)
for source in [root/'README.md',root/'reports/CURRICULUM_REVIEW.md',root/'reports/READING_CURRICULUM_REVIEW.md',root/'reports/READING_GARDEN_GUIDE.md']:
    shutil.copy2(source,target/source.name)
with zipfile.ZipFile(target/'little-english-source.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for item in sorted(root.rglob('*')):
        if not item.is_file():continue
        rel=item.relative_to(root)
        if rel.parts[0] in ['.git','node_modules','dist','docs'] or str(rel).startswith('public/downloads/'):continue
        archive.write(item,Path('little-english')/rel)
