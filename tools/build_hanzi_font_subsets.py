#!/usr/bin/env python3
"""Build offline WOFF2 subsets for the Mandarin app from locally downloaded fonts.

Install: python -m pip install "fonttools[woff]"
Run from the repository root:
  python tools/build_hanzi_font_subsets.py

The script scans the repository's text corpus so the resulting fonts cover the
Hanzi and other printable characters actually present in the app data.
It never downloads fonts and never modifies source font files.
"""
from __future__ import annotations

import argparse
import sys
import unicodedata
from pathlib import Path

TEXT_EXTENSIONS = {
    ".html", ".htm", ".css", ".js", ".json", ".md", ".txt", ".csv", ".xml"
}
SKIP_DIRS = {
    ".git", "node_modules", ".venv", "venv", "__pycache__",
    "source", "dist", "build"
}

FONT_JOBS = (
    ("NotoSansSC[wght].ttf", "NotoSansSC-Local.woff2"),
    ("NotoSerifSC[wght].ttf", "NotoSerifSC-Local.woff2"),
    ("LXGWWenKaiLite-Regular.ttf", "LXGWWenKaiLite-Local.woff2"),
)


def collect_codepoints(root: Path, extra_text: str | None) -> set[int]:
    codepoints: set[int] = set()
    scanned = 0
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTENSIONS:
            continue
        if any(part in SKIP_DIRS for part in path.relative_to(root).parts):
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        scanned += 1
        for char in content:
            category = unicodedata.category(char)
            if ord(char) >= 0x20 and category not in {"Cc", "Cs", "Cn"}:
                codepoints.add(ord(char))

    if extra_text:
        for char in extra_text:
            category = unicodedata.category(char)
            if ord(char) >= 0x20 and category not in {"Cc", "Cs", "Cn"}:
                codepoints.add(ord(char))

    # Keep common Hanzi punctuation and full-width forms even if absent from
    # the current lessons; they are useful in user-entered Chinese text.
    for start, end in ((0x3000, 0x303F), (0xFF00, 0xFFEF)):
        codepoints.update(range(start, end + 1))

    print(f"Corpus files scanned: {scanned}")
    print(f"Unique printable codepoints requested: {len(codepoints):,}")
    return codepoints


def subset_font(source: Path, destination: Path, codepoints: set[int]) -> None:
    try:
        from fontTools import subset
    except ImportError as exc:
        raise RuntimeError(
            'fontTools is missing. Install it with: '
            'python -m pip install "fonttools[woff]"'
        ) from exc

    if not source.is_file():
        raise FileNotFoundError(f"Source font not found: {source}")

    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_legacy = True
    options.name_languages = ["*"]
    options.notdef_glyph = True
    options.notdef_outline = True
    options.recommended_glyphs = True
    options.recalc_bounds = True
    options.recalc_timestamp = False

    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    destination.parent.mkdir(parents=True, exist_ok=True)
    subset.save_font(font, str(destination), options)
    print(
        f"Created {destination} "
        f"({destination.stat().st_size / 1024 / 1024:.2f} MiB)"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--root", type=Path, default=Path.cwd(),
        help="Repository root (default: current directory)"
    )
    parser.add_argument(
        "--source-dir", type=Path, default=Path("assets/fonts/source"),
        help="Directory containing the downloaded upstream TTF files"
    )
    parser.add_argument(
        "--output-dir", type=Path, default=Path("assets/fonts"),
        help="Destination for generated WOFF2 files"
    )
    parser.add_argument(
        "--extra-text-file", type=Path,
        help="Optional UTF-8 text file with additional characters to preserve"
    )
    args = parser.parse_args()

    root = args.root.resolve()
    source_dir = (root / args.source_dir).resolve()
    output_dir = (root / args.output_dir).resolve()
    extra_text = None
    if args.extra_text_file:
        extra_path = args.extra_text_file
        if not extra_path.is_absolute():
            extra_path = root / extra_path
        extra_text = extra_path.read_text(encoding="utf-8")

    codepoints = collect_codepoints(root, extra_text)
    failures = []
    for source_name, output_name in FONT_JOBS:
        source = source_dir / source_name
        destination = output_dir / output_name
        try:
            subset_font(source, destination, codepoints)
        except Exception as exc:  # report every missing source in one run
            failures.append(f"{source_name}: {exc}")

    if failures:
        print("\nBuild incomplete:", file=sys.stderr)
        for failure in failures:
            print(f"- {failure}", file=sys.stderr)
        return 1

    print("\nAll three local font subsets were generated.")
    print("Next: verify glyph coverage and test with internet disabled.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
