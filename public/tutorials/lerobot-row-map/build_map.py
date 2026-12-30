"""Rebuild the RoboSkin LeRobot episode map with Python 3.13 and PyArrow 27.
Read four pinned numeric and metadata files. No MP4 files or executable code
are retrieved from the dataset. The output is a derived index, dated 2026-12-30.
Source: lerobot/koch_pick_place_1_lego on Hugging Face, Apache-2.0 metadata.
"""
import argparse
import csv
import hashlib
import io
import json
import math
import statistics
import urllib.request
from pathlib import Path

import pyarrow.parquet as pq

REPO = "lerobot/koch_pick_place_1_lego"
REVISION = "afc0b3e54679cb8a94283fbab5a4ccf0d405f10b"
DATA = "data/chunk-000/file-000.parquet"
EPISODES = "meta/episodes/chunk-000/file-000.parquet"
INFO = "meta/info.json"
TASKS = "meta/tasks.parquet"
FILES = {
    DATA: (989817, "046b2e2d30a53329acff37c06e8d8ab0506c61db3a38fa33c95c5faf53bbc50c"),
    EPISODES: (142855, "acc56ea0a97c798248a190b76e0894854bf6e5f22a7e5acd846a1d947954eb82"),
    INFO: (3399, "43f10a8cc5b3e77d2320e5b331a92aba64248230b6009610315d664cab66aabf"),
    TASKS: (2222, "350bab15b120161ff9e2ae1af1442bcd64b9b0f65ccc9a14bf566324abd0f3f5"),
}
CAMERAS = ("laptop", "phone")


def check(ok, detail):
    if not ok:
        raise ValueError(detail)


def source(name, folder):
    size, digest = FILES[name]
    if folder is None:
        url = f"https://huggingface.co/datasets/{REPO}/resolve/{REVISION}/{name}"
        with urllib.request.urlopen(url, timeout=90) as stream:
            body = stream.read(size + 1)
    else:
        body = (folder / name).read_bytes()
    check(len(body) == size and hashlib.sha256(body).hexdigest() == digest, f"source changed: {name}")
    return body


def build(info, tasks, episodes, rows):
    check(info["codebase_version"] == "v3.0" and info["fps"] == 30, "format or fps")
    check(info["total_episodes"] == len(episodes) == 102, "episode count")
    check(info["total_frames"] == len(rows) == 39693, "row count")
    check(len(tasks) == 1 and tasks[0]["task_index"] == 0, "task")
    fps = info["fps"]
    result, boundary, max_error = [], 0, 0
    positions = {key: {} for key in CAMERAS}
    for i, ep in enumerate(episodes):
        start, end = ep["dataset_from_index"], ep["dataset_to_index"]
        check(ep["episode_index"] == i and start == boundary, f"episode {i} start")
        check(start < end <= len(rows) and end - start == ep["length"], f"episode {i} range")
        check(ep["tasks"] == [tasks[0]["task"]], f"episode {i} task")
        check(ep["data/chunk_index"] == ep["data/file_index"] == 0, f"episode {i} data file")
        boundary = end
        out = dict(episode=i, start=start, stop=end, length=end - start)
        for cam in CAMERAS:
            ref = f"videos/observation.images.{cam}/"
            chunk, file = ep[ref+"chunk_index"], ep[ref+"file_index"]
            t0, t1 = ep[ref+"from_timestamp"], ep[ref+"to_timestamp"]
            offset = round(t0 * fps)
            check(chunk == 0 and file >= 0, f"episode {i} {cam} location")
            check(abs(offset / fps - t0) < 1e-8, f"episode {i} {cam} start")
            check(abs(t1 - t0 - ep["length"] / fps) < 1e-8, f"episode {i} {cam} duration")
            track = positions[cam]
            check(offset == track.get(file, 0), f"episode {i} {cam} continuity")
            track[file] = offset + end - start
            out[cam] = {"chunk": chunk, "file": file, "offsetTicks": offset}
        for j in range(start, end):
            r = rows[j]
            check(r["index"] == j and r["frame_index"] == j-start, f"row {j} index")
            check(r["episode_index"] == i and r["task_index"] == 0, f"row {j} episode or task")
            check(r["next.done"] is (j == end-1), f"row {j} terminal flag")
            for key in ("observation.state", "action"):
                values = r[key]
                check(len(values) == 6 and all(math.isfinite(v) for v in values), f"row {j} {key}")
            error = abs(r["timestamp"] - (j-start) / fps)
            check(error < 1e-6, f"row {j} timestamp")
            max_error = max(error, max_error)
        result.append(out)
    check(boundary == len(rows), "unmapped rows")
    lengths = [r["length"] for r in result]
    return {
        "repository": REPO, "revision": REVISION, "format": info["codebase_version"], "fps": fps,
        "dataFile": DATA, "rows": boundary,
        "cameras": {cam: len(track) for cam, track in positions.items()},
        "differentFiles": sum(q["phone"]["file"] != q["laptop"]["file"] for q in result),
        "differentOffsets": sum(q["phone"]["offsetTicks"] != q["laptop"]["offsetTicks"] for q in result),
        "lengths": {"min": min(lengths), "median": statistics.median(lengths), "max": max(lengths)},
        "maxTimestampErrorSeconds": max_error,
        "scope": "Numeric rows and episode metadata. Camera offsets are nominal ticks at 30 Hz. No video decode, hardware timing or calibration in this check.",
        "episodes": result,
    }


def outputs(report):
    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["episode_index", "dataset_from_index", "dataset_to_index_exclusive", "length",
                     "laptop_chunk", "laptop_file", "laptop_start_ticks", "phone_chunk", "phone_file",
                     "phone_start_ticks", "ticks_per_second"])
    for row in report["episodes"]:
        writer.writerow([row[key] for key in ("episode", "start", "stop", "length")] +
                        [row[c][key] for c in CAMERAS for key in ("chunk", "file", "offsetTicks")] +
                        [report["fps"]])
    return {"episode-index.csv": output.getvalue().encode(),
            "episode-index.json": (json.dumps(report, indent=2) + "\n").encode()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--source", type=Path, help="Local snapshot folder with original relative paths")
    inputs.add_argument("--download", action="store_true", help="Fetch four pinned files into memory")
    parser.add_argument("--out", type=Path, required=True, help="Write results in a new directory")
    args = parser.parse_args()
    info = json.loads(source(INFO, args.source))
    tables = [pq.read_table(io.BytesIO(source(p, args.source))).to_pylist() for p in (TASKS, EPISODES, DATA)]
    report = build(info, *tables)
    args.out.mkdir(parents=True, exist_ok=False)
    for name, content in outputs(report).items():
        (args.out / name).write_bytes(content)
    print(len(report["episodes"]), "episodes", report["rows"], "rows", report["cameras"])


if __name__ == "__main__":
    main()
