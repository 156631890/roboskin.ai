"""Decode two synthetic OpenVLA actions using pinned LIBERO-Spatial metadata.

Run with Python 3.9+ (standard library only). Optionally pass a directory
containing the two original JSON files for an offline run. No model execution.
"""

import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen


BASE = ("https://huggingface.co/openvla/openvla-7b-finetuned-libero-spatial/"
        "resolve/962318cec55ac10993ff0f5f43eda9a270b4c873/")
FILES = {
    "config.json": "a2de1404c39c5608cc11917904ec610bf55a35b670b02db2ad71efb04a80b39e",
    "dataset_statistics.json": "7636449e2a70f48b42713237c57031bb95a6df1dfd81ef913d756d7d2626b1df",
}


def read_metadata(name, directory):
    if directory is None:
        with urlopen(BASE + name, timeout=30) as response:
            raw = response.read(65536)
    else:
        raw = (directory / name).read_bytes()
    if hashlib.sha256(raw).hexdigest() != FILES[name]:
        raise ValueError(f"Unexpected bytes for {name}. Check the revision and line endings.")
    return json.loads(raw)


def trace(config, tokens):
    # OpenVLA c8f03f4, prismatic/extern/hf/modeling_prismatic.py, predict_action
    stats = config["norm_stats"]["libero_spatial"]["action"]
    if len(tokens) != len(stats["mask"]):
        raise ValueError("Expected one token per action dimension")
    vocab = config["text_config"]["vocab_size"] - config["pad_to_multiple_of"]
    intervals = config["n_action_bins"] - 1
    action = []
    for token, low, high, masked in zip(tokens, stats["q01"], stats["q99"], stats["mask"]):
        index = min(max(vocab - token - 1, 0), intervals - 1)
        fraction = (index + 0.5) / intervals
        action.append(low + fraction * (high - low) if masked else 2 * fraction - 1)
    # run_libero_eval.py applies normalize_gripper_action and then inverts.
    gripper = action[-1]
    command = (gripper < 0.5) - (gripper > 0.5)
    return {"tokens": tokens, "decoded": [round(x, 6) for x in action],
            "libero_action": [round(x, 6) for x in action[:-1]] + [command]}


def report(directory):
    config = read_metadata("config.json", directory)
    stats = read_metadata("dataset_statistics.json", directory)
    if config["norm_stats"] != stats:
        raise ValueError("Checkpoint and local normalization statistics differ")
    return {
        "scope": "Synthetic tokens, no inference or rollout",
        "source": BASE,
        "sha256": FILES,
        "suite": "libero_spatial",
        "vocabulary": config["text_config"]["vocab_size"] - config["pad_to_multiple_of"],
        "bin_edges": config["n_action_bins"],
        "action_mask": stats["libero_spatial"]["action"]["mask"],
        "examples": [trace(config, [31872] * 6 + [last]) for last in (31809, 31808)],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, nargs="?", help="optional offline metadata folder")
    print(json.dumps(report(parser.parse_args().directory), indent=2))
