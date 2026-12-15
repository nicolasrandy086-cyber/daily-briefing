"""Build or verify the two ChatGPT downloads using only the skill source."""
import argparse
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1] / "chatgpt"
SKILL = "daily-briefing/SKILL.md"


def downloads():
    source = (ROOT / SKILL).read_text(encoding="utf-8")
    header, separator, body = source.partition("\n---\n")
    if not header.startswith("---\n") or not separator or not body.strip():
        raise ValueError("Expected YAML frontmatter followed by project instructions")
    yield "project-instructions.txt", (body.strip() + "\n").encode("utf-8")

    # A fixed timestamp and platform make the archive reproducible across checkouts.
    # Only the named file belongs in the upload, even if local notes exist beside it.
    archive = BytesIO()
    entry = ZipInfo(SKILL)
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    with ZipFile(archive, "w") as bundle:
        bundle.writestr(entry, source.encode("utf-8"))
    yield "daily-briefing.zip", archive.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail on missing or stale downloads")
    args = parser.parse_args()
    for name, content in downloads():
        target = ROOT / "downloads" / name
        if args.check:
            actual = target.read_bytes() if target.is_file() else b""
            if name.endswith(".txt"):
                actual = actual.replace(b"\r\n", b"\n")
            if actual != content:
                raise SystemExit(f"Refresh {name} with python scripts/package-chatgpt.py")
        else:
            target.parent.mkdir(exist_ok=True)
            target.write_bytes(content)
        print(name, len(content), "bytes")
