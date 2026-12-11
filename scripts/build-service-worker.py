"""Generate a service worker for the current set of built assets."""
import hashlib
import json
from pathlib import Path

dist = Path(__file__).resolve().parents[1] / "dist"
template = Path(__file__).with_name("service-worker.js")
assets = ["./", "./index.html", "./manifest.webmanifest"]
assets += [
    "./" + file.relative_to(dist).as_posix()
    for directory in ("assets", "icons")
    for file in sorted((dist / directory).glob("*"))
    if file.is_file()
]
source = template.read_text()
version = hashlib.sha256(
    source.encode() + b"".join((dist / item).read_bytes() for item in assets[1:])
).hexdigest()[:16]
(dist / "sw.js").write_text(
    source.replace("__CACHE_VERSION__", version).replace("__PRECACHE_URLS__", json.dumps(assets))
)
