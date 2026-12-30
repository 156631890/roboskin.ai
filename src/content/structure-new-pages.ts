import type { SeoTopicPage } from '@/content/seo-topic-pages';
import release from '@/content/structure-release.json';

const shared = { updated: release.modifiedDate, published: release.modifiedDate, priority: 0.75, changeFrequency: 'monthly', schemaType: 'TechArticle', visualKey: 'technology' } as const;
const sensors = { label: 'tactile sensing', href: '/sensors', description: 'Sensing principles, specifications and task selection.' };
const datasets = { label: 'tactile datasets', href: '/datasets', description: 'Source-reviewed data for contact learning.' };
const skin = { label: 'robot skin', href: '/robot-skin', description: 'Robot coverings, integration and vendors.' };
const robotiq = { label: 'Robotiq adaptive gripper specifications', href: 'https://robotiq.com/hubfs/Product-sheets/Adaptive%20Grippers/Product-sheet-Adaptive-Grippers-EN.pdf' };

export const structureNewPages: SeoTopicPage[] = [
  {
    ...shared, path: '/robot-grippers', title: 'Robot Grippers: 5 Types and 4 Models Compared',
    updated: '2026-12-30',
    revisionNote: 'Added eight manufacturer load cases with the conditions behind each figure. Calculations compare published masses. RoboSkin has not tested the hardware.',
    h1: 'Robot Grippers: Types, Selection Guide and Vendors',
    description: "Compare five robot gripper types and four models. Check a part mass against eight load cases for jaws, vacuum cups and soft fingers.",
    introduction: 'A robot gripper is the tool on a robot arm that holds and releases a part. Choose a robot gripper by how it touches the part. Try jaws for two accessible faces, vacuum for a surface that seals, or soft fingers for fragile shapes. Compare the four models below under the load conditions each manufacturer specifies.',
    kicker: 'End-effector selection', intent: 'Compare robot gripper types and select a sourced model for an actual contact task.', keywords: ['robot gripper', 'robot gripper types', 'gripper selection', 'tactile sensing'],
    quickAnswer: ['Choose the contact method from object geometry, surface leakage, fragility and the required placement accuracy.', 'Check the exact payload conditions, available grip force, tool mass and controller interface together. A form-fit payload is not a friction-grip guarantee.', 'Tactile sensor data can support contact detection or slip feedback, but the controller must actually consume it at the required latency.'],
    sections: [
      {
        heading: 'Which gripper should I try first?',
        body: ['For a rigid connector, start with parallel jaws if two faces are accessible. Check alignment under load and label early jams separately from a fully seated part. For soft fruit, compare compliant fingers with a cup only if the surface seals. Test across ripeness and moisture levels and inspect for bruising after the same delay. A successful lift can still damage the product.'],
        links: [
          { label: 'Review a robot insertion experiment', href: '/research/adept-visuo-tactile-dexterity-rl-2026' },
          { label: 'Check Robotiq TSF-85 fingertip compatibility', href: '/sensors/robotiq-tsf-85' },
          { label: 'Measure slip and grasp recovery', href: '/guides/slip-detection-robot-hand' },
        ],
      },
      { heading: 'Robot gripper types and contact tradeoffs', body: ['The type comparison is an engineering selection framework. Numerical limits belong to individual products in the model table, not to the whole category.'], table: { headers: ['Type', 'Contact method', 'Useful object conditions', 'Main constraint', 'Tactile integration'], rows: [
        ['Parallel or adaptive fingers', 'Two opposing contact regions; adaptive links can wrap', 'Rigid parts and repeatable insertion geometry', 'Reach, friction, finger stiffness and jaw travel', 'Fingertip sensors or instrumented fingers'],
        ['Vacuum', 'Pressure difference across a sealed cup', 'Flat or sealable surfaces with accessible pickup area', 'Leakage, porosity, cup placement and loss of vacuum', 'Vacuum monitoring is not a spatial tactile map'],
        ['Soft fingers', 'Compliant fingers conform around the object', 'Fragile or variable shapes', 'Deformation changes pose and force transmission', 'Embedded or surface sensors require calibration under bending'],
        ['Magnetic', 'Magnetic attraction at the contact surface', 'Compatible ferromagnetic parts', 'Material compatibility, residual magnetism and release', 'Separate contact or force feedback may be needed'],
        ['Dexterous hand', 'Multiple articulated finger contacts', 'Reorientation and in-hand manipulation', 'Control, calibration and contact planning complexity', 'Distributed fingertips or skin; coverage is model-specific'],
      ] } },
      { heading: 'Selection sequence', body: ['Record object mass, dimensions, surface condition, centre of mass and the planned accelerations. Include gripper mass in the robot wrist load and moment budget. Check the manufacturer load case instead of translating a force rating directly into a payload.', 'Select jaw stroke or suction coverage, then confirm electrical supply, controller integration and mounting. Record force and slip observations with timestamps during a representative grasp test. Check release behaviour and dropped-part handling as well as successful pickup.'], table: { headers: ['Decision', 'Record before ordering', 'Reject the candidate when'], rows: [
        ['Payload', 'Mass, centre of mass, acceleration, orientation and tool mass', 'The documented load case does not cover the application'],
        ['Grip force', 'Adjustable range, contact area and permitted object deformation', 'Minimum force already damages the object or maximum force cannot retain it'],
        ['Interface', 'Protocol, controller support, update rate and power budget', 'Required feedback cannot reach the controller in time'],
        ['Contact points', 'Finger or cup geometry and accessible contact area', 'The object cannot be constrained without collision or leakage'],
        ['Price', 'Dated quote including tooling, controller, sensors and replacement pads', 'The integration cost exceeds the project budget'],
      ] } },
      {
        "id": "contact-evidence",
        "heading": "Separate contact mechanics, sensing and demonstrated control",
        "body": [
          "A compliant surface can improve contact without measuring it. A sensor can measure a useful signal without feeding the controller. A model can predict motion accurately without having executed a grasp. Identify which claim a supplier or research prototype actually supports before comparing success percentages or choosing an integration path."
        ],
        "table": {
          "headers": [
            "Evidence layer",
            "Illustrative research case",
            "What remains a separate decision"
          ],
          "rows": [
            [
              "Passive adaptation",
              "Granular jamming changes enclosure and retention mechanically.",
              "Whether the actual reaching distribution lands inside a useful capture region, and whether transfer and release succeed."
            ],
            [
              "Contact measurement",
              "A Hall-based tackiness sensor distinguishes compression from pull-off; TacGooseBumps encodes shear-dependent patterns.",
              "Calibration, replacement effects and whether the required output is a pattern, stress, force or separation event."
            ],
            [
              "Active perception",
              "FibTac observes contact while a pneumatic sequence moves its fibers.",
              "Whether classification or regression has been connected to a tested feedback controller; timed actuation alone does not establish this."
            ],
            [
              "Motion prediction",
              "JFM models a tendon-driven finger; a membrane array uses a compact deformation action space.",
              "Prediction or positioning criteria are different from measured contact, damage-free handling and completed manipulation."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Define one receiving test from pickup through release",
            "body": [
              "For example, a proposed test of a fragile part should identify the object, pad revision, surface condition, orientation, motion and permitted deformation before any trials. Record first-attempt pickup, retention through acceleration, final placement, complete release, visible damage and interventions separately. Repeated use of one object should retain its identity so accumulated damage is not mistaken for independent fresh-object trials.",
              "Attach acquisition timestamps, controller input and executed command to the same trial when evaluating feedback. Define the physical reference used for force or slip claims, the pass criterion and the failed-attempt denominator. After changing a pad, membrane, suction cup or sensor, repeat the relevant calibration and load case. This is suggested engineering acceptance documentation, not a claim that the research cases below or RoboSkin completed that combined test."
            ]
          }
        ],
        "links": [
          {
            "label": "Tackiness: pull-off measurement and release",
            "href": "/news/single-element-tackiness-tactile-sensor"
          },
          {
            "label": "TacGooseBumps: retrofit and damage criteria",
            "href": "/news/tacgoosebumps-shear-encoding-tactile-sensor"
          },
          {
            "label": "Granular gripper: reaching versus capture",
            "href": "/news/support-enhanced-granular-jamming-gripper"
          },
          {
            "label": "FibTac: timed actuation and classification",
            "href": "/news/fibtac-pneumatic-fiber-gripper-tactile-sensing-2026"
          },
          {
            "label": "JFM: recorded prediction versus executed control",
            "href": "/news/jfm-rigid-soft-finger-jacobian-flow"
          },
          {
            "label": "Membrane array: a different manipulation surface",
            "href": "/news/membrane-coupled-delta-array-micro-object-manipulation"
          },
          {
            "label": "Plan a tactile calibration record",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Scope a research and integration evidence review",
            "href": "/research-services"
          }
        ]
      },
    ],
    faqs: [{ question: 'Does a soft gripper automatically measure touch?', answer: 'No. Mechanical compliance and tactile measurement are different properties. Check whether sensors are installed, which signals are exposed and how the controller uses them.' }, { question: 'Why are prices marked Not published?', answer: 'The reviewed manufacturer pages request a quote or do not disclose a usable model price. A reseller listing or an older quote is not silently substituted.' }],
    relatedLinks: [sensors, datasets, { label: 'robot tactile sensor models', href: '/robot-tactile-sensors', description: 'Model-specific sensing and integration fields.' }],
    sources: [robotiq, { label: 'OnRobot RG2-FT v3 datasheet', href: 'https://onrobot.com/storage/datasheet_rg2-ft_v3_en.pdf' }, { label: 'OnRobot VG10 v2.6 datasheet', href: 'https://onrobot.com/storage/datasheets/vg10/datasheet_vg10_v2.6_en.pdf' }, { label: 'OnRobot silicone tool tests', href: 'https://onrobot.com/storage/datasheets/soft/datasheet_sg_base_part_and_sg_silicone_tools_v1.5_en.pdf' }, { label: 'OnRobot RG2-FT specifications', href: 'https://onrobot.com/en/products/rg2-ft-finger-gripper' }, { label: 'OnRobot VG10 specifications', href: 'https://onrobot.com/en/products/vg10-vacuum-gripper' }, { label: 'OnRobot Soft Gripper specifications', href: 'https://onrobot.com/en/products/soft-gripper' }],
  },
  {
    ...shared, updated: '2026-11-04', revisionNote: 'November 4, 2026: added a material-to-controller measurement chain and source-reviewed textile/hydrogel comparisons. No device testing or reproduction claimed.', path: '/electronic-skin', title: 'Electronic Skin (E-Skin): Materials and Uses', h1: 'Electronic Skin: Materials, Sensing Mechanisms and Uses',
    description: "Understand electronic-skin materials, readout and calibration, with textile and hydrogel examples separating electrical signals from robot performance.",
    introduction: 'Electronic skin is a conformable sensing system that converts physical stimuli at a surface into electrical signals. Electronic skin can be mounted on a robot, a prosthesis or a wearable, so it is broader than a robotic covering. This page compares materials and measurement mechanisms; the robot skin guide covers whole-robot integration and vendor choices.',
    kicker: 'Materials and mechanisms', intent: 'Define electronic skin and distinguish its material-level sensing role from robot skin integration.', keywords: ['electronic skin', 'e-skin', 'electronic skin materials', 'robot skin'],
    quickAnswer: ['A flexible substrate alone is not electronic skin: the system needs sensing elements, electrical readout and a defined measurement.', 'Pressure, strain, temperature and vibration may require different sensing elements. One successful laboratory channel does not prove all of these capabilities.', 'Use robot skin for the complete installed covering and electronic skin for the sensing material or device architecture. The terms overlap when electronic skin is installed on a robot.'],
    sections: [
      { heading: 'Electronic skin versus robot skin', body: ['This distinction keeps material research separate from claims about a finished robotic system.'], table: { headers: ['Dimension', 'Electronic skin', 'Robot skin'], rows: [
        ['Primary scope', 'Conformable sensing materials, devices and readout', 'Covering installed on a physical robot'],
        ['Possible host', 'Robot, prosthesis, wearable or test fixture', 'Humanoid, robot arm, hand or other robot body'],
        ['Typical evidence', 'Sensitivity, range, hysteresis, drift and bending tests', 'Coverage, wiring, durability, calibration and controller use'],
        ['Mechanical requirement', 'Flexibility or stretchability appropriate to the device', 'Mounting, replaceability, abrasion resistance and safe contact'],
        ['What is not established', 'A material demonstration does not validate a robot policy', 'A soft cover does not establish distributed tactile sensing'],
      ] } },
      { heading: 'How the sensing mechanisms work', body: ['Piezoresistive devices change electrical resistance under deformation; capacitive devices change capacitance as electrode geometry or the dielectric changes. Piezoelectric devices generate charge under changing mechanical stress, while triboelectric devices use contact electrification and separation. The device structure and readout determine whether static pressure, dynamic contact or both can be measured. Sensor output still needs calibration, drift assessment and separation from bending or temperature effects.'], table: { headers: ['Mechanism', 'Typical material or structure', 'Measurement consideration'], rows: [
        ['Piezoresistive', 'Conductive composite, resistive network or patterned conductor', 'Separate contact response from strain, hysteresis and drift'],
        ['Capacitive', 'Electrodes with a compliant dielectric', 'Control parasitic capacitance, geometry and readout coupling'],
        ['Piezoelectric', 'Piezoelectric polymer or ceramic structures', 'Charge leakage and electronics affect low-frequency response'],
        ['Triboelectric', 'Paired contact surfaces with electrodes', 'Signal depends on contact history, separation and environment'],
      ] } },
      {
        "id": "measurement-chain",
        "heading": "Trace the measurement from material to robot decision",
        "body": [
          "Electronic skin becomes useful through a measurement chain: a physical interaction changes an electrical signal, readout electronics acquire it, calibration or a learned model estimates a quantity, and a host system decides what to do. A strong result at one layer does not validate the layers after it.",
          "Mannsfeld and colleagues’ 2010 capacitive-sensor study shows why structure belongs in the specification: microstructuring the compliant dielectric changes its response relative to an unstructured film. This does not give every microstructured device the same range, accuracy or lifetime. Use the original specimen, loading interval and readout conditions when comparing a sensitivity claim."
        ],
        "table": {
          "headers": [
            "Layer",
            "Evidence to retain",
            "What it cannot establish alone"
          ],
          "rows": [
            [
              "Material and mounting",
              "Composition, geometry, electrodes, attachment and loading conditions",
              "A reference calibration after recasting, remounting or replacing the cover"
            ],
            [
              "Electrical acquisition",
              "Measured variable, selected channels, scan schedule and timestamps",
              "A simultaneous full-surface refresh rate from the fastest single-channel rate"
            ],
            [
              "Estimated quantity",
              "Reference instrument or labels, model version, calibration and evaluation split",
              "Force accuracy from a classification or touch-localization score"
            ],
            [
              "Host behavior",
              "Which estimate reaches the controller, with what delay and failure handling",
              "Robot task performance or safety from a sensor-only demonstration"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Two research architectures, two different interfaces",
            "body": [
              "The single-material hydrogel hand uses distributed impedance measurements and selected information channels to infer interactions. Its millions of available amplitude/phase channels are not millions of physical taxels. Its response also depends on contact conductivity and environmental conditions. A new geometry or electrode interface requires new evidence.",
              "The three-channel textile instead combines triboelectric touch localization with a resistive pressure channel in a wearable human–robot interface. A person commands the arm through the textile; this is different from measuring the arm’s contact with its surroundings. Self-generated localization signals do not power the complete readout and actuation system."
            ],
            "links": [
              {
                "label": "Single-material hydrogel skin: acquisition and localization evidence",
                "href": "/research/single-material-soft-robotic-skin-2025"
              },
              {
                "label": "Three-channel textile: signals, commands and power boundary",
                "href": "/news/self-powered-textile-artificial-skin-three-channel-robot-control-2026"
              }
            ]
          },
          {
            "heading": "A useful comparison holds the intended decision constant",
            "body": [
              "Start with a decision such as detecting contact onset, estimating a sustained load or locating a human command on a wearable. Specify the reference quantity, contact material, surface region, mounting state and required update interval. Compare candidate devices under that same question; do not rank a classifier, a force sensor and a wearable command surface by one sensitivity number.",
              "For a proposed installation, keep unloaded drift, repeated loading/unloading, bending without contact and contact under the intended mounting as separate observations. Record which behavior changes after replacement. These are suggested engineering comparisons, not tests performed by RoboSkin.ai, a certification protocol or proof that a device is suitable for a medical or safety application."
            ],
            "links": [
              {
                "label": "Calibration: reference loads, drift and replacement",
                "href": "/guides/tactile-sensor-calibration"
              },
              {
                "label": "Define a source-review or integration question",
                "href": "/research-services"
              }
            ]
          }
        ]
      },
      { heading: 'Materials and uses', body: ['Elastomers provide compliance; conductive fillers, films or patterned electrodes provide electrical pathways. Microstructured surfaces can change contact area and sensitivity, but quoted sensitivity must be tied to a pressure interval and loading method.', 'Robot contact patches, prosthetic interfaces and wearable measurement patches place different demands on packaging, wiring and durability. For a robot, evaluate repeated loading on the actual mounting surface and check how replacement or bending changes the calibration.'], table: { headers: ['Use', 'Relevant observation', 'Evidence to request'], rows: [
        ['Robot fingertips or body patches', 'Local pressure or distributed contact', 'Coverage map, timing, calibration and repeated-load data'],
        ['Prosthetic interfaces', 'Contact or fit at the interface', 'Mechanical compatibility and application-specific validation'],
        ['Wearable research patches', 'Deformation or surface stimuli', 'Drift, attachment conditions and comparison with a reference'],
      ] } },
    ],
    faqs: [{ question: 'Does a large channel count mean many physical taxels?', answer: 'No. A channel may be an electrical configuration, amplitude, phase or derived feature. Report physical sensing locations, selected readouts and simultaneous update rate separately. The hydrogel example uses many configurations around only 32 electrodes.' }, { question: 'Are electronic skin and robot skin synonyms?', answer: 'They overlap but are not interchangeable. Electronic skin describes the sensing device architecture; robot skin describes the installed covering and its integration on a robot.' }, { question: 'Does high sensitivity prove useful robot touch?', answer: 'No. The usable force or pressure range, spatial coverage, bandwidth, hysteresis, durability and controller integration must also match the task.' }],
    relatedLinks: [skin, sensors, { label: 'robot skin versus e-skin', href: '/guides/robot-skin-vs-e-skin', description: 'Terminology and integration boundaries.' }],
    sources: [{ label: 'Single-layer hydrogel skin: author-accepted manuscript', href: 'https://www.repository.cam.ac.uk/items/c0f9486d-ef1a-42c8-bd8a-27ca9e2a9828' }, { label: 'Three-channel textile: publisher abstract and metadata', href: 'https://doi.org/10.1016/j.nanoen.2026.112233' }, { label: 'Electronic skin pressure-sensor mechanisms and materials review', href: 'https://www.mdpi.com/1424-8220/20/16/4407' }, { label: 'Microstructured dielectric pressure sensors: original research', href: 'https://www.nature.com/articles/nmat2834' }, { label: 'Skin-inspired organic digital mechanoreceptor: original research', href: 'https://doi.org/10.1126/science.aaa9306' }],
  },
  {
    ...shared, updated: "2026-12-19", revisionNote: "The two store listings and 17 technical records have separate review dates. Confirm the exact revision with the manufacturer.", path: '/robot-tactile-sensors', title: 'Robot Tactile Sensors: Specs and Price Guide', h1: 'Robot Tactile Sensor Models: Specs and Selection',
    description: "Compare 17 robot tactile sensor records by coverage, timing and calibration. Check GelSight Mini and DIGIT prices and estimate the cost of a working setup.",
    introduction: 'A robot tactile sensor is a device that measures contact at a robot surface and exposes a signal for perception or control. Robot tactile sensor selection depends on the contact geometry, force range, sampling path and integration interface. The model library below preserves the source-review date for each record and separates published specifications from missing information.',
    kicker: 'Model library', intent: 'Select robot tactile sensor models using source-specific specifications, not a duplicate sensing-principles guide.', keywords: ['robot tactile sensor', 'tactile sensor models', 'sensor force range', 'tactile sensing'],
    quickAnswer: ['The library contains 17 existing sensor records. It is a tracked set, not a complete market census.', 'Specifications are taken from the linked manufacturer documentation or original research sources. No unreported rate, interface or force range is inferred from a related product.', 'Review is manual and event-driven: check a record when its source release changes or a correction arrives. There is no automatic refresh; the date on each row records the evidence actually reviewed.'],
    sections: [
      {
        "id": "specification-handoff",
        "heading": "Turn a specification row into a usable interface requirement",
        "body": [
          "The 17 records below are dated source summaries. A page-level revision does not mean every manufacturer specification has been freshly measured or that every device is currently in stock. Begin with the exact model and revision, then follow the linked profile or primary source for the conditions behind a field.",
          "The DIGIT and TSF-85 records illustrate why a single rate column is not enough. DIGIT’s paper and interface describe camera acquisition settings; TSF-85 distinguishes pressure-array refresh, dynamic sensing and USB transport. Neither field alone is the rate of a calibrated force estimate or the bandwidth of an external robot controller."
        ],
        "table": {
          "headers": [
            "Requirement",
            "Record from the exact configuration",
            "Reject this shortcut"
          ],
          "rows": [
            [
              "Quantity and units",
              "Raw image/count/field or calibrated force, pressure or geometry",
              "Interpreting a numeric SDK output as newtons without a calibration contract"
            ],
            [
              "Spatial footprint",
              "Actual active area, element layout, blind regions and contact geometry",
              "Comparing image pixels directly with independent three-axis sensing elements"
            ],
            [
              "Timing",
              "Acquisition configuration, complete sample interval, timestamps and processing delay",
              "Using interface throughput as full-array refresh or action frequency"
            ],
            [
              "Mechanical compatibility",
              "Mount, cover, allowable deformation and replacement method",
              "Transferring a flat-sample result to a curved mounted surface unchanged"
            ],
            [
              "Software and reuse",
              "Supported hardware revision, pinned driver/model and relevant terms",
              "Assuming a public repository licenses every asset or supports every variant"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Resolve unknown fields before making them requirements",
            "body": [
              "Not published in this directory means the reviewed evidence did not establish that field. It is neither a zero value nor proof that a supplier has never documented it. Record the exact question and source revision, and leave the field unresolved until documentation or a measurement addresses it.",
              "For a force-based task, specify loading direction, contact geometry, calibration range and acceptable error before comparing candidates. For a slip task, define an independently labelled slip event and acceptable false alarms and delays. The correct choice follows the required observation and failure cost, not the largest number in a specification table."
            ]
          }
        ],
        "links": [
          {
            "label": "LuxTac normal-force calibration and shear evidence",
            "href": "/news/luxtac-robot-tactile-sensor-shear-calibration"
          },
          {
            "label": "DIGIT acquisition and model boundaries",
            "href": "/sensors/digit"
          },
          {
            "label": "TSF-85 pressure, dynamic and transport channels",
            "href": "/sensors/robotiq-tsf-85"
          },
          {
            "label": "XELA uSkin model-specific coverage and rate",
            "href": "/sensors/xela-uskin"
          },
          {
            "label": "Define the calibration reference",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Build an acceptance trial",
            "href": "/guides/how-to-choose-a-tactile-sensor#acceptance-trial"
          }
        ]
      },
      { heading: 'Choose the model after defining the measurement', body: ['Start with the required contact footprint and signal: a taxel array, a reconstructed surface, an estimated force or a dynamic vibration channel. Compare normal and shear force only when calibration, loading geometry and units match.', 'An image frame rate, USB transport rate and calibrated force update rate are different values. If the source does not establish the quantity required by your controller, record it as an unresolved integration requirement.'], table: { headers: ['Field', 'What to compare', 'What not to assume'], rows: [
        ['Type', 'Transduction principle and contact surface geometry', 'All sensors in one family have the same spatial resolution'],
        ['Force range', 'Normal and shear limits with the calibration conditions', 'A raw pressure count is calibrated force'],
        ['Sampling rate', 'Sensor refresh, transport and processing rate separately', 'A fast transport stream proves the same closed-loop bandwidth'],
        ['Interface', 'Electrical connection, API and timestamp behaviour', 'A public repository supports every hardware revision'],
        ['Vendor or research group', 'Exact model, release and available documentation', 'A laboratory prototype is currently orderable'],
      ] } },
      { heading: 'Verify a candidate in the intended contact task', body: ['Use a reference load and a repeatable fixture to record the unloaded baseline, loading and unloading curves, repeatability and drift. Check timestamp alignment with the robot state before comparing a policy result.', 'For slip detection, use independently labelled slip events. For insertion, record geometry and contact-force limits. Keep these task measurements alongside the model revision and mounting details so another run can reproduce the conditions.'] },
    ],
    faqs: [{ question: 'Why do some sensor fields say Not published?', answer: 'No applicable value was established in the reviewed source. This does not mean zero capability, nor that the manufacturer has no additional private documentation.' }, { question: 'Are the model rows ranked?', answer: 'No. They have different contact areas, sensing outputs and test protocols. The table is a selection record, not a shared performance leaderboard.' }],
    relatedLinks: [sensors, datasets, { label: 'tactile robotics benchmarks', href: '/benchmarks', description: 'Task protocols and comparison limits.' }],
    sources: [{ label: 'DIGIT original sensor paper', href: 'https://arxiv.org/abs/2005.14679' }, { label: 'Robotiq TSF-85 user guide', href: 'https://robotiq.com/hubfs/Tactile%20Sensor%20Fingertips/Tactile%20Sensors%20TSF-85%20-%20User%20Guide.pdf' }],
  },
  {
    ...shared, updated: "2026-12-19", revisionNote: "Added pricing and supplier comparison routes. The dates on the individual company records show when each source was checked.", path: '/humanoid-robot-companies', title: 'Humanoid Robot Companies: Tracked Directory', h1: 'Humanoid Robot Companies: A Tracked Directory (2026)',
    startHere: {heading:'Compare a specific offer', links:[
      {label:'Unitree and 1X prices by configuration',href:'/guides/humanoid-robot-price#procurement',description:'Separate base, development and subscription terms.'},
      {label:'Compare ten Physical AI companies',href:'/physical-ai-companies',description:'Shortlist providers by deliverable and export questions.'},
    ]},
    description: "Compare five humanoid companies through exact model configurations, tactile disclosure and availability evidence, with sources and dated review limits.",
    introduction: 'The humanoid robot companies directory is a source-checked list of businesses developing physical humanoid robots. Humanoid robot companies differ in their robot embodiments, deployment claims and published tactile hardware. This directory records five companies with official product or company sources; inclusion is not a ranking, investment assessment or confirmation of general autonomy.',
    kicker: 'Company directory', intent: 'Track humanoid robot companies and distinguish published touch hardware from missing disclosure.', keywords: ['humanoid robot companies', 'humanoid company directory', 'humanoid tactile sensing'],
    quickAnswer: ['Five companies are currently tracked. Count each company once, even when it lists several robot models.', 'Each row links company or product sources and carries a Last verified date. Verification means an editorial source check, not a factory visit or hardware test.', 'Review is manual and event-driven when a company, model or sensor release changes. No automatic monitoring or daily revalidation is claimed.'],
    sections: [
      {
        "id": "company-to-configuration",
        "heading": "Compare the deliverable configuration, not the company headline",
        "body": [
          "Use the company row to locate a product, then make a separate record for the configuration you would evaluate. Figure’s Figure 03 announcement describes fingertip tactile sensors and separate palm cameras. Unitree’s G1 specification says Dex3-1 tactile arrays are optional. A company-level “has touch” checkbox would hide that difference and would not tell you which signals a customer can access.",
          "Availability also needs a date and a named model. Agility’s September 15, 2026 Digit 5 announcement describes expected early access in the first half of 2027; that is different from the earlier Digit deployments described by the company. Do not carry deployment evidence from one generation into a claim that another is already generally available."
        ],
        "table": {
          "headers": [
            "Decision",
            "Ask for",
            "Keep separate"
          ],
          "rows": [
            [
              "Choose a hand configuration",
              "Included and optional sensors, exact hand revision and exposed channels",
              "Dexterity, actuator force control and measured contact arrays"
            ],
            [
              "Plan software integration",
              "Documented data access, timestamps, commands and supported version",
              "An internal demonstration versus a customer-accessible interface"
            ],
            [
              "Evaluate autonomy",
              "Task protocol, interventions and remote-assistance conditions",
              "Shown completion versus unassisted repeated operation"
            ],
            [
              "Plan delivery and maintenance",
              "Current offer, region, configuration, replacement and recalibration process",
              "A future availability statement or factory-capacity target"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Record assistance and contact evidence explicitly",
            "body": [
              "For example, the current NEO page describes scheduled Expert Mode for tasks the robot does not know, in addition to its autonomy claims. Record the operating mode alongside a demonstrated task. A soft lattice cover and tendon actuation describe construction; they do not, on their own, specify a calibrated tactile array.",
              "For a proposed procurement comparison, retain the official source date, configuration identifier, unanswered integration questions and a task-specific acceptance plan. Ask for contact calibration, replaceable surface behavior and synchronized data where those matter to the application. These are buyer questions, not verified performance, a safety approval or an endorsement of any company."
            ]
          }
        ],
        "links": [
          {
            "label": "Figure 03: fingertip sensors and palm cameras",
            "href": "https://www.figure.ai/news/introducing-figure-03"
          },
          {
            "label": "Unitree G1: optional Dex3-1 tactile arrays",
            "href": "https://www.unitree.com/g1/"
          },
          {
            "label": "Digit 5: expected availability",
            "href": "https://www.agilityrobotics.com/content/agility-unveils-digit-5-humanoid-robot-built-for-cooperatively-safe-work-at-scale"
          },
          {
            "label": "NEO: autonomy and scheduled Expert Mode",
            "href": "https://www.1x.tech/neo"
          },
          {
            "label": "Compare exact robot platforms",
            "href": "/robots"
          },
          {
            "label": "Read robot-hand procurement boundaries",
            "href": "/robot-hands"
          }
        ]
      },
      { heading: 'How companies enter the directory', body: ['Include a company when an official source identifies a physical humanoid model and the organisation responsible for it. Exclude software-only providers and speculative projects without an identifiable official product source.', 'Founding year and location are separate claims from product capability. The location field uses the cited company location; it is not an inference about where every robot is manufactured. Not published means the linked source did not establish the requested field.'], table: { headers: ['Field', 'Verification rule', 'Important limit'], rows: [
        ['Company and model', 'Official company or product page', 'An announcement is not proof of customer deployment'],
        ['Founded and location', 'Company history, contact page or company-issued announcement', 'A historical office address may not be the present headquarters'],
        ['Tactile approach', 'Explicitly documented sensors or contact feedback', 'A soft cover or dexterous hand alone does not prove tactile arrays'],
        ['Last verified', 'Date the cited page was checked', 'Does not imply independent testing or automatic monitoring'],
      ] } },
      { heading: 'Read tactile claims at the model level', body: ['A company can sell multiple hand configurations. Optional tactile arrays must stay labelled optional; they cannot be applied to every robot from that vendor. Force control also differs from measuring a spatial contact map.', 'For integration, request the sensor interface, calibrated range, bandwidth, replacement procedure and controller access for the exact configuration. Compare the published embodiment with the task and dataset before treating a demonstration as transferable evidence.'] },
    ],
    faqs: [{ question: 'Is this a complete list of humanoid robot companies?', answer: 'No. It is a five-company tracked directory with explicit inclusion rules and dated sources. It does not claim market coverage or a sales ranking.' }, { question: 'Does a published tactile approach prove autonomous manipulation?', answer: 'No. A sensor specification, a demonstration and a repeatable autonomous task evaluation are different evidence levels.' }],
    relatedLinks: [skin, sensors, { label: 'VLA robotics', href: '/robot-vla-models', description: 'Robot policy inputs and released model evidence.' }],
    sources: [{ label: 'Agility company history and locations', href: 'https://www.agilityrobotics.com/company-overview' }, { label: 'Apptronik company and Apollo announcement', href: 'https://apptronik.com/news-collection/apptronik-unveils-apollo' }, { label: 'Figure 03 tactile hardware announcement', href: 'https://www.figure.ai/news/introducing-figure-03' }, { label: '1X company history and location', href: 'https://www.1x.tech/about' }, { label: 'Unitree company history', href: 'https://www.unitree.com/about/' }],
  },
  {
    ...shared, updated: "2026-12-19", revisionNote: "The worked example separates a camera change from a change of robot body. It describes an evaluation design without claiming a hardware trial.", path: '/embodied-ai', title: 'Embodied AI vs Physical AI: Examples and Tests', h1: 'Embodied AI and Physical AI compared',
    description: "See how embodied AI works in a simulated agent and a real robot. Separate changes in camera view, reach, tasks and training before claiming transfer.",
    introduction: 'Embodied AI is the study of agents that learn or act through a body in an environment. A virtual robot navigating a room and a real arm reaching for a shelf are both embodied AI examples. A successful simulation still leaves a practical question. Can the real arm see and reach the same target?',
    startHere:{heading:'Plan an embodied AI project',links:[
      {label:'Choose a policy or data provider',href:'/physical-ai-companies#procurement',description:'Save questions for the vendors on your shortlist.'},
      {label:'World models, LLMs and action policies',href:'/guides/world-model-vs-llm',description:'Check which output your task needs.'},
    ]},
    kicker: 'Definition and methods', intent: 'Explain embodied AI methods and the difference from Physical AI without competing for a broad Physical AI hub.', keywords: ['embodied AI', 'embodied AI methods', 'embodied AI vs Physical AI'],
    quickAnswer: ['Embodiment constrains what an agent can observe, reach and do. Evaluate the policy together with its sensors, action space and environment.', 'Imitation learning, reinforcement learning, model-based planning and multimodal policies are methods that can be used in embodied systems. None alone establishes general capability.', 'Physical AI is commonly used for AI systems interacting with the physical world. The terms overlap in robotics, but their boundaries are not a universal technical standard.'],
    sections: [
    {
      "id": "embodiment-transfer",
      "heading": "Which part of the embodiment is actually new?",
      "body": [
        "Generalization needs a named change. A different object, camera viewpoint, task instruction, end effector and robot body each alters the problem in a different way. State what appeared in training, what was adapted and what was held out before calling a result transfer.",
        "Open X-Embodiment reports positive transfer among its studied robots, while its discussion says the experiments do not study generalization to new robots. OpenVLA’s project page identifies direct WidowX/Google Robot evaluation separately from fine-tuned Franka demonstrations. These source-specific distinctions are more informative than treating both systems as universally cross-robot."
      ],
      "table": {
        "headers": [
          "Claim",
          "Comparison needed",
          "What remains separate"
        ],
        "rows": [
          [
            "New object or scene",
            "Disclosed object/scene split with the same robot and interface",
            "An unseen robot or new actuator layout"
          ],
          [
            "New task instruction",
            "Meaningfully new task requirements and a clear success rule",
            "A paraphrase of a familiar command"
          ],
          [
            "Adaptation to a robot",
            "Target-robot data, tuning procedure and evaluation after tuning",
            "Zero-shot use without target adaptation"
          ],
          [
            "Simulation to reality",
            "Matched task definitions and physical evaluation conditions",
            "Rendered video quality or simulator-only success"
          ],
          [
            "New sensing arrangement",
            "Sensor pose/calibration, permitted preprocessing and held-out observations",
            "Simply adding an unused sensor stream"
          ]
        ]
      },
      "subsections": [
        {
          "heading": "A practical transfer record",
          "body": [
            "Keep four separate entries: training exposure, adaptation data, evaluation exposure and execution assistance. Include the exact robot and tool, observation channels, action convention, timing and reset rule. For example, a changed camera plus newly collected demonstrations is an adaptation experiment; it is not evidence that the unchanged policy tolerates arbitrary viewpoints.",
            "For a proposed evaluation, select the change that matters to your deployment and keep the remaining conditions explicit. Report all attempts and interventions under that question. Combining several changes may be useful for stress testing, but it makes the cause of a difference harder to identify. These are comparison principles, not a universal benchmark or a claim of measured transfer."
          ]
        }
      ],
      "links": [
        {
          "label": "Open X-Embodiment: discussion and open problems",
          "href": "https://arxiv.org/html/2310.08864v9#S6"
        },
        {
          "label": "OpenVLA: robot-specific evaluation and fine-tuning",
          "href": "https://openvla.github.io/"
        },
        {
          "label": "Compare source evidence by robot platform",
          "href": "/robots"
        },
        {
          "label": "Check learning and evaluation protocols",
          "href": "/robot-learning"
        },
        {
          "label": "Read task and split limitations in benchmarks",
          "href": "/benchmarks"
        }
      ]
    },
      { heading: 'Embodied AI versus Physical AI', body: ['The table describes common usage rather than a formal taxonomy. State the embodiment and evaluation setting instead of relying on the label alone.'], table: { headers: ['Question', 'Embodied AI', 'Physical AI'], rows: [
        ['Emphasis', 'Intelligence shaped by perception, action and an environment', 'AI interacting with or modelling physical systems'],
        ['Does it require a physical robot?', 'No; simulated embodied agents are widely studied', 'Often physical deployment, though simulation is used for development'],
        ['Typical tasks', 'Navigation, instruction following and object manipulation', 'Robot operation, autonomous systems and physical-world control'],
        ['Shared robotics case', 'A robot policy learns from the results of its actions', 'The same policy drives a physical robot with sensor feedback'],
        ['Evidence boundary', 'State embodiment, observations, actions and evaluation environment', 'Separate simulation results from physical-system measurements'],
      ] } },
      { heading: 'Methods from observations to actions', body: ['Choose a method from the available demonstrations, reward information, dynamics model and compute budget. A language interface can specify a task while a separate controller still executes the physical motion.'], table: { headers: ['Method', 'Training or planning signal', 'What to report'], rows: [
        ['Imitation learning', 'Recorded demonstrations or action trajectories', 'Demonstration coverage, action representation and held-out tasks'],
        ['Reinforcement learning', 'Rewards from environment interaction', 'Reward definition, training environment and intervention policy'],
        ['Model-based planning', 'Predicted outcomes under candidate actions', 'Prediction horizon, model error and replanning conditions'],
        ['Vision-language-action policies', 'Images and instructions mapped to robot actions', 'Accepted inputs, embodiment adapter, released weights and task evidence'],
        ['Multimodal contact policies', 'Vision, proprioception and measured touch', 'Sensor calibration, timing and contribution relative to a no-touch baseline'],
      ] } },
      { heading: 'Evaluation follows the embodiment', body: ['Report task success criteria, the number of trials, objects, scene changes and human interventions. A policy evaluated on one hand or sensor cannot be assumed to transfer to a different action space or calibration.', 'Simulation is useful for controlled comparisons, but contact friction, deformation, latency and sensing errors can differ in the real world. For manipulation, carry the contact measurements and failure definitions into the physical evaluation.'] },
    ],
    faqs: [{ question: 'Is a chatbot automatically an embodied AI system?', answer: 'A text interface alone does not establish embodiment. Identify the environment, observations, action interface and feedback loop before applying the term.' }, { question: 'Where does tactile AI fit?', answer: 'Tactile AI interprets contact signals. It can supply observations, representations or feedback to an embodied policy; it does not replace the robot controller or establish task success by itself.' }],
    relatedLinks: [{ label: 'VLA robotics', href: '/robot-vla-models', description: 'Compare vision-language-action policy evidence.' }, { label: 'tactile AI', href: '/tactile-ai', description: 'From contact measurements to learned representations.' }, { label: 'Physical AI', href: '/physical-ai', description: 'Physical-world systems and the touch feedback loop.' }],
    sources: [{ label: 'Brooks: Intelligence without representation', href: 'https://doi.org/10.1016/0004-3702(91)90053-M' }, { label: 'Open X-Embodiment: datasets and RT-X models', href: 'https://arxiv.org/abs/2310.08864' }, { label: 'OpenVLA project and policy evidence', href: 'https://openvla.github.io/' }],
  },
];
