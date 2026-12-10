#!/usr/bin/env python3
"""Verify generated local WOFF2 font coverage against the app text corpus.

Run from the repository root:
  python tools/verify_hanzi_font_subsets.py

This is a diagnostic: it reports missing characters per font and returns a
non-zero exit code when any corpus character is absent. It does not modify files.
"""
from __future__ import annotations

import argparse
import sys
import unicodedata
from pathlib import Path

try:
    from fontTools.ttLib import TTFont
except ImportError as exc:
    raise SystemExit(
        'fontTools is missing. Install it with: '
        'python -m pip install "fonttools[woff]"'
    ) from exc

FONT_FILES = (
    "NotoSansSC-Local.woff2",
    "NotoSerifSC-Local.woff2",
    "LXGWWenKaiLite-Local.woff2",
)


def describe(char: str) -> str:
    code = ord(char)
    name = unicodedata.name(char, "UNNAMED")
    return f"U+{code:04X} {char!r} ({name})"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--root", type=Path, default=Path.cwd(),
        help="Repository root (default: current directory)",
    )
    parser.add_argument(
        "--extra-text-file", type=Path,
        help="Optional UTF-8 text file with additional characters to check",
    )
    parser.add_argument(
        "--sample-limit", type=int, default=30,
        help="Maximum missing-character examples per font (default: 30)",
    )
    args = parser.parse_args()

    root = args.root.resolve()
    sys.path.insert(0, str(root / "tools"))
    try:
        from build_hanzi_font_subsets import collect_codepoints
    except ImportError as exc:
        raise SystemExit(f"Cannot import corpus scanner: {exc}") from exc

    extra_text = None
    if args.extra_text_file:
        extra_path = args.extra_text_file
        if not extra_path.is_absolute():
            extra_path = root / extra_path
        extra_text = extra_path.read_text(encoding="utf-8")

    codepoints = collect_codepoints(root, extra_text)
    expected = set(codepoints)
    all_passed = True

    for filename in FONT_FILES:
        path = root / "assets" / "fonts" / filename
        print(f"\n=== {filename} ===")
        if not path.is_file():
            print(f"MISSING FILE: {path}")
            all_passed = False
            continue

        try:
            font = TTFont(str(path), lazy=True)
            cmap = font.getBestCmap() or {}
            covered = expected.intersection(cmap.keys())
            missing = sorted(expected.difference(cmap.keys()))
            font.close()
        except Exception as exc:
            print(f"UNREADABLE FONT: {exc}")
            all_passed = False
            continue

        total = len(expected)
        percent = (len(covered) / total * 100) if total else 100.0
        print(f"Covered: {len(covered):,}/{total:,} ({percent:.2f}%)")
        print(f"Missing: {len(missing):,}")

        if missing:
            all_passed = False
            print("Missing character examples:")
            for codepoint in missing[: max(0, args.sample_limit)]:
                print("  " + describe(chr(codepoint)))
            if len(missing) > args.sample_limit:
                print(f"  ... and {len(missing) - args.sample_limit:,} more")

    print("\nRESULT: " + ("ALL CHECKS PASSED" if all_passed else "COVERAGE NEEDS REVIEW"))
    return 0 if all_passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
