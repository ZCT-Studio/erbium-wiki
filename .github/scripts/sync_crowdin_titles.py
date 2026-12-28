"""Set translator-facing titles for the files mapped by prepare_crowdin.py."""

import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

import yaml


def request_files(endpoint, patch=None):
    project = int(os.environ["CROWDIN_PROJECT_ID"])
    headers = {"Authorization": "Bearer " + os.environ["CROWDIN_TOKEN"]}
    body = None
    if patch is not None:
        headers["Content-Type"] = "application/json"
        body = json.dumps(patch).encode()
    request = Request(
        f"https://api.crowdin.com/api/v2/projects/{project}/files{endpoint}",
        headers=headers, data=body, method="PATCH" if body else "GET",
    )
    with urlopen(request, timeout=30) as response:
        return json.load(response)["data"]


def sync_titles(rules):
    titles = {
        rule["dest"].lstrip("/"): Path(rule["translation"]).stem
        for rule in rules if "dest" in rule
    }
    if not titles:
        return

    files = {}
    offset = 0
    while True:
        page = request_files(f"?limit=100&offset={offset}")
        for item in page:
            file = item["data"]
            path = file["path"].lstrip("/")
            if path in titles and file.get("branchId") is None:
                files[path] = file
        if len(page) < 100:
            break
        offset += len(page)

    missing = titles.keys() - files.keys()
    if missing:
        raise ValueError(f"Missing Crowdin files: {sorted(missing)}")

    for path, title in titles.items():
        file = files[path]
        if file.get("title") == title:
            continue
        updated = request_files(f"/{file['id']}", [
            {"op": "replace", "path": "/title", "value": title},
        ])
        if updated.get("title") != title:
            raise ValueError(f"Crowdin did not save title for {path}")
        print(f"{path} -> {title}")


if __name__ == "__main__":
    config = yaml.safe_load(Path("crowdin.generated.yml").read_text(encoding="utf-8"))
    sync_titles(config["files"])
