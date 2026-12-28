"""Generate per-document Crowdin paths without renaming tracked files."""

import hashlib
import re
import shutil
from pathlib import Path

import yaml


def upload_name(path):
    if path.name.isascii():
        return path.name
    number = re.match(r"([0-9]+)-", path.name)
    if number:
        return number[1] + ".md"
    digest = hashlib.sha256(path.name.encode()).hexdigest()[:16]
    return f"doc-{digest}.md"


def main():
    root = Path(__file__).resolve().parents[2]
    config = yaml.safe_load((root / "crowdin.yml").read_text(encoding="utf-8"))
    template, = config["files"]
    rules = []
    destinations = {}
    for path in sorted(root.glob(template["source"].lstrip("/"))):
        relative = path.relative_to(root)
        dest = relative.with_name(upload_name(path))
        key = dest.as_posix().casefold()
        if key in destinations:
            raise ValueError(f"Duplicate Crowdin path {dest}: {destinations[key]} and {relative}")
        destinations[key] = relative

        rule = template.copy()
        if dest != relative:
            staged = Path(".crowdin-ci") / dest
            (root / staged.parent).mkdir(parents=True, exist_ok=True)
            shutil.copyfile(path, root / staged)
            rule["source"] = "/" + staged.as_posix()
            rule["dest"] = "/" + dest.as_posix()
        else:
            rule["source"] = "/" + relative.as_posix()
        local = relative.relative_to("wiki/zh-cn")
        rule["translation"] = template["translation"].replace("**/%original_file_name%", local.as_posix())
        rules.append(rule)

    if not rules:
        raise ValueError("No Crowdin source documents found")
    config["files"] = rules
    (root / "crowdin.generated.yml").write_text(
        yaml.safe_dump(config, allow_unicode=True, sort_keys=False), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
