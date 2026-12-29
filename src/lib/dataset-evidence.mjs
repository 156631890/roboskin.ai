// Access audit metadata is separate from scientific-source review dates.
export const datasetAudit = { version: 'v2026.12.30', compiledAt: '2026-12-30', scope: 'RoboSkin tactile directory audit. This update checks the PRISM file listing and dataset-level license label on ModelScope. The scientific records and all other access checks retain their previous dates. File contents, rights for individual assets and training results remain unverified.' };
export const datasetAccessEvidence = {
  touchscale: {
    access: 'gated',
    accessCheckedAt: '2026-11-08',
    licenseStatus: 'documented',
    dataLicense: 'Public card labels data CC BY-NC 4.0; noncommercial conditions and host access terms apply. No conditions accepted in this review.',
    dataLicenseUrl: 'https://huggingface.co/datasets/2077AIDataFoundation/TouchScale',
    publicFileScale: 'Public card describes 100 hours and 15,324 episodes, distinct from the paper’s 500-hour study corpus; no payload recount.',
    verificationScope: 'Public page and API metadata inspected; host revision 74914cc2e11d0a7f37ddbe5d57db4fe4e14a0a7e. Revision-specific raw README returned HTTP 401. No authenticated files, episode decoding or training.',
    splitStatus: 'unknown', splitDetails: 'No released split manifest inspected.',
    formatStatus: 'described', formatDetails: 'Public card describes WebDataset shards and per-episode HDF5; no payload decoding.',
    sources: ['https://huggingface.co/datasets/2077AIDataFoundation/TouchScale', 'https://arxiv.org/html/2610.10288v3'],
  },
  'dexsuite-lift-scripted': {
    access: 'public-files',
    accessCheckedAt: '2026-10-31',
    licenseStatus: 'documented',
    dataLicense: 'The pinned subset card labels the data Apache-2.0. Simulator software and third-party asset rights are separate and were not verified.',
    dataLicenseUrl: 'https://huggingface.co/datasets/dexsuite/lift_franka_franka_umi_tacticle_scripted/blob/f4be6e95af40843da39cd5a88d8bd736393dd59c/README.md',
    publicFileScale: '21 listed paths. Metadata declares 200 episodes and 15,030 frames; payload rows were not independently recounted.',
    verificationScope: 'Pinned public file manifest, dataset card and JSON metadata inspected. No Parquet/video payload download, loader run, trajectory replay, training or hardware validation.',
    splitStatus: 'unknown',
    splitDetails: 'The inspected metadata declares train 0:200. No held-out evaluation partition or leakage-free split was validated.',
    formatStatus: 'described',
    formatDetails: 'JSON schema inspected: LeRobot v3.0, 20 Hz, [12,32] float32 left/right force grids and [224,224,3] RGB videos. Action layout has 7 manipulator pose-controller values plus 2 gripper joint targets. Payload decoding is untested.',
    revision: 'f4be6e95af40843da39cd5a88d8bd736393dd59c',
    listedFileCount: 21,
    sources: [
      'https://arxiv.org/html/2610.37799v1',
      'https://huggingface.co/datasets/dexsuite/lift_franka_franka_umi_tacticle_scripted/tree/f4be6e95af40843da39cd5a88d8bd736393dd59c',
      'https://huggingface.co/datasets/dexsuite/lift_franka_franka_umi_tacticle_scripted/blob/f4be6e95af40843da39cd5a88d8bd736393dd59c/meta/info.json',
      'https://huggingface.co/datasets/dexsuite/lift_franka_franka_umi_tacticle_scripted/blob/f4be6e95af40843da39cd5a88d8bd736393dd59c/meta/action_layout.json',
    ],
  },
"clamp": {
  "access": "public-files",
  "accessCheckedAt": "2026-12-19",
  "licenseStatus": "documented",
  "dataLicense": "Harvard Dataverse labels CLAMP v1.0 CC BY 4.0. Credit the creators, link the license and identify changes. Check third-party rights separately.",
  "dataLicenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "publicFileScale": "30 files listed, including 20 device ZIPs. Each of the five 182-byte ZIPs (devices 10, 13, 16, 18 and 19) contains only a directory. The other 15 device ZIPs were not opened.",
  "verificationScope": "Checked the release manifest and README. All five small ZIPs and franka_hand_filtered.npz matched the listed byte sizes and MD5 values. No object arrays were deserialized. Device coverage, split membership and model performance remain unverified.",
  "revision": "Harvard Dataverse v1.0 (10.7910/DVN/HNS2Z4)",
  "listedFileCount": 30,
  "splitStatus": "unknown",
  "splitDetails": "Released file-level splits and leakage not verified.",
  "formatStatus": "described",
  "formatDetails": "In franka_hand_filtered.npz all 11 NPY headers declare object dtype. The dataset.npy shape is (126, 9, 491). These dimensions alone do not define the axes. The paper describes an uncalibrated force signal, so do not assume newtons.",
  "sources": [
    "https://dataverse.harvard.edu/api/datasets/13302005/versions/1.0",
    "https://dataverse.harvard.edu/api/access/datafile/13302008",
    "https://creativecommons.org/licenses/by/4.0/",
    "https://arxiv.org/html/2505.21495v1",
    "https://emprise.cs.cornell.edu/clamp/",
    "https://doi.org/10.7910/DVN/HNS2Z4",
    "https://github.com/empriselab/CLAMP"
  ]
},
"openrobocare": {
  "access": "linked-unverified",
  "accessCheckedAt": "2026-10-27",
  "licenseStatus": "documented",
  "dataLicense": "Documentation names BSD-3-Clause but additionally limits use to research and education, prohibits re-identification, requires citation and participant privacy, and disallows redistribution without permission. AWS describes academic/non-commercial use. Do not treat this as unrestricted commercial permission.",
  "publicFileScale": "No object manifest or payload independently inspected; counts are source-reported.",
  "verificationScope": "Official documentation review only; no access request, agreement acceptance, dataset download or reproduction.",
  "splitStatus": "unknown",
  "splitDetails": "Released file-level splits and leakage not verified.",
  "formatStatus": "described",
  "formatDetails": "Documentation describes pressure JSON, RGB JPEG, depth PNG, gaze/action CSV and pose JSON. Not every session contains every modality; inspect timestamps and missing files before alignment. Some 3D poses are reconstructed from 2D annotations and may contain noise.",
  "sources": [
    "https://emprise.cs.cornell.edu/robo-care/",
    "https://emprise.cs.cornell.edu/robo-care/docs/organization.html",
    "https://registry.opendata.aws/open-robo-care/",
    "https://emprise.cs.cornell.edu/robo-care/docs/download.html"
  ]
},
"egoexplorer": {
  "access": "gated",
  "accessCheckedAt": "2026-10-26",
  "licenseStatus": "documented",
  "dataLicense": "Dataset card: CC BY-NC 4.0. Noncommercial conditions apply; approval or download access is not commercial permission.",
  "dataLicenseUrl": "https://creativecommons.org/licenses/by-nc/4.0/",
  "publicFileScale": "Card-described mini release: 18 episodes / 66 minutes. Payload files gated and not inspected; distinct from the paper 100-hour corpus.",
  "verificationScope": "Public card, paper abstract and toolkit commit inspected. No gated access request, payload download, training or hardware run.",
  "splitStatus": "unknown",
  "splitDetails": "No file-level train/test partition or leakage audit verified.",
  "formatStatus": "described",
  "formatDetails": "The card describes LeRobot v3.0 at 30 Hz, video, five tracker poses, two 21-joint hand skeletons, 24 x 31 Wuji tactile arrays per hand and refined SMPL-X. Reconstructed body geometry is distinct from measured tactile signals. Archive alignment and completeness were not tested.",
  "sources": [
    "https://arxiv.org/abs/2610.18872",
    "https://huggingface.co/datasets/InternRobotics/EgoExplorer",
    "https://github.com/InternRobotics/EgoExplorer/commit/0de464fd576939c053356df9be8be1cabc41c8cc"
  ]
},
  "tacclaw-infinity": {
  "access": "public-files",
  "accessCheckedAt": "2026-12-12",
  "licenseStatus": "documented",
  "dataLicense": "The hosting card labels the dataset CC BY-NC-SA 4.0: attribution, noncommercial use and share-alike conditions apply. Public download visibility is not a commercial-use permission.",
  "publicFileScale": "Public directories observed: DM-DataClaw, DataDex_Datasets and TacExo. First 1,000 hours are claimed in the card; complete unique episode count and equivalence to the paper corpus remain unverified.",
  "verificationScope": "The pinned API response lists 100,000 paths but omits root entries including README.md and tacV2_URDF.zip. Treat this count as a lower bound. Earlier work covered the paper abstract, card and subset listings. No payload download, checksum verification, split audit, training or hardware run.",
  "splitStatus": "unknown",
  "splitDetails": "No file-level split manifest validated. Do not infer leakage-free splits from task folder names.",
  "formatStatus": "described",
  "formatDetails": "The card documents a LeRobot-style layout. Public folders include DM-DataClaw, DataDex_Datasets and TacExo. Payload completeness, alignment and file-level train/test membership were not validated.",
  "revision": "27b2420cf9f516b3456d01418e0ed01b74c8a2b5",
  "sources": [
    "https://arxiv.org/abs/2610.20320v1",
    "https://huggingface.co/datasets/daimonrobotics/Daimon-Infinity",
    "https://huggingface.co/datasets/daimonrobotics/Daimon-Infinity/tree/27b2420cf9f516b3456d01418e0ed01b74c8a2b5",
    "https://creativecommons.org/licenses/by-nc-sa/4.0/"
  ]
},
  'romi-2k': {
    access: 'announced',
    accessCheckedAt: '2026-12-12',
    licenseStatus: 'unknown',
    dataLicense: 'Unknown. The dataset card gives no reuse license for ROMI-2K or the ROMA Bench tasks.',
    publicFileScale: 'ROMA Bench has 100 scene directories and 2,100 evaluation questions with answers. The 100,000-path API response omits even the task file in the repository root, so it cannot establish the total file count.',
    verificationScope: 'We parsed roma_bench_tasks.json and matched its SHA-256 to the Git LFS value at the pinned revision. We did not verify every sensory file, run the benchmark, train a model or test hardware.',
    splitStatus: 'protocol-described',
    splitDetails: 'Paper reports 400 training and 100 test tabletop scenes, with 56 additional unseen test objects. Released file-level split membership and leakage are unverified.',
    formatStatus: 'described',
    formatDetails: 'ROMA Bench stores questions and answers in JSON. The paper reports vision, optical touch and audio in both collections. Only the robotic tabletop setup records force and torque. The training archive format remains unverified.',
    revision: 'b738c7c2ca20c5e1f9b975c92749da0e51ac4e22',
    sources: [
      'https://huggingface.co/datasets/GeWu-Lab/ROMA/tree/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22',
      'https://huggingface.co/datasets/GeWu-Lab/ROMA/blob/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22/README.md',
      'https://huggingface.co/datasets/GeWu-Lab/ROMA/blob/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22/roma_bench_tasks.json',
      'https://github.com/GeWu-Lab/ROMA/tree/40b2bf310f2d64ba3b2b9dce6ee00881edcac429',
      'https://huggingface.co/GeWu-Lab/ROMA-7B/tree/a5d4c42ae59eedd77bf4c9ad06ef48f8427f0478',
      'https://arxiv.org/html/2610.06955v2',
    ],
  },
  "bench2dex": {
  "access": "public-files",
  "accessCheckedAt": "2026-12-12",
  "licenseStatus": "documented",
  "dataLicense": "Apache-2.0 in the pinned Hugging Face dataset card metadata at 513a460. The card uses a default template and the file listing has no separate LICENSE or NOTICE. File-level rights, simulation assets and checkpoints require separate verification.",
  "publicFileScale": "Of 5,907 paths, 5,901 HDF5 files map to 4,401 Git LFS SHA-256 values. Excluding one auxiliary file leaves 5,900 episode paths and 4,400 hashes. Independent demonstration count remains unknown.",
  "verificationScope": "RoboSkin checked the pinned manifest and verified seven origin files against their SHA-256 values. Byte comparison confirmed a pair, a group of four and a distinct control. We inspected the three distinct HDF5 samples for timing, valid actions and return-to-home cutoffs. No simulation or model run.",
  "splitStatus": "protocol-described",
  "splitDetails": "Paper defines deterministic task-partitioned evaluation seeds and None / Equi. / Inv. / Full perturbation channels, with 50 rollouts per task/channel/policy. Released training/validation/test split membership and leakage remain unknown; a directory name is not a verified split.",
  "formatStatus": "described",
  "formatDetails": "HDF5 episodes. The documented schema aligns frame_index, timestamp_ns and sim_step; action commands precede the next simulator step and observations follow it. Actions include names, control mode, validity and source. Supported fields are not guaranteed in every payload; README says depth is omitted in the current storage workflow.",
  "revision": "513a4600d09216596e7cfd885f6b05a27d204107",
  "listedFileCount": 5907,
  "sources": [
    "https://huggingface.co/datasets/Bench2Dex/teleopdata/blob/513a4600d09216596e7cfd885f6b05a27d204107/README.md",
    "https://huggingface.co/datasets/Bench2Dex/teleopdata/tree/513a4600d09216596e7cfd885f6b05a27d204107",
    "https://huggingface.co/datasets/Bench2Dex/teleopdata/tree/b195787c65046083e6a43776b67bdf1389dfa3eb",
    "https://github.com/Bench2Dex/Bench2Dex/blob/f96a8b2b4eb475483af66e9e03916b35bc43f1be/LICENSE",
    "https://github.com/Bench2Dex/Bench2Dex/blob/f96a8b2b4eb475483af66e9e03916b35bc43f1be/README.md#L147",
    "https://arxiv.org/html/2609.15726v1"
  ]
},
  "univtac-encoder-pretraining-corpus": {
    "access": "public-files",
    "accessCheckedAt": "2026-09-19",
    "licenseStatus": "documented",
    "dataLicense": "MIT in the provider dataset-card metadata; third-party assets and checkpoint terms require separate review.",
    "dataLicenseUrl": "https://opensource.org/license/mit",
    "revision": "e1aee7b0c95543b535e0146b2de3ee1bc6ddaabd",
    "publicFileScale": "638 listed contact HDF5 files across 14 non-empty shape directories. Equivalence to the paper's 205,826 contact samples is unverified; files are not frames.",
    "verificationScope": "Pinned provider file listing and code documentation inspected. No payload download, array validation, frame recount, training or hardware run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Public contact/<shape>/hdf5/ paths; the paper describes marked and marker-free RGB, depth, projected markers and 7D pose. Released payload arrays and paper-corpus equivalence remain unverified.",
    "sources": [
      "https://huggingface.co/datasets/byml/UniVTAC/tree/e1aee7b0c95543b535e0146b2de3ee1bc6ddaabd/contact"
    ]
  },
  "univtac-benchmark-dataset": {
    "access": "public-files",
    "accessCheckedAt": "2026-09-19",
    "licenseStatus": "documented",
    "dataLicense": "mit in the provider dataset-card metadata at the pinned revision; individual asset terms were not inspected.",
    "publicFileScale": "2,344 paths in the entire provider repository, shared with the contact and checkpoint collections. Task-only inventory: 800 HDF5 paths in isaac45 and 800 in isaac51, 100 per task in each version. Bytes, frames and unique demonstrations were not recounted.",
    "verificationScope": "Official hosting API and file manifest inspected at the pinned revision. No dataset payloads downloaded; no checksums, schema validation or training run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Versioned isaac45/<task>/hdf5/ and isaac51/<task>/hdf5/ paths with task metadata. Documentation describes head/wrist observations, robot state and bilateral tactile RGB, marker, depth and pose. Version compatibility and payload validity were not executed; the prior Dataset Viewer error was not retested.",
    "sources": [
      "https://huggingface.co/datasets/byml/UniVTAC/tree/e1aee7b0c95543b535e0146b2de3ee1bc6ddaabd"
    ],
    "revision": "e1aee7b0c95543b535e0146b2de3ee1bc6ddaabd",
    "listedFileCount": 2344,
    "dataLicenseUrl": "https://opensource.org/license/mit"
  },
  "t-rex": {
    "access": "public-files",
    "accessCheckedAt": "2026-12-12",
    "licenseStatus": "documented",
    "dataLicense": "mit in the provider dataset-card metadata at the pinned revision; individual asset terms were not inspected.",
    "publicFileScale": "7,903 paths in the provider manifest. We counted 5,464 episode rows spanning 5,473,459 indexed frames. Frames across all video streams were not independently recounted.",
    "verificationScope": "We verified the episode index and one right-pinky estimated deformation video by SHA-256. All 78,958 decoded frames map to episodes 5401–5463. In 35 of these 63 episodes the Y plane stayed zero throughout. Contact, device health and cross-stream synchronization remain unknown.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "LeRobotDataset v3.0 with head and bilateral wrist videos, robot state, current and target joint positions, ten fingertip tactile streams, deformation maps, 6D wrenches, and episode metadata. The official repository provides selective download, inspection, and 3D replay examples.",
    "sources": [
      "https://huggingface.co/datasets/zekaiwang/trex_dataset/tree/bf0eb24c4b8bdd95752b553f0fc50e46a22f1cc8",
      "https://huggingface.co/datasets/zekaiwang/trex_dataset/blob/bf0eb24c4b8bdd95752b553f0fc50e46a22f1cc8/README.md"
    ],
    "revision": "bf0eb24c4b8bdd95752b553f0fc50e46a22f1cc8",
    "listedFileCount": 7903,
    "dataLicenseUrl": "https://opensource.org/license/mit"
  },
  "egotouch": {
    "access": "public-files",
    "accessCheckedAt": "2026-09-13",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "22,897 paths in the provider file manifest, including metadata. Bytes, frames and episodes were not independently recounted.",
    "verificationScope": "Official hosting API and file manifest inspected at the pinned revision. No dataset payloads downloaded; no checksums, schema validation or training run.",
    "splitStatus": "files-listed",
    "splitDetails": "Split-named files listed: split.json. Contents and leakage were not validated.",
    "formatStatus": "described",
    "formatDetails": "The official repository documents variable-length 30 FPS HDF5 episodes containing three 640 x 480 RGB views, bimanual hand-pose arrays, bilateral pressure grids, camera poses, masks when available, metadata, and timestamps. The Hugging Face repository also exposes scene folders and split.json.",
    "sources": [
      "https://huggingface.co/datasets/zhouzhoujy/EgoTouch/tree/cfdbb0ac31cc2af4247943820aa250575e7e6637"
    ],
    "revision": "cfdbb0ac31cc2af4247943820aa250575e7e6637",
    "listedFileCount": 22897
  },
  "prism-industrial-skill": {
    "access": "public-files",
    "accessCheckedAt": "2026-12-30",
    "licenseStatus": "documented",
    "dataLicense": "ModelScope labels the PRISM dataset Apache License 2.0. This is the host metadata at the time of the check. Verify file-specific permissions and third-party rights separately.",
    "dataLicenseUrl": "https://modelscope.cn/datasets/Turboyuuuu/PRISM",
    "publicFileScale": "1,682 file paths including 1,320 AVI and 360 PKL files, plus README.md and .gitattributes. The 1,680 AVI and PKL paths have 1,586 distinct SHA-256 values in the directory listing.",
    "verificationScope": "Checked four pages of the pinned ModelScope tree and the dataset-level license field. Grouped published hashes and compared filename timestamps. No payload download, decoding, checksum recomputation or training.",
    "revision": "b5bf9f747f7e26d0632e05d03a1ec4b3221292a8",
    "listedFileCount": 1682,
    "splitStatus": "unknown",
    "splitDetails": "89 published hash values occur across folders. No train/test split was verified. Group matching files before assigning complete episodes to a split.",
    "formatStatus": "described",
    "formatDetails": "The listing includes 1,320 AVI paths and 360 PKL paths. The paper describes conversion to LeRobot v3.0 for experiments. Filenames alone do not establish the released schema, touch coverage or alignment.",
    "sources": [
      "https://tengbo-yu.github.io/PRISM/",
      "https://modelscope.cn/datasets/Turboyuuuu/PRISM",
      "https://modelscope.cn/api/v1/datasets/Turboyuuuu/PRISM",
      "https://modelscope.cn/api/v1/datasets/Turboyuuuu/PRISM/repo/tree?Revision=b5bf9f747f7e26d0632e05d03a1ec4b3221292a8&Recursive=True&PageNumber=1&PageSize=500"
    ]
  },
  "softvtbench": {
    "access": "public-files",
    "accessCheckedAt": "2026-09-13",
    "licenseStatus": "documented",
    "dataLicense": "apache-2.0 in the provider dataset-card metadata at the pinned revision; individual asset terms were not inspected.",
    "publicFileScale": "16,060 paths in the provider file manifest, including metadata. Bytes, frames and episodes were not independently recounted.",
    "verificationScope": "Official hosting API and file manifest inspected at the pinned revision. No dataset payloads downloaded; no checksums, schema validation or training run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "HDF5 trajectories with synchronized policy observations, robot actions, simulator state, and evaluator fields, plus third-person, wrist, and bilateral tactile MP4 videos documented by the current dataset card.",
    "sources": [
      "https://huggingface.co/datasets/Arthur12137/SoftVTBench/tree/fd2793a19310b5ba4ac6518f9a17ff43d56f6651"
    ],
    "revision": "fd2793a19310b5ba4ac6518f9a17ff43d56f6651",
    "listedFileCount": 16060,
    "dataLicenseUrl": "https://www.apache.org/licenses/LICENSE-2.0"
  },
  "robotacdex": {
    "access": "announced",
    "accessCheckedAt": "2026-08-22",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "The v1 paper describes 30 Hz synchronized trajectories containing four 640 x 480 RGB-D views, arm and finger states and actions, bilateral tactile signals, and semantic annotations. It does not state the public package format, directory schema, compression, checksums, or train-validation-test file layout.",
    "sources": [
      "https://arxiv.org/abs/2606.31836"
    ]
  },
  "ht-bench": {
    "access": "announced",
    "accessCheckedAt": "2026-08-22",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Synchronized egocentric RGB and full-hand tactile maps; the benchmark pipeline normalizes tactile maps to 224 x 224.",
    "sources": [
      "https://arxiv.org/abs/2606.19161v2"
    ]
  },
  "rct": {
    "access": "linked-unverified",
    "accessCheckedAt": "2026-08-16",
    "licenseStatus": "documented",
    "dataLicense": "CC BY 4.0 dataset; Apache-2.0 applies to code, according to the existing project review.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "protocol-described",
    "splitDetails": "Existing source review documents split tools. File-level membership and train/test leakage were not independently validated.",
    "formatStatus": "described",
    "formatDetails": "Ordered contact sequences with material, category, sensor, position, depth, force, image, and descriptor metadata.",
    "sources": [
      "https://figshare.com/s/a5ed417ba6602ccad0f6"
    ],
    "dataLicenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  },
  "tactidex": {
    "access": "unknown",
    "accessCheckedAt": "2026-08-16",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Synchronized tactile pressure, hand-object kinematics, 6D pose, language, and hierarchical task annotations.",
    "sources": [
      "https://tactidex.github.io/"
    ]
  },
  "freetacman": {
    "access": "public-files",
    "accessCheckedAt": "2026-09-13",
    "licenseStatus": "documented",
    "dataLicense": "mit in the provider dataset-card metadata at the pinned revision; individual asset terms were not inspected.",
    "publicFileScale": "24,915 paths in the provider file manifest, including metadata. Bytes, frames and episodes were not independently recounted.",
    "verificationScope": "Official hosting API and file manifest inspected at the pinned revision. No dataset payloads downloaded; no checksums, schema validation or training run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "MP4 wrist and tactile videos plus timestamped trajectory files containing TCP pose, quaternion, Euler angles, and gripper distance.",
    "sources": [
      "https://huggingface.co/datasets/OpenDriveLab/FreeTacMan/tree/030316fb41d6fa1e58cccb4bbe0f6fddbb932671"
    ],
    "revision": "030316fb41d6fa1e58cccb4bbe0f6fddbb932671",
    "listedFileCount": 24915,
    "dataLicenseUrl": "https://opensource.org/license/mit"
  },
  "humanoid-vta": {
    "access": "unknown",
    "accessCheckedAt": "2026-08-16",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Synchronized visual, 2,124-channel hand tactile, proprioceptive, action, and external pressure signals; public file format not stated.",
    "sources": [
      "https://arxiv.org/abs/2510.25725"
    ]
  },
  "sparsh-x": {
    "access": "unknown",
    "accessCheckedAt": "2026-08-16",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Four synchronized Digit 360 modalities; public file format not stated on the reviewed paper page.",
    "sources": [
      "https://arxiv.org/abs/2506.14754"
    ]
  },
  "touch-and-go": {
    "access": "linked-unverified",
    "accessCheckedAt": "2026-08-19",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Synchronized egocentric video and GelSight tactile recordings with detected-touch timing and material annotations.",
    "sources": [
      "https://touch-and-go.github.io/"
    ]
  },
  "tvl": {
    "access": "public-files",
    "accessCheckedAt": "2026-11-15",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: the inspected TVL-revise card and host metadata do not specify dataset-file terms. The upstream code license is not treated as a dataset license.",
    "publicFileScale": "10 paths in the pinned TVL-revise host manifest: 8 split-archive parts, README.md and .gitattributes. Images, frames and bytes were not independently recounted.",
    "verificationScope": "Upstream correction notice, revised dataset card and public host manifest inspected at pinned revisions. The folder-swap fix is source-reported; no archive download, extraction, image-pair validation, loader execution or training run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Temporally aligned touch, vision, and open-vocabulary language examples; 10% of labels are human annotations and 90% are VLM-generated in the paper.",
    "revision": "aab39e037d8916717dc98add89d58cbd39219770",
    "listedFileCount": 10,
    "sources": [
      "https://tactile-vlm.github.io/",
      "https://github.com/Max-Fu/tvl/blob/f489503d829be1eec1f800070cdbec02aede4246/README.md#improved-version-available",
      "https://huggingface.co/datasets/yoorhim/TVL-revise/tree/aab39e037d8916717dc98add89d58cbd39219770",
      "https://huggingface.co/datasets/mlfu7/Touch-Vision-Language-Dataset"
    ]
  },
  "objectfolder-real": {
    "access": "linked-unverified",
    "accessCheckedAt": "2026-08-19",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Multisensory measurements aligned to object surface locations, including mesh, visual, acoustic, and tactile assets.",
    "sources": [
      "https://objectfolder.stanford.edu/"
    ]
  },
  "objectfolder-2": {
    "access": "linked-unverified",
    "accessCheckedAt": "2026-08-19",
    "licenseStatus": "documented",
    "dataLicense": "CC BY 4.0 for ObjectFolder 2.0 according to the existing review of the official download page.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Object File implicit neural representations with query parameters for view, lighting, impact, contact location, gel rotation, and indentation depth.",
    "sources": [
      "https://objectfolder.stanford.edu/objectfolder2-0-download"
    ],
    "dataLicenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  },
  "tacverse": {
    "access": "gated",
    "accessCheckedAt": "2026-09-13",
    "licenseStatus": "documented",
    "dataLicense": "cc-by-4.0 in the provider dataset-card metadata at the pinned revision; individual asset terms were not inspected.",
    "publicFileScale": "7 paths in the provider file manifest, including metadata. Bytes, frames and episodes were not independently recounted.",
    "verificationScope": "Official hosting API and file manifest inspected at the pinned revision. No dataset payloads downloaded; no checksums, schema validation or training run.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Multi-sensor tactile images and task labels organized for within-sensor, zero-shot cross-sensor, and few-shot protocols.",
    "sources": [
      "https://huggingface.co/datasets/Lan-2025/Tactile/tree/0bc27afe0d8f6c878b79e1eb0825255541ccaceb"
    ],
    "revision": "0bc27afe0d8f6c878b79e1eb0825255541ccaceb",
    "listedFileCount": 7,
    "dataLicenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  },
  "vtdexmanip": {
    "access": "linked-unverified",
    "accessCheckedAt": "2026-08-19",
    "licenseStatus": "unknown",
    "dataLicense": "Unknown: a dataset-file license has not been verified separately from paper or code terms.",
    "publicFileScale": "Unknown: no independently recounted public-file total in this record.",
    "verificationScope": "Existing source review only. No new dataset-file download, checksum validation, training run, or hardware test in this audit.",
    "splitStatus": "unknown",
    "splitDetails": "Unknown: no train/test split manifest verified in this audit.",
    "formatStatus": "described",
    "formatDetails": "Visual-tactile pretraining data and an Isaac Gym policy benchmark; inspect the official repository for the current file layout.",
    "sources": [
      "https://lqts.github.io/VTDexManip/"
    ]
  }
};

/** @type {Record<string, string>} */
export const accessLabels = {
  'public-files': 'Public file manifest', gated: 'Registration / approval required',
  announced: 'Announced; release not verified', 'linked-unverified': 'Download route linked; files not verified', unknown: 'Access unknown',
};

export function getDatasetEvidence(entry) {
  return datasetAccessEvidence[entry.id] ?? {
    access: 'unknown', accessCheckedAt: entry.sourceReviewed, licenseStatus: 'unknown',
    dataLicense: 'Unknown: verify dataset-file terms separately from code and paper licenses.',
    publicFileScale: 'Unknown: public file totals not independently checked.',
    verificationScope: 'Source documentation only; no dataset payload or hardware verification.',
    splitStatus: 'unknown', splitDetails: 'Unknown: split files not verified.',
    formatStatus: 'described', formatDetails: entry.dataFormat, sources: [entry.paperUrl],
  };
}

export function hasManifestAndTerms(entry) {
  const evidence = getDatasetEvidence(entry);
  return evidence.access === 'public-files' && evidence.licenseStatus === 'documented';
}

export function summarizeDatasetEvidence(entries) {
  const result = { total: entries.length, access: /** @type {Record<string, number>} */ ({}), licenseDocumented: 0, licenseUnknown: 0, splitFilesListed: 0, splitProtocolDescribed: 0, splitUnknown: 0, manifestInspected: 0 };
  for (const entry of entries) {
    const evidence = getDatasetEvidence(entry);
    result.access[evidence.access] = (result.access[evidence.access] ?? 0) + 1;
    result[evidence.licenseStatus === 'documented' ? 'licenseDocumented' : 'licenseUnknown']++;
    result[evidence.splitStatus === 'files-listed' ? 'splitFilesListed' : evidence.splitStatus === 'protocol-described' ? 'splitProtocolDescribed' : 'splitUnknown']++;
    if (evidence.revision) result.manifestInspected++;
  }
  return result;
}
