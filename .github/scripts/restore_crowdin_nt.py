"""Restore [!NT] and <!-- crowdin:ignore --> blocks in translated wiki files from zh-cn sources."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nt_blocks import extract_nt_blocks, restore_nt_blocks


def main():
    root = Path(__file__).resolve().parents[2]
    wiki_dir = root / "wiki"
    src_root = wiki_dir / "zh-cn"
    if not src_root.is_dir():
        return

    source_blocks_map = {}
    for src_path in sorted(src_root.rglob("*.md")):
        rel = src_path.relative_to(src_root)
        _, blocks = extract_nt_blocks(src_path.read_text(encoding="utf-8"))
        if blocks:
            source_blocks_map[rel] = blocks

    if not source_blocks_map:
        return

    restored_files = 0
    for locale_dir in sorted(wiki_dir.iterdir()):
        if not locale_dir.is_dir() or locale_dir.name.lower() == "zh-cn":
            continue
        for rel, blocks in source_blocks_map.items():
            target = locale_dir / rel
            if not target.is_file():
                continue
            original = target.read_text(encoding="utf-8")
            restored, missing = restore_nt_blocks(original, blocks)
            if missing:
                print(
                    f"::warning file={target.relative_to(root).as_posix()}::"
                    f"Missing Crowdin NT placeholder(s): {missing}",
                    file=sys.stderr,
                )
            if restored != original:
                target.write_text(restored, encoding="utf-8")
                restored_files += 1
                print(f"Restored {target.relative_to(root).as_posix()}")

    print(f"Total restored files: {restored_files}")


if __name__ == "__main__":
    main()
