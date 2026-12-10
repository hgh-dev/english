from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[1]
output=root/'docs'
if output.exists():shutil.rmtree(output)
shutil.copytree(root/'dist',output)
(output/'.nojekyll').touch()
