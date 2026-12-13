"""Check the GelSight Mini marker logger with synthetic coordinates and no camera.

Install NumPy and check out gelsightinc/gsrobotics at
321d6a22da64529138ff10237335038fd8c5189f. Then run:

    python check-gelsight-mini-marker-export.py PATH_TO_GSROBOTICS
"""

import argparse
import hashlib
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkout", type=Path)
    checkout = parser.parse_args().checkout.resolve()
    expected_hashes = {
        "utilities/markerdata_logger.py": "3a646df2018b19d46b2b7900b78eac63e2d75f6f5ed360b6db3755d9a915d13e",
        "utilities/logger.py": "82ab2b890a6fa9d7e206696ef7234b7faba85f2b10445b2108cf32c1a8032db6",
    }
    for filename, expected in expected_hashes.items():
        source = (checkout / filename).read_bytes().replace(b"\r\n", b"\n")
        if hashlib.sha256(source).hexdigest() != expected:
            parser.error(f"Source differs from the reviewed revision: {filename}")

    sys.path.insert(0, str(checkout))
    from utilities.markerdata_logger import MarkerDataLogger

    first = np.array([[10.0, 20.0], [30.0, 40.0]])
    last = np.array([[11.0, 22.0], [33.0, 44.0]])
    logger = MarkerDataLogger(num_markers=2)
    logger.add_frame(first)
    logger.add_frame(np.array([[15.0, 25.0]]))
    logger.add_frame(last)

    with TemporaryDirectory() as folder:
        logger.save_data(save_npy=True, save_csv=True, folder=folder)
        saved, = Path(folder).glob("*.npy")
        array = np.load(saved, allow_pickle=False)
        csv = np.loadtxt(saved.with_suffix(".csv"), delimiter=",", ndmin=2)
        np.testing.assert_array_equal(array, np.stack([first, last]))
        np.testing.assert_array_equal(csv, np.stack([first.ravel(), last.ravel()]))
        print(f"3 frames offered, {len(array)} retained. NPY {array.shape}, CSV {csv.shape}.")


if __name__ == "__main__":
    main()
