"""Inspect CLAMP v1.0 from Harvard Dataverse (DOI 10.7910/DVN/HNS2Z4).

Run 'python check-clamp-release.py' with Python 3.10+ and NumPy installed.
Downloads about 5 MB. No archive extraction, array loading or unpickling.
"""

import hashlib
import io
import json
import urllib.request
import zipfile

from numpy.lib import format as npy


def fetch(path, limit):
    request = urllib.request.Request(
        "https://dataverse.harvard.edu/api/" + path,
        headers={"User-Agent": "RoboSkin-CLAMP-check/1.0 (+https://roboskin.ai/datasets)"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Unexpected response size for " + path)
    return data


def archive(entry):
    data = fetch(f"access/datafile/{entry['id']}", 6_000_000)
    # Compare with Dataverse's published file identifier, not a security check.
    md5 = hashlib.md5(data, usedforsecurity=False).hexdigest()
    if len(data) != entry["filesize"] or md5 != entry["md5"]:
        raise ValueError("Dataverse size or MD5 mismatch for " + entry["filename"])
    print(entry["filename"], len(data), "bytes, MD5 matches", md5)
    return zipfile.ZipFile(io.BytesIO(data))


def main():
    release = json.loads(fetch("datasets/13302005/versions/1.0", 500_000))["data"]
    if release["datasetPersistentId"] != "doi:10.7910/DVN/HNS2Z4":
        raise ValueError("Unexpected dataset")
    files = [item["dataFile"] for item in release["files"] if not item["restricted"]]
    devices = [f for f in files if f["filename"].startswith("device_") and f["filename"].endswith(".zip")]
    print(release["license"]["name"], len(files), "unrestricted listings,", len(devices), "device ZIPs")
    # Inspect only the smallest archives. Size alone cannot establish contents.
    for device in devices:
        if device["filesize"] == min(f["filesize"] for f in devices):
            with archive(device) as z:
                print("  File entries:", sum(not item.is_dir() for item in z.infolist()), z.namelist())
    with archive(next(f for f in files if f["filename"] == "franka_hand_filtered.npz")) as z:
        for name in z.namelist():
            with z.open(name) as member:
                if npy.read_magic(member) != (1, 0):
                    raise ValueError("Expected NPY 1.0")
                shape, _, dtype = npy.read_array_header_1_0(member)
                print(" ", name, shape, dtype)


if __name__ == "__main__":
    main()
