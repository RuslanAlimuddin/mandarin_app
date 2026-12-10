#!/usr/bin/env python3
"""Report local WOFF2 coverage by CJK block.

Run from the repository root:
  python tools/verify_hanzi_font_subsets.py

The default pass/fail gate is the CJK Unified Ideographs block (U+4E00–U+9FFF).
Extension and compatibility ideographs are reported separately because they
contain many rare characters and should not be conflated with core coverage.
Use --all-characters for an additional diagnostic of non-Hanzi corpus text.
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

BLOCKS = (
    ("Core Unified (U+4E00–U+9FFF)", 0x4E00, 0x9FFF),
    ("Extension A (U+3400–U+4DBF)", 0x3400, 0x4DBF),
    ("Compatibility (U+F900–U+FAFF)", 0xF900, 0xFAFF),
    ("Extension B (U+20000–U+2A6DF)", 0x20000, 0x2A6DF),
    ("Extension C (U+2A700–U+2B73F)", 0x2A700, 0x2B73F),
    ("Extension D (U+2B740–U+2B81F)", 0x2B740, 0x2B81F),
    ("Extension E (U+2B820–U+2CEAF)", 0x2B820, 0x2CEAF),
    ("Extension F (U+2CEB0–U+2EBEF)", 0x2CEB0, 0x2EBEF),
    ("Extension I (U+2EBF0–U+2EE5F)", 0x2EBF0, 0x2EE5F),
    ("Extension G (U+30000–U+3134F)", 0x30000, 0x3134F),
    ("Extension H (U+31350–U+323AF)", 0x31350, 0x323AF),
)

def is_hanzi(cp: int) -> bool:
    return any(start <= cp <= end for _, start, end in BLOCKS)


def describe(char: str) -> str:
    return f"U+{ord(char):04X} {char!r} ({unicodedata.name(char, 'UNNAMED')})"


def read_cmap(path: Path) -> set[int] | None:
    if not path.is_file():
        print(f"MISSING FILE: {path}")
        return None
    try:
        font = TTFont(str(path), lazy=True)
        cmap = set((font.getBestCmap() or {}).keys())
        font.close()
        return cmap
    except Exception as exc:
        print(f"UNREADABLE FONT: {exc}")
        return None


def report_block(label: str, expected: set[int], cmap: set[int] | None,
                 sample_limit: int, show_missing: bool = False) -> bool:
    print(f"  {label}: ", end="")
    if cmap is None:
        print("NOT CHECKED")
        return False
    covered = expected & cmap
    missing = sorted(expected - cmap)
    total = len(expected)
    pct = len(covered) / total * 100 if total else 100.0
    print(f"{len(covered):,}/{total:,} ({pct:.2f}%), missing {len(missing):,}")
    if show_missing and missing:
        for cp in missing[:max(0, sample_limit)]:
            print("    " + describe(chr(cp)))
        if len(missing) > sample_limit:
            print(f"    ... and {len(missing) - sample_limit:,} more")
    return not missing


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--extra-text-file", type=Path)
    parser.add_argument("--sample-limit", type=int, default=20)
    parser.add_argument("--all-characters", action="store_true")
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

    all_core_passed = True
    for filename in FONT_FILES:
        print(f"\\n=== {filename} ===")
        cmap = read_cmap(root / "assets" / "fonts" / filename)
        if cmap is None:
            all_core_passed = False
            continue

        core = {cp for cp in hanzi if 0x4E00 <= cp <= 0x9FFF}
        all_core_passed = report_block(
            "CORE GATE", core, cmap, args.sample_limit, show_missing=True
        ) and all_core_passed

        for label, start, end in BLOCKS[1:]:
            expected = {cp for cp in hanzi if start <= cp <= end}
            report_block(label, expected, cmap, args.sample_limit)

        if args.all_characters:
            report_block(
                "ALL OTHER PRINTABLE CHARACTERS",
                other, cmap, args.sample_limit
            )

    print("\\nRESULT: " + (
        "CORE HANZI COVERAGE PASSED" if all_core_passed
        else "CORE HANZI COVERAGE NEEDS REVIEW"
    ))
    return 0 if all_core_passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
