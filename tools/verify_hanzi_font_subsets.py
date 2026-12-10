#!/usr/bin/env python3
"""Verify local WOFF2 coverage, prioritizing Hanzi used by the app.

Run from the repository root:
  python tools/verify_hanzi_font_subsets.py

By default, the pass/fail result is based on Hanzi coverage only. Use
--all-characters for the broader diagnostic including Latin, other scripts,
combining marks, symbols and punctuation.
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

# Unicode CJK Unified Ideographs, extensions A–I, and compatibility ideographs.
HANZI_RANGES = (
    (0x3400, 0x4DBF),       # Extension A
    (0x4E00, 0x9FFF),       # Unified Ideographs
    (0xF900, 0xFAFF),       # Compatibility Ideographs
    (0x20000, 0x2A6DF),     # Extension B
    (0x2A700, 0x2B73F),     # Extension C
    (0x2B740, 0x2B81F),     # Extension D
    (0x2B820, 0x2CEAF),     # Extension E
    (0x2CEB0, 0x2EBEF),     # Extension F
    (0x2EBF0, 0x2EE5F),     # Extension I
    (0x30000, 0x3134F),     # Extension G
    (0x31350, 0x323AF),     # Extension H
)

def is_hanzi(codepoint: int) -> bool:
    return any(start <= codepoint <= end for start, end in HANZI_RANGES)


def describe(char: str) -> str:
    code = ord(char)
    name = unicodedata.name(char, "UNNAMED")
    return f"U+{code:04X} {char!r} ({name})"


def check_font(path: Path, expected: set[int], sample_limit: int) -> tuple[bool, int, list[int]]:
    if not path.is_file():
        print(f"MISSING FILE: {path}")
        return False, 0, sorted(expected)
    try:
        font = TTFont(str(path), lazy=True)
        cmap = font.getBestCmap() or {}
        covered = expected.intersection(cmap.keys())
        missing = sorted(expected.difference(cmap.keys()))
        font.close()
    except Exception as exc:
        print(f"UNREADABLE FONT: {exc}")
        return False, 0, sorted(expected)

    total = len(expected)
    percent = (len(covered) / total * 100) if total else 100.0
    print(f"Covered: {len(covered):,}/{total:,} ({percent:.2f}%)")
    print(f"Missing: {len(missing):,}")
    for codepoint in missing[:max(0, sample_limit)]:
        print("  " + describe(chr(codepoint)))
    if len(missing) > sample_limit:
        print(f"  ... and {len(missing) - sample_limit:,} more")
    return not missing, len(covered), missing


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--extra-text-file", type=Path)
    parser.add_argument("--sample-limit", type=int, default=40)
    parser.add_argument(
        "--all-characters", action="store_true",
        help="Also make every printable corpus character part of pass/fail."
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

    all_codepoints = collect_codepoints(root, extra_text)
    hanzi = {cp for cp in all_codepoints if is_hanzi(cp)}
    other = all_codepoints - hanzi
    print(f"Hanzi codepoints in corpus: {len(hanzi):,}")
    print(f"Other printable codepoints (not in Hanzi test): {len(other):,}")

    all_passed = True
    for filename in FONT_FILES:
        print(f"\n=== {filename} — HANZI ===")
        passed, _, _ = check_font(
            root / "assets" / "fonts" / filename, hanzi, args.sample_limit
        )
        all_passed = all_passed and passed

        if args.all_characters:
            print(f"\n=== {filename} — ALL PRINTABLE CHARACTERS ===")
            passed_all, _, _ = check_font(
                root / "assets" / "fonts" / filename,
                all_codepoints,
                args.sample_limit,
            )
            all_passed = all_passed and passed_all

    print("\nRESULT: " + (
        "HANZI COVERAGE PASSED" if all_passed else "HANZI COVERAGE NEEDS REVIEW"
    ))
    return 0 if all_passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
