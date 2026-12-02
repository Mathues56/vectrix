import json
import hashlib
import zipfile

from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
EXPLORER = ROOT / "apps" / "explorer"
OUTPUT = EXPLORER / "archives"

CATALOG = json.loads(
    (EXPLORER / "catalog.json").read_text(
        encoding="utf-8-sig"
    )
)

OUTPUT.mkdir(parents=True, exist_ok=True)

archives = {}

for item in CATALOG["items"]:

    preview = item.get("preview")

    if not preview:
        continue

    target = (ROOT / preview).resolve()

    if not target.is_relative_to(ROOT):
        raise ValueError("Unsafe preview path")

    if not target.is_file():
        continue

    directory = target.parent

    identifier = item["id"]

    digest = hashlib.sha256(
        identifier.encode("utf-8")
    ).hexdigest()[:20]

    filename = digest + ".zip"

    destination = OUTPUT / filename

    with zipfile.ZipFile(
        destination,
        "w",
        compression=zipfile.ZIP_DEFLATED
    ) as archive:

        for file in sorted(directory.rglob("*")):

            if file.is_symlink():
                continue

            if not file.is_file():
                continue

            relative = file.relative_to(directory)

            if any(part.startswith(".") for part in relative.parts):
                continue

            if any(
                part in {"node_modules", "__pycache__"}
                for part in relative.parts
            ):
                continue

            if not file.resolve().is_relative_to(directory):
                continue

            if file.suffix.lower() not in {
                ".html", ".css", ".js",
                ".json", ".md", ".svg",
                ".woff", ".woff2", ".ttf",
                ".txt"
            }:
                continue

            archive.write(
                file,
                relative.as_posix()
            )

    archives[identifier] = "./archives/" + filename

index = EXPLORER / "studio" / "archives.json"

index.write_text(
    json.dumps(archives, indent=2),
    encoding="utf-8"
)

print("=" * 45)
print("VECTRIX | ARCHIVE ENGINE")
print("=" * 45)
print("Archives generated:", len(archives))
print("Index:", index.relative_to(ROOT))
