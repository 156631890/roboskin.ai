import { xelaUskin } from '@/content/xela-uskin';
import type { SeoTopicPage } from '@/content/seo-topic-pages';
import { practicalSensingSources as sources } from '@/content/tactile-practical-guides';
import { melexisTactaxis } from '@/content/melexis-tactaxis';
import { loomiaSmartSkin } from '@/content/loomia-smart-skin';

export const sensorDetailPages: SeoTopicPage[] = [
  xelaUskin,
  melexisTactaxis,
  loomiaSmartSkin,
  {
    path: '/sensors/robotiq-tsf-85',
    revisionNote: "November 4, 2026: rechecked the user guide and manufacturer pages; added calibration-stage and replacement acceptance decisions. The SDK revision remains the dated October 14 source, not an executed test. November 19, 2026: Added a check for model revision and independent pressure updates.",
    title: "Robotiq TSF-85 Tactile Fingertips: 2F Compatibility & SDK",
    description: "Check Robotiq TSF-85 gripper compatibility, SDK and data rates. Learn why a 1 kHz USB stream carries only 60 pressure array updates per second.",
    h1: "Robotiq TSF-85 tactile sensor fingertips",
    kicker: 'Sensor evidence / Multimodal capacitive fingertips',
    intent: 'Help robot builders review TSF-85 documentation and distinguish raw sensing, software acquisition and validated grasp control.',
    published: '2026-10-17',
    updated: '2026-12-19',
    priority: 0.75,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ["Robotiq TSF-85", "Robotiq TSF-85 tactile sensor fingertips", "tactile sensor fingertips", "Robotiq TSF-85 tactile sensor review", "TSF-85 specifications", "Robotiq tactile sensor SDK", "TSF-85 Python"],
    quickAnswer: [
      'The TSF-85 is a Robotiq fingertip sensor with pressure, vibration and inertial observations. This is a review of first-party documentation, not a hands-on performance test.',
      'Keep transport and modality rates separate: the official SDK describes a 1 kHz USB data stream per finger, with the 28-element pressure array refreshed at 60 Hz. A 1 kHz stream is not a 1 kHz pressure map.',
      'Start with the official acquisition tools, verify compatibility for the exact gripper revision, and evaluate the measured signals before designing feedback control. RoboSkin.ai has not connected or bench-tested this hardware.',
    ],
    sections: [
      {
        heading: 'Why do adjacent pressure readings repeat?',
        body: ['At nominal rates, 1,000 USB messages per second divided by 60 pressure updates gives about 16.7 messages per pressure update. For timing analysis, identify a fresh pressure frame from the acquisition clock or frame counter where available. Equal values alone can also occur under constant load.'],
        links: [{ label: 'Check slip labels and detection delay', href: '/guides/slip-detection-robot-hand' }],
      },
    {
      heading: "What to confirm before specifying TSF-85 fingertips",
      body: ["Request a configuration with the exact 2F gripper revision, fingertips and readout path listed. Keep an unloaded acquisition trace and a trace during contact. For a pressure-triggered decision, count fresh pressure updates instead of counting every 1 kHz USB transmission."],
    },
      {
        heading: 'What is the Robotiq TSF-85?',
        body: [
          'Robotiq positions the TSF-85 as a replacement fingertip that brings local contact sensing to its adaptive grippers. The sensor describes contact at the fingers; it should not be treated as a wrist force-torque transducer.',
          'Compatibility needs revision-level checking. The current product page lists the 2F-85 and 2F-140. The reviewed user guide explicitly supports the 2F-85 V4, marks earlier 2F-85 versions incompatible and directs 2F-140 users to contact Robotiq. Confirm the kit and gripper combination before acquisition.',
        ],
        links: [sources.tsfProduct, sources.tsfGuide],
      },
      {
        heading: 'Key specifications',
        body: ['Published values below describe the manufacturer documentation reviewed on October 16, 2026. They are not independent measurements. Undisclosed or unresolved fields are left explicit.'],
        table: {
          headers: ['Property', 'Published specification', 'Source and scope'],
          rows: [
            ['Pressure array', '28 taxels per finger, 4 columns × 7 rows', 'Official SDK and user guide; spatial array, not 28 force axes'],
            ['Pressure refresh', '60 Hz', 'SDK README; separate from USB transport rate'],
            ['Dynamic signal refresh', '1000 Hz', 'User guide, section 3.3.2; raw dynamic signal'],
            ['Inertial sensing', 'Accelerometer, gyroscope and magnetometer', 'Official SDK README; confirm channel interpretation for the firmware used'],
            ['Data interface', 'USB; 1 kHz per-finger data stream', 'Official SDK README; individual modalities can update more slowly'],
            ['Fingertip dimensions', '28.4 mm width; 44 mm height; 10.9 mm thickness', 'User guide, section 3.1; height measured from mounting surface'],
            ['Operating temperature', '0–40 °C', 'User guide, section 1.4.2; also follow the stricter gripper limits'],
            ['Dynamic signal resolution', 'Not publicly disclosed as a final value', 'User guide, section 3.3.2, lists TBD'],
            ['Public list price', 'Not publicly disclosed on the reviewed product page', 'Robotiq provides a request-a-quote route'],
          ],
        },
        links: [sources.tsfGuide, sources.tsfSdk, sources.tsfProduct],
      },
      {
        heading: 'Sensing principle and data interface',
        body: [
          'Robotiq describes a capacitive sensing design for the fingertip. Contact changes the response of the compliant dielectric structure; the static and dynamic channels serve different measurement roles. The IMU adds inertial observations rather than a second pressure map.',
          'For your data contract, retain finger identity, taxel ordering, units, firmware version and acquisition timestamps. Keep raw values separate from calibrated force or a learned slip label. This is an integration recommendation, not a claim that every derived quantity is supplied by the SDK.',
        ],
        links: [sources.tsfDesign, sources.tsfSdk],
      },
      {
        "id": "calibration-and-replacement",
        "heading": "From raw counts to a defensible acceptance decision",
        "body": [
          "The user guide distinguishes unloaded bias removal from sensitivity equalization. Its uniform-load procedure aligns taxel responses; the same guide warns about hysteresis, nonlinearity and concentrated contacts exceeding the calibration load at an individual taxel. The manufacturer design article also describes contact detection and orientation as strengths rather than claiming universal absolute-force accuracy.",
          "For an evaluation, keep three records below separate. A heatmap becoming visually uniform is useful acquisition evidence, but it is not the reference measurement needed to validate force on a new object. These are proposed engineering checks; RoboSkin.ai has not performed them."
        ],
        "table": {
          "headers": [
            "Stage",
            "Record",
            "Acceptance question"
          ],
          "rows": [
            [
              "Baseline",
              "Finger identity, raw unloaded values, temperature and time",
              "Can drift be distinguished from a new contact?"
            ],
            [
              "Relative response",
              "Applied reference, contact area, taxel gains and loading direction",
              "Does the equalization remain useful away from the calibration contact?"
            ],
            [
              "Task decision",
              "Held-out contacts, controller threshold, false triggers and missed events",
              "Does the signal support the decision at the installed operating rate?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Treat a replacement fingertip as a changed configuration",
            "body": [
              "Retain the previous calibration and tag the replacement as a new component. Compare unloaded traces and reference contacts before reusing a threshold or learned model. Include fingertips, hub, cables, host acquisition, calibration work and replacements in the evaluation scope; the starter kit and replacement kit are different packages. For the separate 2FC and Contact Core offering, use the robot-hand procurement discussion rather than assuming this sensor-only SDK includes every advertised skill."
            ],
            "links": [
              {
                "label": "Robotiq user guide: bias, gain and maintenance",
                "href": "https://robotiq.com/hubfs/Tactile%20Sensor%20Fingertips/Tactile%20Sensors%20TSF-85%20-%20User%20Guide.pdf#page=12"
              },
              {
                "label": "Plan a calibration and reference record",
                "href": "/guides/tactile-sensor-calibration"
              },
              {
                "label": "Robot-hand procurement and integration boundaries",
                "href": "/robot-hands"
              }
            ]
          }
        ]
      },
      {
        heading: 'SDK and integration',
        body: [
          'The official tactile_sensors repository contains a C++ SDK, Python quick-connect tools and a browser-based viewer. The C++ interface uses threaded callbacks; the viewer displays tactile heatmaps, dynamic-signal FFT and IMU plots. Review here is pinned to commit 172a7c8, dated October 14, 2026, rather than a relative update age.',
          'Suggested evaluation sequence: establish connectivity with the quickstart, inspect unloaded and loaded traces, then log synchronized robot state and sensor data. Measure packet loss and data age before connecting the stream to a controller. The viewer is a useful acquisition check, not validation of a grasp policy.',
          'The repository uses BSD-3-Clause for the SDK and most tools; its standalone firmware-flashing tool has a GPL-3.0 exception. Check the relevant file and dependencies when reusing code.',
        ],
        links: [sources.tsfSdk],
      },
      {
        heading: 'Typical use cases and limitations',
        body: [
          'Robotiq lists grasp-quality assessment, slip monitoring, object localization and tactile recognition as application directions. Treat these as development targets: reliable performance requires a defined object set, processing method and controller evaluation.',
          'The user guide states that fingertip signals are not integrated into the gripper internal controller and that high-frequency gripper control based on tactile feedback is not possible. External acquisition and application-specific software are required. Sensor refresh rates therefore do not establish gripper control bandwidth.',
          'Plan a repeatable evaluation with unloaded baselines, repeated contacts and held-out objects. Document failure cases, surface wear and the effect of a replacement fingertip. Neither manufacturer application examples nor this documentary profile establish performance in your installation.',
        ],
        links: [sources.tsfProduct, sources.tsfGuide],
      },
    ],
    faqs: [
      { question: 'What does the TSF-85 measure?', answer: 'Its documented channels include a pressure array, dynamic tactile signal and IMU readings. Derived object identity, slip decisions or calibrated contact forces require appropriate interpretation and validation.', sources: [sources.tsfSdk, sources.tsfDesign] },
      { question: 'How is it different from Robotiq force-torque sensors?', answer: 'TSF-85 senses at the contact fingertips. A wrist force-torque sensor measures the resultant load transmitted through the tool interface. These observations serve different control questions and can complement each other.', sources: [sources.forceAxes] },
      { question: 'What SDKs are available for the TSF-85?', answer: 'The reviewed official repository provides a C++ SDK, Python connection tools and a web viewer. Use its version-specific instructions; this profile does not claim a tested hardware integration.', sources: [sources.tsfSdk] },
      { question: 'What are the known integration limitations?', answer: 'Check gripper revision compatibility, calibration and application software requirements. The documented high sensor data rate does not imply a matching closed-loop gripper control rate.', sources: [sources.tsfGuide] },
    ],
    relatedLinks: [
      { label: 'Tactile sensor directory and costs', href: '/sensors#tactile-sensor-cost', description: 'Compare published cost categories and plan an integration budget.' },
      { label: 'Tactile vs force-torque sensing', href: '/technology#tactile-vs-force-torque', description: 'Choose local contact observations, resultant loads or both.' },
      { label: 'Original DIGIT profile', href: '/sensors/digit', description: 'Compare a camera-based fingertip and its separate calibration needs.' },
    ],
    sources: [sources.tsfGuide, sources.tsfProduct, sources.tsfDesign, sources.tsfSdk, sources.forceAxes],
  },
  {
    path: '/sensors/digit',
    revisionNote: "December 30, 2026. Checked README, mode keys and connection code at 87a28bb. No hardware capture. November 4, 2026: rechecked the original paper and official project; added a durability-to-acceptance distinction. Earlier repository and license checks retain their dates; no connected-sensor test was run. November 19, 2026: Added a first-capture record for the original DIGIT interface.",
    title: "DIGIT Tactile Sensor: Specs, Price and Python FPS Settings",
    description: "Compare DIGIT DG-01 pricing and original specifications. Check the conflicting Python defaults, supported frame rates and first capture on your host.",
    h1: "DIGIT tactile sensor: Python capture and original specifications",
    kicker: 'Sensor evidence / Vision-based fingertip',
    intent: 'Help robotics researchers evaluate the original DIGIT hardware and start with its documented Python interface.',
    published: '2026-09-12',
    updated: '2026-12-30',
    priority: 0.75,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ["DIGIT tactile sensor", "DIGIT tactile sensor Python interface", "optical tactile sensor", "DIGIT sensor Python interface", "DIGIT sensor specifications", "DIGIT calibration"],
    quickAnswer: [
      'DIGIT is a compact optical tactile fingertip introduced by Lambeta and colleagues in IEEE Robotics and Automation Letters in 2020. An internal camera observes an illuminated deformable gel; the direct output is an image of contact-induced deformation.',
      'For the original DIGIT at revision 87a28bb, the README describes 640 × 480 at 30 FPS. The connection code asks the camera for 320 × 240 at 60 FPS. Check the dimensions and timestamps of delivered frames before setting the capture parameters for an experiment.',
      'This guide covers the original DIGIT. Digit 360 and DIGIT Pinki have separate hardware designs and research claims. Source review is documentary; RoboSkin.ai has not built or bench-tested a unit.',
    ],
    sections: [
    {
      heading: "First capture with the DIGIT Python interface",
      body: ["Save the negotiated camera settings, unloaded reference and sample timestamps with each initial trace. Compare the trace against the same device after remounting. If the task uses depth or force, keep the reference measurement and derived value linked to the original image."],
    },
      {
        heading: 'Specifications with their source and scope',
        body: ['The paper provides a compact hardware reference. Use the manufacturer documentation for the revision you acquire, and record the image format, lighting, gel condition, and capture timestamps used in your experiment.'],
        table: {
          headers: ['Property', 'Reported value', 'Source and interpretation'],
          rows: [
            ['Housing / mass', '20 × 27 × 18 mm; 20 g', '2020 paper, Table I; original research design'],
            ['Sensing field', '19 × 16 mm', '2020 paper, Table I; distinct from housing dimensions'],
            ['Original paper hardware', '640 × 480 at 60 FPS', '2020 paper, Table I'],
            ['Documented stream', '640 × 480 at 30 FPS', 'digit-interface README, line 48'],
            ['Requested at connection', '320 × 240 at 60 FPS', 'digit.py, lines 68–75, revision 87a28bb'],
            ['Stream received on your host', 'Measure locally', 'Record image dimensions, timestamps and gaps'],
            ['Measured output', 'Tactile RGB image', 'Contact geometry and force estimates require processing beyond image acquisition'],
          ],
        },
      },
      {
        heading: 'A practical route through the official interface',
        body: [
          'The official package is named digit-interface. Its documented workflow lists attached sensors using DigitHandler.list_digits(), connects a Digit instance by the serial number printed on the device, and retrieves an image with get_frame(). The example viewer uses show_view(). Follow the repository installation and device-access instructions for your operating system.',
          'Before collecting a dataset, inspect Digit.STREAMS and choose a supported resolution and frame rate explicitly. Save the serial number, stream format, illumination settings, unloaded reference image, gel replacement history, and robot timestamps with the recordings. This makes later differences between sensors and sessions interpretable.',
          'The interface and design repositories are archived as checked on September 12, 2026. Their instructions remain useful reference material, but compatibility with a current Python, operating system, camera stack, or replacement component needs local verification. We have reviewed the documentation rather than run a connected-sensor test.',
        ],
      },
      {
        heading: 'What the image establishes—and what needs calibration',
        body: [
          'The image can reveal where the gel contacts an object and how its appearance changes as contact moves. A depth map, force vector, slip decision, or grasp-success estimate is a separate model output. Evaluate that model using independent reference measurements appropriate to the claimed quantity.',
          'For geometric reconstruction, specify the reference objects and the part of the gel included in calibration. For force estimation, synchronize a force reference with the images. For a manipulation policy, compare trials on the same robot, objects, controller budget, and success criterion. Camera FPS is not the latency of that complete feedback loop.',
        ],
        contextLinks: [
          { before: 'Before reusing a model after surface damage, review the ', label: 'original DIGIT gel replacement guidance', href: '/guides/optical-tactile-sensor-maintenance', after: ' and retain the replacement history with the calibration record.' },
        ],
      },
      {
        heading: 'Hardware files, software, simulation, and reuse terms',
        body: [
          'The digit-design repository contains enclosure, elastomer, electronics, and firmware-binary resources, including a manufacturing quick-start document and component-substitution notes. Check those notes against the exact board revision before ordering parts.',
          'Both the reviewed design and Python-interface repositories carry Creative Commons Attribution-NonCommercial 4.0 terms. Publicly available files should not be treated as unrestricted commercial-use software or hardware designs. Commercial sensor purchase and reuse of repository material are separate questions.',
          'The official project also links TACTO, a tactile simulator. Simulated observations can support development, but their appearance and contact dynamics do not validate a physical sensor calibration or a robot policy. Keep simulation and physical results separate in your records.',
        ],
      },
      {
        "id": "durability-evidence",
        "heading": "What the original durability experiment actually measured",
        "body": [
          "The 2020 paper evaluates gel coating wear with a specified linear-abrasion procedure and observes changes in transmitted light. That endpoint concerns coating damage under that procedure. One comparison gel was intended for high-resolution surface measurement rather than robotics. The experiment should not be expanded into a lifetime ranking of current DIGIT and GelSight products.",
          "A replacement decision has three separate questions: is the surface physically damaged, is the acquired image still usable, and does the calibrated model remain accurate enough for the task? Passing the first check does not answer the other two. For procurement, request the exact current gel and assembly revision rather than treating the original paper as a warranty."
        ],
        "table": {
          "headers": [
            "Change",
            "Compare with the saved baseline",
            "Keep out of the conclusion"
          ],
          "rows": [
            [
              "New gel or coating wear",
              "Unloaded appearance, contact coverage and reference-shape reconstruction",
              "A lifetime prediction from image appearance alone"
            ],
            [
              "Camera or lighting settings",
              "Supported stream mode, illumination and preprocessing",
              "Force accuracy inferred from pixel count"
            ],
            [
              "New mount or robot task",
              "Calibration references, geometry and matched task trials",
              "Transfer of a previous policy without evaluation"
            ]
          ]
        },
        "links": [
          {
            "label": "Original DIGIT paper, mechanical robustness experiment",
            "href": "https://arxiv.org/pdf/2005.14679#page=4"
          },
          {
            "label": "Optical tactile maintenance and replacement workflow",
            "href": "/guides/optical-tactile-sensor-maintenance"
          },
          {
            "label": "Compare GelSight and DIGIT using a matched task",
            "href": "/guides/gelsight-vs-digit"
          }
        ]
      },
      {
        heading: 'Choosing between DIGIT, GelSight Mini, and ReSkin',
        body: [
          'DIGIT and GelSight Mini use cameras to observe a deforming gel. The Mini has a replaceable gel cartridge. ReSkin measures magnetic field changes as its replaceable elastomer deforms. Pixel counts and magnetic channel counts cannot tell you which sensor will catch a slip sooner.',
          'For slip detection, compare the alarms against the same independent reference for object motion relative to the gripper. A synchronized external camera can provide that reference if it resolves the motion. Keep the objects, loads and alarm window fixed. Record differences in mounting, contact area and software.',
          'Worked example with hypothetical counts. If a detector catches 8 of 10 confirmed slips, its recall is 80%. Two false alarms during 5 minutes of confirmed stable contact give 0.4 false alarms per minute. Report delay for the 8 matches, keep both misses visible and score successful recoveries separately. These numbers illustrate the calculation for any detector.',
        ],
        table: {
          headers: ['Sensor', 'Signal to record', 'Check before comparing slip alarms'],
          rows: [
            ['Original DIGIT', 'Tactile images from a compact fingertip', 'Check actual frame timing and dropped frames during a fast slip.'],
            ['GelSight Mini', 'Gel images and, if used, tracked marker positions', 'Test whether a change in normal load moves markers during a stable grasp.'],
            ['ReSkin', 'Magnetic readings from a replaceable skin', 'Repeat the same contacts after replacing the skin and record any recalibration.'],
          ],
        },
        links: [
          { label: 'Define slip onset and timing uncertainty', href: '/guides/slip-detection-robot-hand' },
          { label: 'Get the two optical sensors’ trial and event logs', href: '/guides/gelsight-vs-digit#comparison-records' },
          { label: 'Check calibration after a ReSkin replacement', href: '/sensors/reskin' },
          { label: 'GelSight Mini marker tracking example', href: 'https://github.com/gelsightinc/gsrobotics/blob/321d6a22da64529138ff10237335038fd8c5189f/README.md' },
          { label: 'ReSkin paper on magnetic sensing and replacement', href: 'https://arxiv.org/abs/2111.00071' },
        ],
      },
      {
        "heading": "Prepare a calibration record before interpreting contact",
        "body": [
          "The calibration workflow separates no-contact image baselines, reference geometry for depth reconstruction and independently measured force targets. Use the blank record to retain units, repeats, environmental conditions and invalid samples. The workflow is source-based; no new hardware measurements are claimed."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          }
        ]
      },
      {
        "id": "ros2-integration",
        "heading": "How to plan a DIGIT and ROS 2 integration",
        "body": [
          "Start by verifying acquisition through the official digit-interface on your unit. A ROS 2 adapter would then publish the camera frames using an image message with a declared encoding, sensor frame and timestamp convention. Keep the acquisition time distinct from the publish time, record dropped frames, and synchronize images with robot state and actions before using them for learning.",
          "The linked RoboSkin ROS 2 tutorial exercises a synthetic taxel-message pipeline, not a tested DIGIT camera driver. Use it for message, validity and replay concepts; do not insert RGB pixels into a force-array message or call image transport calibrated tactile force. No DIGIT hardware integration was run for this guide."
        ],
        "links": [
          {
            "label": "Official DIGIT acquisition interface",
            "href": 'https://github.com/facebookresearch/digit-interface/tree/87a28bbf2beee8008a5308e9a12d72e1bc4fefb9'
          },
          {
            "label": "ROS 2 tutorial: messages, validity and replay",
            "href": "/guides/ros2-tactile-sensing"
          },
          {
            "label": "Calibration before depth or force estimates",
            "href": "/guides/tactile-sensor-calibration"
          }
        ]
      }
    ],
    faqs: [
      { question: 'Does DIGIT run at 30 or 60 FPS?', answer: 'Revision 87a28bb lists 30 or 60 FPS at QVGA and 15 or 30 FPS at VGA. Its README describes VGA at 30 FPS. The connect() function requests QVGA at 60 FPS. The 2020 paper reports 640 × 480 at 60 FPS for its hardware. Check the actual rate from your timestamps.' },
      { question: 'Does DIGIT output force directly?', answer: 'The documented interface returns camera frames. Calibrated force, depth, slip, and task outcomes depend on additional models, reference data, and validation.' },
      { question: 'Is DIGIT a $15 sensor?', answer: 'The paper lists $15 in component cost under an assumption of manufacturing 1,000 pieces. That is a historical research cost estimate, not a current retail price or the cost of a complete calibrated robot system.' },
      { question: 'Are DIGIT and Digit 360 the same sensor?', answer: 'No. This page covers the original 2020 DIGIT. Digit 360 and DIGIT Pinki are distinct designs; their sensing modalities and performance claims must be checked in their own sources.' },
    ],
    relatedLinks: [
      {
        "label": "GelSight vs DIGIT comparison",
        "href": "/guides/gelsight-vs-digit",
        "description": "Choose by task, integration requirements and a matched evaluation plan."
      },
      { label: 'Sensor directory', href: '/sensors#sensor-digit', description: 'Return to the original DIGIT directory record.' },
      { label: 'GelSight Mini guide', href: '/sensors/gelsight-mini', description: 'Review a commercial optical sensor and its software workflow.' },
      { label: 'ReSkin guide', href: '/sensors/reskin', description: 'Compare a magnetic skin and its calibration requirements.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Check collection units, sensor identities, access, and splits.' },
      { label: 'Experimental evidence', href: '/benchmarks#experiment-evidence', description: 'Read results alongside their protocol and evidence boundaries.' }
    ],
    sources: [
      { label: 'Lambeta et al.: original DIGIT paper, Table I and hardware evaluation', href: 'https://arxiv.org/pdf/2005.14679#page=2' },
      { label: 'DIGIT official project and related resources', href: 'https://digit.ml/digit.html' },
      { label: 'Connection code and camera requests at 87a28bb', href: 'https://github.com/facebookresearch/digit-interface/blob/87a28bbf2beee8008a5308e9a12d72e1bc4fefb9/digit_interface/digit.py#L60-L102' },
      { label: 'Official Python interface: reviewed revision 87a28bb', href: 'https://github.com/facebookresearch/digit-interface/tree/87a28bbf2beee8008a5308e9a12d72e1bc4fefb9' },
      { label: 'Official design files and CC BY-NC 4.0 license: reviewed revision de29222', href: 'https://github.com/facebookresearch/digit-design/tree/de292229d43eed1deba58b856b2fe1ee04097631' },
      { label: 'TACTO simulator linked by the official project', href: 'https://github.com/facebookresearch/tacto' },
    ],
  },
  {
    path: '/sensors/gelsight-mini',
    startHere: {
      heading: 'Plan a GelSight Mini evaluation',
      links: [
        { label: 'Check a contact patch', href: '#mini-field', description: 'Test both orientations against the stated field with an edge reserve.' },
        { label: 'Check camera specifications', href: '#section-manufacturer-specifications-with-operating-conditions', description: 'Read the field of view and camera frame rate with their source conditions.' },
        { label: 'Trace image capture to 3D reconstruction', href: '#section-start-with-image-capture-then-inspect-the-3d-pipeline', description: 'Distinguish capture resolution from the images processed by the example software.' },
        { label: 'Read a marker tracking file', href: '#marker-export-check', description: 'Reproduce a two-marker export and see which frames the logger retains.' },
        { label: 'Prepare a calibration record', href: '#section-prepare-a-calibration-record-before-interpreting-contact', description: 'Choose a reference geometry and decide when to repeat the check.' },
      ],
    },
    revisionNote: 'December 30, 2026. Rechecked the field of view on page 3 of the datasheet and added the patch orientation check. December 14, 2026: ran the official marker logger on synthetic coordinates and checked both saved files. November 19: added an integration decision for surface geometry and independent force validation. November 4: rechecked the manufacturer datasheet and added a capture-to-reconstruction acceptance record.',
    title: 'GelSight Mini: Price, Kit Contents and 3D Reconstruction',
    description: 'Check GelSight Mini pricing, kit contents and 25 FPS camera specs. Test a contact patch against the 18.6 × 14.3 mm field and inspect the RGB to 3D workflow.',
    h1: 'GelSight Mini optical tactile sensor: from RGB to 3D',
    kicker: 'Sensor evidence / Commercial optical touch',
    intent: 'Help researchers distinguish GelSight Mini manufacturer specifications from software reconstruction settings and experimental claims.',
    published: '2026-09-12',
    updated: '2026-12-30',
    priority: 0.75,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['GelSight Mini', 'GelSight Mini 3D reconstruction', 'GelSight sensor', 'GelSight Mini specifications', 'GelSight Mini calibration', 'GelSight Mini Python'],
    quickAnswer: [
      'GelSight Mini is a commercial optical tactile sensor. A camera observes an illuminated compliant gel as it conforms to a contacted surface. The official datasheet reports an 18.6 × 14.3 mm field of view, an 8 MP camera, and a 25 FPS camera frame rate.',
      'Those specifications are distinct from reconstruction settings: the reviewed gsrobotics examples use a configurable image-processing pipeline, with a 320 × 240 default configuration shown in the README. A sensor specification, a processed image size, and the spatial accuracy of a learned model are different measurements.',
      'The sources below provide a path from live RGB capture to example 3D reconstruction. RoboSkin.ai reviewed the manufacturer documents and code documentation; we have not acquired a sensor or independently reproduced its performance.',
    ],
    sections: [
      {
        heading: 'What to specify for a GelSight Mini integration',
        body: ['For alignment or shape inspection, ask for the exact system and gel configuration and identify the documented reconstruction software. Retain one reference geometry spanning the intended field of view. If the task also depends on force, specify the reference and error limit independently.'],
      },
      {
        heading: 'Manufacturer specifications with operating conditions',
        body: ['The following values are transcribed from page 3 of the official datasheet reviewed on September 12, 2026. They belong to GelSight Mini, and should not be copied onto other GelSight products or all optical tactile sensors.'],
        table: {
          headers: ['Property', 'Manufacturer-reported value', 'Interpretation'],
          rows: [
            ['Field of view', '18.6 mm horizontal × 14.3 mm vertical', 'Sensing view, not overall enclosure dimensions'],
            ['Camera', '8 MP; 25 FPS', 'Separate camera specifications; check the actual negotiated stream mode'],
            ['Gel thickness', '4.25 ± 0.20 mm', 'Gel thickness is not sensor thickness'],
            ['Illumination / gel', 'RGB LEDs; Lambertian silicone gel', 'Optical reconstruction depends on the gel and illumination state'],
            ['Preferred operating temperature', '0–30 °C', 'Datasheet environmental conditions'],
            ['Storage / humidity', '−25 to +60 °C; up to 80% RH, non-condensing', 'Storage range does not establish the same range for operation'],
            ['Gel durability', '1,000 coin presses', 'A named manufacturer test; not a general industrial cycle rating'],
          ],
        },
      },
      {
        heading: 'Start with image capture, then inspect the 3D pipeline',
        body: [
          'GelSight links a browser application for an initial live view. For programmable work, its gsrobotics repository documents live-view, dual-camera, 3D-viewer, and basic OpenCV demos, with installation instructions for Windows and Linux. The README also links case and gripper-adapter CAD models.',
          'A useful first session identifies the camera, captures an unloaded gel image, records a short contact sequence, and checks the saved frames before adding a robot controller. The 3D demo uses a supplied model and configuration for reconstruction. Preserve the model file, preprocessing, image dimensions, scale, and marker-handling settings with each experiment.',
          'The datasheet mentions ROS and ROS 2, including older distributions. Treat that as documented historical compatibility. Verify a maintained driver and dependency set for the distribution and operating system you actually use; this page does not certify every current ROS release.',
        ],
      },
      {
        id: 'marker-export-check',
        heading: 'What does a GelSight Mini marker file contain?',
        body: [
          'The marker tracking example saves an x,y pair for each retained marker. Its logger documentation mentions three values per marker. To resolve the difference, RoboSkin.ai ran the logger from gsrobotics revision 321d6a2 with NumPy 2.2.6 and synthetic coordinates. This file-format check runs without a camera.',
          'We configured two markers and supplied three frames, with two markers in the first frame, one in the second and two in the third. The logger skipped the middle frame. The NumPy file had shape (2, 2, 2): retained frames, markers, coordinates. The CSV contained two rows of four values. Its last row was 11, 22, 33, 44, preserving the two x,y pairs from the third input frame.',
          'Each row records marker positions. The filename records the save time. To measure slip onset or align motion with a reference force, keep a separate acquisition timestamp and frame ID for every input, including frames the logger skips. A force estimate also requires a calibrated mapping and an independent load reference.',
          'To repeat the check, use Python with NumPy installed. Download the script, check out the linked gsrobotics revision and run python check-gelsight-mini-marker-export.py PATH_TO_GSROBOTICS. The script checks the two source files, writes temporary outputs and compares their contents with the input positions.',
        ],
        links: [
          { label: 'Download the reproducible marker export check (Python)', href: '/resources/check-gelsight-mini-marker-export.py', download: true },
          { label: 'GelSight marker logger at the tested revision, lines 28–92', href: 'https://github.com/gelsightinc/gsrobotics/blob/321d6a22da64529138ff10237335038fd8c5189f/utilities/markerdata_logger.py#L28-L92' },
          { label: 'GelSight tracking demo at the tested revision', href: 'https://github.com/gelsightinc/gsrobotics/blob/321d6a22da64529138ff10237335038fd8c5189f/demo_markertracker.py#L252' },
          { label: 'Compare the Mini with a commercial capacitive array', href: '/guides/optical-vs-capacitive-tactile-sensors#commercial-fingertip-comparison' },
        ],
      },
      {
        heading: 'Calibration, force, and replacement gel',
        body: [
          'The official repository describes example reconstruction from RGB images and includes a reference calibrated model. The existence of that example does not establish a calibrated force vector for every purchased unit. For metric geometry, verify the image scale and reference depth on your device; for force, collect synchronized reference-force measurements.',
          'The cartridge is described as user-replaceable without tools. After a change, inspect unloaded appearance, focus, contact coverage, and reconstruction on reference shapes. Replacement can alter the image distribution seen by a model, even when the mechanical cartridge returns to a similar position.',
          'Marker motion can support shear estimation, but a visible marker displacement is not automatically a value in newtons. Record the calibration procedure and quantify its error independently from grasp or teleoperation success.',
        ],
        contextLinks: [
          { before: 'Use the ', label: 'GelSight Mini cleaning and cartridge replacement guide', href: '/guides/optical-tactile-sensor-maintenance', after: ' to distinguish the documented Mini procedure from original DIGIT hardware.' },
        ],
      },
      {
        "id": "capture-reconstruction-acceptance",
        "heading": "Keep capture, reconstruction and acceptance in one record",
        "body": [
          "Treat the sensing configuration as more than a camera model. The saved record should connect the physical cartridge to the actual stream, processing settings and reference measurement. Otherwise a change in the gel, crop or image scaling can be mistaken for a change in the contacted object.",
          "The datasheet includes a case-temperature test while running at full frame rate under its stated indoor condition. It does not prescribe a universal stabilization time or prove temperature-independent calibration. For a repeated measurement, document the acquisition interval and environmental condition, and compare unloaded images before and after the session. This is an evaluation recommendation, not a measured warm-up requirement."
        ],
        "table": {
          "headers": [
            "Layer",
            "Record",
            "Check before reuse"
          ],
          "rows": [
            [
              "Physical unit",
              "Sensor/cartridge identity, mount and gel condition",
              "Repeat the same reference contacts after replacement"
            ],
            [
              "Acquisition",
              "Negotiated format, frame timestamps and missing frames",
              "Separate camera output from resized processing images"
            ],
            [
              "Reconstruction",
              "Model revision, crop, scale and marker handling",
              "Compare metric output against an independent reference"
            ],
            [
              "Application",
              "Objects, controller settings and failure criterion",
              "Evaluate task outcomes separately from a visible 3D surface"
            ]
          ]
        },
        "links": [
          {
            "label": "GelSight Mini datasheet: thermal behavior and specifications",
            "href": "https://www.gelsight.com/wp-content/uploads/productsheet/Mini/GelSight_Datasheet_GSMini.pdf#page=3"
          },
          {
            "label": "Define depth and force reference checks",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Preserve synchronized observations for ROS 2",
            "href": "/guides/ros2-tactile-sensing"
          }
        ]
      },
      {
        heading: 'Reading robotics evidence correctly',
        body: [
          'RoboSkin.ai covers studies using GelSight Mini in different roles. The spatial-tactile teleoperation article examines a specific mapping, display, apparatus, and human task. The SoftVTBench article distinguishes simulated visuo-tactile observations from a physical collection claim. Their outcomes should remain attached to those setups.',
          'When comparing a new policy with a published result, match the robot, sensor revision, gel, input processing, test objects, split, and success criterion. Use the experiment evidence module as a model for retaining these fields with each numerical result.',
        ],
      },
      {
        heading: 'Access and reproducibility checklist',
        body: [
          'Hardware is commercially offered by GelSight; use the manufacturer for current price, stock, and support. The reviewed gsrobotics repository is public and carries a GPL-3.0 license. That repository license does not automatically cover separately linked datasets or every third-party model.',
          'Before committing to a robot integration, check the mounting envelope and cable path, establish a repeatable capture configuration, validate the metric you need, and test the effect of gel replacement. Keep the official datasheet and a pinned software revision with the resulting experiment record.',
        ],
      },
      {
        "heading": "Prepare a calibration record before interpreting contact",
        "body": [
          "The calibration workflow separates no-contact image baselines, reference geometry for depth reconstruction and independently measured force targets. Use the blank record to retain units, repeats, environmental conditions and invalid samples. The workflow is source-based; no new hardware measurements are claimed."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          }
        ]
      },
    ],
    faqs: [
      { question: 'What is the GelSight Mini sensing area?', answer: 'The reviewed manufacturer datasheet gives a field of view of 18.6 mm horizontally by 14.3 mm vertically. This is different from the enclosure dimensions and from an image-processing crop.' },
      { question: 'Does GelSight Mini provide RGB, depth, or force?', answer: 'The camera provides RGB observations. Official examples process these into 3D representations using a model. Calibrated force and task-specific accuracy require additional evidence; they should not be assumed from the live image or the datasheet.' },
      { question: 'Why do the specifications say 8 MP while examples use 320 × 240?', answer: 'The camera specification and a demo processing configuration describe different stages of the system. Record the actual capture format and reconstruction resolution, rather than treating either number as a force or depth accuracy measurement.' },
      { question: 'Can the gel be replaced?', answer: 'The manufacturer describes a tool-free, user-replaceable cartridge. Check the image reference and task calibration after replacement; mechanical replacement alone does not verify that a learned model transfers unchanged.' },
    ],
    relatedLinks: [
      {
        "label": "GelSight vs DIGIT comparison",
        "href": "/guides/gelsight-vs-digit",
        "description": "Choose by task, integration requirements and a matched evaluation plan."
      },
      { label: 'Sensor directory', href: '/sensors#sensor-gelsight-mini', description: 'Return to the GelSight Mini sensor record.' },
      { label: 'DIGIT guide', href: '/sensors/digit', description: 'Compare the original compact visual fingertip and its stream settings.' },
      { label: 'ReSkin guide', href: '/sensors/reskin', description: 'Review a magnetic alternative and its signal path.' },
      { label: 'Spatial-tactile teleoperation evidence', href: '/research/missing-touch-spatial-tactile-feedback-teleoperation-2026', description: 'Read the human-task protocol and its hardware boundary.' },
      { label: 'SoftVTBench evidence', href: '/research/softvtbench-deformation-aware-visuo-tactile-dataset-2026', description: 'Keep simulated data and physical hardware claims distinct.' },
      { label: 'Experimental evidence', href: '/benchmarks#experiment-evidence', description: 'Read numerical results with their sample and test conditions.' }
    ],
    sources: [
      { label: 'GelSight Mini official datasheet, specifications and environmental conditions on page 3', href: 'https://www.gelsight.com/wp-content/uploads/productsheet/Mini/GelSight_Datasheet_GSMini.pdf#page=3' },
      { label: 'GelSight Mini official application and product resources', href: 'https://www.gelsightmini.com/' },
      { label: 'GelSight gsrobotics examples and README: reviewed revision 321d6a2', href: 'https://github.com/gelsightinc/gsrobotics/tree/321d6a22da64529138ff10237335038fd8c5189f' },
      { label: 'GPL-3.0 license for the reviewed gsrobotics repository', href: 'https://github.com/gelsightinc/gsrobotics/blob/321d6a22da64529138ff10237335038fd8c5189f/LICENSE' },
    ],
  },
  {
    path: '/sensors/reskin',
    revisionNote: "November 4, 2026: rechecked the paper and official project; distinguished within-skin, chronological and held-out-board evaluation. No fabrication, model execution or hardware test was performed. November 19, 2026: Added a calibration reuse decision for a replacement skin.",
    title: 'ReSkin Tactile Sensor: Magnetic Sensing & Calibration',
    description: 'See how Meta’s ReSkin magnetic tactile sensor measures a replaceable skin, when calibration must be checked, and what the published transfer results cover.',
    h1: 'ReSkin magnetic tactile sensor: replacement and calibration',
    kicker: 'Sensor evidence / Magnetic tactile skin',
    intent: 'Explain ReSkin hardware, raw observations, software access, and the limits of cross-skin calibration claims.',
    published: '2026-09-12',
    updated: '2026-12-19',
    priority: 0.75,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['Meta ReSkin', 'ReSkin tactile sensor calibration', 'magnetic tactile sensor', 'ReSkin sensor', 'ReSkin magnetic tactile sensor', 'ReSkin calibration', 'ReSkin sensor Python'],
    quickAnswer: [
      'ReSkin is a magnetic tactile skin introduced by Bhirangi, Hellebrekers, Majidi, and Gupta at CoRL 2021. A passive magnetized elastomer deforms during contact, and nearby magnetometers measure changes in the magnetic field. The electronics are separate from the replaceable contact surface.',
      'The original study describes a 20 × 20 mm sensing area and five three-axis magnetometers. Its electronics stream temperature plus three magnetic values per chip: 20 values altogether, of which 15 are magnetic channels. Force and contact location are learned from those measurements; they are not 20 direct force readings.',
      'The paper investigates models that remain useful across skin instances and can adapt using self-supervision. This supports studying replaceable tactile interfaces, while the performance of a new mounting, material batch, or robot task still needs evaluation. Our review does not include fabrication or an independent reproduction.',
    ],
    sections: [
      {
        heading: 'Decide whether a replacement skin can reuse calibration',
        body: ['Keep one reference dataset from the original skin and a distinct set of contacts from the replacement. Compare force or location errors using the fixed original model first. If adaptation is necessary, preserve separate fitting and evaluation contact sets on the replacement.'],
      },
      {
        heading: 'The original hardware and signal path',
        body: ['The quantities below refer to the original ReSkin sources. Related magnetic skins and later interfaces should be identified separately rather than inheriting these specifications.'],
        table: {
          headers: ['Quantity', 'Source-reported configuration', 'Scope'],
          rows: [
            ['Contact surface', 'Magnetized elastomer separated from the board', 'Paper, sensor design; permits replacement of the passive interface'],
            ['Sensing area', '20 × 20 mm', 'Original paper, Section 3'],
            ['Magnetometers', 'Five MLX90393 chips; four around a central chip', 'Three magnetic axes per chip'],
            ['Streamed values', 'Temperature, Bx, By, Bz for each of five chips', '20 values including temperature; 15 magnetic channels'],
            ['Sampling', 'Approximately 400 Hz in the described board/setup', 'Acquisition rate is separate from inference and robot-control latency'],
            ['Skin thickness', '2–3 mm in the Meta research announcement', 'Passive skin figure; not total integrated sensor thickness'],
          ],
        },
      },
      {
        heading: 'Collecting data with the released Python library',
        body: [
          'The project links the reskin_sensor repository, maintained by an original author. Its README documents the reskin_sensor package, a five-sensor board connected through a microcontroller, firmware-upload instructions, and a computer-side sensor test.',
          'ReSkinBase is documented for blocking, standalone collection. ReSkinProcess supports background collection while other code runs. Choose based on the acquisition architecture, then verify timestamps and synchronization against the robot state and reference instrumentation.',
          'For a repeatable experiment, preserve unloaded field readings, temperature channels, skin identity, mounting orientation, firmware version, sampling configuration, and the learned model. The released library handles access to observations; it does not by itself validate a force calibration or a manipulation policy.',
        ],
      },
      {
        heading: 'What calibration and transfer results mean',
        body: [
          'ReSkin tackles variation across fabricated skins and changes with wear. The study trains response models using multiple skins and evaluates generalization and self-supervised adaptation. An unseen-skin result is meaningful only with its training skins, held-out skins, reference measurements, and adaptation procedure specified.',
          'The original experimental setup fixes the board and skin on a printed mount, uses a robot-driven hemispherical indenter, and measures reference normal force with an ATI Nano17. The paper describes quasi-static measurements unless stated otherwise. These conditions differ from arbitrary sliding, impact, or full-hand manipulation.',
          'The widely quoted 1 mm localization at 90% accuracy is a study summary, not a universal tolerance for every installed skin. Likewise, reported durability over many contacts depends on the interaction and material conditions. Preserve the evaluation protocol whenever quoting those figures.',
        ],
      },
      {
        "id": "transfer-evaluation",
        "heading": "Choose the split that matches the replacement claim",
        "body": [
          "The paper uses several different evaluations. Its random within-skin split checks a mapping under one data distribution. A later chronological experiment examines wear and baseline handling. Cross-sensor experiments instead hold out a board and its three skins from a collection of six boards and 18 skins. Those tests answer different questions; the strongest same-skin result is not a replacement guarantee.",
          "Self-supervised adaptation uses observations from the new skin and relative contact ordering. It reduces the need for new force labels in that adaptation step; it does not eliminate prior supervised training, new-skin observations or evaluation. Keep localization criteria separate from force error, and report the exact held-out unit."
        ],
        "table": {
          "headers": [
            "Intended claim",
            "Appropriate separation to plan",
            "Additional record"
          ],
          "rows": [
            [
              "Continued use of the same skin",
              "Earlier versus later contacts",
              "Baseline schedule and accumulated wear"
            ],
            [
              "Replacement passive skin",
              "Skin identity separated across evaluation",
              "Mounting geometry and adaptation observations"
            ],
            [
              "Different electronics or geometry",
              "Board/configuration separated across evaluation",
              "Axis mapping, skin-to-board spacing and reference forces"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Use the published protocol as a starting point",
            "body": [
              "Choose the operational change first, then reserve reference contacts that are not used to fit or adapt the model. Retain skin and board identities in every recording so that a random frame split cannot silently stand in for a replacement test. The table is a proposed evaluation design, not a new ReSkin benchmark or evidence that every listed split was performed here."
            ],
            "links": [
              {
                "label": "ReSkin paper, sections 5 and 6",
                "href": "https://arxiv.org/html/2111.00071v2"
              },
              {
                "label": "Dataset split and access checklist",
                "href": "/datasets"
              },
              {
                "label": "Calibration references and uncertainty",
                "href": "/guides/tactile-sensor-calibration"
              }
            ]
          }
        ]
      },
      {
        heading: 'Integration decisions before mounting a skin',
        body: [
          'A magnetic sensor depends on the relationship between the elastomer, board, and surrounding field. Fix the mounting geometry and characterize unloaded signals before and after replacement. Test whether nearby magnetic or moving metallic components affect the measurements in your intended setup.',
          'Separate three checks: whether contact is detectable, whether the calibrated quantity is accurate, and whether using that quantity improves robot behavior. A high acquisition rate can help capture changes, but it does not establish a low-latency control loop or robust slip recovery.',
          'Compared with an optical fingertip, ReSkin supplies sparse magnetic measurements rather than a dense contact image. Its replaceable surface can suit different collection geometries, while the choice should follow the signals and validation resources required by the task.',
        ],
        contextLinks: [
          { before: 'For another magnetic design, compare the ', label: 'Melexis Tactaxis specifications and module timeline', href: '/sensors/melexis-tactaxis', after: ' while keeping the devices and calibration evidence separate.' },
        ],
      },
      {
        heading: 'Source access and practical limits',
        body: [
          'The official project links the paper and an author-maintained repository containing software and hardware-related resources. The reviewed reskin_sensor repository carries an MIT license. Check licenses separately for any external data, models, or components you add.',
          'The review confirms public documentation and repository access on September 12, 2026. It does not confirm current commercial stock, fabrication yield, or plug-and-play compatibility with an arbitrary gripper. Use the project sources to identify the exact board, firmware, and elastomer process before building.',
        ],
      },
    ],
    faqs: [
      { question: 'Does ReSkin use a camera?', answer: 'The original ReSkin uses magnetometers beneath a magnetized elastomer. Its raw observations are magnetic-field and temperature readings, rather than tactile camera images.' },
      { question: 'How many channels does the original board provide?', answer: 'The paper describes five chips, each sending temperature and three magnetic components. That is 20 streamed values, including 15 magnetic channels. Derived contact or force estimates are separate outputs of a model.' },
      { question: 'Does replacing ReSkin require no calibration?', answer: 'The research evaluates cross-skin models and self-supervised adaptation. It does not establish that every replacement on every robot preserves a calibrated response without checks.' },
      { question: 'Is 400 Hz the robot control rate?', answer: 'Approximately 400 Hz is the sampling rate in the paper setup. Transport, inference, filtering, controller timing, and actuation add separate delays and must be measured for the application.' },
    ],
    relatedLinks: [
      { label: 'Sensor directory', href: '/sensors#sensor-reskin', description: 'Return to the ReSkin sensor record.' },
      { label: 'DIGIT guide', href: '/sensors/digit', description: 'Compare an optical fingertip and its direct image output.' },
      { label: 'GelSight Mini guide', href: '/sensors/gelsight-mini', description: 'Review optical sensing, reconstruction, and calibration.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'Place replaceable skin within the wider contact-sensing system.' },
      { label: 'Experimental evidence', href: '/benchmarks#experiment-evidence', description: 'See how test conditions and uncertainty accompany reported results.' },
    ],
    sources: [
      { label: 'Bhirangi et al.: ReSkin paper, hardware and experimental setup', href: 'https://arxiv.org/abs/2111.00071' },
      { label: 'ReSkin official project, CoRL 2021', href: 'https://reskin.dev/' },
      { label: 'Author-maintained library and MIT license: reviewed revision b82de2a', href: 'https://github.com/raunaqbhirangi/reskin_sensor/tree/b82de2a9e9300af3062b3d635a85a2365af14a98' },
      { label: 'Meta research announcement: thickness, rate, and durability context', href: 'https://ai.meta.com/blog/reskin-a-versatile-replaceable-low-cost-skin-for-ai-research-on-tactile-perception/' },
    ],
  },
];
