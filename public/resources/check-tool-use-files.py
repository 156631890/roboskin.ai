"""Recount tool-use file groups in two pinned Hugging Face manifests.

Run python check-tool-use-files.py with Python 3.10+ and internet access.
Reads public metadata only. No credentials, packages or local data required.
The counts cannot establish sensor values, synchronization or reuse rights.
"""

import json
import re
from collections import defaultdict
from urllib.request import Request, urlopen


def listing(repository, revision):
    url = f"https://huggingface.co/api/datasets/{repository}/revision/{revision}"
    request = Request(url, headers={"User-Agent": "RoboSkin-Tool-Use-Check/1.0"})
    limit = 10 * 1024 * 1024
    with urlopen(request, timeout=45) as response:
        raw = response.read(limit + 1)
    if len(raw) > limit:
        raise ValueError(f"{repository}: metadata exceeded the size limit")
    manifest = json.loads(raw)
    if manifest.get("sha") != revision or not manifest.get("siblings"):
        raise ValueError(f"{repository}: missing listing or unexpected revision")
    return [row["rfilename"] for row in manifest["siblings"]]


def count_groups(paths, pattern, required):
    groups = defaultdict(set)
    for path in paths:
        match = re.fullmatch(pattern, path)
        if match:
            group, filename = match.groups()
            groups[group].add(filename)
    return sum(required <= files for files in groups.values()), len(groups)


def check(label, paths, pattern, required, expected):
    matches, groups = count_groups(paths, pattern, required)
    print(f"{label}: {matches}/{groups} groups list all selected filenames")
    if (matches, groups) != (expected, expected):
        raise ValueError(f"Expected {expected}/{expected}. Check the listing for truncation or changes.")


if __name__ == "__main__":
    check(
        "EgoTouch / change_screwdriver_bit",
        listing("zhouzhoujy/EgoTouch", "cfdbb0ac31cc2af4247943820aa250575e7e6637"),
        r"Workbench/change_screwdriver_bit/([^/]+)/([^/]+)",
        {"jq_pressure.json", "pressure_grids.npz", "left.mp4", "right.mp4"},
        5,
    )
    check(
        "FreeTacMan / Hammer",
        listing("OpenDriveLab/FreeTacMan", "030316fb41d6fa1e58cccb4bbe0f6fddbb932671"),
        r"Hammer/Hammer_([0-9]+)_([^/]+)",
        {"camera1.mp4", "camera2.mp4", "camera3.mp4", "traj.csv"},
        117,
    )
    print("Metadata only. No recordings were opened or aligned.")
