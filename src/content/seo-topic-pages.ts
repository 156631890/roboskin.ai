import { tactilePairedTrialsAudit } from '@/content/tactile-evaluation-notes';
import { tactileDatasetEntries } from '@/lib/tactile-datasets';
import { sensingIntegrationDepth } from '@/content/sensing-integration-depth';
import { structureNewPages } from '@/content/structure-new-pages';
import { robotDatasetStartingPoints, robotDataPreflight, teleoperationActionTrace } from '@/content/robot-data-evidence';
import { printedTactileGuide } from '@/content/printed-tactile-guide';
import { whenTouchGuide } from '@/content/when-touch-is-worth-adding-to-vision';
import { omnimodalSection, omnimodalFaqs, omnimodalSources, contactStateSection, contactStateFaqs, contactStateSources } from '@/content/longtail-october-20';
import { aspireSetup } from '@/content/aspire-setup';
import { opticalTactileGuides } from '@/content/optical-tactile-guides';
import { tactileSelectionGuide } from '@/content/tactile-selection-guide';
import { recentTactilePaperSections } from '@/content/recent-tactile-papers';
import { eSkinAdditions, tactileSources } from '@/content/tactile-topic-additions';
import { sensorComparisonPages } from '@/content/sensor-comparison-pages';
import { tactileIclComparisonPage } from '@/content/tactile-icl-comparison';
import { sensorDetailPages } from '@/content/sensor-detail-pages';
import { programmingPages } from '@/content/programming-pages';
import { engineeringPages } from '@/content/engineering-pages';
import { thermalSensingSection, thermalSensingFaqs, tactileSensorCostSection, tactileSensorCostFaqs } from '@/content/tactile-practical-guides';

export type SeoTopicPage = {
  path: string;
  title: string;
  description: string;
  introduction?: string;
  h1: string;
  kicker: string;
  intent: string;
  published?: string;
  updated: string;
  revisionNote?: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly';
  schemaType: 'WebPage' | 'TechArticle' | 'DefinedTerm';
  visualKey: 'technology' | 'applications' | 'resources' | 'answers';
  keywords: string[];
  startHere?: {
    heading: string;
    links: { label: string; href: string; description: string }[];
  };
  quickAnswer: string[];
  sections: {
    id?: string;
    heading: string;
    body: string[];
    subsections?: {
      heading: string;
      body: string[];
      links?: { label: string; href: string }[];
    }[];
    contextLinks?: { before: string; label: string; href: string; after: string }[];
    bullets?: string[];
    links?: { label: string; href: string; download?: boolean }[];
    table?: {
      headers: string[];
      rows: string[][];
    };
  }[];
  faqs: {
    question: string;
    answer: string;
    sources?: { label: string; href: string }[];
  }[];
  relatedLinks: {
    label: string;
    href: string;
    description: string;
  }[];
  sources?: {
    label: string;
    href: string;
  }[];
  paperBriefIds?: string[];
};

export const seoTopicPages: SeoTopicPage[] = [
  ...structureNewPages,
  printedTactileGuide,
  whenTouchGuide,
  ...opticalTactileGuides,
  aspireSetup,
  tactileSelectionGuide,
  ...sensorDetailPages,
  ...sensorComparisonPages,
  tactileIclComparisonPage,
  ...programmingPages,
  ...engineeringPages,
  {
    path: '/ai-robotics',
    title: "AI in Robotics: Models, Sensors and Control",
    description:
      "See how AI in robotics connects perception, learned policy, physical sensors and control. Identify which components make decisions and which execute actions.",
    h1: "How AI in robotics connects models and physical action",
    kicker: 'AI and robotics hub',
    intent: 'Answer-first guide to AI in robotics, robot AI, embodied AI, VLMs, VLA models, world models, robot policies, control, and tactile feedback.',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: added an interface-level failure trace and qualified touch inputs. Existing research examples and dates retained; no robot or API test.",
    priority: 0.94,
    changeFrequency: 'weekly',
    schemaType: 'WebPage',
    visualKey: 'technology',
    keywords: [
      'AI and robotics',
      'AI in robotics',
      'artificial intelligence and robotics',
      'robot AI',
      'embodied AI',
      'Physical AI',
      'robot learning',
      'robot VLA',
      'robot world model',
      'robot policy',
      'tactile AI',
    ],
    quickAnswer: [
      'Artificial intelligence and robotics are related but different. AI supplies methods for perception, prediction, learning, reasoning, and action selection; robotics supplies sensors, embodiment, actuators, control, integration, and physical safety.',
      'They form a closed loop when a robot observes its environment, an AI model or engineered policy selects an action, controllers execute it through the robot body, and new sensor feedback reports what actually happened.',
      'Touch can provide contact-specific feedback when a suitable sensor is connected to the decision path. Which quantities are measured or inferred depends on the device and calibration; logging a stream alone does not mean a policy uses it.',
    ],
    sections: [
    {
      "id": "robot-ai-failure-trace",
      "heading": "Trace a failed action across the interfaces",
      "body": [
        "A robot can fail with a sensible language answer, a valid action array and a functioning controller. Those observations test different parts of the system. Trace one attempt from its recorded inputs to its physical outcome before changing the model or attributing the failure to a missing sensor.",
        "The Open X-Embodiment paper gives a concrete reason to inspect the adapter: its coarse action alignment retains differences in coordinate frames and absolute, relative or velocity commands. Equal vector dimensions do not establish equal physical meaning. The OpenVLA project separately distinguishes direct evaluation on supported setups from fine-tuned Franka policies. A shared model name does not erase that adaptation boundary."
      ],
      "table": {
        "headers": [
          "Observed symptom",
          "First evidence to inspect",
          "Claim to withhold"
        ],
        "rows": [
          [
            "Wrong object selected",
            "Instruction, camera view and the model’s actual observation",
            "That motion control caused a semantic selection error"
          ],
          [
            "Correct object, wrong direction or scale",
            "Frame, units, normalization and absolute/relative action convention",
            "That an action array is portable because its length matches"
          ],
          [
            "Command accepted, contact task fails",
            "Executed trajectory, force/contact observations, assistance and final criterion",
            "That a successful API response establishes physical completion"
          ],
          [
            "Task finishes after intervention",
            "Intervention time, action taken, retry count and completion rule",
            "That the whole attempt was autonomous"
          ]
        ]
      },
      "subsections": [
        {
          "heading": "Preserve the attempt before comparing fixes",
          "body": [
            "For a proposed failure record, retain the task and starting state, model/checkpoint, observation timestamps, proposed action, adapter output, controller response and independently assessed outcome. Record unavailable fields as unavailable. A video may show the motion while leaving the model input, hidden assistance or applied command unresolved.",
            "Then change the implicated layer and compare against the original protocol. Improving an image classifier is not the same intervention as changing a frame transform or adding reactive contact control. Report which change was made and which failure it addresses. This diagnostic sequence is editorial guidance, not an experiment conducted by RoboSkin.ai."
          ]
        }
      ],
      "links": [
        {
          "label": "Open X-Embodiment: action consolidation and limits",
          "href": "https://arxiv.org/html/2310.08864v9#S4.SS1"
        },
        {
          "label": "OpenVLA: direct evaluation versus adaptation",
          "href": "https://openvla.github.io/"
        },
        {
          "label": "Inspect numeric state/action records",
          "href": "/guides/lerobot-dataset-format"
        },
        {
          "label": "Separate prediction from feedback",
          "href": "/robot-world-models"
        },
        {
          "label": "Define a research or integration review",
          "href": "/research-services"
        }
      ]
    },
      {
        heading: 'AI and robotics are not the same thing',
        body: [
          'AI is a family of computational methods. Robotics is the engineering of machines that sense and act in the physical world. An AI system can operate entirely in software, and a robot can execute fixed, model-based, or manually programmed behavior without a learned AI model.',
          'The useful overlap is an embodied system in which perception and decision methods are connected to a specific robot, action interface, controller, operating environment, and evaluation protocol. Calling a system an AI robot does not by itself identify any of those contracts.',
        ],
        table: {
          headers: ['Question', 'AI layer', 'Robotics layer', 'Evidence boundary'],
          rows: [
            ['What is observed?', 'Represents images, language, audio, robot state, or touch.', 'Sensors capture signals with hardware-specific rates, calibration, geometry, and failure modes.', 'A supported input modality does not prove that the robot uses it effectively.'],
            ['What should happen next?', 'A model, planner, or learned policy proposes a state, subgoal, or action.', 'The robot exposes an action space constrained by its body, tools, workspace, and task.', 'A plausible plan is not evidence of successful physical execution.'],
            ['How is motion produced?', 'The policy may output waypoints, poses, action chunks, or lower-level commands.', 'Controllers, actuators, estimation, and safety functions turn commands into motion.', 'A model output should not be described as torque-level control unless that interface is actually documented.'],
            ['How is success known?', 'Models may classify outcomes, estimate value, or update a policy.', 'Measurements, task criteria, interventions, force, damage, and timing establish the result.', 'Provider demos and author-reported trials remain bounded to their stated protocol.'],
          ],
        },
      },
      {
        heading: 'The closed loop from instruction to physical feedback',
        body: [
          'A robot AI system is best understood as a loop rather than a single model: goal or instruction → multimodal observation → representation and state estimation → reasoning or planning → policy action → robot control → physical motion and contact → new observation.',
          'Different systems combine or omit stages. Some policies map observations directly to actions; others use semantic subgoals, explicit planners, predictive models, or separate fast controllers. RoboSkin.ai records the implemented interfaces rather than treating one architecture as universal.',
        ],
        bullets: [
          'Goals can come from language, a task specification, a human operator, or a programmed state machine.',
          'Observations can include vision, depth, audio, proprioception, force, torque, and tactile sensing.',
          'Policies select actions; low-level controllers track commands and respond at the robot and actuator level.',
          'Physical outcomes must return as measured feedback if the system is to detect error, contact, slip, or success.',
        ],
      },
      {
        heading: 'VLM, embodied reasoning, VLA, world model, policy, and control',
        body: [
          'These labels describe different jobs and should not be collapsed into one capability claim. Google DeepMind, for example, publicly distinguishes an embodied-reasoning model from a vision-language-action model in its Gemini Robotics architecture; other research systems use different boundaries.',
        ],
        table: {
          headers: ['Component', 'Primary job', 'Typical output', 'What the label does not prove'],
          rows: [
            ['Vision-language model (VLM)', 'Connect visual observations with language and semantic knowledge.', 'Text, labels, answers, scene descriptions, or representations.', 'That its output is grounded in a robot action space or can control hardware.'],
            ['Embodied reasoning (ER)', 'Reason about spatial state, affordances, task steps, or plans for an embodied agent.', 'Plan, subgoal, pose, code, tool call, or structured instruction.', 'That the proposed result can be executed safely or robustly by a specific robot.'],
            ['Vision-language-action model (VLA)', 'Map observations and instructions into robot actions or action chunks.', 'Discrete or continuous commands in a documented action representation.', 'Cross-robot transfer, high-frequency contact response, or general physical intelligence.'],
            ['World model', 'Predict future observations, states, contact, rewards, or outcomes under candidate actions.', 'A rollout, latent future, video, tactile state, or predicted transition.', 'That prediction alone selects or executes a successful action.'],
            ['Robot policy', 'Choose an action from the current observation, state, history, or goal.', 'Joint, pose, gripper, torque, or higher-level command.', 'That the policy is learned; classical and hybrid policies are also possible.'],
            ['Robot control', 'Estimate and regulate motion, force, balance, and actuator behavior.', 'Tracked trajectories, forces, torques, motor commands, or protective responses.', 'That a high-level AI model replaces control, integration, or safety engineering.'],
          ],
        },
      },
      {
        heading: 'Where robot learning and data fit',
        body: [
          'Robot learning uses data or interaction to improve a representation, predictor, reward model, policy, or controller. Demonstrations can come from teleoperation, scripted collection, existing datasets, simulation, autonomous rollouts, or corrections after failure.',
          'A larger dataset does not automatically imply broader capability. Evidence should identify embodiments, sensors, action spaces, tasks, environments, human interventions, splits, access terms, and whether evaluation occurred on a physical robot.',
        ],
        bullets: [
          'Use the robotics dataset route for broad demonstration, observation, action, access, and license fields.',
          'Use the robot teleoperation route to trace how human control becomes synchronized training data.',
          'Use the robot learning route for imitation, reinforcement, correction, transfer, and deployment evidence.',
          'Use the benchmark routes to keep dataset scale separate from evaluated robot performance.',
        ],
      },
      {
        heading: 'How touch closes the physical contact loop',
        body: [
          'Vision can describe a scene and guide an approach, but cameras may not directly measure local pressure, shear, slip, deformation, or hidden contact after a hand or tool reaches an object. Tactile sensing supplies that local measurement channel.',
          'Robot skin is the physical sensing surface. Tactile AI is the representation, inference, and action workflow that uses touch data. Depending on the system, touch can enter a multimodal policy, a predictive world model, a task evaluator, or a faster reactive correction loop. None of those roles should be inferred unless the source documents it.',
          'Tactile-ETA and the TacTalent study illustrate why the model name alone is insufficient: both use GPT-6 Astra, but Tactile-ETA supplies action-aligned tactile demonstrations and robot tools, while TacTalent generates translation, rotation and gripper commands through a benchmark adapter. Their context, inference settings and evaluation conditions differ. A controller execution frequency is not the model decision frequency, and the TacTalent results are simulation only.',
        ],
        contextLinks: [{ before: 'Compare the inputs, action interfaces, trial counts and hardware limits in ', label: 'Tactile-ETA vs. GPT-6 Astra: tactile in-context learning', href: '/guides/tactile-in-context-learning-tactile-eta-vs-gpt-6-astra', after: ' before treating a model capability claim as evidence for a complete robot system.' }],
        links: [
          { label: 'Tactile-ETA v1: context and tool execution', href: 'https://arxiv.org/html/2610.27613v1#S3' },
          { label: 'TacTalent v1: direct tactile-image control', href: 'https://arxiv.org/html/2610.26846v1#S3' },
        ],
        table: {
          headers: ['Touch layer', 'Role in robot AI', 'Minimum evidence'],
          rows: [
            ['Robot skin or tactile sensor', 'Measures contact at a fingertip, palm, gripper, foot, arm, or body surface.', 'Sensor, modality, geometry, calibration, sampling, mounting, and repeatability.'],
            ['Tactile representation', 'Converts raw taxels, force, vibration, pressure, or tactile images into model-ready features.', 'Training data, held-out protocol, sensor dependence, and task-relevant information.'],
            ['Tactile policy or world model', 'Uses touch to select an action or predict contact evolution.', 'Action interface, comparison baseline, real-robot protocol, latency, and failure cases.'],
            ['Contact-aware control', 'Changes grip, motion, force, recovery, or stop behavior from measured contact.', 'End-to-end response time and a measured behavioral difference under the same conditions.'],
          ],
        },
      },
      {
        heading: 'Physical AI and embodied AI in this map',
        body: [
          'Physical AI is used here as a broad industry term for AI systems that perceive, reason, and act through physical machines. Embodied AI is a broader research framing that can include physical robots as well as simulated or virtual embodied agents. Robotics remains the engineering discipline that supplies the machine and its physical interfaces.',
          'These terms overlap, but there is no single model architecture implied by either label. The Physical AI page covers the broad system boundary; Physical AI and touch is the child route for tactile sensing and contact feedback.',
        ],
      },
      {
        heading: 'How to evaluate an AI robot claim',
        body: [
          'Start with the robot and task rather than the model name. Record what the system observed, what the model produced, what controller executed, what human help remained, and how outcomes were measured. Then test the scope of any generalization claim.',
        ],
        bullets: [
          'Identify the robot embodiment, end effector, sensors, compute path, and action representation.',
          'Separate training environments and objects from held-out evaluation conditions.',
          'Report trials, resets, interventions, failures, recovery, task time, force, and damage where relevant.',
          'Distinguish a project demonstration, provider-reported evaluation, preprint result, peer-reviewed result, and independent reproduction.',
          'Do not treat a VLM benchmark, simulated rollout, or generated video as real-robot task success.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the difference between AI and robotics?',
        answer:
          'AI provides computational methods for perception, learning, prediction, reasoning, and action selection. Robotics engineers physical machines with sensors, actuators, controllers, integration, and safety. They overlap when AI methods are connected to a robot observation-and-action loop.',
      },
      {
        question: 'Do all robots use artificial intelligence?',
        answer:
          'No. Robots can use fixed logic, state machines, classical planning, feedback control, teleoperation, learned models, or hybrids. The presence of sensors and automation does not by itself prove that a robot uses AI.',
      },
      {
        question: 'Is a VLM the same as a robot VLA model?',
        answer:
          'No. A VLM connects vision and language, while a VLA model adds an action output tied to a documented robot action representation. A VLM can support reasoning or planning without directly controlling a robot.',
      },
      {
        question: 'Why does robot AI need tactile feedback?',
        answer:
          'Touch can measure local physical interaction that vision and language do not directly observe, including contact, pressure, shear, slip, and deformation. Its value depends on whether the signal is calibrated, synchronized, and used by evaluation, a model, a policy, or a controller.',
      },
      {
        question: 'Does a world model control a robot?',
        answer:
          'Not necessarily. A world model predicts possible future states or observations. A planner or policy may use that prediction to choose an action, while a controller executes commands on the robot.',
      },
    ],
    relatedLinks: [
      { label: 'Start programming with sensor feedback', href: '/robotics-programming', description: 'Learn Python and ROS 2 foundations through synthetic tactile data exercises.' },
      { label: 'Physical AI', href: '/physical-ai', description: 'The broad physical perception, reasoning, action, and feedback system.' },
      { label: 'Robot platforms and embodiments', href: '/robots', description: 'Verify which exact, family-level, or unnamed hardware a model was trained across, evaluated on, or demonstrated on.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'How demonstrations, interaction, correction, and evaluation shape robot behavior.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Separate vision-language, reasoning, action policy, and embodiment evidence.' },
      { label: 'Robot foundation models', href: '/robot-foundation-models', description: 'Compare model roles, training data, embodiments, access, tactile input, and evidence boundaries.' },
      { label: 'Robot world models', href: '/robot-world-models', description: 'How predictive models differ from policies and controllers.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Compare broad observation, action, embodiment, task, access, and license fields.' },
      { label: 'Robot teleoperation', href: '/robot-teleoperation', description: 'Trace human demonstrations into robot-learning data.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Map grasping, insertion, tool use, policies, and contact-rich evaluation.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Connect embodiment, whole-body control, hands, safety, and sensing.' },
      { label: 'Robot hands', href: '/robot-hands', description: 'Compare end effectors, actuation, sensing, and dexterous task evidence.' },
      { label: 'Robot safety', href: '/robot-safety', description: 'Keep learned behavior separate from system integration and safety validation.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How touch signals become representations, predictions, and robot responses.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'The distributed physical surface for measuring contact.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'The tactile-sensing child route for Physical AI.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'How touch contributes to contact-rich robot tasks.' },
      { label: 'Visuo-tactile systems', href: '/visuo-tactile', description: 'How vision and touch complement one another before and after contact.' },
    ],
    sources: [
      { label: 'Google DeepMind Gemini Robotics architecture', href: 'https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/' },
      { label: 'Google DeepMind RT-2 paper', href: 'https://arxiv.org/abs/2307.15818' },
      { label: 'Open X-Embodiment paper', href: 'https://arxiv.org/abs/2310.08864' },
      { label: 'NVIDIA GR00T N1 paper', href: 'https://arxiv.org/abs/2503.14734' },
      { label: 'Hugging Face LeRobot v0.6 release', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'T-Rex tactile-reactive dexterous manipulation paper', href: 'https://arxiv.org/abs/2606.17055' },
    ],
  },
  {
    path: '/robot-foundation-models',
    title: "Robot Foundation Models (2026): Comparison",
    description: "Compare robot foundation models by interfaces, checkpoints, data, access and evaluation conditions, with documented examples and tactile-evidence limits.",
    introduction: "Robot foundation model refers to a broadly pretrained model intended for adaptation across robot tasks or embodiments. A robot foundation model can support perception, planning or action, but these roles are not interchangeable. Compare training data, robot compatibility, released artifacts and evaluation limits before deciding whether a system can run on your hardware.",
    h1: "Robot Foundation Models: What Each One Can Do",
    kicker: 'Source-reviewed model directory',
    intent: 'Technical guide and structured directory for robot foundation models, generalist robot models, robot AI models, multi-embodiment transfer, and evaluation evidence.',
    published: '2026-08-21',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: added model/API/framework entry points and protocol-comparison limits. Preserved the dated REKI checkpoint review; no installation, API call, benchmark reproduction or robot test.",
    priority: 0.9,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: [
      'robot foundation models',
      'foundation model robotics',
      'robot AI models',
      'generalist robot model',
      'multi-embodiment robot model',
      'robot VLA model',
      'embodied AI model',
      'robot world model',
      'tactile foundation model',
    ],
    quickAnswer: [
      'A robot foundation model is a broadly pretrained model intended to be adapted or reused across multiple robot tasks, environments, or embodiments. The label is an architectural and training claim, not proof of general-purpose robot capability.',
      'Robot AI systems contain different model roles. A VLM or embodied-reasoning model may interpret and plan, a VLA or policy may produce actions, and a world model may predict consequences. These roles can be combined but should not be treated as synonyms.',
      'Compare models by their inputs, action interface, training mixture, robot embodiments, access terms, real-robot evaluation, and evidence limitations. RoboSkin.ai also records whether tactile input is documented, absent, or unclear.',
    ],
    sections: [
      {
        heading: 'What qualifies as a robot foundation model?',
        body: [
          'The term usually describes a model pretrained on sufficiently broad data to support adaptation across more than one narrowly fixed task. Breadth can come from multiple tasks, robot bodies, environments, sensor streams, language supervision, web data, simulation, or combinations of those sources.',
          'There is no single universally accepted threshold for the label. A provider may call a model foundational while releasing limited training details or evaluation scope. RoboSkin.ai therefore records the claimed role separately from the evidence that readers can inspect.',
        ],
        bullets: [
          'Identify the base architecture and whether the released artifact is a VLM, VLA, policy, world model, representation, or orchestration model.',
          'Record how many embodiments and action spaces appear in training and evaluation without assuming that training diversity guarantees transfer.',
          'Separate an open paper, open code, downloadable weights, reusable data, API access, and private preview; they are different availability states.',
          'Keep provider-reported evaluations and independent reproductions distinct.',
        ],
      },
      {
        heading: 'Model roles in the robot AI stack',
        body: [
          'Robot foundation-model discussions often collapse several components into one list. A useful comparison starts by identifying what each artifact consumes and what it actually produces.',
        ],
        table: {
          headers: ['Model role', 'Typical inputs', 'Typical output', 'Key evaluation question'],
          rows: [
            ['Vision-language model', 'Images, video, text, and sometimes robot state.', 'Text, semantic representation, answer, or high-level decision.', 'Does the result remain grounded in the robot, scene, and task rather than only a language benchmark?'],
            ['Embodied-reasoning model', 'Multimodal observations, instructions, history, and tools.', 'Plan, subgoal, state estimate, code, or tool call.', 'Can a documented downstream policy and controller execute the proposal and detect failure?'],
            ['Vision-language-action model', 'Images or video, language, robot state, and action history.', 'Discrete or continuous robot actions or action chunks.', 'Which action space, robot bodies, task splits, interventions, and real-robot trials were tested?'],
            ['Robot policy', 'Observation, state, history, and goal.', 'Action for the robot or controller.', 'Is it generalist, task-specific, learned, classical, or a hybrid, and what transfer is demonstrated?'],
            ['World model', 'State or observation plus a candidate action or context.', 'Predicted future state, observation, reward, contact, or trajectory.', 'Does using the prediction improve planning or policy performance on a physical robot?'],
            ['Tactile model', 'Taxels, force, vibration, tactile images, or synchronized visual-touch data.', 'Contact representation, property estimate, prediction, or corrective action.', 'Does it transfer across sensors, tasks, objects, and robot bodies under a controlled protocol?'],
          ],
        },
      },
      {
        "id": "model-evaluation-entry-points",
        "heading": "Choose an evaluation entry point, not just a model name",
        "body": [
          "A library, an accessible reasoning API and downloadable policy weights are different starting points. Compare the artifact you can actually evaluate, the information it consumes, what it returns and the evidence required at the next interface. The following examples are documentation reviews, not compatibility tests or a ranking."
        ],
        "table": {
          "headers": [
            "Entry point",
            "Documented interface",
            "Decision before evaluation"
          ],
          "rows": [
            [
              "Gemini Robotics ER 2",
              "Multimodal context to text; an application can use the reasoning with tools and a downstream policy",
              "Separate API access from VLA weight access, and evaluate interpretation and execution independently"
            ],
            [
              "LeRobot v0.6.0",
              "Framework interfaces for selected policies, environments, recording and correction",
              "Pin the framework, checkpoint, adapters and recording mode; a saved correction is not a full autonomous trial"
            ],
            [
              "REKI LIBERO checkpoint",
              "Dataset-specific images/state to actions, with history and adapter conventions",
              "Retain the checkpoint, normalization, image orientation, reset and simulation protocol; do not infer another robot interface from array length"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Make the claimed comparison reproducible",
            "body": [
              "The existing REKI record below is retained as an October 17 checkpoint review. The November 4 recheck of its pinned evaluation document adds an important comparison boundary: RoboTwin evaluation uses 20 episodes per task, while that document says the benchmark leaderboard uses 100. A shared benchmark name therefore does not establish a matched protocol. Its RoboCasa evaluation also identifies the 50 target tasks in pretraining kitchens; this is not evidence of transfer to arbitrary unseen kitchens.",
              "A proposed handoff should record artifact revision, observation keys and units, action convention, normalization, reset/cadence, environment split, attempt count, assistance and outcome definition. Mark each item as documented, measured in the actual evaluation, or unresolved. Do not turn a documented default into measured performance."
            ]
          },
          {
            "heading": "Keep integration readiness and contact evidence separate",
            "body": [
              "For a contact task, locate the measured feedback path rather than inferring it from the presence of a hand or a tactile sensor. Ask whether touch enters the policy, a separate corrective controller, evaluation only, or none of them. Then distinguish model prediction time, executed action horizon and low-level feedback rate. None of those numbers alone describes detection-to-response behavior.",
              "Licensing and access are separate entries in the handoff. The REKI code and weights have different terms; a LeRobot integration does not replace the model-specific license; an API offering does not imply downloadable weights. Use the linked source boundaries before allocating an experiment, and a separate application review before physical operation."
            ]
          }
        ],
        "links": [
          {
            "label": "Gemini Robotics 2: model outputs and evaluation apparatus",
            "href": "/news/gemini-robotics-2-whole-body-vla-dexterity-2026"
          },
          {
            "label": "LeRobot v0.6: corrections, attempts and compatibility",
            "href": "/news/lerobot-v060-world-models-vla-evaluation-2026"
          },
          {
            "label": "Pinned REKI evaluation protocol",
            "href": "https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/docs/evaluation.md"
          },
          {
            "label": "Measured and predicted tactile evidence",
            "href": "/tactile-ai#contact-evidence-chain"
          },
          {
            "label": "Scope a source-review brief",
            "href": "/research-services"
          }
        ]
      },
      {
        heading: 'Data, embodiment, and transfer are separate claims',
        body: [
          'Robot models learn from heterogeneous mixtures that can include web vision-language data, human video, teleoperated demonstrations, autonomous rollouts, simulation, synthetic trajectories, robot state, and tactile data. Each source contributes different information and different biases.',
          'Multi-embodiment training means that more than one robot body appears in the data. It does not automatically prove zero-shot control on an unseen robot. A transfer claim should state what was frozen, fine-tuned, adapted, remapped, or collected on the target platform.',
        ],
        bullets: [
          'Training data: source, scale, licensing, curation, task coverage, and robot distribution.',
          'Observation contract: cameras, language, proprioception, touch, history length, and calibration.',
          'Action contract: joints, end-effector poses, action chunks, torques, gripper state, or tool calls.',
          'Transfer contract: target robot, adaptation examples, fine-tuning method, and held-out conditions.',
          'Evaluation contract: trials, resets, intervention policy, success criteria, failures, timing, and damage.',
        ],
      },
      {
        heading: 'How to read the RoboSkin.ai model directory',
        body: [
          'The directory below is a source-reviewed comparison, not a leaderboard. It intentionally includes different model roles so readers can see where a model sits in the AI-to-robot loop, but it does not rank unlike tasks or reuse provider scores as a universal benchmark.',
          'Unknown facts remain unknown. When weights, licenses, training mixtures, sensor inputs, or independent tests cannot be verified, the record states that boundary instead of inferring it from a product announcement or demonstration video.',
        ],
      },
      {
        id: 'reki-checkpoint-readiness',
        heading: 'REKI: checkpoint choice and evaluation readiness',
        body: [
          'Kyutai lists REKI on October 16, 2026; arXiv v1 was submitted on October 15 at 16:34:06 UTC. REKI is a 2.4B vision-language-action model with recent-history register memory. This October 17 documentation review concerns the released LIBERO checkpoint and its integration boundaries. RoboSkin.ai has not downloaded weights, installed the environment, reproduced a benchmark or tested robot safety.',
          'Choose kyutai/reki-2b for further finetuning; kyutai/reki-2b-libero is the Franka Panda simulation checkpoint for LIBERO and LIBERO-Plus. Other released checkpoints target different benchmarks and embodiments. The LIBERO card reports 97.6% over four suites of ten tasks with fifty episodes per task, and 90.4% over 10,030 LIBERO-Plus perturbed episodes. These are author-reported simulation results. The card explicitly states no real-robot or safety evaluation for this checkpoint; they are not tactile capability or deployment-readiness evidence.',
          'The pinned repository requires Linux x86-64, an NVIDIA GPU with CUDA 12 and pixi; its environment supplies Python 3.12. Benchmark simulators have separate environments. No minimum VRAM is established here, and checkpoint size does not establish runtime memory requirements. Reset episode memory with policy.reset() at each episode start; retaining previous-episode registers changes the evaluation condition.',
          'Check the interface at the adapter boundary. The model card describes an eight-component observation state and seven-component action, while the evaluation documentation spells out transformed Euler coordinates, padding and gripper handling. These descriptions are not interchangeable arrays. Follow the released adapter and inference spec for the selected checkpoint rather than guessing a mapping from dimensions alone. The checklist below is a documentation map, not a tested configuration.',
          'Code and weights have separate terms: the repository code is MIT with identified Apache-2.0 portions; the weights are CC BY-NC-SA 4.0 and retain upstream model/data obligations. A public download is not blanket permission for commercial deployment. Although the paper abstract describes a full release, the inspected repository still says the pretraining code and data pipeline will arrive later. A published recipe is not the complete released pipeline.',
          'Preserve the real-robot server warning when assessing integration: the documented protocol unpickles client messages, so someone who can reach its port can execute code on that machine. Its default binding is loopback. Do not expose it publicly; the repository recommends a trusted network or SSH tunnel. We did not start this server. An application-specific control and safety review remains separate from code availability or simulation success.',
        ],
        table: {
          headers: ['Boundary', 'Documented detail', 'What to verify before an authorized evaluation'],
          rows: [
            ['Images', 'Agent-view and wrist-view cameras; LIBERO environment images are rotated 180 degrees to match the dataset.', 'Use the checkpoint camera keys and expected RGB orientation; retain the simulator/version settings.'],
            ['State and action', 'Card: state 8, action 7. Evaluation adapter: eef xyz, Euler xyz, zero padding and gripper_qpos[0]; action rotation is converted back to axis-angle.', 'Read the adapter conversion, normalization and controller scaling together; do not pass a raw simulator state solely because its length matches.'],
            ['Memory and cadence', 'LIBERO card: three-frame memory at one-second spacing, 10 Hz control and ten actions per chunk.', 'Clear memory for each episode and keep the documented predict/execute cadence.'],
            ['Benchmark boundary', 'LIBERO-Plus reports seven perturbation axes; its documented instruction-suffix issue is retained for comparability.', 'Record checkpoint, protocol, seeds and perturbation setting; do not compare a modified protocol as the same experiment.'],
          ],
        },
        links: [
          { label: 'REKI LIBERO model card and limitations', href: 'https://huggingface.co/kyutai/reki-2b-libero' },
          { label: 'Pinned REKI setup, release status and server warning', href: 'https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/README.md' },
          { label: 'Pinned evaluation protocol and adapter rules', href: 'https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/docs/evaluation.md' },
          { label: 'Compare VLA interfaces and evidence', href: '/robot-vla-models' },
          { label: 'Separate robot safety evidence', href: '/robot-safety' },
          { label: 'Request a scoped source-research brief', href: '/contact' },
        ],
      },
      {
        heading: 'Where touch fits in robot foundation models',
        body: [
          'Most broadly discussed robot models are organized around vision, language, and robot state. Touch can enter as an additional observation, a learned tactile representation, a predicted contact state, a reward or success signal, or a faster corrective policy after physical contact begins.',
          'A model should only be marked as tactile when its documented input or architecture actually uses touch, force, pressure, contact, or a tactile representation. Mounting a tactile sensor on the same robot is not enough if the model does not consume that signal.',
        ],
      },
    ],
    faqs: [
      { question: 'Does a robot-model API provide motor-control weights?', answer: 'Not necessarily. An embodied-reasoning API can return text or tool-oriented reasoning while motor actions require a separate policy and controller. Verify the selected artifact and output contract; API access and downloadable VLA weights are different access states.' },
      {
        question: 'What is a robot foundation model?',
        answer:
          'It is a broadly pretrained model intended for reuse or adaptation across multiple robot tasks, environments, or embodiments. The term does not by itself prove generalization, safe deployment, or access to weights and training data.',
      },
      {
        question: 'Are all robot foundation models VLA models?',
        answer:
          'No. A robot foundation-model ecosystem can include VLMs, embodied-reasoning models, VLA policies, world models, reward models, and tactile representations. A VLA specifically produces robot actions from multimodal context.',
      },
      {
        question: 'What makes a robot model generalist?',
        answer:
          'Generalist is a claim about breadth across tasks, objects, environments, instructions, or robot embodiments. It should be evaluated against explicit held-out conditions rather than inferred from model size or dataset scale.',
      },
      {
        question: 'Does open source mean a robot model is fully reproducible?',
        answer:
          'No. Code, weights, datasets, hardware, licenses, calibration, action mappings, and evaluation protocols can have different access states. Reproduction requires enough of the complete system, not only a public repository.',
      },
      {
        question: 'How does tactile input change a robot AI model?',
        answer:
          'Tactile input can add local contact evidence such as pressure, force, slip, vibration, or deformation. It may support representation learning, contact prediction, policy correction, or evaluation, but each use must be verified from the model interface and experiment.',
      },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place foundation models inside the full perception, reasoning, policy, control, and feedback loop.' },
      { label: 'Robot platforms and embodiments', href: '/robots', description: 'Trace exact, family-level, and unnamed hardware to evaluated-on, trained-across, or demonstrated-on evidence.' },
      { label: 'Robot AI research organizations', href: '/organizations', description: 'Trace verified developers and source-listed contributor affiliations to official identity and model evidence.' },
      { label: 'VLA robotics: models and action interfaces', href: '/robot-vla-models', description: 'Focus specifically on vision-language-action interfaces and evaluation.' },
      { label: 'Robot world models', href: '/robot-world-models', description: 'Separate future prediction from action selection and control.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Trace demonstrations, reinforcement, correction, transfer, and deployment.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Compare broad robot observations, actions, embodiments, access, and license evidence.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Review touch representations, world models, policies, and transfer evidence.' },
      { label: 'Physical AI', href: '/physical-ai', description: 'Connect models to embodiment, control, safety, and physical feedback.' },
    ],
    sources: [
      {"label": "Gemini Robotics ER 2: inputs, text output and access", "href": "https://deepmind.google/models/model-cards/gemini-robotics-er-2/"},
      {"label": "LeRobot v0.6.0 release: integrations and version boundary", "href": "https://huggingface.co/blog/lerobot-release-v060"},
      {"label": "REKI pinned evaluation protocols and comparison boundaries", "href": "https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/docs/evaluation.md"},
      { label: 'Kyutai release listing: REKI, October 16, 2026', href: 'https://kyutai.org/blog/' },
      { label: 'REKI preprint and submission history', href: 'https://arxiv.org/abs/2610.22178' },
      { label: 'REKI LIBERO checkpoint model card', href: 'https://huggingface.co/kyutai/reki-2b-libero' },
      { label: 'REKI code license at inspected revision', href: 'https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/LICENSE' },
      { label: 'REKI third-party code notices at inspected revision', href: 'https://github.com/kyutai-labs/reki/blob/12dd1e24acfc01c817e03ecd43f37cc5f9f6b2d1/NOTICE' },
      { label: 'Open X-Embodiment and RT-X paper', href: 'https://arxiv.org/abs/2310.08864' },
      { label: 'OpenVLA paper', href: 'https://arxiv.org/abs/2406.09246' },
      { label: 'Octo paper', href: 'https://arxiv.org/abs/2405.12213' },
      { label: 'NVIDIA Isaac GR00T N1 paper', href: 'https://arxiv.org/abs/2503.14734' },
      { label: 'Sparsh tactile representation paper', href: 'https://arxiv.org/abs/2410.24090' },
    ],
  },
  {
    revisionNote: "November 4, 2026: reviewed system definitions and added an installation evidence record. Source-specific research and original anchors retained; no new hardware test.",
    path: '/robot-skin',
    title: "Robot Skin: Materials, Sensors, Vendors",
    description: "Understand robot skin as an installed sensing system: coverage, readout, calibration, replacement and supplier evidence, with research examples.",
    introduction: "Robot skin is the engineered, sensor-bearing covering on a physical humanoid or robotic arm, not a game cosmetic. Robot skin combines compliant materials, embedded sensing, signal processing and a connection to robot control. Compare surface coverage, measurable contact signals, mounting requirements and vendor documentation before selecting a system.",
    h1: "Robot Skin for Humanoid Robots: Materials, Sensing and Vendors",
    kicker: 'Core concept',
    intent: 'Definition and category overview for readers searching robot skin, robotic skin, or what is robot skin.',
    updated: "2026-11-04",
    priority: 0.88,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'technology',
    keywords: ['robot skin', 'robotic skin', 'what is robot skin', 'robot skin technology', 'tactile sensing surface'],
    startHere: {
      heading: "Start exploring robot skin",
      links: [
        { label: "Compare tactile sensors", href: "/sensors", description: "Compare sensing principles, signal output and integration requirements." },
        { label: "DIGIT tactile sensor", href: "/sensors/digit", description: "Inspect the original sensor specifications, Python interface and limits." },
        { label: "Research evidence index", href: "/research-index", description: "Check primary sources, evidence classes and limitations." },
      ],
    },
    quickAnswer: [
      'Robot skin is a sensing surface installed on a robot. Depending on its architecture and calibration, it may provide contact, pressure, shear or slip-related information; no single modality list applies to every skin.',
      'A useful robot skin system is not only a soft cover. It includes sensor materials, signal conditioning, data handling, robot middleware, and control logic that can use touch information.',
      'The term overlaps with e-skin and tactile sensors, but robot skin is usually discussed in the context of robots that need distributed contact awareness.',
    ],
    sections: [
      {
        "id": "installed-skin-record",
        "heading": "Specify the installed skin, not just the sensing material",
        "body": [
          "A useful supplier or lab handoff identifies the complete installed assembly. The same sensing material can behave differently after a change in its thickness, support, electrode or magnet placement, cover, cable route or inference model. Record the configuration that produced the evidence before deciding which results apply to your robot.",
          "The original DIGIT paper describes a modular optical fingertip with a replaceable elastomer; the ReSkin work separates the magnetic interface from the electronics. These designs make replacement practical, but they do not make every replacement equivalent. The hydrogel hand study adds a different case: selected electrical configurations depend on a particular continuous surface and electrode arrangement. Those are distinct service and calibration problems."
        ],
        "table": {
          "headers": [
            "Record",
            "Concrete information",
            "Decision it supports"
          ],
          "rows": [
            [
              "Assembly identity",
              "Sensor revision, surface material, cover, mounting support and connector route",
              "Whether a specification belongs to the installed device"
            ],
            [
              "Coverage and access",
              "Contact zones, joints, seams, exclusions and reachable maintenance points",
              "Which task contacts are observed and which remain blind"
            ],
            [
              "Measurement chain",
              "Raw output, calibration/model revision, units and timestamps",
              "Whether the controller receives a measurement, an estimate or only an image"
            ],
            [
              "Replacement boundary",
              "What changes when the surface or module is replaced",
              "Which baseline, reference and task checks must be repeated"
            ],
            [
              "Evidence status",
              "Dated manufacturer specification, author experiment or local measurement",
              "What is documented versus established on the target robot"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A replacement example without invented performance data",
            "body": [
              "Suppose an optical pad is replaced and the unloaded image changes. Preserve the old and new surface identifiers, mounting state, camera settings and reference observations. First determine whether acquisition changed; then evaluate the calibrated estimate; only then compare the task. A working camera stream does not establish that a prior force model still applies. This is an illustrative diagnostic sequence, not a test we performed.",
              "Cost follows this assembly boundary too. A sensor-only fabrication estimate omits acquisition electronics, fixtures, replacement stock and engineering time. Use dated quotes and your actual integration plan; the category name does not establish a comparable purchase price."
            ]
          }
        ],
        "links": [
          {
            "label": "Optical surface replacement and diagnosis",
            "href": "/guides/optical-tactile-sensor-maintenance"
          },
          {
            "label": "ReSkin calibration and replacement evidence",
            "href": "/sensors/reskin"
          },
          {
            "label": "Hydrogel skin: contact and acquisition limits",
            "href": "/research/single-material-soft-robotic-skin-2025"
          },
          {
            "label": "Compare dated sensor cost categories",
            "href": "/sensors#tactile-sensor-cost"
          },
          {
            "label": "Scope an integration evidence review",
            "href": "/research-services"
          }
        ]
      },
      {
        heading: 'What robot skin measures',
        body: [
          'Robot skin can measure contact location, pressure distribution, shear, slip, temperature, damage events, or other surface interactions depending on the sensor architecture. The exact signal matters more than the label.',
          'A fingertip skin for dexterous manipulation may need high-resolution force and slip information. A body surface for human-robot interaction may need broader coverage, lower resolution, and reliable contact-event detection.',
        ],
        bullets: [
          'Contact events across fingertips, palms, grippers, arms, and curved covers',
          'Pressure or force patterns rather than a single yes-or-no touch signal',
          'Slip, shear, vibration, or texture signals when manipulation requires them',
          'Timestamped data that can be logged, replayed, and used by controllers',
        ],
      },
      {
        heading: 'How robot skin fits the tactile AI stack',
        body: [
          'Robot skin becomes more useful when it is part of a tactile AI stack. The surface gathers signals, electronics condition those signals, software organizes them into robot-ready data, and control systems use the result for grasping, safety, or evaluation.',
          'Material properties alone do not establish an operational system. Calibration, mounting, latency, durability and software interfaces determine which robot behaviors the skin can support.',
        ],
      },
      {
        heading: 'Robot skin sensor taxonomy',
        body: [
          'A practical robot skin taxonomy should classify a surface by modality, coverage, geometry, durability, and data interface before comparing sensitivity claims. Those dimensions tell readers whether a sensor belongs on a fingertip, palm, gripper pad, arm cover, soft robot, or full humanoid surface.',
          'The taxonomy also separates materials research from robot integration. A flexible e-skin sample, optical tactile pad, pressure matrix, or multimodal skin can all be relevant, but the useful category depends on how the signal survives mounting and reaches robot software.',
        ],
        bullets: [
          'Modality: pressure, shear, slip, strain, vibration, temperature, proximity, or multimodal contact',
          'Coverage: fingertip, full hand, gripper pad, arm surface, soft body, or large-area tactile skin',
          'Geometry and durability: flat sample, curved surface, jointed segment, replaceable layer, or wear-prone cover',
          'Data interface: analog readout, calibrated map, timestamped stream, middleware topic, or controller feature',
        ],
      },
      {
        id: 'robot-skin-types',
        heading: 'Types of robot skin: compare the signal, not only the material',
        body: [
          'A soft contact surface can use very different sensing mechanisms. The examples below show how a physical interaction becomes an observation; they are not a ranking of accuracy, durability or readiness. A compact fingertip and a distributed hand surface also solve different coverage problems.',
          'DIGIT is a vision-based tactile sensor, ReSkin separates a replaceable magnetic interface from the sensing electronics, and Cambridge’s single-material skin uses electrical impedance measurements and learned interpretation. The linked original sources establish these mechanisms; selecting and validating an installation remains a separate engineering task.',
        ],
        table: {
          headers: ['Sensing route', 'What is observed', 'Example and coverage context', 'What to check for your task'],
          rows: [
            ['Optical tactile sensing', 'A camera observes changes in the deformable contact surface.', 'Original DIGIT: a compact sensor designed for in-hand manipulation.', 'Mounting space, illumination and gel condition; verify the calibration used to infer depth or force.'],
            ['Magnetic tactile skin', 'Magnetic-field changes caused by deformation of a magnetic interface.', 'ReSkin: replaceable soft interfaces with separate electronics.', 'Skin placement, magnetic environment and response changes after replacement; validate the response model.'],
            ['Conductive continuous skin', 'Electrical measurements across a soft conductive material.', 'Cambridge/UCL single-layer skin: a hand-shaped research prototype using electrical impedance tomography.', 'Electrode layout and training conditions; separate contact interpretation from a calibrated physical quantity.'],
            ['Capacitive textile skin', 'Capacitance changes associated with the sensing structure.', 'The linked twisted-yarn preprint compares layer configurations in a small research prototype.', 'Pressure and proximity requirements, mounting and coverage; prototype results do not establish whole-body performance.'],
          ],
        },
        links: [
          { label: 'Compare GelSight Mini and original DIGIT integration choices', href: '/guides/gelsight-vs-digit' },
          { label: 'Inspect ReSkin acquisition and calibration limits', href: '/sensors/reskin' },
          { label: 'Choose sensor requirements by robot task', href: '/sensors#task-selection' },
        ],
      },
      {
        id: 'robot-skin-integration',
        heading: 'How robot skin works: from contact to usable feedback',
        body: [
          'Start with the quantity the task needs: a contact event, location, calibrated force estimate or a prediction such as slip risk. These are different outputs. A raw image, resistance or magnetic reading does not become a force measurement simply because software displays a number.',
          'Use the following sequence as a planning checklist. It is an editorial workflow, not a hardware test result or a safety certification procedure. Keep the evidence for each stage with the data so another researcher can see which parts were actually checked.',
        ],
        bullets: [
          'Define the task and contact zones, then record the sensor version, mounting geometry and replaceable surface.',
          'Capture raw readings with timestamps and validity flags; identify missing samples and the coordinate frame.',
          'Record calibration inputs, reference measurements and the range of conditions actually checked.',
          'Align touch, robot state and action timestamps; measure observed delays rather than assuming the requested sample rate was achieved.',
          'Evaluate the task with a stated baseline, independent trials and failure counts; keep inferred contact state separate from the executed robot response.',
        ],
        links: [
          { label: 'Download and use the tactile experiment worksheet', href: '/tactile-ai#experiment-worksheet' },
          { label: 'Work through sensor calibration', href: '/guides/tactile-sensor-calibration' },
          { label: 'Inspect the ROS 2 tactile integration guide and its validation status', href: '/guides/ros2-tactile-sensing' },
        ],
      },
      {
        heading: 'Where robot skin is used',
        body: [
          'Robot skin appears across humanoid robot hands, robotic grippers, e-skin research, flexible tactile sensors, prosthetics, and Physical AI. These areas overlap, but they raise different engineering questions.',
          'RoboSkin.ai separates definitions, applications, technologies, comparisons, and research so readers can move directly to the level of detail they need.',
        ],
      },
      {
        heading: 'Latest evidence: textile architecture changes the sensing tradeoff',
        body: [
          'The August 2026 twisted-yarn preprint provides a dated example of system trade-offs; it is not a claim to be the latest available research. Its comparison of one-, two-, and four-layer capacitive sensors shows why robot skin must be specified as a system. Increasing yarn-layer overlap improved the reported pressure sensitivity and tensile behavior, but proximity range decreased from 60 mm for one layer to 40 mm for four layers.',
          'The result is not evidence for one universally superior geometry. It separates two task requirements: early approach detection before contact and stronger measurement after contact. The source is a small 4 × 4 research prototype, so whole-body scaling, abrasion, manufacturing yield, and field lifetime remain open questions.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is robot skin the same as e-skin?',
        answer:
          'Not exactly. E-skin means electronic skin, often a flexible sensor layer. Robot skin usually means e-skin or tactile sensing used on a robot surface with robot-specific constraints.',
      },
      {
        question: 'Does robot skin replace vision?',
        answer:
          'No. Vision helps a robot see a scene before contact. Robot skin helps detect what happens at the contact surface after the robot touches an object or person.',
      },
      {
        question: 'What makes robot skin difficult?',
        answer:
          'The hard parts are flexible mounting, durability, wiring, calibration, signal quality, data rate, and connecting touch data to robot control or evaluation workflows.',
      },
    ],
    relatedLinks: [
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How touch signals become useful robot behavior.' },
      { label: 'Physical AI', href: '/physical-ai', description: 'Place robot skin inside the broader physical perception, action, and feedback system.' },
      { label: 'E-skin', href: '/e-skin', description: 'How electronic skin overlaps with robot skin.' },
      { label: 'Robot skin vs tactile sensor', href: '/guides/robot-skin-vs-tactile-sensor', description: 'Clarify the system-versus-component distinction.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'How robot skin applies to dexterous hands and grasping.' },
      { label: 'Soft robotic skin', href: '/applications/soft-robotic-skin', description: 'Flexible robot skin for soft and curved surfaces.' },
      { label: 'Robot skin vs e-skin', href: '/guides/robot-skin-vs-e-skin', description: 'A comparison page for overlapping terms.' },
      { label: 'Robot skin papers', href: '/research/robot-skin-papers', description: 'Research routes and source-backed briefs.' },
      { label: 'EU FP7 ROBOSKIN project', href: '/research/eu-roboskin-project', description: 'Historical project identity, funding record, partners, and source boundaries.' },
      { label: 'Twisted-yarn textile robot skin', href: '/news/twisted-yarn-textile-capacitive-robot-skin-2026', description: 'August 2026 pressure, proximity, durability, and robot-integration evidence.' },
    ],
    sources: [
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
      { label: 'University of Cambridge single-material robotic skin report', href: 'https://www.cam.ac.uk/stories/robotic-skin' },
      { label: 'Original DIGIT paper: vision-based tactile sensor', href: 'https://arxiv.org/abs/2005.14679v1' },
      { label: 'Original ReSkin paper: magnetic sensing and replaceable skin', href: 'https://arxiv.org/abs/2111.00071v2' },
      { label: 'Nature Communications GenForce article', href: 'https://www.nature.com/articles/s41467-026-68753-1' },
      { label: 'Twisted-yarn textile capacitive robotic-skin preprint', href: 'https://arxiv.org/abs/2608.14406' },
    ],
  },
  {
    revisionNote: "November 4, 2026: reviewed this overview and added source-specific boundaries for measurement, simulation, representation learning and executed feedback. Original worksheets and previously reviewed research retain their dates; no new hardware experiment is claimed.",
    path: '/tactile-ai',
    title: "Tactile AI: From Sensor Signal to Policy",
    description: "Plan a first tactile AI robot experiment: compare sensors, slip detection, matched baselines, synchronized data, world models and VLA evidence.",
    introduction: "Tactile AI is the use of learning and inference to turn contact signals into robot perception, representations or actions. Tactile AI connects a sensor and calibrated data pipeline to an encoder, policy and evaluation protocol. Its value depends on whether measured touch improves a defined task under comparable conditions.",
    h1: "Tactile AI Explained: From Sensor Signal to Learned Policy",
    kicker: "Sensing, inference and evidence",
    intent: 'Definition and system map for tactile AI, touch data, Physical AI tactile feedback, and robot control queries.',
    updated: "2026-12-04",
    priority: 0.95,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'resources',
    keywords: ['tactile AI', 'tactile intelligence', 'tactile perception', 'tactile learning', 'touch intelligence', 'tactile representation learning', 'multimodal tactile AI', 'robot tactile sensing', 'tactile AI experiment', 'robot tactile manipulation experiment', 'tactile VLA ablation', 'tactile world model evaluation'],
    startHere: {
      heading: "Put tactile AI into practice",
      links: [
        { label: "Process tactile data with Python", href: "/guides/python-tactile-data-processing", description: "Run a synthetic CSV exercise without a sensor or robot." },
        { label: "Find tactile datasets", href: "/datasets", description: "Check tasks, sensors, access and dataset-specific reuse terms." },
        { label: "Compare tactile world models", href: "/guides/visuo-tactile-world-models-robot-manipulation", description: "See how five systems connect predicted touch to robot actions." },
      ],
    },
    quickAnswer: [
      'Tactile AI uses learning or inference to turn contact observations into representations, predictions or decisions; the surrounding sensing and control stack determines how those outputs can be used.',
      'It can support contact classification, slip response, manipulation and evaluation. Reliability or safer interaction must be demonstrated for the particular sensing and action pipeline.',
      'The phrase is broader than a single tactile sensor. It describes the full stack from contact surface to model, controller, benchmark, and feedback loop.',
      'For a first tactile AI experiment, test grasp stabilization under repeatable disturbances with an independent slip label, matched no-touch and simple threshold baselines, held-out objects, and physical success and latency measurements.' ,
    ],
    sections: [
{
  "heading": "Choose the integration point before comparing models",
  "body": [
    "Three recent studies make different engineering decisions: detect an event for a separate controller, learn joint actions directly from tactile history, or render contact into a visual policy. Choose the decision your robot needs to make before comparing reported accuracy or success. The linked reviews use the original v1 papers and retain the training, timing and hardware limits."
  ],
  "table": {
    "headers": [
      "Decision to improve",
      "Integration route",
      "Evidence needed before deployment"
    ],
    "rows": [
      [
        "Detect loss of grip",
        "SlipSense combines pressure and vibration, then triggers regrasp.",
        "Measure the delay distribution, false alarms and recovery failures separately."
      ],
      [
        "Continue contact-rich motion",
        "Touch2Trace predicts joint commands from tactile features and joint history.",
        "Match control rate, history duration, pretrained encoder and distance-based success thresholds."
      ],
      [
        "Use touch in an image-conditioned policy",
        "Visible Touch projects contact markers onto camera images.",
        "Validate geometry, signal normalization, policy training and complete-task success."
      ]
    ]
  },
  "links": [
    {
      "label": "SlipSense: detector labels, latency and recovery",
      "href": "/research/slipsense-multimodal-slip-detection-2026"
    },
    {
      "label": "Touch2Trace: policy timing and tactile history",
      "href": "/research/touch2trace-tactile-cable-tracing-2026"
    },
    {
      "label": "Visible Touch: contact projection and task failures",
      "href": "/research/visible-touch-contact-overlays-visuomotor-policies-2026"
    }
  ]
},
      {
        id: 'experiment-worksheet',
        heading: 'Download a tactile experiment worksheet',
        body: [
          'Use this blank CSV to turn a paper, sensor comparison or dataset choice into a documented experiment. It has separate columns for planned values, observed values and evidence, with links to the relevant RoboSkin calibration, data and evaluation guides. Open it in a spreadsheet and fill it with your own records.',
          'The worksheet is an editorial planning aid, version 2026-10-07. It contains no measured results, does not validate a robot or certify safety, and leaves unverified fields blank. Record not applicable with a reason where needed. Your completed sheet stays on your device; this download does not upload experiment data.',
        ],
        bullets: [
          'Before collection: define the task, sensor or dataset revision, permitted reuse and success criterion.',
          'Before training: document calibration, timestamps, missing observations and the unit held out for evaluation.',
          'After evaluation: record independent trials, failures, measured timing, baseline conditions and artifact locations.',
          'Keep source inspection, code execution, replay and physical robot testing as separate evidence stages.',
        ],
        links: [
          { label: 'Download the blank tactile experiment worksheet (CSV)', href: '/resources/tactile-experiment-worksheet.csv', download: true },
          { label: 'Plan a matched test of endpoint, peak-change and full-sequence touch inputs', href: `${tactileIclComparisonPage.path}#matched-reproduction-plan` },
          { label: 'Practice data-quality checks with the synthetic Python exercise', href: '/guides/python-tactile-data-processing' },
          { label: 'Compare reported experiments with their conditions attached', href: '/benchmarks#experiment-evidence' },
        ],
      },
      {
        heading: 'Start a tactile AI experiment with a measurable question',
        body: [
          'Choose one output before choosing a model: a contact classification, an estimated physical quantity, a predicted tactile observation, or a robot action. Specify how an independent reference or a repeated task will tell you whether that output is useful. A good first experiment can be small, provided its measurement and success criterion are explicit.',
          'For a hardware experiment, the DIGIT, GelSight Mini, and ReSkin guides document three different acquisition paths. For an experiment with existing data, the tactile dataset directory exposes the sensor, task, access, and split information to check before training. Use the experimental evidence module to see how a result changes meaning when its sample, comparator, or protocol changes.',
        ],
        table: {
          headers: ['Starting point', 'Direct observation', 'First validation task'],
          rows: [
            ['DIGIT optical fingertip', 'RGB frames from the documented Python interface.', 'Record the actual stream mode and unloaded gel appearance; validate any inferred depth or force against a separate reference.'],
            ['GelSight Mini optical sensor', 'Camera images; example software adds 3D reconstruction.', 'Preserve preprocessing, model and scale settings; check reconstruction on reference shapes and recheck after changing the gel.'],
            ['ReSkin magnetic skin', 'Magnetic channels and temperature readings from the magnetometers.', 'Keep skin placement and unloaded readings with the data; validate the calibration on the contacts and replacement skins you plan to use.'],
            ['An existing tactile dataset', 'The released observations and annotations, as described by its source.', 'Confirm downloadable files and reuse terms, then define a held-out split whose unit matches the transfer claim.'],
          ],
        },
        bullets: [
          'Keep raw measurements, calibrated quantities, model predictions, and controller actions distinguishable in the log.',
          'Record sensor identity, calibration state, timestamps, coordinate frame, robot state, action and task outcome.',
          'For a transfer claim, hold out the relevant objects, sessions, sensors or embodiments; random neighboring frames may share the same contact event.',
          'For a tactile-versus-vision comparison, keep the robot, tasks, controller budget and success criterion matched.',
          'Report the number of independent trials and failures with the metric. Count a subset once, and keep prediction error separate from task success.',
        ],
      },
      {
        "id": "first-tactile-ai-experiment",
        "heading": "How to build your first tactile AI robot manipulation experiment",
        "body": [
          "Start with a controlled grasp, lift and hold task, not a full foundation model. Ask whether touch detects impending slip early enough to improve grasp recovery without excessive gripping force. Predefine an observable success criterion, such as holding a non-fragile object for a specified interval after a repeatable disturbance, without a drop, human intervention or violation of application-specific force limits. Specify the permitted displacement and abort conditions before collecting data.",
          "Use a fixed gripper test rig or a suitable robot with a parallel gripper, at least one fingertip sensor, an external camera and independent object-motion tracking. Add a calibrated force reference if making a force claim; do not treat optical pixels or magnetic readings as Newtons. Use an appropriately guarded workspace, emergency stop, approved force and motion limits and a catch tray. A qualified operator must validate the fixture and safety procedures before any physical test. The protocol below is a proposed experiment, not RoboSkin.ai test results."
        ],
        "table": {
          "headers": [
            "Candidate sensing route",
            "Practical starting check",
            "What not to infer"
          ],
          "rows": [
            [
              "DIGIT",
              "Log native RGB frames, unloaded appearance and marker or deformation changes during a reference slip event.",
              "Depth, shear or absolute force without an appropriate estimator and calibration."
            ],
            [
              "GelSight Mini",
              "Compare marker motion and reconstruction against known reference geometry, then independently label object displacement.",
              "A reconstructed surface alone is not a calibrated force measurement or slip ground truth."
            ],
            [
              "ReSkin",
              "Log raw magnetic channels and skin placement, check drift and recalibrate after remounting or replacement.",
              "A transfer result on one skin does not guarantee calibration on all skins or contact geometries."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Collect a matched pilot",
            "body": [
              "Select multiple objects spanning mass, surface friction and compliance, with consistent fixtures and repeatable disturbances. For example, plan 15 training objects with 20 recorded episodes each, then reserve six different objects for a test with ten repetitions per condition. With five conditions that is 300 training episodes and 300 test attempts, excluding calibration, separate validation episodes and training repeats. These are illustrative planning quantities, not a statistically justified universal minimum. Use pilot variability and the independent object-level unit to plan a confirmatory sample.",
              "Keep object identities, sessions, disturbance settings, sensor revisions and episode boundaries intact. Split by held-out object or session before fitting preprocessing and models; adjacent frames are not independent test cases. Randomize or counterbalance condition order and record resets, dropped objects, missing observations, rejected attempts, interventions and the reasons for exclusions."
            ]
          },
          {
            "heading": "Log a synchronized episode",
            "body": [
              "Capture raw tactile observations, external camera frames, robot joint and end-effector state, gripper width, commanded and executed actions, independent motion and calibrated force where available. Store episode ID, object ID, sensor serial or revision, calibration ID, frame ID, units, acquisition timestamp, arrival timestamp, clock domain, validity mask and trial outcome. Keep raw observations distinct from estimated force, predicted slip and controller decisions.",
              "As a planning example, an external RGB stream might run at 30 frames per second, an optical tactile stream at its supported native mode, and force or state logging at 100 Hz if the device supports it. These are not measured or required rates; measure the actual data rate, exposure, buffering, missing samples, skew and end-to-end delay. ROS 2 message_filters can match message header timestamps using exact or approximate policies, but matching does not correct acquisition latency or clock drift. Preserve native timestamps, verify a shared time base with repeatable events and report alignment tolerance, drop counts and missing data rather than filling gaps silently."
            ]
          }
        ],
        "links": [
          {
            "label": "Download the existing blank experiment worksheet",
            "href": "/resources/tactile-experiment-worksheet.csv",
            "download": true
          },
          {
            "label": "Compare optical tactile sensors",
            "href": "/guides/gelsight-vs-digit"
          },
          {
            "label": "Slip detection and recovery guide",
            "href": "/guides/slip-detection-robot-hand"
          },
          {
            "label": "ROS 2 acquisition and timestamps",
            "href": "/guides/ros2-tactile-sensing"
          },
          {
            "label": "LeRobot episode format and checks",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "ROS 2 message_filters documentation",
            "href": "https://github.com/ros2/message_filters/blob/rolling/doc/index.rst"
          }
        ]
      },
      {
        "id": "tactile-experiment-baselines",
        "heading": "Compare tactile AI against matched baselines and ablations",
        "body": [
          "A stronger policy is not automatically evidence for touch. Use the same robot, object set, perturbation protocol, observation history, action interface, allowed motion and force, reset rules, training budget and success predicate wherever the comparison permits. Report any unavoidable differences. Use independent motion measurements to label slip, not the tactile detector being evaluated."
        ],
        "table": {
          "headers": [
            "Condition",
            "Inputs and decision",
            "What it tests"
          ],
          "rows": [
            [
              "A. Fixed grip",
              "Fixed permitted gripping setting with no learned correction.",
              "Classical reference."
            ],
            [
              "B. No-touch learned policy",
              "Vision and robot state with matched action interface.",
              "Learning without touch."
            ],
            [
              "C. Threshold feedback",
              "Vision, robot state and a calibrated tactile event threshold with bounded correction.",
              "Whether a simple tactile controller is sufficient."
            ],
            [
              "D. Learned feedback",
              "Same observations as C, with a trained temporal slip estimator or corrective policy.",
              "Added value of learning beyond the simple tactile baseline."
            ],
            [
              "E. Modality ablation",
              "Matched D architecture and evaluation protocol with tactile input disabled; preferably train a matched no-touch variant, and separately test missing or shuffled input offline.",
              "Whether the learned result depends on usable tactile information; corrupted-input stress tests are not the same as a matched retrained baseline."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Measure the complete action loop",
            "body": [
              "Report task successes and total attempts, per-object results, absolute percentage-point differences and uncertainty intervals that respect repeated trials within objects. Include drops, excess-force events, interventions, incomplete attempts, recovery duration, peak calibrated gripping force and time from independently labeled slip onset to observed corrective response. For slip detection, report precision, recall, F1, false alerts per trial or unit time and detection lead or lag. A model with good offline F1 may still be too slow to prevent a drop.",
              "Example pilot decision thresholds could be a 15 percentage-point improvement over the matched no-touch policy, a 30% relative reduction in drops when the baseline drop rate is nonzero, and no rise in peak force at equivalent task success. These are proposed targets, not measured outcomes or universal acceptance standards. Select thresholds with the operator and task constraints before evaluation, and use confidence intervals rather than treating a small sample as proof."
            ]
          },
          {
            "heading": "Progress only when the previous interface works",
            "body": [
              "Week 1: validate the hardware, calibration, logging and independent event labels on an approved fixture. Week 2: train and evaluate a small contact or slip detector against a threshold baseline, with object-level held-out data. Week 3: if the safety review and detector checks pass, test a bounded corrective controller in the same fixture and evaluate complete physical trials. Week 4: compare an action-conditioned predictor with the reactive controller, then consider language-conditioned action selection only if the new task requires it. This is a suggested sequence contingent on available hardware, safety review and observed performance, not a delivery promise."
            ]
          }
        ],
        "links": [
          {
            "label": "Compare published experiment evidence",
            "href": "/benchmarks#experiment-evidence"
          },
          {
            "label": "Tactile sensor calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Find usable tactile datasets and check access",
            "href": "/datasets"
          }
        ]
      },
      {
        "id": "world-model-vla-tactile-evidence",
        "heading": "How robot world models and vision-language-action models use touch",
        "body": [
          "An action-conditioned tactile world model predicts the consequence of a candidate action from current visual, tactile and robot-state observations. Start with interpretable targets such as future slip probability or object displacement, and evaluate the forecast at a fixed prediction horizon against held-out physical observations. Then ask whether planning with the predictor improves complete robot trials. Some world models predict subgoals rather than counterfactual actions; inspect the documented conditioning before using them as planners.",
          "A tactile-enhanced vision-language-action (VLA) model chooses or refines actions from task instructions and multimodal observations. Touch can enter as semantic evidence for a high-level decision, an input to a learned action policy, or feedback to a separate low-level controller. A practical Touch-to-Action architecture uses a nominal policy or plan plus a bounded contact correction, subject to independent controller limits. Compare the actual prediction, action and feedback interfaces, not model names. The studies below use different robots, outcomes and protocols; they are not a shared leaderboard."
        ],
        "table": {
          "headers": [
            "Study and version",
            "Author-reported evidence",
            "Interpretation and limit"
          ],
          "rows": [
            [
              "Visuo-Tactile World Models (arXiv:2602.06001v1, Feb 2026)",
              "The abstract reports 33% improvement on object permanence, 29% on motion-law compliance and up to 35% higher real-robot planning success; section 4.2 compares five tasks with five trials per task.",
              "Predictive touch can help action planning in this setup. The reported gains are author-defined improvements, not a universal percentage-point effect. Real-robot plans were executed open-loop; this does not establish fast reactive control."
            ],
            [
              "Tactile-VLA (arXiv:2507.09160v1, Jul 2025), Table 1",
              "USB: 5% for pi0-base, 0% for pi0-fast and 35% for Tactile-VLA. Charger: 40%, 25% and 90%, respectively.",
              "The compared system combines tactile fusion, reasoning and hybrid position-force control. The aggregate improvement does not isolate touch from the changed control architecture."
            ],
            [
              "VLA-Touch (arXiv:2507.17294v2, Jul 2025), Table 1",
              "Interpolant controller versus its no-touch variant: cup placement 10/20 vs 5/20, wiping 12/20 vs 7/20, peeling 10/20 vs 5/20. The base RDT comparison is 7/20, 5/20 and 6/20.",
              "The ablation is a more direct test of tactile feedback in that controller. These are specifically v2 manipulation-component evaluations, not full-system interleaved outcomes or the later RA-L revision. The official repository identifies the accepted 2026 RA-L paper; compare tables only within their own versions."
            ],
            [
              "ManiFeel (arXiv:2505.18472, May 2025)",
              "The study describes a simulation benchmark with real-world validation and varies tactile modality, representation and policy design.",
              "Tactile benefits depend on task and modality. A benchmark result does not establish deployment readiness or transfer across arbitrary sensors."
            ]
          ]
        },
        "links": [
          {
            "label": "VT-WM v1, section 4.2 and Figure 7",
            "href": "https://arxiv.org/html/2602.06001v1"
          },
          {
            "label": "Tactile-VLA v1, Tables 1 and 2",
            "href": "https://arxiv.org/html/2507.09160v1"
          },
          {
            "label": "VLA-Touch v2, Tables 1 and 2 and ablation",
            "href": "https://arxiv.org/html/2507.17294v2"
          },
          {
            "label": "VLA-Touch official code repository",
            "href": "https://github.com/clear-nus/vla-touch"
          },
          {
            "label": "ManiFeel paper",
            "href": "https://arxiv.org/abs/2505.18472"
          },
          {
            "label": "Compare robot world models",
            "href": "/robot-world-models"
          },
          {
            "label": "Compare VLA inputs and action interfaces",
            "href": "/robot-vla-models"
          },
          {
            "label": "Visuo-tactile world model research guide",
            "href": "/guides/visuo-tactile-world-models-robot-manipulation"
          }
        ],
        "subsections": [
          {
            "heading": "What would support a stronger claim?",
            "body": [
              "Test forecast calibration and error, then matched planning with and without tactile conditioning. For a VLA refinement claim, compare a tactile controller with its matched no-touch version and retain a classical controller baseline. Track command cadence, tactile observation age and actuator delay, and evaluate sensor dropouts offline before any authorized physical stress test. Report held-out objects, source-specific task definitions, all attempt counts and actual failures. None of these papers establishes universal tactile intelligence, safety certification or arbitrary cross-sensor generalization. RoboSkin.ai reviewed the linked paper versions and has not reproduced their experiments, run checkpoints or validated hardware for this guide."
            ]
          }
        ]
      },
      {
        "id": "contact-evidence-chain",
        "heading": "Trace the contact evidence before choosing a learning method",
        "body": [
          "A contact-related result may concern a human cue, a recorded demonstration, a simulated force, a learned embedding or an executed action. Each needs a different reference and evaluation unit. The following source-reviewed examples show where the measurement ends and an interpretation or command begins; their scores are not a shared leaderboard."
        ],
        "table": {
          "headers": [
            "Example",
            "Evidence entering the system",
            "Boundary to check"
          ],
          "rows": [
            [
              "RADMCS",
              "Camera distance becomes a thruster cue to a person",
              "Perception thresholds and supervised navigation outcomes are separate; this is haptic feedback, not a tactile-learning benchmark."
            ],
            [
              "TWINS",
              "Joint, pressure and proximity observations from an isomorphic wearable",
              "Record assistant cues and padding changes; joint correspondence does not guarantee equal contact mechanics."
            ],
            [
              "CRISP",
              "Geometry and numerical contact constraints produce simulated forces",
              "Different force distributions can sustain the same motion; a sensor forward model still needs physical validation."
            ],
            [
              "Tactile-JEPA",
              "Known taxel connectivity guides masked-embedding pretraining",
              "A reusable training recipe is not one sensor-independent checkpoint; offline action error is not task success."
            ],
            [
              "CableVLA",
              "Recent contact history gates a residual over committed actions",
              "A history threshold and a 30 Hz observation grid do not establish per-command feedback or a safety bound."
            ],
            [
              "TouchWorld",
              "Predicted subgoals condition actions; current touch refines a limited action subspace",
              "Keep cached-goal age, residual refresh and executed commands separate; chunk counts are not a measured control rate."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Keep the reference attached to the result",
            "body": [
              "For a proposed experiment, record signal origin, units, validity, sensor and calibration revision, observation time, inferred quantity, issued command and observed outcome. Include human cues, resets and failures. A synthetic contact label should remain marked synthetic after conversion to a sensor-shaped array; a measured channel should not silently become a calibrated force.",
              "Choose the metric at the receiving interface. Compare an embedding against its labeled task, a predictor against held-out observations, and a controller against complete physical trials. When a perception output drives an action, test both interfaces: a better offline score can still produce stale or poorly calibrated feedback. These are evaluation questions, not experiments executed for this overview."
            ]
          }
        ],
        "links": [
          {
            "label": "RADMCS: cue perception and supervised navigation",
            "href": "/news/radmcs-underwater-haptic-diver-guidance"
          },
          {
            "label": "TWINS: assistant cues and body-surface data",
            "href": "/news/twins-aist-body-surface-tactile-demonstrations-2026"
          },
          {
            "label": "CRISP: solver and sensor-model boundaries",
            "href": "/news/crisp-contact-simulation-geometry-solvers-release"
          },
          {
            "label": "Tactile-JEPA: topology and recipe transfer",
            "href": "/news/tactile-jepa-topology-aware-electronic-skin-pretraining"
          },
          {
            "label": "CableVLA: contact history and action execution",
            "href": "/news/cablevla-tactile-cable-routing-vla"
          },
          {
            "label": "TouchWorld: cached goals and feedback",
            "href": "/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026"
          }
        ]
      },
      {
        heading: 'The tactile AI stack',
        body: [
          'A tactile AI stack starts with a contact surface and ends with an action or measurement loop. Between those endpoints, the system needs sensing materials, electronics, timestamps, calibration, feature extraction, model inputs, and robot middleware.',
          'An offline tactile classifier or encoder can be a learning system without controlling a robot. Its evaluation should match that role; adding a controller creates a further interface that needs its own validation.',
        ],
        bullets: [
          'Skin materials and sensor arrays collect local contact signals',
          'Signal processing filters, calibrates, timestamps, and compresses data',
          'Edge AI or analytics can classify slip, contact type, or grasp confidence',
          'Robot control uses tactile features for grasping, safety, and manipulation',
        ],
      },
      {
        heading: 'Why tactile AI matters for humanoids',
        body: [
          'Humanoid robots and dexterous hands operate in contact-rich settings. Vision can guide the robot toward an object, but a hand often blocks the camera once grasping begins.',
          'Touch data can reveal whether an object is seated correctly, sliding, deforming, or being squeezed too hard. That information matters for household tasks, warehouse handling, prosthetics, assistive devices, and research platforms.',
          'Touch is not limited to the hand. Plantar pressure arrays can expose the support realized beneath a humanoid foot after touchdown, giving a locomotion policy spatial evidence about partial, asymmetric, compliant, or shifting contact.',
        ],
      },
      {
        heading: 'What to validate before claiming tactile AI',
        body: [
          'Tactile AI claims should be tied to measured tasks. A demo that classifies contact on a benchtop is different from a robot hand that adjusts grip during motion.',
          'Useful validation includes sensor drift, response time, synchronization with joint state, robustness after mounting, and whether the tactile signal improves a real robot behavior.',
        ],
      },
      {
        heading: 'Tactile sensing and tactile AI are different layers',
        body: [
          'Tactile sensing is the measurement layer. Tactile AI is the larger perception-and-action system that turns those measurements into a representation, prediction, decision, or controller input. Keeping the boundary clear prevents a sensitive sensor demo from being described as an intelligent robot system without task evidence.',
        ],
        table: {
          headers: ['Layer', 'Primary job', 'Typical output', 'Evidence question'],
          rows: [
            ['Robot skin or tactile sensor', 'Measure physical contact at a surface.', 'Pressure map, force vector, slip event, vibration, temperature, or tactile image.', 'What is directly measured, at what rate, geometry, calibration, and repeatability?'],
            ['Signal and representation', 'Condition, synchronize, map, and encode raw touch.', 'Calibrated frames, events, tokens, contact graphs, or learned embeddings.', 'Does the representation preserve the contact information required by the task?'],
            ['Tactile model', 'Infer properties, predict contact futures, or select actions.', 'Class, latent state, future tactile observation, subgoal, or policy action.', 'Does it transfer across held-out objects, tasks, sensors, or robot embodiments?'],
            ['Robot control and evaluation', 'Use touch to change behavior or verify an outcome.', 'Grip correction, trajectory change, recovery event, task result, or replayable log.', 'What improves over vision-only or no-touch baselines on the real robot?'],
          ],
        },
      },
      {
        heading: 'How tactile data becomes robot action',
        body: [
          'The operational chain is contact → sensing → calibrated and timestamped data → tactile representation → model inference → controller or policy → robot action → measured outcome. Each transition has a contract: units, coordinate frame, sampling rate, latency, uncertainty, and failure behavior.',
          'A robust system keeps measured values separate from inferred values. For example, a pressure array may measure taxel response while a model estimates slip risk; the controller then decides whether to increase grip, regrasp, slow the motion, or stop. Logging all three levels makes the result auditable.',
        ],
        bullets: [
          'Synchronize touch with vision, proprioception, commands, and task phase',
          'Register fingertips, palms, arms, or skin patches to robot coordinates',
          'Expose uncertainty and latency, not only a clean contact visualization',
          'Measure whether the tactile pathway changes manipulation or safety behavior',
        ],
      },
      {
        heading: 'Relationship with VLA models, world models, and Physical AI',
        body: [
          'A vision-language-action model can provide semantic task context and propose actions, while tactile feedback supplies local physical evidence after contact. A tactile or visuo-tactile world model predicts contact-related observations or states. Some accept candidate actions; others predict a subgoal from observations and task context. Inspect that conditioning before assuming counterfactual planning is supported. These roles can be combined, but a VLA label does not prove high-frequency touch control and a plausible world-model rollout does not prove safe execution.',
          'Physical AI is the broader embodied system: vision observes the scene, language represents goals and knowledge, proprioception describes the robot body, and touch grounds the interaction at the contact surface. Tactile AI is the part of that system responsible for interpreting and using touch.',
        ],
        links: [
          { label: 'Compare VLA inputs, code access and source-specific results', href: '/vla/models' },
          { label: 'Compare how tactile feedback enters VLA planning and control', href: '/robot-vla-models#tactile-vla-integration-index' },
        ],
      },
      {
        heading: 'Current tactile AI research landscape',
        body: [
          'The systems below solve different parts of the stack and should not be collapsed into one leaderboard. The source status and hardware contract matter as much as a reported metric.',
        ],
        table: {
          headers: ['Research asset', 'Tactile AI role', 'Primary evidence', 'Boundary'],
          rows: [
            ['Sparsh-X', 'Self-supervised multisensory touch representation across image, audio, motion, and pressure.', 'Approximately 1M Digit 360 interactions plus physical-property and manipulation evaluations.', 'A 2025 preprint tied to its sensor, data, downstream tasks, and baselines.'],
            ['HT-Bench / HandTouch', 'Full-hand tactile representation benchmark and vector-quantized visuo-tactile encoder.', '10M RGB frames, 7.8M tactile frames, 226 tasks, and four evaluation tracks.', 'A 2026 preprint; it does not claim a universal benchmark across every sensor or embodiment.'],
            ['UniVTAC', 'Simulation-pretrained, 512-dimensional ResNet-18 tactile representation supplied to downstream task policies.', '205,826 encoder-pretraining samples; eight simulated tasks; and a three-task physical study.', 'A 2026 preprint. The encoder is not a VLA or foundation model, and its pretraining samples, policy trajectories, public episodes, physical demonstrations, and evaluation rollouts are different units.'],
            ['TouchWorld', 'Predictive tactile subgoals plus fast reactive tactile correction around higher-level planning.', 'Six source-reported dexterous manipulation tasks in clean and perturbed settings.', 'A 2026 preprint; reported success remains protocol-specific.'],
            ['ADEPT', 'Fingertip TacMap representations fused into an embodiment-specific reinforcement-learning policy.', 'One matched Flexiv-Sharpa insertion condition reports 3/10 vision-only versus 8/10 visuo-tactile final success.', 'A 2026 preprint with ten trials per modality in this single tactile ablation; KUKA experiments are vision-only.'],
            ['Dream-Tac and FeelWorld', 'Dream-Tac jointly predicts actions and observations; FeelWorld uses action-conditioned contact/slip prediction for planning.', 'Source-specific prediction and robot-task experiments.', 'Their prediction and action-selection interfaces differ; neither establishes universal hardware transfer.'],
            ['Tac4Loco', 'Spatiotemporal plantar pressure representation for post-contact humanoid locomotion feedback.', 'Unitree G1 simulation and physical comparisons across rigid, inclined, partial, compliant, and granular support.', 'A 2026 preprint on one robot and bilateral FSR insole layout; the gravel result is qualitative.'],
            ['EmArm', 'Whole-arm skin, proprioception, perception, and contact-aware control in one sensorimotor loop.', 'Peer-reviewed whole-arm localization, intent, manipulation, and replanning demonstrations.', 'One integrated platform does not establish identical performance on all humanoid surfaces.'],
          ],
        },
      },
      {
        heading: 'Research entities, datasets, benchmarks, and robot platforms',
        body: [
          'RoboSkin.ai tracks entities through their public research assets instead of presenting a vendor ranking. This keeps company, laboratory, sensor, and robot relationships traceable to primary sources.',
        ],
        table: {
          headers: ['Institution or group', 'Public asset', 'Sensor or robot context', 'Why it belongs in the map'],
          rows: [
            ['FAIR at Meta, University of Washington, and Carnegie Mellon University', 'Sparsh-X', 'Digit 360; insertion and in-hand rotation research', 'Multisensory representation learning and downstream manipulation.'],
            ['TU Dresden, ScaDS.AI, and LASR Lab', 'RCT dataset and benchmark', 'Three DIGIT sensors on a robot collection rig', 'Contact-sequence and held-out-material evaluation.'],
            ['ShanghaiTech University and InstAdapt', 'TactiDex', 'Whole-hand tactile glove; bimanual Franka Inspire deployment', 'Human-to-robot tactile skill transfer and benchmark structure.'],
            ['OpenDriveLab research consortium', 'FreeTacMan', 'Wearable collection hardware; Piper and Franka interfaces', 'Scalable visuo-tactile demonstrations and policy-learning data.'],
            ['HKUST (Guangzhou), University of Hong Kong, and Nanyang Technological University', 'Tac4Loco', 'Unitree G1 with 60-element FSR insole per foot', 'Post-contact support topology and temporal load transfer for humanoid locomotion.'],
            ['ScaleLab at Shanghai Jiao Tong University and eight source-listed collaborators', 'UniVTAC', 'Simulated Franka Panda with GelSight Mini; physical Tianji Marvin with ViTai GF225', 'Connects tactile simulation, representation pretraining, benchmark tasks, and protocol-bounded physical transfer.'],
          ],
        },
      },
      {
        "heading": "From robotic tactile sensing to a usable learning signal",
        "body": [
          "Robotic tactile sensing supplies observations of contact; tactile AI depends on a defined representation, calibration target and data-quality contract. Keep raw image or sensor units separate from derived depth and force, and retain unknown values through preprocessing.",
          "Start with a sensor-specific calibration plan, practice missing-data checks in the synthetic Python exercise, then inspect episode and timestamp conventions before combining observations with robot actions. None of these data exercises establishes physical sensor accuracy."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          },
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          }
        ]
      },
      {
        heading: 'September research: learning from human and simulated touch',
        body: [
          'Two September 2026 preprints expose different data choices for tactile AI. DexTouch-WM transfers human glove observations into an action-conditioned robot world model using a shared tactile layout and motion retargeting. Bench2Dex provides a simulation pipeline for bimanual demonstrations, geometric tactile maps, and controlled policy evaluation.',
          'Keep their evidence separate: better predicted contact does not guarantee better policies trained on synthetic observations, and a simulated tactile image is not a physical force measurement. Our September 18 source reviews examine the result definitions, data contracts, and release status before connecting either project to a training workflow.',
        ],
        links: [
          { label: 'Human touch transfer in DexTouch-WM', href: '/research/dextouch-wm-human-touch-world-model-2026' },
          { label: 'Simulated tactile data and evaluation in Bench2Dex', href: '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026' },
          { label: 'Practice timestamp, validity, and tactile-array checks in Python', href: '/guides/python-tactile-data-processing' },
        ],
      },
    ],
    faqs: [
      { question: 'How should I plan a first tactile AI experiment for robot manipulation?', answer: 'Start with a controlled grasp, lift and hold task. Log synchronized tactile, vision, robot state and actions, independently label slip, and compare fixed grip, no-touch learning, threshold feedback and learned touch on held-out objects. Measure task success, force and recovery latency. Use the blank worksheet to keep proposed settings separate from observations.' },
      { question: 'How do world models and VLA models use tactile information?', answer: 'An action-conditioned world model predicts future contact or observations for candidate actions; a tactile-enhanced VLA or corrective controller uses measured touch to choose or refine actions. Read version-specific prediction, physical task and tactile-ablation results separately. An improved rollout does not prove closed-loop control or universal transfer.' },
      { question: 'Does a tactile prediction score prove robot control performance?', answer: 'No. A representation or prediction metric evaluates a particular output and reference. A robot policy additionally needs matched physical trials, timing, calibration and failure accounting; improved offline error is not a task-success or safety guarantee.' },
      {
        question: 'Is tactile AI only machine learning?',
        answer:
          'The learning or inference component is part of a larger engineered stack that includes sensing, calibration, processing and validation. A sensor or fixed data logger alone is not evidence of an AI capability.',
      },
      {
        question: 'How is tactile AI different from tactile sensing?',
        answer:
          'Tactile sensing measures touch. Tactile AI organizes and uses touch data so a robot can classify contact, adjust behavior, or evaluate a manipulation task.',
      },
      {
        question: 'What is the best first page to read after this?',
        answer:
          'For hardware acquisition, start with the DIGIT, GelSight Mini or ReSkin sensor guide. For model training, use the tactile dataset directory to check access and splits. For evaluation, inspect the experimental evidence module and its sources before comparing scores.',
      },
    ],
    relatedLinks: [
      { label: 'DIGIT acquisition guide', href: '/sensors/digit', description: 'Start from documented RGB capture, stream settings and calibration requirements.' },
      { label: 'GelSight Mini research workflow', href: '/sensors/gelsight-mini', description: 'Separate camera capture, 3D reconstruction and device calibration.' },
      { label: 'ReSkin magnetic sensing guide', href: '/sensors/reskin', description: 'Inspect magnetic channels, replaceable skin and calibration boundaries.' },
      { label: 'Experimental evidence and CSV', href: '/benchmarks#experiment-evidence', description: 'Compare reported results with their setup, samples, sources and limitations attached.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'The surface layer that collects contact signals.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Why contact data matters after vision is occluded.' },
      { label: 'Tactile feedback for Physical AI', href: '/guides/tactile-feedback-for-physical-ai', description: 'How tactile feedback loops support Physical AI systems.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'A hand-level tactile AI application.' },
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'Where tactile AI appears in humanoid hands and surfaces.' },
      { label: 'Technology context', href: '/technology', description: 'Existing stack explanation for tactile sensing layers.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Compare training resources, splits, signals, and transfer limits.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Compare touch representations, prediction, and control roles.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'Compare action-conditioned contact prediction and robot planning evidence.' },
      { label: 'Tac4Loco plantar tactile locomotion', href: '/research/tac4loco-plantar-tactile-humanoid-locomotion-2026', description: 'How bilateral foot-pressure maps become post-contact humanoid control evidence.' },
      { label: 'ADEPT visuo-tactile dexterity', href: '/research/adept-visuo-tactile-dexterity-rl-2026', description: 'A source-bounded matched touch-versus-vision insertion result on one Flexiv-Sharpa setup.' },
      { label: 'UniVTAC platform, encoder, and benchmark', href: '/research/univtac-platform-encoder-benchmark-2026', description: 'Separate 205,826 pretraining samples, 800 public episodes, policy data, evaluation rollouts, and physical evidence.' },
      { label: 'Vision-based tactile intelligence review', href: '/research/vision-based-tactile-intelligence-robotics-survey-2026', description: 'Map optical sensor hardware, tactile representations, learning, simulation, datasets, and robot-action boundaries.' },
      { label: 'Research notes', href: '/research', description: 'Source-backed tactile AI and e-skin briefs.' },
    ],
    sources: [
      {"label": "RADMCS v1: human-study protocol", "href": "https://arxiv.org/html/2610.01906v1"},
      {"label": "CableVLA v1: contact history and action interface", "href": "https://arxiv.org/html/2609.25606v1"},
      {"label": "Tactile-JEPA v1: topology, datasets and results", "href": "https://arxiv.org/html/2609.24385v1"},
      {"label": "CRISP v1: geometry, solvers and evaluation", "href": "https://arxiv.org/html/2609.21761v1"},
      {"label": "TWINS v1: demonstration and execution protocol", "href": "https://arxiv.org/html/2608.01733v1"},
      {"label": "TouchWorld v2: prediction, refinement and task results", "href": "https://arxiv.org/html/2607.07287v2"},
      { label: 'DIGIT official project and acquisition resources', href: 'https://digit.ml/digit.html' },
      { label: 'GelSight official robotics examples and reconstruction workflow', href: 'https://github.com/gelsightinc/gsrobotics/tree/321d6a22da64529138ff10237335038fd8c5189f' },
      { label: 'ReSkin official project and calibration research', href: 'https://reskin.dev/' },
      { label: 'Sparsh-X multisensory touch preprint', href: 'https://arxiv.org/html/2506.14754v1' },
      { label: 'HT-Bench full-hand tactile representation benchmark', href: 'https://arxiv.org/abs/2606.19161v2' },
      { label: 'TouchWorld predictive and reactive tactile foundation model', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'Dream-Tac tactile world-action model preprint', href: 'https://arxiv.org/html/2606.08737v1' },
      { label: 'MiTaS tactile imitation learning preprint', href: 'https://arxiv.org/html/2606.06281v1' },
      { label: 'Nature Sensors EmArm whole-arm tactile sensing article', href: 'https://www.nature.com/articles/s44460-026-00097-1' },
      { label: 'RCT official dataset and benchmark project', href: 'https://faerber-lab.github.io/RCT/' },
      { label: 'TactiDex official project page', href: 'https://tactidex.github.io/' },
      { label: 'FreeTacMan official project page', href: 'https://opendrivelab.com/FreeTacMan' },
      { label: 'Tac4Loco plantar pressure humanoid locomotion preprint', href: 'https://arxiv.org/abs/2608.15766' },
      { label: 'ADEPT visuo-tactile dexterity preprint', href: 'https://arxiv.org/abs/2608.19182' },
      { label: 'UniVTAC simulation, encoder, and benchmark preprint', href: 'https://arxiv.org/html/2602.10093v1' },
      { label: 'Vision-Based Tactile Intelligence for Robotics review preprint', href: 'https://arxiv.org/html/2608.15490v1' },
      { label: 'Tactile Robotics: An Outlook', href: 'https://arxiv.org/abs/2508.11261' },
    ],
    paperBriefIds: ['univtac-platform-encoder-benchmark-2026', 'vision-based-tactile-intelligence-robotics-survey-2026', 'adept-visuo-tactile-dexterity-rl-2026', 'tac4loco-plantar-tactile-humanoid-locomotion-2026', 'ht-bench-full-hand-tactile-representations-2026', 'sparsh-x-multisensory-touch-representations-2025', 'dream-tac-tactile-world-action-model-2026', 'feelworld-visuo-tactile-world-model-2026'],
  },
  {
    path: '/e-skin',
    revisionNote: "November 4, 2026: reviewed the existing mechanisms and added a compatibility test matrix. Corrected F3T hybrid sensing; retained earlier dated research and anchors. No device test.",
    title: "E-Skin: Electronic Skin, Materials and Uses",
    description:
      "Learn how e-skin measures pressure, strain or temperature. Compare its use on robots and wearables, and identify the evidence behind performance claims.",
    h1: 'E-skin in robotics',
    kicker: 'Core concept',
    intent: 'Definition page for e-skin, electronic skin, soft robotic skin, and flexible tactile sensor searches.',
    updated: "2026-11-04",
    priority: 0.84,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'answers',
    keywords: ['e-skin', 'electronic skin robotics', 'conformable electronic skin', 'flexible tactile sensor', 'robotic electronic skin', 'what is thermal tactile sensing', 'temperature sensing robot skin explained'],
    quickAnswer: [
      'E-skin, or electronic skin, is a flexible or soft sensor layer designed to measure contact-related signals on non-flat surfaces.',
      'In robotics, e-skin can cover fingertips, palms, gripper pads, prosthetics, arms, or safety surfaces.',
      'E-skin becomes robot skin when the surface is designed, mounted, interpreted, and validated for robot use.',
    ],
    sections: [
      {
        "id": "eskin-compatibility",
        "heading": "Evaluate compatibility across bending, contact and environment",
        "body": [
          "The word flexible does not identify which deformation was tested. Bending, stretching, twisting and repeated remounting can change different parts of a sensor. The touch-and-bend EIT paper updates a reference after classifying deformation, but its conclusion explicitly limits the demonstrated method to simple bending rather than twisting. That restriction belongs in an integration plan.",
          "Use the following proposed matrix to separate contact effects from installation effects. Establish the intended reference quantity first. A localized electrical response, a reconstructed contact image and a calibrated force vector require different comparisons."
        ],
        "table": {
          "headers": [
            "Comparison",
            "Hold or record",
            "Question to resolve"
          ],
          "rows": [
            [
              "Unloaded versus known contact",
              "Mounting pose and environmental state",
              "Is the response actually associated with contact?"
            ],
            [
              "Flat versus intended bend",
              "Reference contact and readout configuration",
              "Does deformation shift the baseline or change spatial response?"
            ],
            [
              "One temperature/load versus another",
              "Both variables, reference readings and elapsed time",
              "Is a second modality being mistaken for the target quantity?"
            ],
            [
              "Before versus after replacement",
              "Material batch, attachment and model/calibration revision",
              "Which earlier results remain applicable?"
            ],
            [
              "Sensor output versus host behavior",
              "Acquisition, processing and controller timestamps",
              "Does the observation arrive in time for the intended decision?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Classify the mechanism and the system separately",
            "body": [
              "EIT is a reconstruction architecture, while iontronic sensing describes an electrical interface. The reviewed EIT sensor contains magnetic hydrogel but measures boundary electrical signals; that material label does not turn it into a Hall-effect tactile array. The iontronic biogel study instead measures capacitance at electrode–ionic-material interfaces. Its sensitivity varies by pressure interval, so a peak sensitivity and the full operating range should not be combined into a single uniform specification.",
              "The optical output of eLuminator, the touch/display functions of Garment GUI and the robot feedback path are also different interfaces. A displayed contact location can be useful without providing a robot-ready calibrated force stream. Retain those distinctions when asking what electronics, calibration and software remain to be built."
            ],
            "links": [
              {
                "label": "Touch-and-bend EIT: method and stated limitations",
                "href": "https://arxiv.org/html/2503.13048v1"
              },
              {
                "label": "Iontronic biogel: pressure-dependent sensing regions",
                "href": "https://www.nature.com/articles/s41467-026-73736-3"
              },
              {
                "label": "Material-to-controller measurement chain",
                "href": "/electronic-skin#measurement-chain"
              }
            ]
          }
        ],
        "links": [
          {
            "label": "Plan calibration and comparison conditions",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Inspect magnetic contact-consistency limits",
            "href": "/e-skin#magnet-based-tactile-skin"
          },
          {
            "label": "Read the sensor-data contract",
            "href": "/guides/ros2-tactile-sensing"
          }
        ]
      },
      ...eSkinAdditions,
      {
        heading: 'What e-skin is designed to do',
        body: [
          'E-skin usually focuses on flexible sensing. It may measure pressure, strain, temperature, proximity, damage, shear, or multiple signals at once. The value comes from conforming to surfaces where rigid sensors are difficult to mount.',
          'Robotics adds extra constraints. The layer must survive bending, abrasion, cable routing, cleaning, attachment, replacement, and repeated contact events while still producing usable signals.',
        ],
        bullets: [
          'Flexible or soft sensor materials for curved surfaces',
          'Electronic readout from pressure, strain, temperature, or multimodal inputs',
          'Potential use on robot hands, prosthetics, soft grippers, and body covers',
          'Calibration and packaging requirements that change by robot geometry',
        ],
        contextLinks: [
          {
            "before": "For the measurement principles behind a sensing surface, start with ",
            "label": "what tactile sensing measures",
            "href": "/technology",
            "after": " and distinguish the raw signal from inferred contact properties."
          }
        ],
      },
      {
        heading: 'E-skin versus robot skin',
        body: [
          'E-skin is a material and sensing category. Robot skin is the robot-facing application of that category. A lab e-skin sample may be impressive without being ready for a robot hand or arm.',
          'When evaluating e-skin for a robot, ask how it is mounted, how the signal is read, what data rate is available, how drift is handled, and what robot behavior uses the data.',
        ],
        contextLinks: [
          {
            "before": "When choosing between flexible coverage and optical fingertips, use the ",
            "label": "tactile sensor comparison",
            "href": "/sensors#optical-comparison",
            "after": " to frame the task and mounting requirements before comparing numbers."
          }
        ],
      },
      {
        heading: 'Where e-skin research is useful',
        body: [
          'E-skin research is useful for soft robotic skin, prosthetic feedback, large-area tactile arrays, humanoid robot hands, wearable sensing, and human-robot interaction surfaces.',
          'The best source-backed pages separate what a paper demonstrates from what readers should not infer. A research prototype is not automatically a deployable robot skin system.',
        ],
        contextLinks: [
          {
            "before": "Check the ",
            "label": "tactile dataset directory",
            "href": "/datasets",
            "after": " for sensor and modality matches; an image-based dataset is not automatically compatible with an electrical skin readout."
          }
        ],
      },
      {
        "id": "eit-tactile-skin",
        "heading": "EIT tactile skin: reconstructing contact from boundary measurements",
        "body": [
          "Electrical impedance tomography (EIT) tactile skin injects current through electrodes and measures boundary voltages to infer conductivity changes inside a sensing surface. The reviewed EIT study uses this inverse reconstruction to localize touch on a deformable skin rather than reading a separate sensor at every contact location.",
          "In that study, bending and touch can both change the electrical measurements. Reconstruction therefore depends on assumptions about deformation and the reference state; the method does not make geometry or calibration irrelevant."
        ],
        "contextLinks": [
          {
            "before": "Compare this readout architecture with ",
            "label": "iontronic e-skin",
            "href": "/e-skin#iontronic-e-skin",
            "after": ": EIT describes how measurements reconstruct a field, while iontronic sensing describes a transduction mechanism. The categories need not be mutually exclusive."
          }
        ],
        "links": [
          {
            "label": "EIT tactile skin study (v1): reconstruction, bending and localization limits",
            "href": "https://arxiv.org/html/2503.13048v1"
          }
        ]
      },
      {
        "id": "iontronic-e-skin",
        "heading": "Iontronic e-skin: sensing through ionic interfaces",
        "body": [
          "The cited iontronic e-skin study uses electric-double-layer capacitance at an electrode–ionic-material interface. Contact changes the interfacial response, providing a capacitive readout of mechanical interaction. Its reported device behavior belongs to its materials, geometry and experimental protocol.",
          "The presence of ionic material alone does not identify the readout as an electric-double-layer capacitive sensor. The electrodes, excitation, measured quantity and reconstruction method must be specified."
        ],
        "contextLinks": [
          {
            "before": "Return to ",
            "label": "EIT tactile skin",
            "href": "/e-skin#eit-tactile-skin",
            "after": " to compare boundary-voltage reconstruction with the interface-based capacitive mechanism."
          }
        ],
        "links": [
          {
            "label": "Iontronic e-skin study: electric-double-layer capacitive sensing",
            "href": "https://www.nature.com/articles/s41467-026-73736-3"
          }
        ]
      },
      thermalSensingSection,
      {
        "id": "challenges-and-limitations",
        "heading": "Challenges & Limitations",
        "body": [
          "Deformation and touch can be coupled. The cited EIT study describes both bending and contact changing the electrical response, so a reconstruction must account for geometry rather than attribute every change to a new touch.",
          "Inverse reconstruction is sensitive to measurement error. The EIT paper describes an ill-posed inverse problem in which small changes in boundary measurements can produce substantial changes in the reconstructed field; regularization and calibration assumptions matter.",
          "Localization is not uniform across the surface. The same study reports poorer localization away from electrodes. A single spatial-resolution number should not be assumed to hold across an entire skin or a different electrode layout."
        ],
        "contextLinks": [
          {
            "before": "When exporting skin measurements to robot software, follow the ",
            "label": "ROS 2 tactile data-contract tutorial",
            "href": "/guides/ros2-tactile-sensing",
            "after": " to preserve units, geometry, timestamps and validity. Its synthetic example does not validate an EIT or iontronic device."
          }
        ],
        "links": [
          {
            "label": "EIT tactile skin study (v1): reconstruction, bending and localization limits",
            "href": "https://arxiv.org/html/2503.13048v1"
          }
        ]
      },
    ],
    faqs: [
      ...thermalSensingFaqs,
      { question: 'How does magnet-based tactile skin work?', answer: 'Contact deforms a magnetic interface, changing the field measured by sensors below it. Calibration or a learned mapping estimates the contact property. Check the exact geometry and validated outputs; field readings are not automatically force measurements.', sources: [tactileSources.lattice, { label: 'ReSkin author project', href: 'https://reskin.dev/' }] },
      {
        question: 'What does e-skin stand for?',
        answer: 'E-skin stands for electronic skin, a flexible sensor layer that can measure contact-related or surface-related signals.',
      },
      {
        question: 'Is every e-skin a robot skin?',
        answer:
          'No. E-skin can be used in wearables, prosthetics, healthcare, or robotics. It becomes robot skin when it is integrated into a robot surface and connected to robot data or control needs.',
      },
      {
        question: 'What should e-skin pages cite?',
        answer:
          'They should cite the original paper or public source, then clearly separate reported claims from RoboSkin.ai analysis or application context.',
      },
      {
        "question": "What is EIT tactile skin?",
        "answer": "It uses electrical impedance tomography: injected current and boundary-voltage measurements are used to reconstruct changes within a sensing surface. In the cited study, touch localization depends on deformation, measurement quality and electrode layout.",
        "sources": [
          {
            "label": "EIT tactile skin study (v1): reconstruction, bending and localization limits",
            "href": "https://arxiv.org/html/2503.13048v1"
          }
        ]
      },
      {
        "question": "Is EIT tactile skin the same as iontronic e-skin?",
        "answer": "No single equivalence is justified. EIT names a measurement and reconstruction architecture. The cited iontronic device uses electric-double-layer capacitance at ionic interfaces. Materials can overlap, but the readout and transduction mechanism must be checked separately.",
        "sources": [
          {
            "label": "EIT tactile skin study (v1): reconstruction, bending and localization limits",
            "href": "https://arxiv.org/html/2503.13048v1"
          },
          {
            "label": "Iontronic e-skin study: electric-double-layer capacitive sensing",
            "href": "https://www.nature.com/articles/s41467-026-73736-3"
          }
        ]
      },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'Robot-facing framing for tactile surfaces.' },
      { label: 'Soft robotic skin', href: '/applications/soft-robotic-skin', description: 'Where flexible e-skin becomes a robot surface.' },
      { label: 'Flexible tactile sensor array', href: '/guides/flexible-tactile-sensor-array', description: 'Array-level explanation for e-skin and robot skin.' },
      { label: 'Robot skin vs e-skin', href: '/guides/robot-skin-vs-e-skin', description: 'A direct comparison of the terms.' },
      { label: 'Single-material soft skin brief', href: '/research/single-material-soft-robotic-skin-2025', description: 'Source-backed soft robotic skin research note.' },
      { label: 'Glossary', href: '/glossary', description: 'Definitions for robot skin, tactile AI, and e-skin terms.' },
    ],
    sources: [
      tactileSources.lattice,
      tactileSources.eluminator,
      { label: 'ReSkin author project', href: 'https://reskin.dev/' },
      { label: 'Nature Communications spiking touch e-skin article', href: 'https://www.nature.com/articles/s41467-026-68858-7' },
      { label: 'npj Flexible Electronics origami e-skin article', href: 'https://www.nature.com/articles/s41528-026-00563-3' },
      { label: 'University of Cambridge single-material robotic skin report', href: 'https://www.cam.ac.uk/stories/robotic-skin' },
      {
        "label": "EIT tactile skin study (v1): reconstruction, bending and localization limits",
        "href": "https://arxiv.org/html/2503.13048v1"
      },
      {
        "label": "Iontronic e-skin study: electric-double-layer capacitive sensing",
        "href": "https://www.nature.com/articles/s41467-026-73736-3"
      },
    ],
  },
  {
    revisionNote: "November 4, 2026: added a body-zone and synchronization record, qualified EmArm source access and retained Tac4Loco protocol limits. No humanoid or safety test.",
    path: '/humanoid-robot-skin',
    title: 'Humanoid Robot Skin & Whole-Body Tactile Sensing',
    description:
      "Plan humanoid tactile coverage by zone, coordinate frames, timing and failure handling; distinguish hand, arm and foot evidence from whole-body claims.",
    h1: 'Humanoid robot skin and whole-body tactile sensing',
    kicker: 'Application guide',
    intent: 'Application page for humanoid robot skin, robot hands, body contact sensing, and Physical AI touch queries.',
    updated: "2026-11-04",
    priority: 0.93,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['humanoid robot skin', 'humanoid tactile sensing', 'humanoid tactile sensors', 'whole-body tactile sensing', 'whole body tactile sensing', 'robot safety skin', 'distributed humanoid touch', 'dexterous robot hands', 'plantar tactile sensing', 'humanoid foot pressure sensor'],
    quickAnswer: [
      'Humanoid robot skin is tactile sensing applied to hands, palms, arms, feet, or other humanoid robot surfaces where contact awareness matters.',
      'Research and integration use cases include dexterous manipulation, grasp stability, handovers, contact awareness and plantar support. Their evidence and safety requirements differ by application.',
      'A humanoid skin system must handle curved geometry, moving joints, cable routing, calibration, and synchronization with robot state.',
    ],
    sections: [
      {
        "id": "body-zone-evidence",
        "heading": "Build a body-zone evidence map before claiming whole-body touch",
        "body": [
          "A count of covered panels does not show whether contact is observable during the intended motion. Register each patch to a robot link and record its usable region, blind seams, joint-motion limits and acquisition path. The relevant map changes when a finger closes, an elbow bends or a replaceable cover shifts.",
          "Use a separate requirement for each body zone. These examples describe planning questions, not a minimum sensor count or a tested universal humanoid architecture."
        ],
        "table": {
          "headers": [
            "Zone and task",
            "Observation to specify",
            "Failure or ambiguity to evaluate"
          ],
          "rows": [
            [
              "Fingers and palm: retain or reposition an object",
              "Contact location, load/shear estimate or independently labelled slip cue",
              "Hidden side contact, pad wear, changes in object contact area"
            ],
            [
              "Forearm: respond to external contact",
              "Localized contact in the moving link frame",
              "Geometry changes, seams and time mismatch with joint state"
            ],
            [
              "Sole: estimate realized support",
              "Distributed plantar observation after touchdown",
              "Partial support, load saturation, asymmetry and missing elements"
            ],
            [
              "Torso or other panels: identify contact events",
              "Coverage map and event/response contract",
              "Uninstrumented regions, stale samples and panel replacement"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A timestamp is part of the geometry",
            "body": [
              "A patch-local location must be transformed using robot state from the relevant time. Combining an old contact sample with the latest joint angle can place the same observation at the wrong world location. Retain acquisition time, received time, frame identity and the transform used for the estimate; measure the full delay instead of inferring it from the fastest sensor rate.",
              "Define what the application does with an invalid or stale reading before evaluating a contact-dependent task. Detection, trajectory replanning and a protective stop are separate outcomes. A contact demonstration alone establishes none of the application-specific safety assurances."
            ]
          },
          {
            "heading": "Read the existing arm and foot examples at their own scope",
            "body": [
              "The accessible EmArm publisher abstract supports the whole-arm integration description below; detailed methods were not accessible in this pass, so its localization claim remains author-reported without a newly verified trial denominator. Tac4Loco provides a different interface: ordinal plantar pressure features on a Unitree G1. Its pressure mapping and small physical trial sets do not establish a universal load calibration or a skin for every body zone.",
              "When comparing two systems, retain embodiment, contact task, assistance, reference measurement, sampling path and independent trials. Do not turn arm localization, foot locomotion and hand grasping results into one whole-body success rate."
            ]
          }
        ],
        "links": [
          {
            "label": "EmArm publisher abstract and source scope",
            "href": "https://www.nature.com/articles/s44460-026-00097-1"
          },
          {
            "label": "Tac4Loco: ordinal pressure and physical trial limits",
            "href": "/research/tac4loco-plantar-tactile-humanoid-locomotion-2026"
          },
          {
            "label": "Frame and timestamp requirements in ROS 2",
            "href": "/guides/ros2-tactile-sensing"
          },
          {
            "label": "Performance evidence versus protective-function validation",
            "href": "/robot-safety#safety-evidence-handoff"
          }
        ]
      },
      {
        heading: 'Why humanoid hands need touch',
        body: [
          'A humanoid hand can move without understanding contact. Touch sensing helps it know whether an object is seated, sliding, deforming, or being pressed too hard.',
          'This matters because hands often occlude the object from cameras during manipulation. Tactile data gives the robot a local signal at the surface where the interaction is happening.',
        ],
        bullets: [
          'Detect early slip before a grasp fails',
          'Estimate contact location across fingertips, palm, and side surfaces',
          'Provide contact observations for an application-specific interaction strategy; validate any protective function separately',
          'Create tactile logs for evaluation, replay, and model improvement',
        ],
      },
      {
        heading: 'Humanoid surface constraints',
        body: [
          'Humanoid surfaces are difficult because they are curved, segmented, and mobile. A skin that works on a flat coupon can fail when wrapped around a finger joint or stretched over a palm.',
          'Teams should evaluate coverage, replacement strategy, signal drift, data rate, and how contact maps are registered to the robot model.',
        ],
      },
      {
        heading: 'The complete humanoid tactile stack',
        body: [
          'A humanoid tactile system is a chain, not a sheet of sensing material. Contact must survive mechanical coupling, sensor readout, signal conditioning, representation learning, and control before it can improve safety or manipulation.',
        ],
        table: {
          headers: ['Stage', 'System responsibility', 'Failure to test'],
          rows: [
            ['Physical contact', 'Define the object, body zone, direction, duration, and disturbance.', 'Bench presses may not represent sliding, impact, multi-contact, or human interaction.'],
            ['Robot skin', 'Conform to fingers, palms, arms, joints, or body panels while remaining serviceable.', 'Flat-sample performance may collapse after wrapping, stretching, wear, or replacement.'],
            ['Tactile sensor', 'Measure pressure, force, shear, slip, vibration, temperature, proximity, or contact geometry.', 'A modality name does not establish range, resolution, repeatability, or crosstalk.'],
            ['Signal processing', 'Calibrate, filter, timestamp, compress, and diagnose sensor state.', 'Drift or timing error can look like contact change.'],
            ['Tactile representation', 'Map distributed signals into robot coordinates, graphs, images, events, or learned features.', 'A model can learn sensor layout artifacts instead of transferable contact.'],
            ['AI model', 'Infer contact state, predict outcomes, or propose actions.', 'Offline accuracy may not improve real-robot behavior.'],
            ['Robot control', 'Change grip, motion, compliance, recovery, or stop behavior.', 'Latency can make an otherwise accurate signal unusable.'],
            ['Safety or manipulation outcome', 'Measure the intended task result under repeated and disturbed trials.', 'A research demonstrator is not automatically a certified safety system.'],
          ],
        },
      },
      {
        heading: 'Whole-arm tactile sensing extends coverage beyond the hand',
        body: [
          'A July 2026 Nature Sensors article reports EmArm, a robotic arm that combines large-area soft tactile skins, proprioception, and a closed-loop perception-action framework. The authors report submillimetre tactile localization, real-time feature extraction, touch-based intention recognition, contact-rich manipulation, and tactile-driven trajectory replanning under visual occlusion and environmental disturbances.',
          'The useful systems lesson is that body-scale robot skin needs a registered sensorimotor loop. Contact location must map to the arm geometry, synchronize with joint state, and reach a controller quickly enough to change motion. The paper demonstrates one integrated route; it does not establish the same accuracy, durability, or safety performance for every humanoid surface or deployment environment.',
        ],
        bullets: [
          'Register skin coordinates to links, joints, and robot frames',
          'Measure localization and control latency under realistic disturbances',
          'Test contact-aware replanning when vision is occluded',
          'Separate source-reported system results from broader humanoid safety claims',
        ],
      },
      {
        heading: 'Plantar tactile sensing verifies support after touchdown',
        body: [
          'Tac4Loco extends humanoid tactile sensing to the feet. The August 2026 preprint maps 60 FSR measurements per foot into shared ordinal pressure levels, learns spatial and temporal support features, and supplies those features to a Unitree G1 locomotion policy at 50 Hz.',
          'The reported physical comparisons include ramp edges, lateral ascent, slope transitions, a V-shaped trench, foam, and gravel. This is post-contact evidence: the insoles reveal the support realized after touchdown. They do not preview terrain, replace vision, or establish arbitrary-terrain generalization. The results remain tied to one preprint, robot, sensor layout, and small physical trial sets.',
        ],
        bullets: [
          'Map foot-pressure topology instead of collapsing contact into one total force value',
          'Synchronize bilateral pressure, proprioception, policy inference, and low-level motor control',
          'Test partial support, asymmetry, compliance, transitions, and sensor dropout separately',
          'Keep completion, survival, tracking, drift, and qualitative terrain evidence as distinct metrics',
        ],
      },
      {
        heading: 'How to evaluate a humanoid robot skin claim',
        body: [
          'The right question is not whether the skin detects touch in isolation. The useful question is whether it improves a humanoid task under realistic constraints.',
          'Evaluation should include grasp changes, handovers, occluded contact, repeated loading, surface wear, and synchronization with joint state or vision.',
        ],
      },
      {
        heading: 'Coverage should follow contact risk and task value',
        body: [
          'Whole-body tactile sensing does not require identical taxel density everywhere. Fingertips and palms may need high spatial and temporal detail for manipulation; forearms and upper arms may prioritize distributed collision localization; torso or shell panels may use lower-resolution contact events. Coverage, wiring, bandwidth, compute, replacement, and control value must be designed together.',
          'The evidence base is still heterogeneous. Full-hand systems, modular full-body e-skin, and whole-arm skin each answer different questions, so the site keeps them as related entity types rather than implying one standard humanoid skin architecture.',
        ],
      },
      {
        heading: 'Robot safety skin is a claim boundary, not a material label',
        body: [
          'A skin can contribute contact information to a safety strategy, but safety depends on the complete sensing, diagnostics, controller, stopping behavior, mechanical system, operating mode, and validation process. A paper showing contact localization or trajectory replanning should not be rewritten as a certification claim.',
          'For research comparison, report contact type, body coverage, latency, fault handling, repeated trials, disturbance conditions, and the exact robot response. For deployment, separate research evidence from any application-specific safety assessment.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a humanoid robot need full-body robot skin?',
        answer:
          'Not always. Hands, palms, arms, gripper-like end effectors, or high-contact body zones may matter more than uniform full-body coverage.',
      },
      {
        question: 'What is the difference between fingertip sensing and full-hand skin?',
        answer:
          'Fingertip sensing can support pinch tasks. Full-hand coverage can capture palm, side, and multi-contact patterns that appear in power grasps and handovers.',
      },
      {
        question: 'What should I read next?',
        answer:
          'Start with robot skin for the definition, tactile AI for the stack, and robot skin papers for source-backed research routes.',
      },
    ],
    relatedLinks: [
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Place robot skin inside the full humanoid perception, control, manipulation, and safety stack.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'Core definition for the surface layer.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How humanoid touch data becomes behavior.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Hand-specific sensing for grasp stability and slip.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'How contact logs support Physical AI workflows.' },
      { label: 'Tactile robotics datasets', href: '/datasets', description: 'Compare full-hand and humanoid visual-tactile-action resources.' },
      { label: 'HT-Bench full-hand tactile benchmark', href: '/research/ht-bench-full-hand-tactile-representations-2026', description: 'Evaluate learned full-hand touch representations with egocentric vision.' },
      { label: 'Tac4Loco plantar tactile locomotion', href: '/research/tac4loco-plantar-tactile-humanoid-locomotion-2026', description: 'Unitree G1 foot-pressure feedback for support adaptation after touchdown.' },
      { label: 'Full-hand tactile sensing brief', href: '/research/full-hand-tactile-sensing-2025', description: 'Source-backed full-hand research analysis.' },
      { label: 'Applications overview', href: '/applications', description: 'Existing application route for category use cases.' },
    ],
    sources: [
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
      { label: 'Nature Sensors EmArm whole-arm tactile sensing article', href: 'https://www.nature.com/articles/s44460-026-00097-1' },
      { label: 'Humanoid visual-tactile-action dataset preprint', href: 'https://arxiv.org/html/2510.25725v2' },
      { label: 'Tac4Loco plantar pressure humanoid locomotion preprint', href: 'https://arxiv.org/abs/2608.15766' },
      { label: 'Nature Communications spiking touch e-skin article', href: 'https://www.nature.com/articles/s41467-026-68858-7' },
    ],
    paperBriefIds: ['tac4loco-plantar-tactile-humanoid-locomotion-2026', 'ht-bench-full-hand-tactile-representations-2026', 'full-hand-tactile-sensing-2025', 'humanoid-visual-tactile-action-dataset-2025'],
  },
  {
    path: '/applications/robot-hand-tactile-sensor',
    title: 'Robot Hand Tactile Sensor Guide for Dexterous Grasping',
    description:
      "Choose robot-hand sensing by contact location, useful observation and task outcome. Compare coverage, timing and calibration without a universal taxel count.",
    h1: 'Robot hand tactile sensor guide',
    kicker: 'Application guide',
    intent: 'Application page for robot hand tactile sensor, tactile robot hand, slip detection, and dexterous manipulation searches.',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: added task-specific sensing decisions and qualified binary-contact, pressure and slip claims. Configuration counts remain source-specific; no hardware evaluation.",
    priority: 0.81,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['robot hand tactile sensor', 'tactile robot hand', 'robot hand touch sensor', 'dexterous hand tactile sensing', 'robot hand slip detection'],
    quickAnswer: [
      'There is no universal number of tactile sensing positions required for a robot hand. Choose contact coverage and validated resolution for the task, then verify timing and calibration.',
      'A robot hand tactile sensor records a response at the contact surface. Pressure, slip and grasp-stability outputs require a suitable sensing and interpretation pipeline; not every sensor provides them.',
      'Fingertip sensors are useful for pinch and precision tasks, while palm and full-hand skin help with power grasps, handovers, and multi-contact manipulation.',
      'A strong robot hand evaluation covers mounting, wiring, calibration, latency, signal interpretation, and whether tactile data improves a real manipulation task.',
    ],
    sections: [
      {
        "id": "hand-task-observation",
        "heading": "Start with the failure your hand needs to distinguish",
        "body": [
          "Choose coverage from the contacts that change a decision. In a proposed pinch task, the question may be whether the object contacts the intended fingertip region; in a power grasp it may be whether the object is seated against the palm; in reorientation it may be how the contact moves along a finger. The sensor layout should make that particular state observable.",
          "DexSkin provides a bounded research example: the authors sensorize parallel-jaw gripper fingers and evaluate tasks that use contact beyond the tips. That supports studying task-relevant coverage in those setups, not a universal claim that full-hand skin is always necessary or that more taxels always improve performance. Keep its capacitive measurements and calibration separate from an optical fingertip’s image stream."
        ],
        "table": {
          "headers": [
            "Proposed task question",
            "Observation to evaluate",
            "Failure the comparison should retain"
          ],
          "rows": [
            [
              "Did intended contact occur?",
              "A calibrated threshold or contact event at the relevant surface",
              "Missed contacts, false triggers and event timing"
            ],
            [
              "Is the object seated as intended?",
              "Contact location or distribution across the contacted regions",
              "Blind spots and similar total load with different contact patterns"
            ],
            [
              "Is the object moving relative to the hand?",
              "A task-validated motion or slip estimate over time",
              "Confusion with intended rolling, vibration or changing normal load"
            ],
            [
              "Can feedback improve the manipulation?",
              "Fresh observations connected to a specified action rule",
              "Dropped objects, damage, retries, assistance and elapsed time"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Choose the smallest useful observation, then test the complete loop",
            "body": [
              "A binary contact signal can be useful when the decision is genuinely binary. A spatial map or force estimate is justified when the task needs that additional information and the system can validate it. More channels add calibration, transport and interpretation work; they are not a substitute for identifying the state that matters.",
              "For a proposed comparison, hold the task, objects, success rule and allowed assistance explicit. Record whether touch changes an action or is merely logged. Evaluate failures and recovery as well as successful grasps, and repeat relevant checks after replacing a contact surface. The table is a planning aid, not a claim that RoboSkin.ai ran these trials."
            ]
          }
        ],
        "links": [
          {
            "label": "DexSkin: coverage and task-specific evaluation",
            "href": "https://arxiv.org/html/2509.18830v1#S4"
          },
          {
            "label": "Specify a slip evaluation and feedback response",
            "href": "/guides/slip-detection-robot-hand"
          },
          {
            "label": "Separate hardware and policy metrics",
            "href": "/benchmarks"
          },
          {
            "label": "Compare exact uSkin configurations",
            "href": "/sensors/xela-uskin"
          }
        ]
      },
{
  "heading": "How many tactile sensing positions does a robot hand need?",
  "body": [
    "There is no universal required taxel count. Define the contacts that must be detected and the action each observation should change. A dense fingertip cannot observe an uncovered palm, and broad coverage does not necessarily resolve a small contact feature.",
    "Use the terms below separately. Count and density describe a layout; effective resolution describes what the complete calibrated system can distinguish under a stated test."
  ],
  "id": "taxel-count-and-coverage",
  "table": {
    "headers": [
      "Term",
      "Meaning for a hand specification"
    ],
    "rows": [
      [
        "Taxel or sensing position",
        "One spatial sensing location; specify the measured quantities at that location"
      ],
      [
        "Module",
        "A packaged group of locations, with mounting and readout requirements"
      ],
      [
        "Axes or measurement channels",
        "Different quantities or directions; three force axes do not triple the spatial count"
      ],
      [
        "Pitch and density",
        "Center-to-center spacing and positions per stated area; neither is the same as point footprint"
      ],
      [
        "Coverage",
        "The surfaces actually sensed, including gaps, edges and inaccessible regions"
      ],
      [
        "Effective resolution",
        "The smallest distinction validated with the complete mechanics, signal processing and calibration"
      ]
    ]
  },
  "links": [
    {
      "label": "Model-specific uSkin counts and interfaces",
      "href": "/sensors/xela-uskin"
    },
    {
      "label": "OpenTac fabrication and readout evidence",
      "href": "/research/opentac-custom-tactile-skins-readout-limits-2026"
    }
  ]
},{
  "heading": "Two documented layouts illustrate counts, not a ranking",
  "body": [
    "XELA lists 368 sensing positions for its complete Allegro Hand V4 Curved layout and 114 for the Tesollo DG-5F-M layout. Their corresponding 1,472 and 456 measurement items each include three-axis touch plus internal temperature. Those item totals are not taxel totals.",
    "These are different geometries and configurations, not a matched experiment demonstrating that one hand performs better. Compare the intended contact map and missing coverage before comparing counts. The detailed model profile separates fingertip rates from other modules and whole-hand constraints."
  ],
  "links": [
    {
      "label": "XELA: Allegro Hand V4 Curved configuration",
      "href": "https://xelarobotics.com/products/for-allegro-hand-v4-curved/"
    },
    {
      "label": "XELA: Tesollo hand configuration",
      "href": "https://xelarobotics.com/products/for-tesollo-hand/"
    },
    {
      "label": "XELA uSkin model evidence",
      "href": "/sensors/xela-uskin"
    }
  ]
},{
  "heading": "Specify coverage and timing in the acceptance trial",
  "body": [
    "Make the buying or building decision with a task-specific contact map and a repeatable test. The following checks are proposed evaluation steps, not RoboSkin.ai hardware measurements."
  ],
  "bullets": [
    "Map fingertip, side and palm contacts for the intended grasps; test likely blind regions and small objects.",
    "Distinguish sensor update, whole-array refresh and host output. For partial reads, record which positions were sampled and the age of reused values.",
    "Measure contact detection through controller action, including acquisition, transport, processing and command delay.",
    "Check reference loads and held-out contacts before and after remounting or replacing surfaces.",
    "Record misses, false contact detections, saturation and recovery, rather than reporting only successful grasps."
  ],
  "links": [
    {
      "label": "Plan a tactile calibration protocol",
      "href": "/guides/tactile-sensor-calibration"
    },
    {
      "label": "OpenTac fabrication and readout evidence",
      "href": "/research/opentac-custom-tactile-skins-readout-limits-2026"
    },
    {
      "label": "Compare fabrication routes",
      "href": "/guides/3d-printed-tactile-sensors"
    }
  ]
},
      {
        heading: 'Where tactile sensing belongs on a robot hand',
        body: [
          'Robot hand sensing can live on fingertips, pads, palm surfaces, side surfaces, or a full-hand skin. The right layout depends on the manipulation problem rather than the label.',
          'Precision grasping may need dense fingertip data. Power grasping and handovers often need palm and side contact because the object touches more than the fingertips.',
        ],
        bullets: [
          'Fingertips for pinch, slip, and local force patterns',
          'Palm coverage for power grasps and object seating',
          'Side surfaces for handovers and multi-contact interaction',
          'Full-hand logs for replay, evaluation, and tactile AI training',
        ],
      },
      {
        heading: 'What a useful hand sensor must report',
        body: [
          'A useful tactile hand sensor reports the observation required by the task. A contact event can support a binary decision; location, distribution or force estimates require additional sensing and validation when those quantities matter.',
          'Slip response is a common target, but teams should be precise. Detecting slip in a lab setup is different from using that signal to adjust grip during a moving, occluded, real-world task.',
        ],
      },
      {
        heading: 'Integration questions before buying or building',
        body: [
          'The hard engineering is often outside the sensing material. Cable routing, readout electronics, finger geometry, calibration, drift, cleaning, and replacement can decide whether the sensor survives on a robot hand.',
          'This guide connects the broad robot skin category to practical hand-level constraints so teams can move from definition to integration and evaluation.',
        ],
      },
    ],
    faqs: [
      { question: 'How many taxels does a robot hand need?', answer: 'There is no task-independent required count. Specify sensing positions, axes, pitch, coverage and effective resolution separately, then validate blind spots and contact-to-action timing on the intended hand.' },
      {
        question: 'Is a robot hand tactile sensor the same as robot skin?',
        answer:
          'It can be part of robot skin. Robot skin is the broader surface category, while a robot hand tactile sensor focuses on contact sensing for fingertips, palms, or full-hand manipulation.',
      },
      {
        question: 'Do robot hands need fingertip sensors or full-hand sensing?',
        answer:
          'It depends on the task. Fingertips can cover some pinch contacts. Palm or side sensing may help when those regions contact the object; the useful coverage and resulting benefit must be evaluated for the intended task.',
      },
      {
        question: 'What should a robot hand tactile sensor page prove?',
        answer:
          'It should explain what is measured, where the sensor is mounted, how the data reaches the robot stack, and which grasping or evaluation behavior improves because of touch.',
      },
    ],
    relatedLinks: [
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'How hand sensing fits broader humanoid surfaces.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How hand touch data becomes behavior.' },
      { label: 'Full-hand tactile sensing brief', href: '/research/full-hand-tactile-sensing-2025', description: 'A source-backed research route for full-hand sensing.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Compare sensor evidence by manipulation task.' },
      { label: 'Slip detection guide', href: '/guides/slip-detection-robot-hand', description: 'Evaluate slip signals and closed-loop grip response.' },
      { label: 'Robot skin papers', href: '/research/robot-skin-papers', description: 'Research routes for tactile sensing and e-skin.' },
    ],
    sources: [
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
      { label: 'DexSkin conformable robotic skin preprint', href: 'https://arxiv.org/html/2509.18830v1' },
      { label: 'Scientific Reports wet-slippage fingertip e-skin article', href: 'https://www.nature.com/articles/s41598-026-41096-z' },
    ],
  },
  {
    path: '/applications/soft-robotic-skin',
    title: 'Soft Robotic Skin for Flexible Contact Sensing',
    description: "Evaluate soft robotic skin by bending, stretch, contact calibration and actuation effects. Compare prototype evidence with installed validation needs.",
    h1: 'Soft robotic skin',
    kicker: 'Application guide',
    intent: 'Application page for soft robotic skin, flexible robot skin, soft gripper tactile sensing, and soft robotics e-skin queries.',
    updated: '2026-11-03',
    priority: 0.79,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['soft robotic skin', 'flexible robot skin', 'soft gripper tactile sensing', 'soft robotics e-skin', 'stretchable tactile sensor'],
    quickAnswer: [
      'Soft robotic skin is a flexible tactile surface designed for curved, deformable, or soft robot structures.',
      'It overlaps with e-skin, but the robotics question is whether the skin survives mounting, bending, repeated contact, and robot-level data use.',
      'Research applications include soft grippers, prosthetic interfaces and curved humanoid surfaces. Suitability depends on the measured output and installed validation; the application label alone does not establish readiness.',
    ],
    sections: [
      {
        heading: 'Why soft surfaces change the problem',
        body: [
          'Soft robots and curved end effectors do not give engineers a flat, rigid mounting plane. A tactile layer may need to bend, stretch, compress, or wrap around geometry without losing signal quality.',
          'Soft robotic skin evaluation therefore needs mechanics and packaging, not only sensor sensitivity. A skin that works as a flat sample can fail when mounted on a moving soft gripper.',
        ],
        bullets: [
          'Conformal contact on curved or deformable surfaces',
          'Repeated bending, compression, and abrasion during use',
          'Signal changes caused by stretch, mounting, or material drift',
          'Replacement and cleaning constraints for real robot operation',
        ],
      },
      {
        heading: 'Soft robotic skin versus e-skin',
        body: [
          'E-skin is the broader electronic skin category. Soft robotic skin is the robot-facing version of that idea when the robot body or end effector is flexible.',
          'A useful soft robotic skin analysis connects material properties to robot tasks: gripping delicate objects, measuring deformation, detecting contact, or improving human-robot interaction.',
        ],
      },
      {
        heading: 'How to avoid overclaiming',
        body: [
          'Soft robotic skin research can be visually impressive, but the evidence boundary must stay clear. A material demo does not automatically prove full robot readiness.',
          'RoboSkin.ai frames soft skin around what was tested, what surface was used, what signal was measured, and what remains unproven for robot deployment.',
        ],
      },
      ...sensingIntegrationDepth['/applications/soft-robotic-skin'],
    ],
    faqs: [
      {
        question: 'Is soft robotic skin only for soft robots?',
        answer:
          'No. It can also be useful on rigid robots with curved or compliant contact surfaces, including gripper pads, palms, prosthetics, and safety covers.',
      },
      {
        question: 'How is soft robotic skin different from a flexible tactile sensor?',
        answer:
          'A flexible tactile sensor is usually the sensing element or array. Soft robotic skin is the integrated robot surface, including mounting, wiring, calibration, and use in robot tasks.',
      },
      {
        question: 'Does a flat calibration remain valid after bending the skin?',
        answer:
          'Not automatically. Bending, mounting and actuation can change the baseline and the relation between contact and output. Compare known contacts across the intended deformation states and record when recalibration is required.',
      },
    ],
    relatedLinks: [
      { label: 'E-skin', href: '/e-skin', description: 'Electronic skin context for flexible sensing.' },
      { label: 'Flexible tactile sensor array', href: '/guides/flexible-tactile-sensor-array', description: 'Array-level explanation for flexible tactile sensing.' },
      { label: 'Single-material soft skin brief', href: '/research/single-material-soft-robotic-skin-2025', description: 'A source-backed soft robotic skin research note.' },
      { label: 'Robot skin vs e-skin', href: '/guides/robot-skin-vs-e-skin', description: 'Terminology boundaries for overlapping phrases.' },
    ],
    sources: [
      { label: 'University of Cambridge single-material robotic skin report', href: 'https://www.cam.ac.uk/stories/robotic-skin' },
      { label: 'Nature Communications spiking touch e-skin article', href: 'https://www.nature.com/articles/s41467-026-68858-7' },
      { label: 'npj Flexible Electronics origami e-skin article', href: 'https://www.nature.com/articles/s41528-026-00563-3' },
    ],
  },
  {
    path: '/guides/flexible-tactile-sensor-array',
    title: 'Flexible Tactile Sensor Array Guide for Robot Skin',
    description: "Evaluate flexible tactile arrays by active coverage, partial versus full readout, mounted spatial calibration, force validation and robot data contracts.",
    h1: 'Flexible tactile sensor array guide',
    kicker: 'Technology guide',
    intent: 'Technology guide for flexible tactile sensor array, tactile sensor matrix, robot skin array, and e-skin sensor array searches.',
    updated: '2026-11-03',
    priority: 0.78,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'resources',
    keywords: ['flexible tactile sensor array', 'tactile sensor array', 'robot skin sensor array', 'tactile sensor matrix', 'flexible pressure sensor array'],
    quickAnswer: [
      'A flexible tactile sensor array is a grid or distributed set of sensing points that measures contact across a curved or deformable surface.',
      'In robot skin, arrays can help localize pressure, infer contact shape, detect slip patterns, and feed tactile AI pipelines.',
      'Array quality depends on resolution, readout stability, latency, calibration, durability, wiring, and how data maps to robot geometry.',
    ],
    sections: [
      {
        heading: 'What an array adds beyond a single sensor',
        body: [
          'A single touch sensor can tell a robot that contact happened. A tactile array can show where contact happened and how pressure changes across a surface.',
          'That spatial pattern is important for hands, grippers, and curved covers because contact rarely happens at one clean point. Objects press, slide, rotate, deform, and touch multiple regions at once.',
        ],
        bullets: [
          'Contact maps across fingertips, palms, pads, or body surfaces',
          'Pressure distribution instead of one scalar force value',
          'Potential slip, shear, vibration, or texture features when supported',
          'Robot geometry registration so data maps back to the physical surface',
        ],
      },
      {
        heading: 'Array tradeoffs',
        body: [
          'Higher resolution is not automatically better. More sensing points can increase wiring, readout complexity, data bandwidth, calibration work, and failure modes.',
          'Good array design starts from the robot task. A collision-aware body cover may need broad coverage and robust events. A dexterous fingertip may need finer spatial patterns and faster response.',
        ],
      },
      {
        heading: 'How arrays feed tactile AI',
        body: [
          'Tactile AI needs consistent, timestamped, robot-ready data. Array outputs often need filtering, normalization, calibration, compression, and synchronization with robot joint state or camera data.',
          'This is where a flexible array becomes more than hardware. The software path determines whether the robot can use the contact map for grasping, safety, or evaluation.',
        ],
      },
      ...sensingIntegrationDepth['/guides/flexible-tactile-sensor-array'],
    ],
    faqs: [
      {
        question: 'Is a tactile sensor array required for robot skin?',
        answer:
          'Not always. Some robot skin systems use sparse sensors or event-based contact detection. Arrays are useful when spatial contact patterns matter.',
      },
      {
        question: 'Does flexible mean stretchable?',
        answer:
          'No. Flexible can mean bendable or conformal. Stretchable means the sensor can elongate. These properties have different mechanical and calibration consequences.',
      },
      {
        question: 'How does a tactile array fit into a robot skin system?',
        answer:
          'A tactile array provides spatial contact measurements. Robot skin adds the mounting, coverage, protection, calibration, data handling, and robot-level use around that sensing layer.',
      },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'The broader surface category.' },
      { label: 'Soft robotic skin', href: '/applications/soft-robotic-skin', description: 'Flexible skin applied to soft or curved robots.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How array data becomes robot behavior.' },
      { label: 'Graphene 3D force brief', href: '/research/graphene-liquid-metal-3d-force-2026', description: 'A source-backed tactile sensing research note.' },
    ],
    sources: [
      { label: 'ACS large-area flexible tactile array article', href: 'https://pubs.acs.org/doi/10.1021/acsaelm.5c01200' },
      { label: 'npj Flexible Electronics origami e-skin article', href: 'https://www.nature.com/articles/s41528-026-00563-3' },
      { label: 'Nature Communications spiking touch e-skin article', href: 'https://www.nature.com/articles/s41467-026-68858-7' },
    ],
  },
  {
    path: '/physical-ai-touch',
    revisionNote: "November 4, 2026: clarified measured, simulated and human-collected touch; added a role-specific evaluation record. Preserved active-sensing and ROMA evidence. No new experiment.",
    title: "Physical AI and Touch: Tactile Sensing Roadmap",
    description: "Plan a tactile sensing roadmap with sensor, data, feedback and policy milestones; distinguish training evidence from measurements used during execution.",
    introduction: "Tactile sensing roadmap refers to a staged plan connecting a contact-dependent task to sensor choice, synchronized data, feedback control and policy evaluation. This tactile sensing roadmap identifies the evidence needed at each step. Physical AI provides the application context; hardware acquisition, successful software execution and measured robot improvement remain separate milestones.",
    h1: "Physical AI Needs Touch: The Tactile Sensing Roadmap",
    kicker: 'Technology guide',
    intent: 'Technology guide for Physical AI touch data, tactile feedback for robots, robot touch data, and contact-aware AI searches.',
    updated: "2026-11-04",
    priority: 0.92,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'answers',
    keywords: ['Physical AI tactile sensing', 'Physical AI touch', 'tactile sensing roadmap', 'tactile Physical AI', 'embodied tactile intelligence', 'Physical AI touch data', 'robot touch data', 'multimodal Physical AI'],
    startHere: {
      heading: 'Plan your tactile sensing workflow',
      links: [
        { label: 'Follow the staged roadmap', href: '#tactile-sensing-roadmap', description: 'Move from the contact problem to sensing, aligned data and measured robot outcomes.' },
        { label: 'Choose a sensor by task', href: '/guides/how-to-choose-a-tactile-sensor', description: 'Compare task requirements, sensing limits and integration constraints.' },
        { label: 'Inspect a ROS 2 data pipeline', href: '/guides/ros2-tactile-sensing', description: 'Use the documented synthetic-data example; hardware performance is a separate check.' },
      ],
    },
    quickAnswer: [
      'A tactile sensing roadmap for embodied AI starts with a contact-dependent task, then selects a sensor, aligns touch with robot state and actions, tests feedback, and evaluates the learned policy. The stages below are an integration checklist, not a forecast of product releases or a claim that every robot needs a VLA.',
      'A tactile workflow may use robot measurements, human-collected observations or simulated contact. Keep those origins explicit: human demonstration touch and rendered contact are not automatically measured robot-action feedback.',
      'It complements vision because the robot often needs feedback at the exact surface where contact happens, especially when the hand blocks the camera.',
      'Useful touch data is timestamped, calibrated, mapped to robot geometry, and connected to control, evaluation, or learning workflows.',
    ],
    sections: [
      {
        "id": "touch-role-evaluation",
        "heading": "Test the role of touch, not just whether a dataset contains it",
        "body": [
          "Touch can supervise training, enter a policy during execution, drive a separate correction, or appear only in evaluation. Those roles support different claims. A model trained on tactile examples may execute without a tactile sensor; a robot with a sensor may log it without using it for action. Identify the actual observation and decision path.",
          "The following is an editorial evaluation framework. It does not require every project to use all four roles, and it is not a reproduced benchmark."
        ],
        "table": {
          "headers": [
            "Role",
            "Comparison to design",
            "Evidence that would be insufficient"
          ],
          "rows": [
            [
              "Training supervision",
              "Hold the downstream evaluation fixed while changing the permitted training signal",
              "A larger training corpus with different task coverage and no matched comparison"
            ],
            [
              "Current policy observation",
              "Record which sensor values reach inference, their age and the action they inform",
              "A tactile stream saved to disk but absent from model inputs"
            ],
            [
              "Separate controller or recovery",
              "Log the triggering condition, intervention, executed response and final task outcome",
              "Detector accuracy without checking whether recovery succeeds"
            ],
            [
              "Evaluation or task-state reference",
              "Define how labels are obtained independently of the predicted output",
              "A reward-model score treated as unquestionable physical ground truth"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Keep assistance and failure accounting visible",
            "body": [
              "For a proposed paired comparison, hold object set, starting-state rules, task budget, reset procedure and allowed assistance consistent. Record attempts separately from saved clips or corrective segments. Count failures, retries and operator intervention in the stated denominator; do not select only attractive demonstrations after the run.",
              "A missing sensor is different from a zero-valued measurement. Specify how stale, dropped or out-of-range data is represented and how the policy or controller handles it. Test the selected response under a controlled application plan; a software fallback is not automatically a validated protective function."
            ]
          },
          {
            "heading": "Active perception also has an execution contract",
            "body": [
              "Gordon and colleagues’ active-exploration study estimates pose as well as shape because probing can move an object; its convex-rigid assumptions remain relevant. ROMA instead selects among predefined interactions to obtain multisensory evidence. Its offline ROMA Bench uses recorded feedback, whereas the physical interface performs interactions. Answer accuracy in either setting should not be presented as general manipulation success.",
              "Before adopting an active-sensing result, record whether the next action actually acquired new measurements or selected a stored observation, what changed in the scene, and how sufficiency of evidence was judged. That record connects the roadmap to a concrete, inspectable experiment."
            ]
          }
        ],
        "links": [
          {
            "label": "Active tactile exploration: original method",
            "href": "https://arxiv.org/html/2510.13595v1"
          },
          {
            "label": "ROMA: offline and physical interfaces",
            "href": "https://arxiv.org/html/2610.06955v2"
          },
          {
            "label": "LeRobot: correction segment versus full attempt",
            "href": "/news/lerobot-v060-world-models-vla-evaluation-2026#section-pin-the-recording-mode-before-interpreting-a-rollout"
          },
          {
            "label": "Use the blank tactile experiment worksheet",
            "href": "/tactile-ai#experiment-worksheet"
          },
          {
            "label": "Separate model predictions from measured feedback",
            "href": "/robot-world-models"
          }
        ]
      },
      {
        id: 'tactile-sensing-roadmap',
        heading: 'A tactile sensing roadmap for embodied AI',
        body: [
          'Start with the contact uncertainty that prevents a task from succeeding: slip, seating, occluded contact or deformation. Select the measured signal and sensor placement before choosing a model. A visual contact image, a force measurement and an inferred slip label are different evidence.',
          'Use each stage as a decision gate. Recording touch does not establish that a policy uses it, and a plausible predicted tactile frame does not establish better robot control. Keep sensor-specific calibration, latency and physical test conditions attached to the result.',
        ],
        table: {
          headers: ['Stage', 'What to build or inspect', 'Evidence before moving on'],
          rows: [
            ['1. Define the task', 'Contact event, object, robot, failure and outcome metric.', 'A named contact problem and a baseline that can expose its effect.'],
            ['2. Select the sensing surface', 'Modality, placement, coverage, calibration, rate and replaceability.', 'Measured signals and units, plus missing-contact regions and hardware limits.'],
            ['3. Align and replay data', 'Touch, camera, robot state, command, timestamp and coordinate frame.', 'Replayable episodes with timing, validity, calibration and failure metadata.'],
            ['4. Test feedback', 'A controller or correction pathway that can consume the signal.', 'Contact-to-response timing and matched trials with and without tactile feedback.'],
            ['5. Evaluate learning or prediction', 'A tactile representation, policy or action-conditioned world model, if needed.', 'Held-out tasks or conditions, physical outcomes, interventions and failure logs.'],
          ],
        },
        links: [
          { label: 'Choose tactile hardware by manipulation task', href: '/guides/how-to-choose-a-tactile-sensor' },
          { label: 'Inspect touch data, access and license boundaries', href: '/datasets' },
          { label: 'Separate tactile policy feedback from world-model prediction', href: '/robot-world-models' },
        ],
      },
      {
        heading: 'Why vision is not enough',
        body: [
          'Vision can help a robot identify an object and plan an approach. Once the robot touches the object, the hand, gripper, or tool may occlude the most important part of the scene.',
          'Touch data gives Physical AI a local signal after contact. It can reveal slip, seating, deformation, force patterns, contact timing, and unexpected interaction events.',
        ],
        bullets: [
          'Grasp stability when cameras are blocked',
          'Safety contact during human-robot interaction',
          'Task evaluation through replayable tactile logs',
          'Feedback loops for manipulation and robot learning',
        ],
        contextLinks: [
          {
            "before": "Use the ",
            "label": "tactile sensing definition",
            "href": "/technology",
            "after": " to separate directly measured contact signals from physical properties inferred by a model."
          }
        ],
      },
      {
        heading: 'What makes touch data useful',
        body: [
          'Raw tactile signals are not automatically useful. They need consistent timing, calibration, coordinate mapping, metadata, and interfaces that robot software can consume.',
          'A useful Physical AI touch-data workflow covers the full lifecycle: capture, condition, align, store, interpret, act, and evaluate.',
        ],
      },
      {
        heading: 'Where robot skin fits',
        body: [
          'Robot skin is one way to collect touch data at the surface. A tactile sensor array, soft skin, fingertip pad, or full-hand skin can all produce contact signals for a Physical AI stack.',
          'The practical connection is the data path from contact event and calibration through timestamps, robot state, control, and task-level evaluation.',
        ],
        contextLinks: [
          {
            "before": "Choose the physical input with the ",
            "label": "GelSight versus DIGIT comparison",
            "href": "/guides/gelsight-vs-digit",
            "after": " before deciding which sensing assumptions a model must support."
          }
        ],
      },
      {
        heading: 'Touch data pipeline for embodied AI',
        body: [
          'A touch data pipeline for embodied AI should preserve each contact event, timestamp, body frame, calibrated value, and robot action so the signal can be replayed, compared, and used outside the original demo. Without that path, a tactile sensor produces measurements but not durable Physical AI evidence.',
          'The pipeline begins at the contact surface, moves through electronics and calibration, aligns with robot state, stores metadata, and then feeds control, evaluation, or learning. Each stage should be visible enough that another team can understand what was measured and what was inferred.',
        ],
        bullets: [
          'Capture: contact event, timestamp, body frame, calibrated value, and robot action',
          'Align: synchronize tactile data with joint state, vision, commands, and task phase',
          'Store: retain calibration metadata, sensor location, units, sampling rate, and failure notes',
          'Use: expose features for grasp control, safety checks, replay diagnostics, or learning systems',
        ],
        contextLinks: [
          {
            "before": "Practice the observation-to-log path with the ",
            "label": "ROS 2 tactile sensing tutorial",
            "href": "/guides/ros2-tactile-sensing",
            "after": "; its publish, inspect, record and replay steps use synthetic data and document the boundary of verification."
          }
        ],
      },
      {
        heading: 'The multimodal perception stack for Physical AI',
        body: [
          'Physical AI combines complementary channels rather than treating one sensor as sufficient. Vision describes visible geometry and motion, language encodes goals and semantic context, proprioception reports the robot body, and touch measures the contact that results when an action meets the world.',
        ],
        table: {
          headers: ['Channel', 'Best evidence', 'Typical blind spot', 'Role after fusion'],
          rows: [
            ['Vision', 'Scene, object, pose, motion, and free-space geometry.', 'Occlusion and hidden contact state.', 'Approach planning, object context, and visible outcome.'],
            ['Language', 'Task goals, instructions, concepts, and prior knowledge.', 'It does not directly measure the current physical interaction.', 'Semantic planning, task decomposition, and explanation.'],
            ['Proprioception', 'Joint state, robot pose, velocity, and internal body configuration.', 'It may not localize or characterize surface contact.', 'Embodiment state, control, and coordinate alignment.'],
            ['Touch', 'Local pressure, force, shear, slip, vibration, temperature, deformation, or contact geometry.', 'It is local, hardware-specific, and calibration-dependent.', 'Contact grounding, correction, recovery, and task verification.'],
          ],
        },
      },
      {
        heading: 'Touch in VLA models and world models',
        body: [
          'A VLA policy can connect visual observations and language goals to robot actions, but touch may require a faster feedback pathway than semantic planning. TouchWorld, for example, separates higher-level planning and tactile subgoal prediction from high-frequency tactile residual correction. That architecture is one research result, not a universal prescription.',
          'Visuo-tactile world models predict possible visual and contact futures under candidate actions. Their value must be tested twice: whether the predicted tactile state is physically informative, and whether using that prediction improves planning or control on the real robot. Offline image similarity alone is not a Physical AI benchmark.',
        ],
        contextLinks: [
          {
            "before": "Compare reusable encoders, prediction and policy roles in the ",
            "label": "tactile foundation model guide",
            "href": "/tactile-foundation-models",
            "after": " before assigning a model to the control loop."
          }
        ],
      },
      {
        heading: 'Minimum evidence for embodied tactile intelligence',
        body: [
          'A credible Physical AI touch claim should identify the measured signals, robot and sensor, data alignment, model role, control rate, baseline, task outcome, and transfer boundary. Where the task supports them, compare vision-only, touch-only, fused input and reactive or no-feedback baselines under a matched protocol; record any changes required to make a baseline executable.',
        ],
        bullets: [
          'Held-out objects, surfaces, tasks, sensors, or embodiments matched to the transfer claim',
          'Latency from contact to controller-usable feature and robot response',
          'Failures under occlusion, slip, misalignment, force mismatch, and external disturbance',
          'Replayable logs that preserve observation, action, prediction, measured touch, and outcome',
        ],
      },
      {
        "id": "active-sensing",
        "heading": "Active sensing: choosing the next touch",
        "body": [
          "Active tactile sensing selects an action to obtain useful information, rather than only reacting to a contact already made. In the cited active-exploration study, Gordon and colleagues select exploratory motions using expected information gain while jointly estimating object pose and shape.",
          "A probe can also move the object. The sensing policy must therefore account for disturbance as well as information. This implementation assumes convex rigid geometry and reports difficulty detecting light touches; it does not establish unrestricted transfer to deformable objects.",
          "ROMA offers a separate object-centric example using predefined interactions and multisensory evidence. Its ROMI-2K training resource and ROMA Bench evaluation are distinct artifacts. They should not be conflated with a general manipulation policy or a complete released dataset."
        ],
        "contextLinks": [
          {
            "before": "Inspect the modality and access boundaries in the ",
            "label": "ROMI-2K dataset record",
            "href": "/datasets#dataset-romi-2k",
            "after": " before planning an active-perception experiment."
          }
        ],
        "links": [
          {
            "label": "Gordon et al., Active Tactile Exploration (v1): method and limitations",
            "href": "https://arxiv.org/html/2510.13595v1"
          },
          {
            "label": "ROMA and ROMI-2K: paper v2, dataset and collection protocol",
            "href": "https://arxiv.org/html/2610.06955v2"
          }
        ]
      },
      {
        "id": "challenges-and-limitations",
        "heading": "Challenges & Limitations",
        "body": [
          "Local observability: a touch samples only part of an object. The active-exploration study jointly estimates pose and shape across interactions; a single contact does not reveal a complete physical state.",
          "Exploration changes the scene: the same study explicitly addresses object motion caused by probing. An information-seeking action can invalidate a previous pose estimate, so exploration and state estimation must be evaluated together.",
          "Geometry and detection assumptions: that implementation uses convex rigid-object models and reports difficulty with very light touches. These are boundaries of its evidence, not proof that the method generalizes to soft, concave or barely contacting objects."
        ],
        "links": [
          {
            "label": "Gordon et al., Active Tactile Exploration (v1): method and limitations",
            "href": "https://arxiv.org/html/2510.13595v1"
          }
        ],
        "contextLinks": [
          {
            "before": "Compare dataset coverage and splits in the ",
            "label": "tactile dataset directory",
            "href": "/datasets",
            "after": " to test whether the available observations actually support your intended transfer claim."
          }
        ]
      },
    ],
    faqs: [
      {
        question: 'Is Physical AI touch data only for training models?',
        answer:
          'No. It can be used for real-time control, safety events, grasp evaluation, debugging, benchmarking, and model training.',
      },
      {
        question: 'How does touch data relate to tactile AI?',
        answer:
          'Touch data is the input. Tactile AI is the workflow that processes and uses that input for robot decisions, evaluation, or learning.',
      },
      {
        question: 'Why treat Physical AI touch data separately from robot skin?',
        answer:
          'Robot skin describes the sensing surface. Physical AI touch data also includes timing, calibration, alignment, storage, interpretation, and how the signal changes a robot action or evaluation.',
      },
      {
        "question": "What is active tactile sensing?",
        "answer": "It chooses a movement or contact to reduce uncertainty about the environment. In the cited study, expected information gain guides exploration while pose and shape are estimated together, accounting for the fact that a probe can move the object.",
        "sources": [
          {
            "label": "Gordon et al., Active Tactile Exploration (v1): method and limitations",
            "href": "https://arxiv.org/html/2510.13595v1"
          }
        ]
      },
      {
        "question": "Does an active-perception demonstration prove general robot manipulation?",
        "answer": "No. The demonstrated sensing actions, object assumptions, hardware and evaluation protocol bound the claim. ROMA, for example, separates object-centric perception from future integration with downstream manipulation policies.",
        "sources": [
          {
            "label": "ROMA and ROMI-2K: paper v2, dataset and collection protocol",
            "href": "https://arxiv.org/html/2610.06955v2"
          }
        ]
      },
    ],
    relatedLinks: [
      { label: 'Physical AI', href: '/physical-ai', description: 'The broad parent route for physical perception, reasoning, policy, control, and feedback.' },
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Map how AI models connect to robot embodiment, action, and measured outcomes.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'The stack that turns touch data into behavior.' },
      { label: 'Tactile feedback for Physical AI', href: '/guides/tactile-feedback-for-physical-ai', description: 'The contact-feedback loop that turns touch data into robot action.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'The surface layer that collects contact signals.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'A concrete hand-level source of touch data.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Compare robot touch datasets, splits, task fit, and transfer limits.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Track representations, world models, policies, and transfer claims.' },
      { label: 'UniVTAC tactile simulation and physical transfer', href: '/research/univtac-platform-encoder-benchmark-2026', description: 'Follow simulated contact data through a tactile representation, task policy, and protocol-bounded physical evaluation.' },
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'Map touch across hands, arms, and humanoid surfaces.' },
      { label: 'Technology context', href: '/technology', description: 'Existing RoboSkin.ai technology overview.' },
    ],
    sources: [
      { label: 'Humanoid visual-tactile-action dataset preprint', href: 'https://arxiv.org/html/2510.25725v2' },
      { label: 'FreeTacMan visuo-tactile data collection preprint', href: 'https://arxiv.org/abs/2506.01941' },
      { label: 'ROS 2 Kilted documentation', href: 'https://docs.ros.org/en/kilted/Releases.html' },
      { label: 'TouchWorld tactile foundation model preprint', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'FeelWorld visuo-tactile world model preprint', href: 'https://arxiv.org/abs/2607.24267' },
      { label: 'UniVTAC simulation, representation, and benchmark preprint', href: 'https://arxiv.org/abs/2602.10093' },
      {
        "label": "Gordon et al., Active Tactile Exploration (v1): method and limitations",
        "href": "https://arxiv.org/html/2510.13595v1"
      },
      {
        "label": "ROMA and ROMI-2K: paper v2, dataset and collection protocol",
        "href": "https://arxiv.org/html/2610.06955v2"
      },
    ],
  },
  {
    path: '/applications/robot-gripper-tactile-sensor',
    title: 'Robot Gripper Tactile Sensor Guide for Contact-Aware Grasping',
    description: "Plan tactile gripper integration by grasp phase, pad mechanics and controller response. Define a trial ledger, damage limits and acceptance evidence.",
    h1: 'Robot gripper tactile sensor guide',
    kicker: 'Evaluation guide',
    intent: 'Buyer and evaluator page for robot gripper tactile sensor, tactile gripper, gripper slip detection, and contact-aware grasping queries.',
    updated: '2026-11-03',
    priority: 0.79,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['robot gripper tactile sensor', 'tactile gripper sensor', 'gripper contact sensing', 'robot gripper touch sensor', 'contact-aware gripper'],
    quickAnswer: [
      'A robot gripper tactile sensor measures contact at the gripping surface so a robot can detect object seating, force patterns, slip, and unstable grasps.',
      'The best gripper sensor depends on the task: delicate handling may need fast slip signals, while broad industrial handling may need durable contact maps and simple replacement.',
      'Evaluation should cover mounting geometry, cable routing, protective layers, calibration drift, signal latency, and whether the controller actually changes behavior from tactile data.',
    ],
    sections: [
      {
        heading: 'What tactile sensing changes for grippers',
        body: [
          'A gripper can close around an object without knowing whether the object is seated, slipping, tilted, or being squeezed too hard. Tactile sensing adds local contact feedback at the surface where grasp failure begins.',
          'This is especially useful when cameras are blocked by fingers, jaws, or the object itself. The tactile signal can reveal contact transitions before the object visibly moves.',
        ],
        bullets: [
          'Contact confirmation before lift or transfer',
          'Slip detection before a drop',
          'Pressure maps for soft, fragile, or irregular objects',
          'Replayable tactile logs for failed grasps',
        ],
      },
      {
        heading: 'Gripper evaluation checklist',
        body: [
          'A gripper evaluation should not only list sensitivity. It must ask how the sensor survives real gripping: abrasion, replacement, cleaning, cable flex, protective skins, and jaw geometry.',
          'Teams should also check software. A sensor that produces a nice plot but cannot publish timestamped robot-ready data is not enough for production evaluation.',
        ],
      },
      {
        heading: 'How gripper sensing connects to the wider system',
        body: [
          'Robot skin defines the surface system, tactile AI explains how contact data is used, and slip detection covers one narrower manipulation problem.',
          'Together these views let teams evaluate the sensing layer, the data path, and the task outcome without collapsing them into one generic category.',
        ],
      },
      ...sensingIntegrationDepth['/applications/robot-gripper-tactile-sensor'],
    ],
    faqs: [
      {
        question: 'Do grippers need tactile sensors if they already have force control?',
        answer:
          'Force control helps with aggregate load. Tactile sensors can add local contact location, pressure distribution, slip, and surface interaction signals that force control alone may not capture.',
      },
      {
        question: 'What is the first gripper tactile feature to validate?',
        answer:
          'Validate contact and slip signals on the actual gripper geometry, with the protective layer and object set that matter for the task.',
      },
      {
        question: 'Is a tactile gripper the same as a robot hand tactile sensor?',
        answer:
          'They overlap, but gripper evaluation focuses on jaw pads, end effectors, replacement, industrial handling, and grasp reliability rather than full-hand dexterity.',
      },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'The broader tactile surface category.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How gripper touch data becomes decisions.' },
      { label: 'Slip detection robot hand', href: '/guides/slip-detection-robot-hand', description: 'A narrower slip-focused guide.' },
      { label: 'Flexible tactile sensor array', href: '/guides/flexible-tactile-sensor-array', description: 'Array tradeoffs for contact maps.' },
    ],
    sources: [
      {
        label: 'CMU tactile information review for robotic manipulation',
        href: 'https://publications.ri.cmu.edu/a-review-of-tactile-information-perception-and-action-through-touch',
      },
      {
        label: 'ACS large-area flexible tactile sensor article',
        href: 'https://pubs.acs.org/doi/10.1021/acsaelm.5c01200',
      },
    ],
    paperBriefIds: ['large-area-flexible-tactile-arrays-2025', 'graphene-liquid-metal-3d-force-2026'],
  },
  {
    path: '/guides/tactile-sensor-for-robots',
    title: 'Tactile Sensor for Robots: Outputs & Evaluation',
    description: "Compare robot tactile sensors by raw signals, derived outputs and calibration. Specify units, frames and validity before choosing a hardware model.",
    h1: 'Tactile sensor for robots',
    kicker: 'Evaluation guide',
    intent: 'Evaluation page for tactile sensor for robots, robot tactile sensor, tactile sensing robotics, and sensor selection searches.',
    updated: '2026-11-03',
    priority: 0.8,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['tactile sensor for robots', 'robot tactile sensor', 'tactile sensing robotics', 'robot sensor evaluation', 'tactile sensor selection'],
    quickAnswer: [
      'A tactile sensor for robots measures physical contact so the robot can understand touch at the surface, not only through vision or joint motion.',
      'Useful comparison criteria include signal type, coverage, resolution, latency, calibration, durability, robot software interface, and task-level benefit.',
      'The best sensor is task-specific: a fingertip, gripper pad, soft skin, and full-body contact surface do not need the same architecture.',
    ],
    sections: [
      {
        heading: 'Build a shortlist around documented outputs',
        body: ['Compare the data a sensor actually exposes before comparing headline performance. An optical image, magnetic reading, reconstructed depth map, and calibrated force estimate are different observations. Software and calibration determine which can become a useful input to your robot.'],
        table: {
          headers: ['Selection question', 'Evidence to collect', 'Why it changes the choice'],
          rows: [
            ['Does the contact fit the sensor?', 'Active area, geometry, mounting, and expected contact locations.', 'A detailed fingertip measurement does not cover contacts elsewhere on the hand.'],
            ['What is measured and what is inferred?', 'Raw sample format, units, reconstruction code, and calibration procedure.', 'Do not compare camera pixels directly with force accuracy or array element count.'],
            ['Can the data reach the controller in time?', 'Capture timestamps, transfer delays, inference time, and response measurements.', 'Sensor frame rate alone does not establish end-to-end control latency.'],
            ['Can the result be reproduced?', 'Hardware revision, code, dataset access, task protocol, and held-out evaluation.', 'A published demo may use a different sensor version, object set, or compute system.'],
          ],
        },
        links: [
          { label: 'DIGIT: raw RGB frames and Python access', href: '/sensors/digit' },
          { label: 'GelSight Mini: specifications and calibration', href: '/sensors/gelsight-mini' },
          { label: 'ReSkin: magnetic observations and replaceable skin', href: '/sensors/reskin' },
          { label: 'New to touch sensing? Compare signal types first', href: '/guides/robot-touch-sensor' },
        ],
      },
      {
        heading: 'Start with the task, not the sensor type',
        body: [
          'A robot tactile sensor can be capacitive, resistive, optical, magnetic, piezoelectric, fluidic, impedance-based, or hybrid. The architecture matters, but the first question is what the robot must do with touch.',
          'Pick the measurable outcome: safer contact, grasp stability, slip response, material handling, tactile logging, or research benchmarking.',
        ],
        bullets: [
          'Manipulation tasks need contact timing, force patterns, and slip cues',
          'Human-robot interaction surfaces need broad, robust contact events',
          'Research platforms need logged, calibrated, reproducible data',
          'Soft robots need flexible mounting and drift-aware interpretation',
        ],
      },
      {
        heading: 'Comparison dimensions',
        body: [
          'Sensor pages often over-focus on sensitivity. For robots, sensitivity is only one dimension. A robot program also needs geometry, replacement, data rate, synchronization, calibration, and controller integration.',
          'A lower-resolution sensor with stable timing and robust packaging can be more useful than a fragile high-resolution sample that cannot survive mounting.',
        ],
      },
      {
        heading: 'How to connect this to robot skin',
        body: [
          'Robot skin may use one tactile sensor type or combine many. Tactile sensors are the building blocks; robot skin is the surface-level system around them.',
          'Keeping those levels separate makes component selection and full-surface integration easier to evaluate.',
        ],
      },
      {
        "heading": "Plan calibration and inspect the data path",
        "body": [
          "A practical robotic tactile sensing workflow connects sensor selection to a measurable target. For optical fingertips, distinguish the raw image baseline from reconstructed depth and independently calibrated force. Then preserve timestamps, units and invalid samples through processing before evaluating an application."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          },
          {
            "label": "Review tactile manipulation applications",
            "href": "/tactile-manipulation"
          }
        ]
      },
      ...sensingIntegrationDepth['/guides/tactile-sensor-for-robots'],
    ],
    faqs: [
      {
        question: 'What is the difference between a tactile sensor and robot skin?',
        answer:
          'A tactile sensor is the sensing element or array. Robot skin is the integrated surface system that includes mounting, electronics, data handling, and robot use.',
      },
      {
        question: 'Which tactile sensor is best for robots?',
        answer:
          'There is no universal best sensor. The correct choice depends on task, geometry, signal needs, durability, data rate, and software integration.',
      },
      {
        question: 'Does an optical tactile image already measure force?',
        answer:
          'No. The image is an observation of a deforming surface. A force output requires a specified estimator and a reference calibration with validated conditions and error.',
      },
    ],
    relatedLinks: [
      { label: 'How to choose a tactile sensor', href: '/guides/how-to-choose-a-tactile-sensor', description: 'Follow a decision workflow and download an acceptance worksheet.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'The integrated surface system.' },
      { label: 'Flexible tactile sensor array', href: '/guides/flexible-tactile-sensor-array', description: 'Array-level sensing tradeoffs.' },
      { label: 'Robot gripper tactile sensor', href: '/applications/robot-gripper-tactile-sensor', description: 'Gripper-specific evaluation.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Compare tactile sensing evidence by robot manipulation task.' },
      { label: 'Robot skin papers', href: '/research/robot-skin-papers', description: 'Source-backed research routes.' },
    ],
    sources: [
      {
        label: 'CMU tactile information review for robotic manipulation',
        href: 'https://publications.ri.cmu.edu/a-review-of-tactile-information-perception-and-action-through-touch',
      },
      {
        label: 'Nature Machine Intelligence full-hand tactile sensing paper',
        href: 'https://www.nature.com/articles/s42256-025-01053-3',
      },
    ],
    paperBriefIds: ['full-hand-tactile-sensing-2025', 'large-area-flexible-tactile-arrays-2025'],
  },
  {
    path: '/guides/robot-touch-sensor',
    title: 'Robot Touch Sensors: Switches, Force & Tactile Arrays',
    description: "Compare contact events, force readings and tactile maps. Define valid, uncertain and missing data before testing touch feedback on a robot.",
    h1: 'Robot touch sensors: which signal do you need?',
    kicker: 'Evaluation guide',
    intent: 'Explain binary contact, force measurement, and spatial tactile sensing to readers choosing their first robot touch signal.',
    updated: '2026-11-03',
    priority: 0.77,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'answers',
    keywords: ['robot touch sensor', 'robot touch sensing', 'robot pressure sensor', 'contact sensor robotics', 'robot tactile feedback'],
    quickAnswer: [
      'A robot touch sensor detects contact at or near the robot surface. It may report a simple event, a pressure value, a force vector, or a spatial tactile pattern.',
      'Touch sensing becomes more valuable when the signal is timestamped, mapped to robot geometry, and used for safety, manipulation, evaluation, or learning.',
      'Robot skin is the broader surface-level integration of touch sensors, packaging, electronics, data handling, and robot behavior.',
    ],
    sections: [
      {
        heading: 'Compare the observation before choosing the device',
        body: ['Touch sensor is a broad label. The useful distinction is what a reading tells the robot and what it leaves unknown. The following is a signal-level comparison, not a ranking of hardware.'],
        table: {
          headers: ['Signal', 'What it can tell you', 'What needs more evidence', 'Example question'],
          rows: [
            ['Binary contact', 'Whether a switch or contact threshold is active.', 'Contact force, location outside the element, and whether an object is slipping.', 'Has the mechanism reached the intended contact?'],
            ['Force or torque', 'A calibrated load at the transducer and its defined axes.', 'A spatial surface map or identification of multiple contacts.', 'How did the applied load change during the motion?'],
            ['Tactile array', 'A pattern of readings across sensing elements.', 'Units, pressure or force reconstruction, crosstalk, and response after mounting.', 'Where on this surface is contact distributed?'],
            ['Optical tactile image', 'How a deformable sensing surface appears to the camera.', 'Geometry or force estimates without a suitable reconstruction and calibration method.', 'How does the local contact shape change?'],
          ],
        },
      },
      {
        heading: 'Plan a first contact-sensing test',
        body: ['Choose one observable event and an independent reference, then record the raw reading before adding a control response. Repeat no-contact and contact conditions, including mounting changes and plausible sources of noise.'],
        bullets: ['Log time, units or raw-value meaning, sensor location, and the reference event.', 'Define the threshold or model using one set of trials and check it on separate trials.', 'Count missed events and false alarms; inspect delay rather than reporting accuracy alone.', 'If a controller uses the signal, record the resulting motion and object outcome separately.'],
        links: [
          { label: 'Inspect synthetic tactile samples in Python', href: '/guides/python-tactile-data-processing' },
          { label: 'Compare tactile sensor hardware for the next step', href: '/sensors' },
        ],
      },
      {
        heading: 'Simple contact versus tactile sensing',
        body: [
          'A binary contact sensor can report a contact event under its defined conditions. Other tactile systems may expose spatial patterns or derived force and slip estimates. Each additional output needs its own documented processing and validation.',
          'Both can be useful. The problem is when a page treats all touch sensors as if they support the same robot behavior.',
        ],
        bullets: [
          'Contact event sensors for safety and state transitions',
          'Pressure sensors for load and grip feedback',
          'Tactile arrays for contact maps',
          'Slip-sensitive systems for manipulation feedback',
        ],
      },
      {
        heading: 'What to ask before implementation',
        body: [
          'Teams should define what the controller or evaluator will do with the signal. If the signal only appears on a dashboard, it may not improve the robot.',
          'A useful touch sensor plan includes timing, frame mapping, calibration, logging, data storage, and a fallback behavior when readings are noisy.',
        ],
      },
      {
        heading: 'How to choose the right sensing route',
        body: [
          'The right route depends on the system boundary: gripper pads, full hands, tactile arrays, integrated robot skin, or a ROS 2 data pipeline.',
          'Choose the narrowest route that matches the component, surface, software layer, or robot task being evaluated.',
        ],
      },
      ...sensingIntegrationDepth['/guides/robot-touch-sensor'],
    ],
    faqs: [
      {
        question: 'Is a robot touch sensor always tactile AI?',
        answer:
          'No. It becomes part of tactile AI when touch data is processed and used for robot decisions, evaluation, or learning.',
      },
      {
        question: 'Can a simple contact sensor be enough?',
        answer:
          'Yes, when the task only needs a contact event. Safety-related use requires a separately engineered and validated safety function; an ordinary switch is not sufficient evidence.',
      },
      {
        question: 'What should I evaluate next?',
        answer:
          'Use robot skin for the integrated surface concept, tactile sensor for robots for selection criteria, and ROS 2 tactile sensing for data pipelines.',
      },
    ],
    relatedLinks: [
      { label: 'Tactile sensor for robots', href: '/guides/tactile-sensor-for-robots', description: 'Selection criteria for robot tactile sensors.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'The broader surface system.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Why touch data matters for robot learning.' },
      { label: 'ROS 2 tactile sensing', href: '/guides/ros2-tactile-sensing', description: 'Data and replay workflow for touch signals.' },
    ],
    sources: [
      {
        label: 'CMU tactile information review for robotic manipulation',
        href: 'https://publications.ri.cmu.edu/a-review-of-tactile-information-perception-and-action-through-touch',
      },
      {
        label: 'ROS 2 Kilted documentation',
        href: 'https://docs.ros.org/en/kilted/Releases.html',
      },
    ],
  },
  {
    path: '/guides/slip-detection-robot-hand',
    title: 'Slip Detection for Robot Hands and Tactile Grippers',
    description: "Evaluate robot slip detection with event labels, held-out objects, false alarms, detection delay and closed-loop recovery, with a practical trial checklist.",
    h1: 'Slip detection for robot hands',
    kicker: 'Evaluation guide',
    intent: 'Manipulation page for slip detection robot hand, gripper slip detection, tactile slip sensing, and grasp stability searches.',
    updated: '2026-11-03',
    priority: 0.78,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['slip detection robot hand', 'gripper slip detection', 'tactile slip sensing', 'robot grasp stability', 'robot hand slip sensor'],
    quickAnswer: [
      'Slip detection uses tactile, force, vibration, optical or multimodal observations to identify relative motion at a contact. Detecting incipient slip before gross sliding is a separate claim that requires its own labels and timing evidence.',
      'For robot hands and grippers, slip detection only matters if the controller can react quickly enough to adjust grip, pose, or task state.',
      'Credible slip evaluation separates sensing demonstrations from closed-loop robot behavior under realistic grasp conditions.',
    ],
    sections: [
      {
        heading: 'What slip detection measures',
        body: [
          'Slip can appear as changing shear force, vibration, contact movement across a tactile array, optical pattern shift, or a learned event classification. The sensor type is less important than whether the signal predicts grasp failure early enough.',
          'The robot also needs context. A sliding object may require more normal force, a different finger pose, or a safe release depending on object fragility and task constraints.',
        ],
        bullets: [
          'Early slip onset before a visible drop',
          'Direction and speed of contact movement when available',
          'Confidence signal for controller decisions',
          'Replay logs that show whether reaction timing was fast enough',
        ],
      },
      {
        heading: 'Validation questions',
        body: [
          'Bench slip detection is not enough. Ask whether slip was detected during real manipulation, with the same skin, object set, and gripper geometry.',
          'Latency matters. A perfect classifier that fires too late will not save the grasp.',
        ],
      },
      {
        heading: 'Where slip detection fits',
        body: [
          'Slip detection is a specific manipulation problem within the broader robot skin and tactile sensing stack.',
          'It is most useful when teams can connect the contact signal to reaction latency, controller behavior, and grasp outcomes.',
        ],
      },
      ...sensingIntegrationDepth['/guides/slip-detection-robot-hand'],
    ],
    faqs: [
      {
        question: 'Can slip detection work without tactile arrays?',
        answer:
          'Yes. Slip can be detected with force, vibration, optical, or event-based signals. Arrays are useful when contact movement across the surface matters.',
      },
      {
        question: 'Why can a slip detector pass offline evaluation and still fail on a robot?',
        answer:
          'Possible causes include shared episodes across train and test, changed objects or sensor instances, late detection, and a controller that cannot recover within the remaining time. Report detection and recovery results separately rather than naming a universal biggest cause.',
      },
      {
        question: 'Should slip detection be tested on the final gripper?',
        answer:
          'Yes. Mounting, protective layers, object materials, and jaw geometry can all change slip signals.',
      },
    ],
    relatedLinks: [
      { label: 'From tactile sensing to robot action', href: '/guides/tactile-feedback-for-physical-ai', description: 'Compare six studies with success definitions, trial counts and resource limits.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Hand-level tactile sensing context.' },
      { label: 'Robot gripper tactile sensor', href: '/applications/robot-gripper-tactile-sensor', description: 'Gripper-level contact sensing context.' },
      { label: 'Graphene 3D force brief', href: '/research/graphene-liquid-metal-3d-force-2026', description: 'Source-backed multi-axis force and slip research.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How slip signals become behavior.' },
    ],
    sources: [
      {
        label: 'NIST tactile slip detection for industrial robot grasping',
        href: 'https://www.nist.gov/publications/slip-detection-analysis-and-calibration-univariate-tactile-signals',
      },
      {
        label: 'University of Cambridge graphene-based artificial skin report',
        href: 'https://www.cam.ac.uk/research/news/graphene-based-artificial-skin-brings-human-like-touch-closer-to-robots',
      },
    ],
    paperBriefIds: ['graphene-liquid-metal-3d-force-2026', 'full-hand-tactile-sensing-2025'],
  },
  {
    path: '/guides/robot-skin-vs-e-skin',
    title: "Robot Skin vs E-Skin: Uses and Differences",
    description: "Compare robot skin vs e-skin by application and sensing role. See when the terms overlap and how tactile AI uses the resulting signal.",
    h1: 'Robot skin vs e-skin',
    kicker: 'Comparison guide',
    intent: 'Comparison page for robot skin vs e-skin, robotic skin vs electronic skin, and terminology disambiguation searches.',
    updated: '2026-11-03',
    priority: 0.8,
    changeFrequency: 'monthly',
    schemaType: 'WebPage',
    visualKey: 'answers',
    keywords: ['robot skin vs e-skin', 'robotic skin vs electronic skin', 'robot skin e-skin difference', 'e-skin robotics', 'robot tactile skin'],
    quickAnswer: [
      'E-skin means electronic skin: skin-like sensing systems that may combine flexible sensors with processing, communications or other functions. Their intended use can be wearable, robotic or another interface.',
      'Robot skin means tactile sensing applied to a robot surface, usually with robot-specific mounting, data, calibration, and control needs.',
      'The terms overlap when an e-skin layer is used as the tactile surface of a robot hand, gripper, prosthetic, arm, or body cover.',
    ],
    sections: [
      {
        heading: 'The practical difference',
        body: [
          'In this comparison, e-skin emphasizes skin-like electronics and robot skin emphasizes the robot-facing integration. This is a useful reading convention, not a universal taxonomy: research projects can use either term for a complete system.',
          'A research article may show a flexible electronic skin sample. A robot skin system needs that sample to survive mounting, bending, wiring, calibration, data handling, and robot use.',
        ],
        bullets: [
          'Use e-skin when the focus is electronic skin material or flexible sensing',
          'Use robot skin when the focus is a robot surface that senses contact',
          'Use tactile AI when the focus is interpreting touch data for action or evaluation',
          'Use tactile sensor when the focus is the sensing element or array itself',
        ],
      },
      {
        heading: 'Where the terms overlap',
        body: [
          'The overlap is large. A soft e-skin wrapped around a robot fingertip is also robot skin. A flexible tactile array on a gripper pad may be described as electronic skin, tactile sensor array, or robot skin depending on the article.',
          'The clearest explanation does not treat every synonym as a separate concept. It gives each term a practical role and connects the overlapping layers.',
        ],
      },
      {
        heading: 'How RoboSkin.ai separates the terms',
        body: [
          'The robot skin page answers the core robotics definition. The e-skin page explains electronic skin. This comparison page resolves the overlap. Research briefs then show source-backed examples.',
          'Use the comparison to define the evidence you need: material characterization, installed coverage, a calibrated output or a validated robot action.',
        ],
      },
      ...sensingIntegrationDepth['/guides/robot-skin-vs-e-skin'],
    ],
    faqs: [
      {
        question: 'Should I search robot skin or e-skin?',
        answer:
          'Search robot skin for robotics applications and e-skin for electronic skin materials or flexible sensing research. Search both when studying tactile surfaces for robots.',
      },
      {
        question: 'Can e-skin be used outside robotics?',
        answer:
          'Yes. E-skin also appears in wearables, health monitoring, prosthetics, human-machine interfaces, and flexible electronics research.',
      },
      {
        question: 'Does the term robot skin mean the system is certified for human contact?',
        answer:
          'No. The name identifies a sensing or integration concept. It does not establish a validated safety function or certification for the intended robot application.',
      },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'Definition and robotics context.' },
      { label: 'E-skin', href: '/e-skin', description: 'Electronic skin and flexible sensor context.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How touch data becomes behavior.' },
      { label: 'Soft robotic skin', href: '/applications/soft-robotic-skin', description: 'A robot-facing application of flexible sensing.' },
      { label: 'Flexible tactile sensor array', href: '/guides/flexible-tactile-sensor-array', description: 'The array-level technology behind many skin systems.' },
      { label: 'Glossary', href: '/glossary', description: 'Broader terminology matrix.' },
    ],
  },
  {
    revisionNote: "November 9, 2026: added 13 source-linked literature records, separating recent papers and revisions, publication-status evidence, and two earlier institutional references. Original briefs and the claim-to-evidence reading method retained; no reproduction claimed.",
    path: '/research/robot-skin-papers',
    title: 'Robot Skin Papers and Tactile Sensing Research Index',
    description:
      "Find recent tactile robotics papers, lab sources and publication status. Compare sensing methods, source versions, experimental limits and research routes.",
    h1: 'Robot skin papers and tactile sensing research index',
    kicker: 'Research guide',
    intent: 'Research index for robot skin papers, tactile AI papers, e-skin research, and source-backed technical briefs.',
    updated: "2026-11-09",
    priority: 0.78,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'resources',
    keywords: ['robot skin papers', 'robot skin research', 'tactile AI papers', 'e-skin papers', 'robot tactile sensing research', 'recent tactile robotics papers', 'LumiTac', 'ToFTouch', 'physical tactile cues'],
    quickAnswer: [
      'Start with 13 source-linked records spanning recent tactile papers and revisions, publication-status updates and two earlier institutional references, then follow the original robot-skin research routes below.',
      'It is not a claim that RoboSkin.ai produced the original papers. It is a source-backed editorial index that links public sources to practical robotics interpretation.',
      'Use it as a starting point for understanding which papers map to materials, sensor arrays, full-hand sensing, software pipelines, and application constraints.',
    ],
    sections: [
      ...recentTactilePaperSections,
      {
        "id": "paper-claim-trace",
        "heading": "Turn a paper into a checkable claim, not a technology endorsement",
        "body": [
          "Start with the decision the paper could change. A material response may justify a sensor experiment; a calibrated sensor result may justify an integration trial; a task comparison may justify evaluating a policy. These are different conclusions. Record the smallest claim supported by the experiment before deciding what to build or buy.",
          "For example, SoftMimicGen studies synthetic demonstrations for deformable-object manipulation. Its March 26, 2026 paper describes a data-generation pipeline and policy evaluations. A successful generated demonstration is an accepted training sample; it is not itself a successful trial of a policy learned from those samples. Neither result establishes a tactile measurement that the experiment did not collect."
        ],
        "table": {
          "headers": [
            "Reading step",
            "Evidence to retain",
            "Question before transferring the result"
          ],
          "rows": [
            [
              "Identify the claim",
              "Paper version, section or table, authors and publication status",
              "Is this a stated goal, measured outcome or interpretation?"
            ],
            [
              "Describe the experiment",
              "Sensor, robot, objects, protocol, metric and denominator",
              "Which conditions resemble the intended deployment?"
            ],
            [
              "Inspect the comparison",
              "Baseline, data budget, assistance and aggregation rule",
              "Are the differences attributable to the proposed component?"
            ],
            [
              "Trace the artifact",
              "Exact code/data/model revision and its access terms",
              "Does the available artifact cover the reported experiment?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Write the uncertainty beside the result",
            "body": [
              "A useful evidence note names both what was shown and what remains untested. If only an abstract is accessible, record that limit; do not infer the missing protocol from a publicity summary. If a later paper version changes a table, cite the version actually read and keep the earlier comparison distinguishable.",
              "Use this page to choose a research route, the structured index to compare recorded attributes, and individual research briefs for method-level analysis. The workflow above is an editorial reading aid. It does not mean RoboSkin.ai executed the referenced code or independently reproduced the results."
            ]
          }
        ],
        "links": [
          {
            "label": "SoftMimicGen: original paper and version history",
            "href": "https://arxiv.org/abs/2603.25725"
          },
          {
            "label": "Read the SoftMimicGen method and metric analysis",
            "href": "/research/softmimicgen-synthetic-data-sim-to-real-2026"
          },
          {
            "label": "Compare research evidence fields",
            "href": "/research-index"
          },
          {
            "label": "Separate benchmark metrics and protocols",
            "href": "/benchmarks"
          },
          {
            "label": "Check data access and license evidence",
            "href": "/datasets"
          }
        ]
      },
      {
        heading: 'How to read robot skin papers',
        body: [
          'A strong robot skin paper usually combines material behavior, sensor geometry, signal interpretation, and a use case. A weak reading only looks at the headline claim that robots can feel.',
          'Readers should separate reported experimental results from deployment assumptions. Performance in a lab sample does not automatically transfer to a full humanoid hand or industrial gripper.',
        ],
        bullets: [
          'Identify what signal is measured: pressure, shear, slip, temperature, damage, or multimodal input',
          'Check whether the result is shown on a flat sample, fingertip, full hand, gripper, or body surface',
          'Look for calibration, drift, durability, latency, and data-interface details',
          'Ask whether the tactile signal changes a robot behavior or only demonstrates sensing',
        ],
      },
      {
        heading: 'Research lanes to explore',
        body: [
          'Useful research lanes include materials and e-skin, robot hand tactile sensing, tactile AI software, datasets and benchmarks, and application-specific evaluation.',
          'Each lane gives readers a distinct path through materials, sensing, integration, and robot-learning evidence.',
        ],
      },
      {
        heading: 'Why source boundaries matter',
        body: [
          'This index keeps public source claims separate from RoboSkin.ai editorial analysis. That protects credibility and avoids implying product availability, customer use, benchmark values, or certification claims that are not published.',
          'Visible source boundaries and concrete evaluation questions also make the analysis easier to verify and cite than a generic summary.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this a complete database of robot skin papers?',
        answer:
          'No. It is an initial research route that can incorporate new source-backed briefs organized by material, sensor type, software stack, and application.',
      },
      {
        question: 'What papers should be added first?',
        answer:
          'Prioritize papers that explain full-hand tactile sensing, soft e-skin materials, large-area tactile arrays, ROS 2 or robot middleware pipelines, and tactile datasets.',
      },
      {
        question: 'Why use a research index?',
        answer:
          'A research index gives readers one source-backed route for comparing papers, sensing methods, evidence levels, and implementation limits.',
      },
    ],
    relatedLinks: [
      { label: 'Open the structured research index', href: '/research-index', description: 'Compare normalized sensing principles, modalities, evidence levels, and limitations.' },
      { label: 'Research index', href: '/research', description: 'Existing source-backed technical briefs.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'Core definition and category page.' },
      { label: 'EU FP7 ROBOSKIN project', href: '/research/eu-roboskin-project', description: 'Separate the historical research consortium from the independent RoboSkin.ai platform.' },
      { label: 'E-skin', href: '/e-skin', description: 'Electronic skin and soft sensor context.' },
      { label: 'Submit a source', href: '/contact?requestType=research', description: 'Suggest a paper or correction.' },
    ],
    sources: [
      {
        label: 'University of Cambridge graphene-based artificial skin report',
        href: 'https://www.cam.ac.uk/research/news/graphene-based-artificial-skin-brings-human-like-touch-closer-to-robots',
      },
      {
        label: 'University of Cambridge single-material electronic skin report',
        href: 'https://www.cam.ac.uk/stories/robotic-skin',
      },
      {
        label: 'Nature Machine Intelligence full-hand tactile sensing paper',
        href: 'https://www.nature.com/articles/s42256-025-01053-3',
      },
      {
        label: 'RSC temperature/pressure bimodal tactile sensing review',
        href: 'https://pubs.rsc.org/en/content/articlehtml/2025/tc/d5tc02514a',
      },
      {
        label: 'Frontiers event-based opto-tactile skin article',
        href: 'https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2025.1735068/full',
      },
      {
        label: 'Chemical Engineering Journal self-healing e-skin article',
        href: 'https://www.sciencedirect.com/science/article/pii/S1385894725132531',
      },
      {
        label: 'ROS 2 documentation',
        href: 'https://docs.ros.org/',
      },
      {
        label: 'ACS large-area flexible tactile sensor article',
        href: 'https://pubs.acs.org/doi/10.1021/acsaelm.5c01200',
      },
    ],
    paperBriefIds: [
      'graphene-liquid-metal-3d-force-2026',
      'single-material-soft-robotic-skin-2025',
      'full-hand-tactile-sensing-2025',
    ],
  },
  {
    path: '/guides/robot-skin-vs-tactile-sensor',
    title: 'Robot Skin vs Tactile Sensor: System and Component Difference',
    description: "Separate tactile sensor specifications from robot skin integration. Map coverage, calibration, data interfaces and maintenance responsibilities.",
    h1: 'Robot skin vs tactile sensor',
    kicker: 'Comparison guide',
    intent: 'Comparison page for robot skin vs tactile sensor, robot tactile sensor, tactile sensing surface, and robot skin system searches.',
    updated: '2026-11-03',
    priority: 0.8,
    changeFrequency: 'monthly',
    schemaType: 'WebPage',
    visualKey: 'answers',
    keywords: ['robot skin vs tactile sensor', 'tactile sensor component', 'sensor versus system', 'robot skin system', 'robot skin integration'],
    quickAnswer: [
      'A tactile sensor is a component or array that measures contact signals such as pressure, force, shear, slip, strain, or temperature.',
      'Robot skin is the larger robot-facing system: a tactile surface, mounting layer, electronics, calibration, data pipeline, and control or evaluation workflow.',
      'A robot may use tactile sensors without having full robot skin. Robot skin usually includes tactile sensors but also adds coverage, packaging, software, and robot integration constraints.',
    ],
    sections: [
      {
        heading: 'Component versus system',
        body: [
          'A tactile sensor can be a fingertip pad, force cell, pressure matrix, optical tactile unit, flexible array, or multimodal sensing element. It answers what is measured at a contact point or surface.',
          'Robot skin answers a broader robotics question: how a robot surface senses contact across geometry, survives use, routes data, preserves calibration, and gives the robot a usable signal.',
        ],
        bullets: [
          'Use tactile sensor when evaluating the sensing component or output',
          'Use robot skin when evaluating coverage, mounting, durability, and robot integration',
          'Use tactile AI when the touch data changes behavior, classification, or evaluation',
          'Use e-skin when the focus is flexible electronic skin materials',
        ],
      },
      {
        heading: 'Why the distinction matters',
        body: [
          'Treating robot skin and tactile sensors as exact synonyms hides important system boundaries. A good tactile sensor can still fail as robot skin if it cannot be mounted, calibrated, protected, serviced, or synchronized with robot state.',
          'Likewise, a broad robot skin concept still depends on concrete sensor choices. The system needs enough signal quality, spatial coverage, data rate, and reliability for the task.',
        ],
      },
      {
        heading: 'How to evaluate claims',
        body: [
          'Ask whether the source demonstrates a component, a surface, or a robot behavior. A benchtop tactile sensor test is valuable, but it is not the same as a robot hand using robot skin to adjust grip during manipulation.',
          'A useful comparison should identify what was measured, how the sensor was mounted, whether data was logged, and whether the tactile signal changed a real robot decision.',
        ],
      },
      ...sensingIntegrationDepth['/guides/robot-skin-vs-tactile-sensor'],
    ],
    faqs: [
      {
        question: 'Is robot skin just many tactile sensors?',
        answer:
          'Not only. Arrays of tactile sensors can be part of robot skin, but robot skin also includes packaging, coverage, calibration, data handling, replacement strategy, and robot-facing interpretation.',
      },
      {
        question: 'Which term should I use?',
        answer:
          'Use tactile sensor for component selection and measurement questions. Use robot skin for full-surface robot integration, humanoid hands, grippers, and Physical AI contact feedback.',
      },
      {
        question: 'When does replacing a sensor require a system check?',
        answer:
          'When the replacement changes coverage, mounting, calibration, timing or processing assumptions used by the robot. Check the installed configuration and task response rather than accepting mechanical fit as proof of equivalence.',
      },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'System-level definition and category overview.' },
      { label: 'Tactile sensor for robots', href: '/guides/tactile-sensor-for-robots', description: 'Component selection and evaluation criteria.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'How touch data becomes useful robot behavior.' },
      { label: 'Robot skin vs e-skin', href: '/guides/robot-skin-vs-e-skin', description: 'Adjacent terminology comparison.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Hand-level application context.' },
      { label: 'Research routes', href: '/research/robot-skin-papers', description: 'Source-backed research paths.' },
    ],
    sources: [
      {
        label: 'University of Cambridge graphene-based artificial skin report',
        href: 'https://www.cam.ac.uk/research/news/graphene-based-artificial-skin-brings-human-like-touch-closer-to-robots',
      },
      {
        label: 'Nature Machine Intelligence full-hand tactile sensing paper',
        href: 'https://www.nature.com/articles/s42256-025-01053-3',
      },
    ],
    paperBriefIds: ['graphene-liquid-metal-3d-force-2026', 'full-hand-tactile-sensing-2025'],
  },
  {
    path: '/guides/tactile-feedback-for-physical-ai',
    revisionNote: "November 4, 2026: rechecked the cited v1 papers and added limits for using latency and resolution ablations in hardware decisions. September resource-access observations remain historical; no new data download or robot test was performed.",
    title: "Tactile Feedback for Physical AI: What to Test",
    description: "Use tactile feedback evidence to distinguish contact detection, control improvements and robot task outcomes. Check baselines and transfer limits.",
    h1: "Tactile feedback for Physical AI",
    kicker: 'Tactile feedback · evidence review',
    intent: 'Existing tactile feedback guide expanded to explain when perception improvements change robot actions and how to select evidence and data; no duplicate research URL.',
    updated: '2026-11-04',
    priority: 0.82,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['tactile feedback for Physical AI', 'tactile sensing to robot action', 'slip detection latency', 'tactile policy evaluation', 'robot manipulation success', 'tactile datasets'],
    quickAnswer: ['Better tactile perception can improve robot actions, but a higher classification score alone does not establish better manipulation. The signal must arrive in time, enter a useful representation, and drive a controller trained for the task.', 'The strongest evidence here comes from matched input ablations and explicitly defined physical outcomes. A simulation benchmark, a predicted touch map and a real-robot success rate answer different questions.', 'All experimental results below are reported by the original authors. RoboSkin checked papers and resource pages on September 18, 2026; we did not collect these datasets, run these experiments or independently reproduce the results.'],
    sections: [
{
  "heading": "Continue with the implementation evidence",
  "body": [
    "The paper-specific reviews expand the measurement and implementation details behind this comparison: independent slip labels and latency tails, the coupling between control rate and history, and the sensor-to-camera transformation used by contact overlays. Each retains the source version and current resource-access boundary."
  ],
  "links": [
    {
      "label": "SlipSense: detector labels, latency and recovery",
      "href": "/research/slipsense-multimodal-slip-detection-2026"
    },
    {
      "label": "Touch2Trace: policy timing and tactile history",
      "href": "/research/touch2trace-tactile-cable-tracing-2026"
    },
    {
      "label": "Visible Touch: contact projection and task failures",
      "href": "/research/visible-touch-contact-overlays-visuomotor-policies-2026"
    }
  ]
},
      {
        heading: 'Physical AI tactile feedback evaluation metrics: three different claims',
        body: ['Perception accuracy or Macro F1 measures agreement with labels under a particular split. It says little about whether a robot receives the right signal before losing contact. Slip latency measures time from a defined onset to detection; it still leaves communication, control computation and actuator response outside the outcome unless those stages are explicitly timed.', 'Task success asks whether the robot achieves a defined physical goal within a budget. It can improve because of touch, extra demonstrations, a different model, a recovery behavior or easier initial conditions. To attribute the improvement to tactile feedback, compare policies with matched training and evaluation, then inspect failures as well as average scores.', 'Evaluate latency, synchronization, drift, repeatability, and task outcome together. Follow the whole chain: contact → timestamped observation → useful feature → action command → actuator response → physical outcome. The studies below expose different weak points in that chain. Their percentages should not be ranked against one another.'],
      },
      {
        heading: 'SlipSense: detection is only the beginning of recovery',
        body: ['SlipSense combines a TacV5 normal-pressure array sampled at 240 Hz with accelerometer data sampled at 8 kHz. The v1 study reports over 1.4 million synchronized frames from 37 objects, including 28 training objects and 9 held out for evaluation. Its default-window result is about 96.7% Macro F1; Table 1 separately reports 96.77% for UMI in-distribution and 95.75% for held-out-object UMI evaluation. Those are classification results, not grasp success rates.', 'The authors report that 76% of slip events are detected within 23.1 ms, including 2.3 ms average model inference on an RTX A4500. This is neither a maximum delay nor the complete anti-slip loop time. In a separate physical intervention test, four operators pull 10 unseen objects over 100 trials: the controller prevents loss in 95/100 trials, with about 50 ms from detection to peak grasp force. These timings come from different measurements and should not be added into a claimed universal latency.', 'All 100 pull events were detected, but five objects were still lost when the inward recovery motion pushed an edge-grasped cable out. Better detection cannot repair a poorly chosen action. The paper also leaves quantitative latency during active robot manipulation unresolved. Transfer is across TacV5 units, mounting locations and platforms; it does not demonstrate transfer to arbitrary tactile sensor types.'],
        links: [
          {
            label: 'SlipSense: Sections 3, 5 and 7; Tables 1–2',
            href: 'https://arxiv.org/html/2609.15910v1',
          },
          {
            label: 'Slip detection and grasp recovery guide',
            href: '/guides/slip-detection-robot-hand',
          },
        ],
      },
      {
        heading: 'Touch2Trace: the policy needs the right history at the right rate',
        body: ['Touch2Trace uses TacV5 pressure sensing on a fixed Tesollo DG-5F hand. In the matched 60 Hz TF-GMM comparison, adding tactile observations to joint positions increases mean Ethernet-cable tracing distance from 0.2 cm to 20.1 cm. The reported 93% is SR@10: reaching at least 10 cm. At the stricter 20 cm threshold, SR@20 is 57%. Each condition uses three seeds and 30 evaluation trials in total; starts aborted before five seconds are excluded.', 'The default policy uses 15 frames, roughly 250 ms of history at 60 Hz, and a frozen pretrained tactile encoder. With 12 task demonstrations totaling 10.1 minutes, freezing outperforms continued fine-tuning: 20.1 cm versus 4.7 cm. This supports preserving useful representations in this small-data setting, not a general rule that tactile encoders should never be fine-tuned.', 'Frequency and history must be read together. Holding the stack at 15 frames gives the 30 Hz condition a longer 500 ms window; its distance is 5.7 cm. Holding the window near 250 ms instead reduces that 30 Hz result to 0.2 cm. The reported 60 Hz and 250 ms operating point is task-specific, not an industry standard.', 'Training uses one USB cable in ring routing, with evaluation on three additional cables and limited routing changes. The fixed hand controls only 8 of 20 degrees of freedom, without an arm. This is evidence for bounded cable tracing, not general dexterous manipulation.'],
        links: [
          {
            label: 'Touch2Trace: Tables 1 and 3; Section 5; Appendix G',
            href: 'https://arxiv.org/html/2609.15921v1',
          },
        ],
      },
      {
        heading: 'Visible Touch: put contact where the visual policy can use it',
        body: ['Visible Touch renders contact markers into the RGB observations already consumed by a visuomotor policy. This avoids adding a dedicated tactile encoder, but still requires sensor geometry, camera-coordinate calibration, signal normalization and policy training. The real setup uses an xArm7, a parallel-jaw gripper, two cameras and custom magnetic contact sensors.', 'In the v1 real-robot evaluation, each condition has 30 trials per task. Multi-arrows raises complete test-tube transfer and insertion from 0/30 to 16/30. Its preceding tube-pick stage reaches 24/30, which is not the complete task success rate. Charger insertion remains only 2/30, despite 18/30 successful picks. The final stage, not an average of intermediate stages, defines end-to-end completion.', 'The study compares overlays with position-only markers, binary contact and the same contact arrows delivered as a separate image stream. These controls help separate geometric localization from contact content and its spatial delivery. Training shares the underlying demonstrations across conditions: 100 collected per task, 397 accepted overall. Benefits remain tied to the tested sensor, calibration and task distribution.', 'Version choice matters: the official project page still identifies anonymous authors and submission status, and lists a 28.9-point miniVLA fine-tuning gain; arXiv v1 reports 25.3 points under its stated comparison. This review uses arXiv v1 throughout. The real-world insertion counts agree across both sources. No working official code or dataset download was identified on the reviewed project page, so its openness claims are not treated as a reproducible release.'],
        links: [
          {
            label: 'Visible Touch: Section 4.2 and Appendix F, Table 15',
            href: 'https://arxiv.org/html/2609.14156v1',
          },
          {
            label: 'Visible Touch official project',
            href: 'https://visibletouch.github.io/',
          },
        ],
      },
      {
        heading: 'Bench2Dex and STAR: simulation coverage and physical data answer different questions',
        body: ['Bench2Dex provides 26 bimanual task–embodiment settings across 12 dexterous hands and about 1,300 teleoperated simulation demonstrations. Its tactile maps encode simulated contact geometry, not a physical sensor’s measured output. The benchmark evaluates stable completion: a terminal predicate must remain true for its configured dwell time, 0.5 seconds by default. Partial stage completion is a separate metric.', 'Each policy has 50 rollouts per setting and perturbation channel; four policies and four channels yield 20,800 evaluation episodes. This is useful for controlled robustness comparisons, but the main policy results are not a tactile-on/off ablation. Supporting multiple hands also does not prove zero-shot transfer between hands. See the existing Bench2Dex review for the observation schema and evaluation protocol.', 'STAR instead reports 200 hours of physical bimanual data: 10,576 trajectories over 65 tasks, with vision, tactile readings, state and commands aligned by timestamp to 30 Hz. That alignment rate is not the raw tactile sampling rate. The approximately 61% four-task mean follows 100 task-specific post-training trajectories per task and 20 evaluation trials per method per task.', 'STAR’s evaluation objects are absent from pretraining but present in task-specific post-training; only the evaluated initial configurations are held out at that stage. Calling this unseen-object zero-shot generalization would erase the adaptation step. In the two-task tactile ablation, removing touch reduces mean success from 60% to 45%, with the improvement concentrated in earbud flipping; stacked-book retrieval remains 55% in both conditions. Sensor coverage and task mechanics matter.', 'Resource availability is independent of scientific value. Bench2Dex has public code and file listings. The pinned teleopdata card labels the dataset Apache-2.0. File-level terms, asset rights and checkpoint terms remain unverified. STAR’s official project describes the dataset but exposes no verified download or reuse license. The directory therefore lists the former as simulation data with a public manifest and the latter separately as a paper-linked data candidate.'],
        links: [
          {
            label: 'Bench2Dex: Sections 3–4 and Appendix D',
            href: 'https://arxiv.org/html/2609.15726v1',
          },
          {
            label: 'STAR: Sections IV–VI; Tables I and III',
            href: 'https://arxiv.org/html/2609.12549v1',
          },
          {
            label: 'Bench2Dex detailed resource review',
            href: '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026',
          },
          {
            label: 'Bench2Dex dataset record',
            href: '/datasets#dataset-bench2dex',
          },
          {
            label: 'STAR candidate and unresolved access',
            href: '/datasets#candidate-star',
          },
        ],
      },
      {
        heading: 'PredTac: useful predicted contact is not proof that sensing is replaceable',
        body: ['PredTac trains a tactile predictor from paired visual/state inputs and tactile supervision, then uses its predictions for downstream policy learning and execution. On a RealMan RM65B with a WHEELTEC gripper and PaXini M3025 arrays for the measured-touch condition, the three physical tasks each have 30 trials per condition. Predicted-touch ACT averages 70.0% success, versus 72.2% with measured touch and 21.1% for visual ACT.', 'These means weight USB insertion, barbed-connector manipulation and valve rotation equally. USB and Barbed completion are judged manually; Valve requires a recorded angle from 85° to 95° while maintaining the grasp. Near observed averages over these trials do not establish statistical equivalence or interchangeability under sensor noise, new objects or unobserved disturbances.', 'Barbed also uses different ACT sizes and training schedules: visual ACT has 512 hidden units, seven decoder layers and 10,000 updates; tactile ACTs have 256 units, four layers and 4,000 refinement updates. That comparison measures deployed systems, not an isolated change of input modality. The predictor still needs tactile targets. The supported claim is reduced dependence on measured touch in the tested downstream stages, not learning without tactile data or a general replacement for tactile sensors.'],
        links: [
          {
            label: 'PredTac: Sections IV-F, V-C and VI; Table III',
            href: 'https://arxiv.org/html/2609.15198v1',
          },
          {
            label: 'Visuo-tactile world-model context',
            href: '/guides/visuo-tactile-world-models-robot-manipulation',
          },
        ],
      },
      {
        heading: 'Evidence comparison: read the protocol before the percentage',
        body: ['This table compares what was measured, not who won. All figures are author-reported; no independent reproduction was verified in this review. Scroll horizontally on small screens to read the training and access columns. The versioned sources directly below support each row.'],
        table: {
          headers: ['Study', 'Perception or control', 'Hardware / task', 'Metric and success definition', 'Trials', 'Tactile ablation', 'Task training', 'Generalization boundary', 'Resource access'],
          rows: [
            ['SlipSense', 'Classification + reactive control', 'TacV5; UMI / Tesollo; induced slip and pulls', '~96.7% Macro F1; 76% ≤23.1 ms including inference; 95/100 losses prevented', '3 model seeds; 100 pulls / 10 unseen objects', 'Pressure, vibration and fused inputs', '28 training objects; slip labels from test-stand displacement', 'Held-out objects and TacV5 units; active-motion latency unresolved', 'Paper available; official code/data release not verified'],
            ['Touch2Trace', 'Learned physical control', 'Fixed DG-5F + TacV5; cable tracing', '0.2→20.1 cm; SR@10 93%, SR@20 57%', '3 seeds × 10 trials; <5 s starts excluded', 'Matched proprioception vs +touch at 60 Hz', '12 demos / 10.1 min on USB-0 ring; pretrained encoder', '3 additional cables / limited routing; one fixed hand', 'Paper available; dataset openness not established'],
            ['Visible Touch', 'Simulated + physical control', 'xArm7 + magnetic taxels; insertion', 'Tube final stage 0/30→16/30; charger 2/30', '30 per task / condition', 'Position-only, binary, separate stream, overlay', '100 demos collected / task; 397 accepted; policy fine-tuning', 'Task-specific setup and calibrated viewpoints', 'Project public; code/data download unverified'],
            ['Bench2Dex', 'Simulation benchmark', '12 hand embodiments; 26 bimanual settings', 'Stable terminal success; 0.5 s default dwell; stage progress separate', '50 / setting / channel / policy; 20,800 total', 'Main results do not isolate tactile input', 'Task demonstrations; scratch training or pretrained-policy fine-tuning', 'Scene perturbations; no proven zero-shot cross-hand transfer', 'Public code / data manifest; data, asset and weight terms unknown'],
            ['STAR', 'Physical policy learning', 'Bimanual mobile robot; tactile hands; 4 tasks', '~61% full-task mean; subtask completion separate', '20 / task / method', 'No-touch and masked-touch tests on 2 tasks', '200 h pretraining + 100 task demos / task', 'Evaluation objects used in post-training; held-out initial states', 'Paper + project; data candidate, no verified download/license'],
            ['PredTac', 'Predicted-touch physical control', 'RM65B; USB, Barbed, Valve', '70.0% predicted vs 72.2% measured; 3-task mean', '30 / task / condition; 270 physical trials', 'Visual / predicted / measured; separate simulation interventions', 'Tactile-supervised predictor + task ACT; Barbed recipes differ', 'Tested tasks; no equivalence or broad replacement proof', 'Paper available; official code/data release not verified'],
          ],
        },
        links: [
          {
            label: 'Bench2Dex: v1 paper',
            href: 'https://arxiv.org/html/2609.15726v1',
          },
          {
            label: 'SlipSense: v1 paper',
            href: 'https://arxiv.org/html/2609.15910v1',
          },
          {
            label: 'Touch2Trace: v1 paper',
            href: 'https://arxiv.org/html/2609.15921v1',
          },
          {
            label: 'Visible Touch: v1 paper',
            href: 'https://arxiv.org/html/2609.14156v1',
          },
          {
            label: 'STAR: v1 paper',
            href: 'https://arxiv.org/html/2609.12549v1',
          },
          {
            label: 'PredTac: v1 paper',
            href: 'https://arxiv.org/html/2609.15198v1',
          },
        ],
      },
      {
        "id": "hardware-ablation-limits",
        "heading": "Before using an ablation to choose hardware",
        "body": [
          "Two details change how these papers should inform a purchase. SlipSense reports detection delay by slip speed; slow-slip cases have a longer tail than the aggregate headline suggests. Touch2Trace reduces spatial detail by pooling and resizing observations through its existing frozen encoder. That experiment also changes the input distribution seen by the encoder; it is not a direct comparison of separately calibrated low- and high-resolution hardware."
        ],
        "table": {
          "headers": [
            "Observed evidence",
            "Decision it can inform",
            "Additional check to plan"
          ],
          "rows": [
            [
              "SlipSense delay distribution by imposed slip speed",
              "Which contact conditions need separate timing analysis",
              "Measure missed events and long delays at the slow movements expected in the task"
            ],
            [
              "Touch2Trace pooled-and-resized observations",
              "Whether this learned pipeline depends on retained spatial detail",
              "Evaluate the actual candidate sensor and its representation with matched task trials"
            ],
            [
              "A detection followed by a grip response",
              "Whether an event reaches the action path",
              "Keep detection, command, actuator response and retained-object outcome separate"
            ]
          ]
        },
        "links": [
          {
            "label": "SlipSense Appendix G: speed-dependent detection delay",
            "href": "https://arxiv.org/html/2609.15910v1#A7"
          },
          {
            "label": "Touch2Trace Appendix G: resolution-ablation construction",
            "href": "https://arxiv.org/html/2609.15921v1#A7"
          },
          {
            "label": "Design matched tactile-sensor comparisons",
            "href": "/guides/tactile-sensor-benchmark-robot-manipulation"
          }
        ]
      },
      {
        heading: 'Choose papers and data by the decision you need to make',
        body: ['Start with the failure you need to reduce. SlipSense helps separate detection from recovery; Touch2Trace shows why temporal context and matched policy tests matter; Visible Touch tests how contact reaches a visual policy. Bench2Dex supports simulated protocol development, STAR informs physical data and post-training design, and PredTac probes when predicted contact is useful.'],
        bullets: ['Define a physical success criterion, timeout and excluded-trial rule before choosing a metric. Preserve both partial progress and complete success.', 'Match model, training budget, initial conditions and trial counts when testing tactile-on/off policies. Report task-specific results and uncertainty, not only a pooled mean.', 'For latency, log onset, acquisition, inference, command and actuator response on compatible clocks. A sensor rate, alignment rate and control rate are different quantities.', 'For reuse, pin paper and repository versions; inspect actual files, units, action semantics, splits and provenance. Public file listings are not payload validation.', 'Check code, dataset, model and third-party asset terms separately. Keep unknowns explicit; choose another resource if access or legal reuse cannot yet be established.'],
        links: [
          {
            label: 'Dataset availability and source records',
            href: '/datasets',
          },
          {
            label: 'Benchmark protocols',
            href: '/benchmarks',
          },
          {
            label: 'Timestamping and replay in ROS 2',
            href: '/guides/ros2-tactile-sensing',
          },
        ],
      },
      {
        heading: 'Versions, review status and resource checks',
        body: ['Sources were reopened on September 18, 2026. Each arXiv record then listed v1 only: Bench2Dex, SlipSense, Touch2Trace and PredTac were first submitted September 14; Visible Touch September 12; STAR September 11. This review cites those exact v1 full texts rather than silently mixing later project-page figures.', 'The arXiv comments for SlipSense, Touch2Trace and Visible Touch report CoRL 2026 acceptance. This is an author-reported publication status in the reviewed records; conference proceedings were not independently checked. Bench2Dex is marked a technical report; no peer-reviewed acceptance was verified for Bench2Dex, STAR or PredTac. Acceptance status does not constitute independent replication.', 'Bench2Dex code revision f96a8b2b4eb475483af66e9e03916b35bc43f1be has an MIT root license. The public teleopdata manifest at b195787c65046083e6a43776b67bdf1389dfa3eb lists 5,200 HDF5 paths plus .gitattributes; files are not independently counted demonstrations. No payloads were downloaded or checksums validated. On December 1, the later teleopdata card at 513a460 listed Apache-2.0 in its metadata. File-level terms, model-weight rights and collection-wide asset terms remain unverified.', 'The STAR and Visible Touch official pages were checked directly on September 18. The November 4 browser-source check could not retrieve either page, so it does not update their release or licensing status. No separate official project or code/data release was linked from the reviewed SlipSense, Touch2Trace or PredTac paper records. Their resource status remains unverified, not a claim that no release can exist elsewhere. Only Bench2Dex enters the confirmed file-manifest category; paper-only methods do not receive Dataset structured data.'],
        links: [
          {
            label: 'Bench2Dex official project',
            href: 'https://bench2dex.github.io/',
          },
          {
            label: 'Bench2Dex pinned teleopdata dataset card',
            href: 'https://huggingface.co/datasets/Bench2Dex/teleopdata/blob/513a4600d09216596e7cfd885f6b05a27d204107/README.md',
          },
          {
            label: 'STAR official project',
            href: 'https://stardex-web.github.io/Star/',
          },
          {
            label: 'Visible Touch official project',
            href: 'https://visibletouch.github.io/',
          },
          {
            label: 'Bench2Dex arXiv version history',
            href: 'https://arxiv.org/abs/2609.15726',
          },
          {
            label: 'SlipSense arXiv version history',
            href: 'https://arxiv.org/abs/2609.15910',
          },
          {
            label: 'Touch2Trace arXiv version history',
            href: 'https://arxiv.org/abs/2609.15921',
          },
          {
            label: 'Visible Touch arXiv version history',
            href: 'https://arxiv.org/abs/2609.14156',
          },
          {
            label: 'STAR arXiv version history',
            href: 'https://arxiv.org/abs/2609.12549',
          },
          {
            label: 'PredTac arXiv version history',
            href: 'https://arxiv.org/abs/2609.15198',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'Does higher tactile accuracy guarantee better manipulation?',
        answer: 'No. Timing, representation, action selection and actuator response can still fail. Use a matched tactile ablation and a clearly defined physical outcome to test whether perception improvements are useful.',
      },
      {
        question: 'Is 23.1 ms the full SlipSense recovery time?',
        answer: 'No. It describes detection including inference for 76% of measured slip events. The separate pull-test experiment reports about 50 ms from detection to peak force.',
      },
      {
        question: 'Are STAR and Bench2Dex equally ready to download?',
        answer: 'Their September 18 resource checks established different evidence: a public Bench2Dex file manifest, but no verified STAR download or reuse license. Those dated observations do not establish today’s availability. Payload integrity and relevant reuse terms still require verification before adoption.',
      },
    ],
    relatedLinks: [
      {
        label: 'Tactile datasets and access evidence',
        href: '/datasets',
        description: 'Separate hosted files, license evidence and paper-linked candidates.',
      },
      {
        label: 'Slip detection for robot hands',
        href: '/guides/slip-detection-robot-hand',
        description: 'Follow slip detection into grip recovery.',
      },
      {
        label: 'Tactile benchmark directory',
        href: '/benchmarks',
        description: 'Compare protocols without ranking unrelated task percentages.',
      },
      {
        label: 'Physical AI and touch',
        href: '/physical-ai-touch',
        description: 'Place sensing, representations and robot actions in one system.',
      },
      {
        label: 'Bench2Dex resource review',
        href: '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026',
        description: 'Inspect simulation semantics, HDF5 records and resource terms.',
      },
    ],
    sources: [
      {
        label: 'Bench2Dex: v1 paper',
        href: 'https://arxiv.org/html/2609.15726v1',
      },
      {
        label: 'SlipSense: v1 paper',
        href: 'https://arxiv.org/html/2609.15910v1',
      },
      {
        label: 'Touch2Trace: v1 paper',
        href: 'https://arxiv.org/html/2609.15921v1',
      },
      {
        label: 'Visible Touch: v1 paper',
        href: 'https://arxiv.org/html/2609.14156v1',
      },
      {
        label: 'STAR: v1 paper',
        href: 'https://arxiv.org/html/2609.12549v1',
      },
      {
        label: 'PredTac: v1 paper',
        href: 'https://arxiv.org/html/2609.15198v1',
      },
      {
        label: 'Bench2Dex record',
        href: 'https://arxiv.org/abs/2609.15726',
      },
      {
        label: 'SlipSense record',
        href: 'https://arxiv.org/abs/2609.15910',
      },
      {
        label: 'Touch2Trace record',
        href: 'https://arxiv.org/abs/2609.15921',
      },
      {
        label: 'Visible Touch record',
        href: 'https://arxiv.org/abs/2609.14156',
      },
      {
        label: 'STAR record',
        href: 'https://arxiv.org/abs/2609.12549',
      },
      {
        label: 'PredTac record',
        href: 'https://arxiv.org/abs/2609.15198',
      },
      {
        label: 'Bench2Dex project',
        href: 'https://bench2dex.github.io/',
      },
      {
        label: 'Bench2Dex pinned code and MIT license',
        href: 'https://github.com/Bench2Dex/Bench2Dex/tree/f96a8b2b4eb475483af66e9e03916b35bc43f1be',
      },
      {
        label: 'Bench2Dex pinned data manifest',
        href: 'https://huggingface.co/datasets/Bench2Dex/teleopdata/tree/b195787c65046083e6a43776b67bdf1389dfa3eb',
      },
      {
        label: 'STAR project',
        href: 'https://stardex-web.github.io/Star/',
      },
      {
        label: 'Visible Touch project',
        href: 'https://visibletouch.github.io/',
      },
    ],
    paperBriefIds: ['bench2dex-visuo-tactile-bimanual-benchmark-2026', 'dextouch-wm-human-touch-world-model-2026'],
  },
  {
    path: '/guides/tactile-sensor-benchmark-robot-manipulation',
    revisionNote: "November 4, 2026: checked TacO methods and HT-Bench v2; clarified task coverage, trained baselines and missing-sensor tests. No hardware experiment was performed. November 19, 2026: Added a worked paired-trial protocol and interpretation.",
    title: 'Tactile Sensor Benchmark for Robot Manipulation',
    description:
      'Compare visual, acoustic, magnetic, and resistive tactile sensors by manipulation task, signal, integration constraint, and evidence boundary.',
    h1: 'Tactile sensor benchmark for robot manipulation',
    kicker: 'Sensor comparison guide',
    intent: 'Comparison guide for tactile sensor benchmark, robot manipulation tactile sensor comparison, and robot touch sensor evaluation searches.',
    published: '2026-07-20',
    updated: '2026-11-19',
    priority: 0.84,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['tactile sensor benchmark', 'robot manipulation tactile sensor', 'tactile sensor comparison', 'robot touch sensor benchmark', 'visual tactile sensor'],
    quickAnswer: [
      'There is no universal best tactile sensor for robot manipulation. The useful choice depends on the contact event, task geometry, latency, coverage, and controller input the robot needs.',
      'The 2026 TacO preprint compares visual, acoustic, magnetic, and resistive sensing across unknown-mass pick-and-place, object reorientation, and plug insertion. Its central result is task dependence, not one modality winning every task.',
      'A defensible benchmark starts with the robot task, keeps mounting and control conditions visible, and measures whether tactile input changes manipulation outcomes under repeatable disturbances.',
    ],
    sections: [
      tactilePairedTrialsAudit,
      {
        heading: 'What a tactile benchmark should answer',
        body: [
          'A sensor specification sheet describes the component. A manipulation benchmark should show whether the resulting signal helps a robot complete a contact-rich task. That requires the sensor, mounting, calibration, data rate, controller, object set, and failure conditions to be reported together.',
          'TacO is useful because it compares four tactile modalities within three manipulation tasks. The paper reports that usefulness varies with task requirements and properties such as spatial resolution, shear sensing, and surface friction. That finding argues for task-first selection instead of a single leaderboard.',
        ],
        bullets: [
          'Define the contact event the robot must detect or regulate',
          'Separate sensor output quality from controller quality',
          'Keep object, mounting, surface, and disturbance conditions comparable',
          'Report task success and failure modes, not only clean sensor maps',
        ],
      },
      {
        heading: 'Separate sensor selection from representation learning',
        body: [
          'TacO and HT-Bench use the word benchmark at different layers. TacO compares how four tactile sensor modalities affect manipulation-policy performance across three tasks. HT-Bench evaluates learned full-hand tactile representations with egocentric vision across contact-geometry, cross-modal, temporal, and unseen-task tests.',
          'These sources should not be collapsed into one leaderboard. HT-Bench v2 separately evaluates downstream manipulation on four tasks with 15 trials per task and method; its offline retrieval or reconstruction scores are not task-success rates. A strong representation can still depend on a sensing layout that is impractical for another robot hand.',
        ],
        table: {
          headers: ['Benchmark layer', 'Primary source', 'What it evaluates', 'Do not infer'],
          rows: [
            ['Sensor and policy selection', 'TacO', 'Visual, acoustic, magnetic, and resistive tactile sensing across pick-and-place, reorientation, and insertion.', 'One modality is universally best for every task or sensor implementation.'],
            ['Learned full-hand representation', 'HT-Bench', 'Authors report 10M RGB and 7.8M tactile frames across 226 tasks; offline retrieval, inpainting, synthesis and prediction are separate from robot evaluation.', 'The reported encoder or sensing layout transfers to every robot hand and contact distribution.'],
          ],
        },
      },
      {
        heading: 'Four tactile sensing modalities at a glance',
        body: [
          'The table describes engineering tendencies, not TacO winners. Products and research prototypes within the same modality can differ greatly in spatial resolution, bandwidth, force range, shear sensitivity, footprint, and durability.',
        ],
        table: {
          headers: ['Modality', 'Primary signal route', 'Potential advantage', 'Constraint to test', 'Task-fit question'],
          rows: [
            ['Visual', 'A camera observes deformation, markers, or surface appearance inside the sensor.', 'Dense spatial contact geometry and deformation images.', 'Optical stack size, illumination stability, surface wear, frame rate, and compute.', 'Does the task need local contact shape or a dense pressure proxy?'],
            ['Acoustic', 'A microphone or vibration path records contact-generated sound.', 'Transient contact, vibration, impact, and texture cues at high temporal resolution.', 'Ambient noise, structural coupling, repeatable mounting, and signal interpretation.', 'Does the decision depend on fast slip, impact, or texture events?'],
            ['Magnetic', 'Magnetometers measure field changes caused by deformation of an embedded magnetic structure.', 'Compact multi-axis deformation or force-sensitive measurements.', 'Calibration, magnetic interference, temperature effects, and unit-to-unit variation.', 'Does the controller need directional force or shear information in a compact package?'],
            ['Resistive', 'Resistance changes under pressure or deformation across a sensing element or array.', 'Direct contact or pressure response in thin, potentially conformable layouts.', 'Hysteresis, drift, crosstalk, wiring density, and repeated-load behavior.', 'Is broad pressure coverage more important than dense contact geometry?'],
          ],
        },
      },
      {
        heading: 'Benchmark by manipulation task',
        body: [
          'TacO uses three tasks that stress different parts of the tactile pipeline. A team can reuse this structure even when its hardware, robot hand, or object set differs. The important step is to connect each task to a measurable tactile contribution.',
        ],
        table: {
          headers: ['Task', 'Contact problem', 'What to measure', 'Failure question'],
          rows: [
            ['Pick-and-place with unknown mass', 'The robot must establish and maintain a grasp without knowing object mass in advance.', 'Task success, grip adjustment, slip events, excess force, and response latency.', 'Did tactile input prevent slip or crushing when visual appearance did not reveal load?'],
            ['Object reorientation', 'Contacts move across the hand while object pose changes.', 'Pose completion, contact continuity, shear or slip response, and recovery attempts.', 'Could the system distinguish intended rolling or sliding from loss of control?'],
            ['Plug insertion', 'Small pose errors create contact forces that must guide alignment.', 'Insertion success, peak force, completion time, jamming, and corrective actions.', 'Did tactile input reveal useful alignment error before the controller jammed the plug?'],
          ],
        },
      },
      {
        "id": "baseline-interpretation",
        "heading": "Three comparisons that answer different questions",
        "body": [
          "TacO does not test all six sensors on every task. Pick-and-place uses the full set; insertion and reorientation use smaller selections. Its vision-only policies are trained separately on the corresponding demonstrations. The microphone setup also uses a different gripper and teleoperation interface. Read each task configuration before attributing an outcome to sensing modality alone.",
          "Use the following distinctions when designing your own study. These are evaluation recommendations, not additional RoboSkin.ai experiments."
        ],
        "table": {
          "headers": [
            "Comparison",
            "Keep visible",
            "Supported question"
          ],
          "rows": [
            [
              "Matched trained policies, with and without touch",
              "Demonstrations, optimization budget, action interface and evaluation starts",
              "Does access to touch improve the trained system under this protocol?"
            ],
            [
              "One trained policy with touch missing at inference",
              "Missing-input encoding, training exposure to dropout and recovery behavior",
              "How does this policy behave when its expected sensor input is absent?"
            ],
            [
              "Different sensor assemblies on the same task",
              "Fingertip friction, mounting, gripper mechanics, calibration and controller",
              "Which complete assembly suits the task, and which differences remain confounded?"
            ]
          ]
        },
        "links": [
          {
            "label": "TacO methods and task-specific comparisons",
            "href": "https://arxiv.org/html/2605.21976v1"
          },
          {
            "label": "Calibration and replacement checks",
            "href": "/guides/tactile-sensor-calibration"
          }
        ]
      },
      {
        heading: 'A minimum evaluation protocol',
        body: [
          'Run a vision-only or no-tactile baseline beside each tactile condition. Repeat trials across objects, starting poses, surface conditions, and disturbances that matter to deployment. Preserve raw tactile streams, calibrated values, robot state, commands, and outcomes so failures can be replayed.',
          'A fair modality comparison also exposes non-sensor differences. If one system uses a larger model, a faster controller, different fingertips, or extra object-specific tuning, the result is a system comparison rather than isolated sensor evidence.',
        ],
        bullets: [
          'Task success rate with uncertainty or trial counts',
          'Contact-to-feature and feature-to-action latency',
          'Calibration drift before and after repeated loading',
          'Performance on held-out objects, poses, and surface conditions',
          'Mounting, replacement, cleaning, wiring, and compute burden',
          'Replayable failures linked to tactile and robot-state logs',
        ],
      },
      {
        heading: 'Claim boundary',
        body: [
          'TacO is a 2026 preprint. Its comparison is evidence for the reported sensors, tasks, robot setup, and protocol; it does not establish a permanent ranking for every visual, acoustic, magnetic, or resistive tactile sensor.',
          'Use the paper as a benchmark design reference and verify code, data, hardware details, and later peer-reviewed revisions before treating a result as procurement evidence. A production decision also needs durability, replacement, environmental, and integration testing that a manipulation benchmark may not cover.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which tactile sensor modality is best for robot manipulation?',
        answer:
          'No modality is best for every task. Choose from the contact signal and task outcome required, then compare candidate sensors under the same mounting, controller, objects, and disturbances.',
      },
      {
        question: 'Can sensor resolution predict manipulation success?',
        answer:
          'Not by itself. Spatial resolution can matter, but latency, shear sensitivity, friction, force range, calibration, coverage, and controller design can change the result.',
      },
      {
        question: 'What is the most important tactile benchmark baseline?',
        answer:
          'Compare separately trained policies with and without tactile input under a matched data and evaluation budget. Disabling touch only at inference asks a different question: robustness to a missing expected input. Report that ablation separately rather than treating it as the trained no-touch baseline.',
      },
      {
        question: 'Is TacO a final industry standard?',
        answer:
          'No. It is a 2026 preprint and a useful task-based comparison framework. It should not be treated as a certification standard or universal modality ranking.',
      },
    ],
    relatedLinks: [
      { label: 'HT-Bench research brief', href: '/research/ht-bench-full-hand-tactile-representations-2026', description: 'Review the full-hand tactile representation benchmark and its transfer limits.' },
      { label: 'Tactile datasets for robot learning', href: '/datasets', description: 'Compare dataset scope, splits, signals, and transfer limits.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Compare representation, world-model, and policy roles.' },
      { label: 'Tactile sensor for robots', href: '/guides/tactile-sensor-for-robots', description: 'Component selection and integration criteria.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Hand coverage, contact, and manipulation context.' },
      { label: 'Slip detection for robot hands', href: '/guides/slip-detection-robot-hand', description: 'Evaluate slip signals and closed-loop response.' },
      { label: 'Research index', href: '/research-index', description: 'Filter source-backed records by modality and evidence.' },
    ],
    sources: [
      { label: 'TacO tactile sensor benchmark preprint', href: 'https://arxiv.org/abs/2605.21976' },
      { label: 'HT-Bench full-hand tactile representation benchmark preprint', href: 'https://arxiv.org/abs/2606.19161v2' },
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
    ],
    paperBriefIds: ['ht-bench-full-hand-tactile-representations-2026', 'open-source-magnetic-tactile-calibration-2024', 'full-hand-tactile-sensing-2025'],
  },
  {
    path: '/datasets',
    revisionNote: "On December 12, 2026 we tested file overlap in Bench2Dex, checked a T-Rex video against episode boundaries and verified the ROMA Bench task file. The earlier TouchScale review covered public metadata only.",
    title: "Tactile Datasets for Robot Learning: Index",
    description: "Compare tactile datasets by contact origin, episodes, access and reuse terms; distinguish paper scale, listed files and inspected payloads.",
    introduction: `A tactile dataset is a collection of recorded or simulated contact observations, often aligned with images, robot state or actions. This tactile dataset index contains ${tactileDatasetEntries.length} records organized by sensor type, task and license. Each record gives a source-review date and a download route. Check its access notes for file verification and reuse restrictions.`,
    h1: "Tactile Datasets Index: What Each Dataset Contains",
    kicker: 'Source-linked dataset directory',
    intent: 'Resource guide for tactile datasets, robot learning touch data, visuo-tactile datasets, and tactile manipulation dataset searches.',
    published: '2026-07-20',
    updated: "2026-12-12",
    priority: 0.92,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'resources',
    keywords: ['tactile dataset robotics', 'robot tactile dataset', 'visuo-tactile dataset', 'tactile manipulation dataset', 'tactile datasets for robot learning', 'tactile benchmark robotics'],
    startHere: {
      heading: "Find a named tactile dataset",
      links: [
        { label: "RoboTacDex", href: "/datasets#dataset-robotacdex", description: "Inspect humanoid visual-tactile-action data and its release status." },
        { label: "TactiDex", href: "/datasets#dataset-tactidex", description: "Check hand-sensing data, access evidence and reuse terms." },
        { label: "SoftVTBench", href: "/datasets#dataset-softvtbench", description: "Find the primary project, code and data-access evidence." },
      ],
    },
    quickAnswer: [
      'A useful tactile dataset is defined by more than frame count. Check the physical collection event, sensor and robot state alignment, object and task diversity, split unit, access terms, and downstream evaluation.',
      'Contact sequences matter because adjacent tactile frames from the same press or trajectory are strongly related. Random frame splits can leak near-duplicate contact evidence into both training and test sets.',
      'Use the searchable directory below to find resources such as TactiDex, VTDexManip, EgoTouch, and Touch and Go. Filter by sensor, robot, task, or modality, then open the primary source to check downloads and reuse terms. A listed resource may still have incomplete files or an unstated license.',
    ],
    sections: [
{
        "id": "touchscale-release-scope",
        "heading": "TouchScale: study scale, access and action labels",
        "body": [
                "The November 2 TouchScale v3 paper describes a 500-hour human visual-tactile corpus. On November 8, the public host card still described a 100-hour release, with gated access and CC BY-NC 4.0 terms. Its earlier full-release plan does not establish that the full corpus is available. The new directory record preserves the reviewed card revision and separates documentation from uninspected payloads.",
                "The paper states that TouchScale does not include action labels. Use human contact recordings for an explicitly defined representation or prediction objective; do not treat them as ready-made robot action targets. Plan any robot demonstration, embodiment mapping and controller adaptation as separate inputs to the experiment."
        ],
        "links": [
                {
                        "label": "TouchScale release and license record",
                        "href": "/datasets#dataset-touchscale"
                },
                {
                        "label": "TouchScale access and experiment planning",
                        "href": "/news/touchscale-dataset-release-and-robot-learning"
                },
                {
                        "label": "TouchScale v3 limitations",
                        "href": "https://arxiv.org/html/2610.10288v3"
                }
        ]
},
      {
        "id": "dataset-evidence-handoff",
        "heading": "What a directory export does and does not establish",
        "body": [
          "Keep three quantities separate when planning data use: what the paper reports collecting, what the host lists, and what your loader successfully decodes. They can differ without implying that data is lost. A file listing can include metadata, duplicates, auxiliary media or only one released subset; a successful metadata read does not count every episode inside a payload.",
          "Related collection hubs are excluded from the dataset-record count displayed by the explorer. The fixed research index is a separate paper selection, not a second dataset inventory. CSV and JSON exports describe the directory evidence; they neither redistribute the underlying data nor certify a working training loader."
        ],
        "table": {
          "headers": [
            "Evidence stage",
            "Record it explicitly",
            "Next unresolved question"
          ],
          "rows": [
            [
              "Paper collection",
              "Unit, collection protocol and exact paper version",
              "Which part is actually released?"
            ],
            [
              "Public route or manifest",
              "Host, revision, observed paths and access conditions",
              "Can the intended payload be read under its terms?"
            ],
            [
              "Decoded episode",
              "Loader version, complete boundaries, field meanings and missing values",
              "Does it match the target model and evaluation split?"
            ],
            [
              "Training/evaluation run",
              "Data selection, transformations, split and actual outcome",
              "What transfers beyond that experiment?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A concrete access-state change: PRISM",
            "body": [
              "On November 4, 2026, the official PRISM project linked a ModelScope dataset route. The target page did not expose a readable file manifest or reuse terms in this check. This supersedes the earlier disabled-button observation, but it does not establish payload completeness, a dataset license or successful decoding. The record therefore distinguishes a linked route from verified files.",
              "For tactile adaptation, also preserve the paper's modality boundary: tactile sensing covers an unspecified subset. The project's broad multimodal description should not be used to fill missing episode-level touch fields. No dataset payload was downloaded for this update."
            ]
          }
        ],
        "links": [
          {
            "label": "PRISM official project and current data route",
            "href": "https://tengbo-yu.github.io/PRISM/"
          },
          {
            "label": "PRISM linked host; files and terms unverified",
            "href": "https://modelscope.cn/datasets/Turboyuuuu/PRISM"
          },
          {
            "label": "Inspect the dated PRISM record",
            "href": "/datasets#dataset-prism-industrial-skill"
          },
          {
            "label": "Inspect complete episodes before model adaptation",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Previous October 31 directory audit snapshot",
            "href": "/releases/datasets/v2026.10.31.json"
          }
        ]
      },
      {
        id: 'simulation-file-inspection',
        heading: 'A simulated tactile subset: inspect the action contract',
        body: ['The DexSuite scripted Lift record now links a pinned public subset with inspected JSON metadata. It separates simulation from physical sensing and the subset from the paper-wide corpus. The data card places observations before actions and omits the final post-action state, so a next-observation loader must handle the terminal boundary explicitly.', 'RoboSkin inspected metadata and the file listing, not trajectory payloads. Before training, check one complete episode, tactile values, time alignment, action semantics and a held-out split. A declared feature shape does not establish successful decoding or policy performance.'],
        links: [{ label: 'Inspect the DexSuite subset record', href: '/datasets#dataset-dexsuite-lift-scripted' }, { label: 'Read the DexSuite data inspection', href: '/news/dexsuite-tactile-simulation-lerobot-data' }],
      },
      {
        "id": "choose-by-learning-task",
        "heading": "Choose tactile datasets by the task you want to learn",
        "body": [
          "The best dataset is the one whose observations, labels and action contract match your experiment. Use this task shortlist to narrow the explorer, then check the dated access and license notes on each record. These are research-fit suggestions, not a benchmark ranking or a fresh verification of every download."
        ],
        "table": {
          "headers": [
            "Learning task",
            "Start with these records",
            "Check before training"
          ],
          "rows": [
            [
              "Materials, touch descriptions or cross-modal retrieval",
              "Touch and Go and TVL",
              "Touch and Go supports human-collected visuo-tactile research; TVL aligns touch, vision and language from its constituent collections. Do not infer robot action trajectories from paired observations. Keep contact sequences together and inspect label provenance."
            ],
            [
              "Simulated grasping or insertion",
              "UniVTAC Benchmark Dataset",
              "Select the task and matching simulator version. This is simulation data; encoder pretraining samples and physical demonstrations are separate resources. Inspect actions and complete episodes before reuse."
            ],
            [
              "Deformation-aware manipulation in simulation",
              "SoftVTBench",
              "Keep simulated visual/tactile observations and deformable-object tasks separate from claims about physical sensor transfer. Check the released files and dataset terms."
            ],
            [
              "Humanoid visual-tactile-action learning",
              "RoboTacDex",
              "Inspect robot embodiment, tactile placement, action semantics and synchronization. Follow its dated access record; a paper or project link does not establish a verified training download."
            ],
            [
              "Slip detection and recovery",
              "Require event-labeled contact sequences; use the SlipSense research brief to define the evidence needed",
              "Do not substitute generic grasp frames for independent slip-onset labels. Check false alarms, detection delay, load variation and held-out objects; recovery also requires actions and outcomes."
            ]
          ]
        },
        "links": [
          {
            "label": "Touch and Go record",
            "href": "/datasets#dataset-touch-and-go"
          },
          {
            "label": "TVL record",
            "href": "/datasets#dataset-tvl"
          },
          {
            "label": "UniVTAC benchmark record",
            "href": "/datasets#dataset-univtac-benchmark-dataset"
          },
          {
            "label": "SoftVTBench record",
            "href": "/datasets#dataset-softvtbench"
          },
          {
            "label": "RoboTacDex record",
            "href": "/datasets#dataset-robotacdex"
          },
          {
            "label": "SlipSense labels and evaluation limits",
            "href": "/research/slipsense-multimodal-slip-detection-2026"
          },
          {
            "label": "Compare Sparsh and UniTouch model roles",
            "href": "/tactile-foundation-models#sparsh-vs-unitouch"
          }
        ]
      },
      {
  "heading": "Does a paper describe data you can actually obtain?",
  "body": [
    "A result table can justify reading a method without establishing a usable download. SlipSense describes a labeled slip collection; Touch2Trace describes pretraining and cable demonstrations; Visible Touch describes real-robot demonstrations and magnetic hardware. The original papers and available official project links checked on September 19, 2026 did not establish verified downloads and reuse licenses for these collections. They remain method references rather than new downloadable dataset records.",
    "When evaluating a release, distinguish the observation data from its task labels, action contract and pretrained weights. For slip, request independent onset labels and object-level splits. For cable policies, request ordered observations, joint commands and excluded-start rules. For overlays, request raw readings, sensor geometry, camera transforms and normalization statistics. Unknown fields remain unknown until the released assets support them."
  ],
  "links": [
    {
      "label": "SlipSense: detector labels, latency and recovery",
      "href": "/research/slipsense-multimodal-slip-detection-2026"
    },
    {
      "label": "Touch2Trace: policy timing and tactile history",
      "href": "/research/touch2trace-tactile-cable-tracing-2026"
    },
    {
      "label": "Visible Touch: contact projection and task failures",
      "href": "/research/visible-touch-contact-overlays-visuomotor-policies-2026"
    }
  ]
},
      {
        heading: 'How to read this directory',
        body: [
          'The entries below are research resources with different goals; they are not interchangeable rows in one leaderboard. Some emphasize tactile-language and material understanding, others whole-hand contact, data collection, humanoid action alignment, or multisensory representation learning.',
          'Before use, open the primary source and project page. Verify the actual downloadable files, license, sensor hardware, collection protocol, annotations, train-test splits, and version. A paper saying that a resource is open does not replace checking the current repository terms.',
          'Keep geometry-derived pseudo-contact separate from measured touch. HuTact pretrains on human hand-object interaction geometry: reconstructed hand and object meshes provide a proximity-like cue, not measured physical contact properties. Optional midtraining uses unlabeled robot play, and downstream fine-tuning still uses real robotic tactile data. The authors evaluate only a Revo2-based bimanual setup; transfer to other hands and sensing modalities is untested. This is a complementary pretraining source, not evidence that tactile sensors or robot data can be removed. Budget geometry preparation, robot adaptation and labeled task data separately. Code, weights, dataset release and reproduction have not been independently verified by RoboSkin, so this method example is not a downloadable dataset entry.',
        ],
        contextLinks: [
          { before: 'Source reviewed October 22, 2026: ', label: 'HuTact v1 methodology and limitations', href: 'https://arxiv.org/html/2610.27995v1', after: '. The paper reports the experiments; RoboSkin has not reproduced them.' },
          {
            "before": "If a modality label is unfamiliar, read ",
            "label": "what tactile sensing measures",
            "href": "/technology",
            "after": " before interpreting an image, taxel value or inferred force as interchangeable data."
          }
        ],
      },
      {
        heading: 'From a dataset shortlist to a loading plan',
        body: [
          'Start with the task and collection setup. Human demonstrations can support perception or representation learning without providing an executable robot action contract. Simulated touch can support controlled experiments without establishing calibration or transfer to a physical sensor.',
          'Select up to three records in the explorer, then export the comparison. The CSV preserves the recorded availability, license, source-review date, primary paper, and official links. It is a snapshot of directory notes, not a redistribution of the underlying datasets or a grant of reuse rights.',
          'Use the downloadable selection checklist to document sensor compatibility, action semantics, synchronization, splits, current file access, reuse terms, and a minimum loading run. Write down what you actually downloaded and decoded. Leave unresolved fields explicit instead of treating a project announcement as a ready-to-train release.',
        ],
        bullets: [
          'Define the required observations, labels, actions, and target robot before choosing a resource.',
          'Inspect one complete sequence: units, timestamps, coordinate frames, missing values, and action meaning.',
          'Check the official host and dataset-file terms separately from the paper and code licenses.',
          'Record the version and review date; use the directory citation for these notes and cite the original authors for their research.',
        ],
        contextLinks: [
          {
            "before": "Check optical sensor differences in the ",
            "label": "GelSight versus DIGIT comparison",
            "href": "/guides/gelsight-vs-digit",
            "after": " so preprocessing and calibration choices match the collection hardware."
          }
        ],
      },
      {
        heading: 'Tactile dataset and resource comparison',
        body: [
          'This comparison records the main research unit and the limit a user should preserve. Counts are included only where the primary source states them clearly.',
        ],
        table: {
          headers: ['Resource', 'Signals and scale', 'Best-fit question', 'Evaluation unit', 'Evidence boundary'],
          rows: [
            ['PRISM', '5,000+ robot trajectories, 5,000 paired human demonstrations, 45+ hours, and approximately 27M images across visual and visuotactile streams; tactile sensing covers an unspecified subset.', 'Industrial contact-rich manipulation across multiple robots, grippers, and teleoperation interfaces.', 'Split by complete episode, task, operator, hardware configuration, object, and modality availability.', 'November 4, 2026: the official project links a ModelScope dataset route; file inventory, payload and dataset-file license remain unverified.'],
            ['EgoTouch', '208 human bimanual manipulation tasks across 1,891 episodes with head and dual-wrist RGB, 3D hand pose, and wearable pressure maps; the repository reports about 2M frames.', 'Egocentric vision-to-touch prediction and human contact representation pretraining.', 'Split by complete episode, task, object, scene, and subject or collection condition where exposed.', 'This is human-wearable interaction data, not robot action trajectories. Hosted files exist, but the official repository warns that upload may be incomplete and a separate dataset-file license was not verified.'],
            ['HT-Bench', '10M egocentric RGB frames and 7.8M full-hand tactile frames collected across 226 tasks.', 'Full-hand tactile representation learning, cross-modal alignment, and unseen-task evaluation.', 'Split by task and trajectory; test held-out tasks, objects, sensor units, or embodiments for the claimed transfer.', 'A 2026 preprint. Scale does not make temporally adjacent frames independent, and reported results are specific to the benchmark setup.'],
            ['RCT', '29,279 tactile frames from 122 industrial reference materials in 7 categories, collected with 3 DIGIT sensors; paired touch, image, language, and force context.', 'Material understanding and tactile-language retrieval.', 'Keep full press or contact sequences together; test held-out materials where possible.', 'A 2026 preprint. Reported performance is specific to its sensors, materials, models, and splits.'],
            ['TactiDex', 'Whole-hand tactile observations aligned with multi-granularity kinematic and object states for single-hand and bimanual tasks.', 'Contact-rich dexterity and transfer across manipulation settings.', 'Use the standardized task and transfer protocol described by the source.', 'A 2026 preprint and project resource; inspect the released tasks, files, and license before reuse.'],
            ['FreeTacMan', 'Paired visuo-tactile observations and interaction trajectories collected with a portable, human-operated workflow.', 'Scaling contact-rich demonstrations without occupying a robot arm for every collection session.', 'Split by task, object, trajectory, and operator conditions that match the transfer claim.', 'A 2025 preprint; human-device data still needs validation on the target robot embodiment.'],
            ['Humanoid visual-tactile-action dataset', 'Synchronized vision, tactile observations, and action context for humanoid contact-rich manipulation.', 'Learning policies that need touch aligned with the action that produced it.', 'Keep synchronized trajectory segments and embodiment conditions intact.', 'A preprint; transfer depends on robot geometry, sensor placement, action space, and task distribution.'],
            ['Sparsh-X research resource', 'Digit 360 tactile images, audio, motion, and pressure used for self-supervised multisensory touch representations.', 'Learning reusable tactile features across physical-property and manipulation tasks.', 'Evaluate downstream tasks and held-out conditions, not only pretraining loss.', 'A 2025 preprint tied to a multisensory sensor stack; cross-sensor transfer still requires evidence.'],
            ['Touch and Go', 'Approximately 13.9K detected touches across indoor and outdoor scenes with egocentric vision and GelSight recordings.', 'In-the-wild visuo-tactile representation learning and future-touch prediction.', 'Split by object, scene, video, or collection sequence for the intended claim.', 'The object-instance count is estimated in the paper and the collection is human-operated rather than robot-action data.'],
            ['TVL', '43,741 in-contact image-touch pairs with English tactile descriptions.', 'Touch-vision-language alignment and tactile description.', 'Keep HCT and SSVTP origins, contact events, and human versus generated labels visible.', 'The paper reports that 90% of labels are VLM-generated and documents occasional label errors.'],
            ['ObjectFolder Real / 2.0', '100 real household objects plus 1,000 neural objects with visual, acoustic, tactile, and geometric data.', 'Multisensory object recognition, reconstruction, and manipulation.', 'Separate real measurements from simulated neural-object rendering.', 'Synthetic and real results are not interchangeable; use the exact release and task protocol.'],
            ['TacVerse', '106,800 paper-reported tactile images from seven vision-based tactile sensors.', 'Within-sensor learning, zero-shot transfer, and force-only few-shot adaptation.', 'The paper specifies whole-trial chronological 60/20/20 splits; sample_id-to-trial mapping remains unverified.', 'Official code and gated Hugging Face archives verified on 2026-09-11; raw data not downloaded or independently recounted.'],
            ['VTDexManip', 'Visual-tactile data from 10 daily manipulation tasks across 182 objects plus a six-task dexterous benchmark.', 'Visual-tactile pretraining and policy evaluation.', 'Use task, object, modality, and policy splits that match the transfer claim.', 'The official code is MIT-licensed; dataset-file rights need separate verification.'],
          ],
        },
      },
      {
        heading: 'Why contact-sequence splits matter',
        body: [
          'RCT reports 29,279 frames but also preserves full contact sequences. Frames from one press are correlated, so a random frame-level split can place nearly the same physical event in training and test data. The paper reports that removing contact-sequence overlap reduces tactile-to-text Recall@1 by 17.7 percentage points.',
          'The broader rule is to split at the level of the claim. For unseen-material performance, hold out materials. For unseen-object manipulation, hold out objects. For transfer across robots or sensors, hold out the target hardware. A large test set is not independent if the same contact event, object instance, or trajectory appears on both sides.',
        ],
        bullets: [
          'Record the physical unit: press, grasp, trajectory, object, task, operator, robot, and sensor',
          'Group correlated frames before creating train, validation, and test sets',
          'Publish split manifests or deterministic split code',
          'Report results for the hardest held-out condition relevant to the claim',
        ],
      },
      {
        heading: 'Dataset selection checklist',
        body: [
          'Start from the deployment mismatch you need to measure. A material dataset may be rich enough for tactile-language learning but unsuitable for action-conditioned robot control. A whole-hand trajectory dataset may support dexterity research but still mismatch a fingertip sensor, gripper geometry, or action space.',
        ],
        bullets: [
          'Access: files, repository status, license, citation, version, and checksum',
          'Hardware: sensor model, serial variation, placement, sampling rate, calibration, and units',
          'Alignment: timestamps for touch, vision, force, pose, joint state, and actions',
          'Coverage: objects, materials, tasks, contact types, operators, robots, and disturbances',
          'Splits: sequence, object, material, task, sensor, or embodiment independence',
          'Outcome: retrieval, classification, prediction, imitation, or real-robot task success',
        ],
      },
      {
        heading: 'What dataset size does not prove',
        body: [
          'Frame count does not establish diversity, independent evaluation, target-robot transfer, or production readiness. Ten thousand adjacent frames from a small set of presses can contain less independent evidence than a smaller collection spread across objects, sensors, and trajectories.',
          'Use this directory to locate sources, then document the exact dataset version and split used in your experiment. Do not compare headline metrics across resources unless the sensor inputs, tasks, models, and evaluation protocols are genuinely aligned.',
        ],
        contextLinks: [
          { before: 'For a concrete example, read the ', label: 'N0-Foundation explanation of NeoData and OpenNeoData', href: '/tactile-foundation-models#n0-foundation-neoforce', after: ' and distinguish the reported corpus from the open subset and individual model training claims.' },
        ],
      },
      {
        "heading": "Inspect a dataset before adapting it for training",
        "body": [
          "After checking access and license at the original source, inspect episode boundaries, feature meanings, timestamp conventions and missing observations. Container names do not guarantee compatible actions, camera timing or tactile inputs.",
          "The LeRobot tutorial explains v3 storage and supplies a small numeric checker with valid and broken synthetic fixtures. It complements the tactile CSV exercise; neither is an original research dataset or a complete training-readiness certificate."
        ],
        "links": [
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          },
          {
            "label": "Plan acquisition and export with teleoperation",
            "href": "/robot-teleoperation"
          }
        ],
        contextLinks: [
          {
            "before": "For time-aligned acquisition and replay, use the ",
            "label": "ROS 2 tactile tutorial",
            "href": "/guides/ros2-tactile-sensing",
            "after": " and preserve the source dataset’s units and validity semantics when designing an adapter."
          }
        ],
      },
      {
        "id": "romi-2k-active-perception",
        "heading": "ROMI-2K: active perception data and release boundaries",
        "body": [
          "ROMI-2K is the object-interaction dataset introduced with ROMA (arXiv:2610.06955). Paper v2 reports 1,657 handheld object–content combinations and 500 robotic tabletop scenes, spanning lift, press, collide, shake, rotate and squeeze interactions. These are different counting units; they must not be added and labeled as unique trajectories or unique objects.",
          "The handheld Pika Sense subset captures vision, audio and optical touch without a force sensor. The robotic tabletop setup adds a six-axis force/torque sensor. ROMA itself uses mean gravity force as text, so recorded force/torque trajectories and the model’s consumed input are different claims.",
          "On December 12, 2026, we verified that ROMA Bench publishes 2,100 evaluation questions with answers. For training, the ROMI-2K card still lists Handheld and Tabletop-train as “Coming soon”. The card gives no data reuse license. We did not verify that every sensory file needed to replay the benchmark is available.",
          "When matching predictions to answers, use (level, id) as the key. We counted 2,100 distinct question objects in this version of roma_bench_tasks.json but only 1,587 distinct id values. Pairing each id with its level kept all 2,100 rows distinct."
        ],
        "contextLinks": [
          {
            "before": "Use the ",
            "label": "ROMI-2K structured record",
            "href": "/datasets#dataset-romi-2k",
            "after": " for collection details and source links; revisit the official card before attempting reuse."
          },
          {
            "before": "Place these interactions in the ",
            "label": "active sensing explanation",
            "href": "/physical-ai-touch#active-sensing",
            "after": " to distinguish information gathering from downstream manipulation."
          }
        ],
        "links": [
          {
            "label": "ROMA and ROMI-2K: paper v2, dataset and collection protocol",
            "href": "https://arxiv.org/html/2610.06955v2"
          },
          {
            "label": "ROMI-2K dataset card and training release status",
            "href": "https://huggingface.co/datasets/GeWu-Lab/ROMA/blob/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22/README.md"
          },
          {
            "label": "ROMA Bench questions and answers (JSON, 13.7 MB)",
            "href": "https://huggingface.co/datasets/GeWu-Lab/ROMA/blob/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22/roma_bench_tasks.json"
          },
          {
            "label": "Dataset files at the checked revision b738c7c",
            "href": "https://huggingface.co/datasets/GeWu-Lab/ROMA/tree/b738c7c2ca20c5e1f9b975c92749da0e51ac4e22"
          },
          {
            "label": "ROMA evaluation code and release notes",
            "href": "https://github.com/GeWu-Lab/ROMA/tree/40b2bf310f2d64ba3b2b9dce6ee00881edcac429"
          }
        ]
      },
    ],
    faqs: [
      {
        question: 'What is the best tactile dataset for robot learning?',
        answer:
          'There is no universal best dataset. Match the resource to the learning goal, sensor signals, robot embodiment, task, and evaluation split required by the deployment claim.',
      },
      {
        question: 'Why are random frame splits risky for tactile data?',
        answer:
          'Adjacent frames from the same press, grasp, or trajectory can be near duplicates. If they appear in both training and test sets, the metric can overstate generalization.',
      },
      {
        question: 'Does open source mean unrestricted commercial use?',
        answer:
          'No. Open access to a paper, project page, code, or files does not define commercial rights. Check the license for the exact dataset version and every bundled asset.',
      },
      {
        question: 'Should tactile datasets include robot actions?',
        answer:
          'They should when the goal is policy learning, action-conditioned prediction, or replay of manipulation. Material recognition or representation learning may use different labels and collection units.',
      },
    ],
    relatedLinks: [
      { label: 'From tactile sensing to robot action', href: '/guides/tactile-feedback-for-physical-ai', description: 'Compare six studies with success definitions, trial counts and resource limits.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Separate data access from evaluation tasks, splits, metrics, and baselines.' },
      { label: 'Tactile sensors', href: '/sensors', description: 'Compare the hardware and raw signals behind dataset records.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'Connect aligned trajectories to closed-loop robot outcomes.' },
      { label: 'Visuo-tactile robotics', href: '/visuo-tactile', description: 'Review vision-touch alignment and multimodal model roles.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'See how tactile resources support representations, prediction, and control.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'See how aligned trajectories support prediction, rollouts, and planning.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Connect data quality to task-level sensor evidence.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Map contact events, timestamps, robot state, and actions.' },
      { label: 'ROS 2 tactile sensing', href: '/guides/ros2-tactile-sensing', description: 'Build replayable tactile logs and aligned robot data.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Follow the sensing-to-behavior stack.' },
      { label: 'Research index', href: '/research-index', description: 'Browse source-backed tactile research records.' },
    ],
    sources: [
      { label: 'PRISM industrial skill dataset preprint', href: 'https://arxiv.org/abs/2608.17962' },
      { label: 'PRISM official project page', href: 'https://tengbo-yu.github.io/PRISM/' },
      { label: 'HT-Bench full-hand tactile benchmark preprint', href: 'https://arxiv.org/abs/2606.19161v2' },
      { label: 'RCT dataset preprint', href: 'https://arxiv.org/abs/2606.31694' },
      { label: 'RCT dataset project page', href: 'https://faerber-lab.github.io/RCT/' },
      { label: 'TactiDex dataset preprint', href: 'https://arxiv.org/abs/2607.09190' },
      { label: 'TactiDex project page', href: 'https://tactidex.github.io/' },
      { label: 'FreeTacMan preprint', href: 'https://arxiv.org/abs/2506.01941' },
      { label: 'Humanoid visual-tactile-action dataset preprint', href: 'https://arxiv.org/html/2510.25725v2' },
      { label: 'Sparsh-X multisensory touch preprint', href: 'https://arxiv.org/html/2506.14754v1' },
      { label: 'Touch and Go paper', href: 'https://arxiv.org/abs/2211.12498' },
      { label: 'TVL project page', href: 'https://tactile-vlm.github.io/' },
      { label: 'ObjectFolder project page', href: 'https://objectfolder.stanford.edu/' },
      { label: 'EgoTouch and TouchAnything preprint', href: 'https://arxiv.org/abs/2605.13083' },
      { label: 'EgoTouch official repository', href: 'https://github.com/Jianyi2004/TouchAnything' },
      { label: 'EgoTouch official Hugging Face repository', href: 'https://huggingface.co/datasets/zhouzhoujy/EgoTouch' },
      { label: 'TacVerse preprint', href: 'https://arxiv.org/abs/2606.25877' },
      { label: 'VTDexManip project page', href: 'https://lqts.github.io/VTDexManip/' },
      {
        "label": "ROMA and ROMI-2K: paper v2, dataset and collection protocol",
        "href": "https://arxiv.org/html/2610.06955v2"
      },
      {
        "label": "ROMA official dataset card and files",
        "href": "https://huggingface.co/datasets/GeWu-Lab/ROMA"
      },
      {
        "label": "ROMA official repository",
        "href": "https://github.com/GeWu-Lab/ROMA"
      },
    ],
    paperBriefIds: ['tacverse-cross-sensor-tactile-dataset-2026', 'prism-contact-rich-industrial-skill-dataset-2026', 'ht-bench-full-hand-tactile-representations-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'humanoid-visual-tactile-action-dataset-2025'],
  },
  {
    path: '/tactile-foundation-models',
    revisionNote: "November 18, 2026: clarified the TaF-Foundation project page\u0027s conditional dataset release plan and placeholder artifact links. Preserved the November 17 adaptation and comparison review; no model execution.",
    title: 'Tactile Foundation Models for Robotics',
    description:
      "Compare tactile representations by preprocessing, adaptation, task heads and transfer tests; distinguish learned force fields from measurements.",
    h1: 'Tactile foundation models for robotics compared',
    kicker: 'Tactile AI model guide',
    intent: 'Comparison guide for tactile foundation models, reusable touch representations, tactile AI models, and robot learning system roles.',
    published: '2026-07-20',
    updated: "2026-11-18",
    priority: 0.91,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['tactile foundation model', 'tactile AI model', 'multimodal tactile model', 'visuo-tactile model', 'tactile representation learning', 'robot touch representation'],
    quickAnswer: [
      'Tactile foundation model is not one fixed architecture. Current systems may learn reusable touch representations, predict future tactile observations, combine vision-language planning with tactile control, or adapt heterogeneous sensor streams for imitation learning.',
      'Sparsh-X, Dream-Tac, TouchWorld, and MiTaS address different layers of the tactile AI stack. Their metrics are not a direct leaderboard because the sensors, tasks, training data, baselines, and outputs differ.',
      'Evaluate a model by the role touch plays, the transfer claim it tests, the robot task it changes, and the latency and hardware assumptions required at deployment.',
    ],
    sections: [
      {
        id: 'taf-foundation-transfer-boundaries',
        heading: 'TaF-Foundation: what does cross-sensor transfer require?',
        body: [
          'TaF-Foundation is a November 16, 2026 preprint that uses measured six-axis force and torque as common supervision for heterogeneous tactile sensors. Its shared encoder still needs sensor-specific input adaptation; a common physical target is not a plug-and-play hardware interface.',
          'For an unseen sensor, the authors require labelled tactile–wrench pairs and train an input module. In the magnetic-sensor Board Clean experiment, they use all available adaptation data, freeze the backbone during adaptation, then freeze the adapted encoder during policy training. This is adapted transfer, not zero-shot deployment.',
          'Table 5 reports four real-world tasks with 20 trials per task per method: TaF-Policy averages 46.25%, versus 23.75% for AnyTouch2. UniVTAC omits the magnetic-sensor task, so its three-task average is not comparable with those four-task averages. These are author-reported results, not RoboSkin tests.',
          'Before choosing this approach, budget for reference-force collection and adapter training, match the evaluation task subset, and inspect failure modes rather than relying on the average. The authors identify alignment and grasp-stability failures. As checked on November 18, 2026, the official project page says the dataset is planned for release after paper acceptance; this does not establish acceptance or current dataset availability. Its GitHub and ModelScope buttons both point back to the page top rather than to artifact repositories, so code and checkpoint downloads remain unverified.'
        ],
        links: [
          { label: 'TaF-Foundation preprint, version 1', href: 'https://arxiv.org/abs/2611.20718v1' },
          { label: 'Methods, Table 5 and limitations', href: 'https://arxiv.org/html/2611.20718v1' },
          { label: 'Official project and conditional dataset release plan', href: 'https://mrjiangjm.github.io/TaF-Foundation/' },
          { label: 'Plan reference measurements and calibration', href: '/guides/tactile-sensor-calibration' },
        ],
      },
      {
        "id": "representation-adaptation-ledger",
        "heading": "What was frozen, what was trained, and what actually transferred?",
        "body": [
          "A reusable encoder is only part of a downstream system. Sparsh's official examples pair representations with task-specific decoding, probing or a manipulation policy. UniTouch separately documents an encoder-only path and the full Touch-LLM workflow. An embedding alone does not produce a force estimate, a language answer or an executable action without the corresponding downstream components.",
          "For an evaluation plan, keep a component ledger rather than writing only \"pretrained model used.\" Record the sensor and preprocessing, pretrained checkpoint, frozen parameters, newly trained head, adaptation data and final output. Then describe the changed condition: new objects, a new sensor, a new task or a new robot. Success on one of those axes does not establish the others."
        ],
        "table": {
          "headers": [
            "Adaptation choice",
            "Question it can test",
            "Additional evidence needed"
          ],
          "rows": [
            [
              "Frozen encoder, trained probe",
              "Is target information accessible in the representation under this protocol?",
              "Independent split, labels, probe budget and matching baseline"
            ],
            [
              "Encoder or adapter fine-tuning",
              "Can the representation be adapted with the provided target data?",
              "Which parameters changed, target-data amount and held-out conditions"
            ],
            [
              "Representation inside a policy",
              "Does the complete policy use the features effectively on its task?",
              "Action interface, physical attempts, intervention rules and matched ablation"
            ],
            [
              "Changed sensor or mounting",
              "Does the pipeline survive a specified observation shift?",
              "New calibration/preprocessing and exact permitted adaptation"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Example: estimated force is still a model output",
            "body": [
              "NeoForce's force-space pipeline first estimates dense three-axis fields from tactile images through a learned conversion. The paper describes paired calibration data and simulation augmentation for that conversion. Its reconstruction target therefore has its own measurement and modeling chain; a force-labelled tensor is not proof of an independently measured force at every pixel.",
              "Before reusing such a field, inspect the calibration reference, spatial convention, normalization, loading conditions and error on the target sensor. Keep a field reconstruction error separate from a robot task score. This is a proposed evidence check, not a new calibration or reproduction by RoboSkin.ai."
            ]
          }
        ],
        "links": [
          {
            "label": "Sparsh: representations, probes and downstream policies",
            "href": "https://sparsh-ssl.github.io/"
          },
          {
            "label": "UniTouch: encoder-only versus full workflow",
            "href": "https://github.com/cfeng16/UniTouch"
          },
          {
            "label": "NeoForce: conversion and representation pipeline",
            "href": "https://arxiv.org/html/2608.29601v2#S5.SS3"
          },
          {
            "label": "Sensor calibration and reference conditions",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Representation versus control metrics",
            "href": "/benchmarks"
          }
        ]
      },
      {
        id: 'n0-foundation-neoforce',
        heading: 'What Is N0-Foundation? NeoData, NeoForce and N0-VTLA',
        body: [
          'N0-Foundation, pronounced Neo-Foundation, is a tactile-centred research framework from the NeoteAI and Fudan TEAI teams, combining hardware, data, representations and evaluation. The September 20, 2026 report describes NeoData as more than 30,000 hours of synchronized visual-tactile demonstrations from robot teleoperation and the handheld N0-TacUMI interface. It reports OpenNeoData as a 5,000-hour open subset; the full corpus and the open subset are different resources.',
          'NeoForce learns visuo-tactile representations using estimated dense three-axis force fields as a shared supervision space: two shear components and one normal component. The intended benefit is a physical contact representation less tied to sensor-specific images. NeoReal evaluates physical manipulation and NeoSim supplies simulated tasks. These author-reported evaluations do not establish unrestricted transfer to every tactile sensor.',
          'N0-VTLA is the related vision-tactile-language-action policy described in a separate official project. It uses NeoData pretraining and predicts latent tactile tokens to condition action generation. Keep this policy distinct from the Foundation infrastructure and NeoForce representation. Dataset size alone does not establish the exact training mixture of every checkpoint, and RoboSkin has not independently reproduced the models.',
        ],
        contextLinks: [
          { before: 'Compare access and collection units in the ', label: 'tactile dataset directory', href: '/datasets', after: '.' },
          { before: 'For the action-producing component, use the ', label: 'robot VLA model guide', href: '/robot-vla-models', after: '.' },
        ],
        links: [
          { label: 'N0-Foundation report on arXiv (v2 reviewed, September 20, 2026)', href: 'https://arxiv.org/html/2608.29601v2' },
          { label: 'N0-Foundation official project: readable overview and resource links', href: 'https://research.neoteai.com/n0-foundation/' },
          { label: 'N0-Foundation arXiv record: v2 metadata and PDF access', href: 'https://arxiv.org/abs/2608.29601v2' },
          { label: 'N0-Foundation publisher PDF (18.6 MB download)', href: 'https://research.neoteai.com/assets/n0-foundation-report.pdf' },
          { label: 'N0-VTLA: separate official policy project and report', href: 'https://research.neoteai.com/n0-vtla/' },
        ],
      },
      {
        heading: 'Four different jobs for tactile learning',
        body: [
          'A reusable representation compresses raw tactile signals into features for later tasks. A world model predicts how touch may change after an action. A policy converts observations and goals into robot actions. A residual tactile controller can make local corrections around a separate plan; its actual update rate and response delay depend on the implemented system.',
          'These roles can be combined, but they should not be confused. A model that improves material classification has not automatically demonstrated dexterous control. A policy with high task success has not automatically shown broad transfer across tactile sensors.',
        ],
        contextLinks: [
          {
            "before": "Start with the ",
            "label": "tactile sensing definition",
            "href": "/technology",
            "after": " to distinguish a physical measurement from the features a model learns."
          }
        ],
      },
      {
        "id": "sparsh-vs-unitouch",
        "heading": "Sparsh vs UniTouch: what do you want to transfer?",
        "body": [
          "Original Sparsh learns reusable representations from vision-based tactile images; UniTouch aligns touch with a multimodal embedding space. Begin with the downstream output you need rather than treating them as interchangeable robot controllers. The comparison below summarizes their official project and repository documentation reviewed on October 7, 2026; RoboSkin has not run the models.",
          "Sparsh-X is a separate multisensory extension associated with Digit 360. Its inputs and results should not be copied onto original Sparsh. Likewise, a standalone UniTouch embedding and the full Touch-LLM question-answering setup are different integration paths."
        ],
        "table": {
          "headers": [
            "Decision",
            "Original Sparsh",
            "UniTouch"
          ],
          "rows": [
            [
              "Representation objective",
              "Self-supervised learning of visual tactile features for downstream touch tasks.",
              "Bind touch to an ImageBind-based multimodal space for alignment with other modalities."
            ],
            [
              "Example use",
              "Investigate downstream contact-property estimation and manipulation tasks using TacBench evaluation.",
              "Investigate cross-modal retrieval, classification and the separately configured Touch-LLM question-answering workflow."
            ],
            [
              "Integration contract",
              "Match sensor images, preprocessing, encoder checkpoint and the downstream task head or policy.",
              "The standalone touch encoder returns an embedding; retrieval or language output requires the corresponding comparison or language components."
            ],
            [
              "Choice criterion",
              "A starting point when the target is reusable tactile features for a measured contact task.",
              "A starting point when the target is touch-to-language or cross-modal semantic alignment."
            ],
            [
              'Evidence boundary',
              "A downstream demonstration does not establish transfer to every sensor or robot.",
              "Embedding or question-answering quality does not establish closed-loop robot control success."
            ]
          ]
        },
        "links": [
          {
            "label": "Sparsh official project and TacBench",
            "href": 'https://sparsh-ssl.github.io/'
          },
          {
            "label": "UniTouch official code and documented workflows",
            "href": "https://github.com/cfeng16/UniTouch"
          },
          {
            "label": "Choose data for the downstream task",
            "href": "/datasets#choose-by-learning-task"
          },
          {
            "label": "Need action-conditioned prediction? Compare world models",
            "href": "/guides/visuo-tactile-world-models-robot-manipulation"
          }
        ]
      },
      {
        heading: 'Model and system comparison',
        body: [
          'The table compares architectural role and evidence boundary. It does not rank unlike systems by one score. MiTaS and UniVTAC Encoder are included as related tactile learning systems, not labeled here as general-purpose foundation models.',
        ],
        table: {
          headers: ['System', 'Primary level', 'Role of tactile data', 'Reported evaluation focus', 'Evidence boundary'],
          rows: [
            ['Sparsh-X', 'Self-supervised multisensory representation', 'Fuses Digit 360 image, audio, motion, and pressure into reusable touch features.', 'Physical-property inference and contact-rich manipulation tasks.', '2025 preprint; sensor stack and cross-hardware transfer assumptions must be checked.'],
            ['Dream-Tac', 'Tactile world-action model', 'Predicts future visual and tactile observations conditioned on robot actions.', 'Contact-rich manipulation where anticipating tactile futures can support action selection.', '2026 preprint; reported tasks and hardware do not establish universal world-model transfer.'],
            ['TouchWorld', 'Hierarchical planning and tactile control system', 'Combines vision-language planning, tactile world-model prediction, goal-conditioned action, and high-frequency tactile residual correction.', 'Six dexterous manipulation tasks in clean and perturbed conditions.', '2026 preprint; reported success rates are specific to its tasks, sensors, data, and baselines.'],
            ['MiTaS', 'Multi-resolution tactile imitation learning', 'Aligns vision-based and event-based tactile streams with different spatial and temporal properties.', 'Robot-hand imitation learning with heterogeneous tactile inputs.', '2026 preprint and related learning system; it does not by itself establish a general tactile foundation model.'],
            ['UniVTAC Encoder', 'Pretrained tactile representation encoder', 'Maps tactile images to a 512-dimensional ResNet-18 feature using simulated shape, contact, and pose supervision.', 'Eight simulated benchmark tasks plus three physical tasks on a separate GF225-equipped robot.', '2026 preprint and related representation model; it is not a VLA or a demonstrated sensor-independent foundation model.'],
          ],
        },
      },
      {
        heading: 'How to compare tactile models fairly',
        body: [
          'First match the output. Representation quality should be tested on held-out downstream tasks and conditions. World-model quality needs prediction metrics plus evidence that prediction improves action. Policy quality needs real-robot task outcomes, disturbances, baselines, and trial counts.',
          'Then expose the hardware contract. Note every tactile modality, sensor model, placement, sampling rate, calibration path, preprocessing step, and synchronization assumption. A model that accepts tactile images from one fingertip does not automatically accept whole-hand force arrays or acoustic touch streams.',
        ],
        bullets: [
          'Transfer across objects, tasks, sensors, placements, robots, and environments',
          'Ablation showing what tactile input adds beyond vision and proprioception',
          'Pretraining data composition and train-test independence',
          'Online latency, update rate, compute, and controller interface',
          'Recovery under slip, occlusion, contact uncertainty, and external disturbance',
          'Availability and license for model weights, code, data, and evaluation tasks',
        ],
        contextLinks: [
          {
            "before": "Before transferring an encoder, compare the sensing surfaces in the ",
            "label": "GelSight versus DIGIT guide",
            "href": "/guides/gelsight-vs-digit",
            "after": " and record which hardware assumptions carry into training."
          }
        ],
      },
      {
        heading: 'Where TouchWorld fits',
        body: [
          'TouchWorld reports a hierarchical system with slower semantic planning and faster tactile correction. The preprint reports 65.0% success in clean conditions and 53.7% under perturbations across six tasks, with improvements of 15.7 and 18.5 percentage points over its strongest reported baseline.',
          'Those numbers are useful within the paper protocol, not as a general score for all tactile foundation models. The architectural lesson is more portable: semantic task reasoning and high-frequency contact correction operate on different time scales and may need separate pathways.',
          'Its tactile world-model component is first pretrained on EgoTouch and then adapted to robot demonstrations. RoboSkin keeps that training resource separate from the authors’ six-task evaluation protocol so a dataset, model, and benchmark are not collapsed into one claim.',
        ],
        contextLinks: [
          {
            "before": "Check the training-resource side in the ",
            "label": "tactile dataset directory",
            "href": "/datasets",
            "after": "; a training corpus and a robot evaluation protocol answer different questions."
          }
        ],
      },
      {
        heading: 'What foundation does not guarantee',
        body: [
          'The word foundation does not guarantee sensor independence, zero-shot robot transfer, safe contact, low latency, public weights, or production readiness. Each of those needs separate evidence. A large pretraining corpus can still contain split leakage or narrow sensor coverage.',
          'For deployment, treat the model as one layer in a tactile system. The surface, calibration, synchronization, robot state, control loop, failure logging, and task benchmark still determine whether learned touch changes behavior reliably.',
        ],
        contextLinks: [
          {
            "before": "For the observation interface, use the ",
            "label": "ROS 2 tactile publishing and replay tutorial",
            "href": "/guides/ros2-tactile-sensing",
            "after": " to inspect timestamps, units and validity before connecting a learned model. The tutorial uses synthetic signals."
          }
        ],
      },
      {
        "id": "tactile-vs-haptic-foundation-model",
        "heading": "Tactile foundation model vs haptic foundation model",
        "body": [
          "A tactile foundation model usually refers to reusable representations or dynamics learned from touch. Wang, Dong and El Saddik’s The Potential of Haptic Foundation Models proposes a broader haptic foundation model (HFM) framework spanning optical tactile images, force/torque, vibration, thermal feedback, contact sound and interaction trajectories, potentially aligned with vision and language.",
          "In that proposal, action-coupled sensing and action-conditioned prediction extend the discussion beyond encoding a tactile frame. This is a useful distinction in scope, not a standardized boundary between two disjoint model classes: the paper also describes existing tactile encoders as haptic foundation models.",
          "The authors explicitly frame the HFM architecture as prospective design objectives. Their benchmark uses frozen encoders and linear readouts for force, slip and relative-pose tasks; it does not establish the full proposed active-perception or predictive framework. HFM here names a research direction, not a newly released universal checkpoint."
        ],
        "contextLinks": [
          {
            "before": "Use the ",
            "label": "HFM glossary entry",
            "href": "/glossary#hfm",
            "after": " for the short definition, and read active sensing in context before treating a representation as an action policy."
          },
          {
            "before": "For policy integration, compare ",
            "label": "VLA, diffusion action policies, world models and HFM",
            "href": "/vla/concepts#hfm",
            "after": " by their inputs, prediction targets and roles in the robot control loop."
          }
        ],
        "links": [
          {
            "label": "Wang et al., The Potential of Haptic Foundation Models (v1)",
            "href": "https://arxiv.org/html/2608.28664v1"
          }
        ]
      },
      {
        "id": "challenges-and-limitations",
        "heading": "Challenges & Limitations",
        "body": [
          "Sensor heterogeneity: the HFM paper identifies incompatible sensing modalities, rates and representations as a challenge. A result for an optical tactile encoder does not demonstrate the same transfer for force arrays, contact audio or a different mounting geometry.",
          "Benchmark scope: the HFM study freezes pretrained encoders and tests linear readouts on selected TacBench tasks. Those results concern that evaluation setup; they do not validate the proposed complete HFM architecture or unrestricted robot transfer.",
          "Action and deployment evidence: the same paper treats action-coupled exploration and future haptic-state prediction as design objectives. Neither an embedding score nor the foundation-model label establishes a reliable closed-loop controller, safe contact or real-time execution on a new robot."
        ],
        "links": [
          {
            "label": "Wang et al., The Potential of Haptic Foundation Models (v1)",
            "href": "https://arxiv.org/html/2608.28664v1"
          }
        ],
        "contextLinks": [
          {
            "before": "Record these boundaries using the ",
            "label": "research methodology",
            "href": "/methodology",
            "after": " so model comparisons keep proposed capabilities separate from demonstrated results."
          }
        ]
      },
    ],
    faqs: [
      {
        question: 'What is a tactile foundation model?',
        answer:
          'It generally refers to a model trained on broad tactile data so its representations or learned dynamics can support multiple downstream touch tasks. The term is used inconsistently, so always inspect the exact transfer experiments.',
      },
      {
        question: 'Is a tactile world model the same as a tactile foundation model?',
        answer:
          'No. A tactile world model predicts future tactile observations or contact dynamics. It may be pretrained broadly, but world modeling describes its predictive role, not the breadth of its transfer evidence.',
      },
      {
        question: 'Can one tactile model work with every sensor?',
        answer:
          'Not without evidence. Tactile sensors expose different images, forces, events, audio, pressure arrays, rates, and calibration assumptions. Cross-sensor transfer must be designed and tested explicitly.',
      },
      {
        question: 'Should model comparisons use task success or offline metrics?',
        answer:
          'Use both when possible. Offline metrics diagnose representation or prediction quality; real-robot task success shows whether the tactile pathway changes manipulation under execution noise.',
      },
      {
        "question": "How is a haptic foundation model different from a tactile foundation model?",
        "answer": "The 2026 HFM paper proposes a broader contact-and-action framework covering heterogeneous haptic signals, active sensing and prediction. The terms overlap in the literature. Its proposed framework goes beyond the frozen-encoder tasks actually benchmarked, so the paper does not establish a new universal HFM checkpoint.",
        "sources": [
          {
            "label": "Wang et al., The Potential of Haptic Foundation Models (v1)",
            "href": "https://arxiv.org/html/2608.28664v1"
          }
        ]
      },
    ],
    relatedLinks: [
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Place tactile models inside the broader vision-language-action and robot foundation-model landscape.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'Compare action-conditioned contact prediction, planning, and rollout evidence.' },
      { label: 'Tactile datasets for robot learning', href: '/datasets', description: 'Compare training resources, splits, signals, and access evidence.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Evaluate the hardware and task layer beneath learned models.' },
      { label: 'TouchWorld news brief', href: '/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026', description: 'Read the source-bounded summary of the 2026 preprint.' },
      { label: 'TouchWorld model record', href: '/robot-vla-models#model-touchworld', description: 'Inspect the normalized model, training, evaluation, availability, and limitation fields.' },
      { label: 'EgoTouch dataset record', href: '/datasets#dataset-egotouch', description: 'Inspect the human bimanual pretraining resource and its incomplete-upload boundary.' },
      { label: 'TouchWorld evaluation protocol', href: '/benchmarks#benchmark-touchworld-real-robot', description: 'Inspect the six-task, single-platform evaluation contract.' },
      { label: 'Robot world models', href: '/robot-world-models', description: 'Separate predictive dynamics from planning, policy, and foundation-model claims.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Map sensors, data, models, control, and validation.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Define replayable contact data for embodied systems.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Connect models to fingertip, palm, and whole-hand sensing.' },
      { label: 'UniVTAC representation evidence', href: '/research/univtac-platform-encoder-benchmark-2026', description: 'See why a pretrained tactile encoder, its datasets, policies, and benchmark must remain separate entities.' },
    ],
    sources: [
      {
        "label": "Original Sparsh: official project and downstream evaluation",
        "href": 'https://sparsh-ssl.github.io/'
      },
      {
        "label": "UniTouch: CVPR 2024 Binding Touch to Everything official repository",
        "href": "https://github.com/cfeng16/UniTouch"
      },
      { label: 'Sparsh-X multisensory touch preprint', href: 'https://arxiv.org/html/2506.14754v1' },
      { label: 'Dream-Tac tactile world-action model preprint', href: 'https://arxiv.org/html/2606.08737v1' },
      { label: 'TouchWorld tactile foundation model preprint', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'EgoTouch and TouchAnything preprint', href: 'https://arxiv.org/abs/2605.13083' },
      { label: 'MiTaS multi-resolution tactile imitation learning preprint', href: 'https://arxiv.org/html/2606.06281v1' },
      { label: 'UniVTAC simulation, encoder, and benchmark preprint', href: 'https://arxiv.org/html/2602.10093v1' },
      {
        "label": "Wang et al., The Potential of Haptic Foundation Models (v1)",
        "href": "https://arxiv.org/html/2608.28664v1"
      },
    ],
    paperBriefIds: ['univtac-platform-encoder-benchmark-2026', 'sparsh-x-multisensory-touch-representations-2025', 'dream-tac-tactile-world-action-model-2026', 'mitas-multi-resolution-tactile-imitation-learning-2026'],
  },
  {
    path: '/guides/visuo-tactile-world-models-robot-manipulation',
    revisionNote: "November 4, 2026: revisited the cited full papers, corrected the Dream-Tac gain description and added execution-interface questions. Original publication date and the September DexTouch-WM update remain; no models were run.",
    title: "Visuo-Tactile World Models for Robot Manipulation",
    description:
      "Compare visuo-tactile world models by predictions, control role, evaluation and limits. Follow the original sources for five robot learning systems.",
    h1: 'Visuo-tactile world models for robot manipulation',
    kicker: '2026 world-model guide',
    intent: 'Technical comparison for visuo-tactile world models, tactile world models, robot world models, and contact-rich manipulation searches.',
    published: '2026-08-15',
    updated: '2026-11-04',
    priority: 0.87,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['visuo-tactile world models', 'tactile world model', 'robot world model', 'world model robot manipulation', 'contact-rich manipulation'],
    startHere: {
      heading: "Find the comparison you need",
      links: [
        { label: "Compare five world models", href: "#world-model-comparison", description: "Read each system’s role, reported results and limits together." },
        { label: "Plan an evaluation", href: "#evaluation-protocol", description: "Separate prediction accuracy from policy and real-robot outcomes." },
        { label: "Human touch and synthetic policy data", href: "#world-model-updates", description: "See why improved predictions may not improve the resulting policy." },
      ],
    },
    quickAnswer: [
      'A visuo-tactile world model predicts how visual and tactile state may change after a robot action. Touch grounds the imagined future in contact that cameras may miss, including contact onset, force-related state, slip, and hidden object motion.',
      'The useful test is not whether a generated rollout looks plausible. Evaluation should show physical consistency, tactile prediction, planning or policy improvement, real-robot outcomes, and transfer beyond the training objects, sensors, tasks, or embodiment.',
      'VT-WM, Dream-Tac, TouchWorld, ViTacWorld, and FeelWorld solve different parts of the problem. Their source-reported metrics are not a common leaderboard because their targets, tasks, baselines, horizons, sensors, and control roles differ.',
    ],
    sections: [
      {
        heading: 'What is a visuo-tactile world model?',
        body: [
          'A robot world model estimates a future state conditioned on the current observation and a candidate action. A visuo-tactile world model adds measured or predicted touch to that future. Depending on the system, the tactile target may be an image, a learned latent, contact state, force-related information, slip, or a tactile subgoal used by a policy.',
          'This matters most after contact begins. The hand can occlude the object, an insertion can look visually aligned while mechanically jammed, and a grasp can appear stable while beginning to slip. Touch does not make the prediction automatically correct, but it exposes physical interaction evidence that a visual-only model may not observe.',
        ],
      },
      {
        id: 'world-model-comparison',
        heading: '2026 visuo-tactile world model comparison',
        body: [
          'The rows below distinguish the measured quantity, trial protocol and controller role. The November 4 review uses the cited full-paper versions; abstract percentages are not automatically relative improvements. All results are author-reported, not RoboSkin.ai measurements.',
        ],
        table: {
          headers: ['System', 'World-model role', 'Source-reported evidence', 'What it does not establish'],
          rows: [
            ['VT-WM', 'Learns multi-task visual and tactile contact dynamics for imagination and planning.', 'The paper reports roughly 33% and 29% relative reductions in normalized trajectory error for moving and nominally static objects. Real-robot open-loop planning is evaluated separately over five initial conditions per task.', 'Trajectory-error reductions are not success-rate gains. The abstract also states up to 35% higher planning success; inspect the task scoring before treating that wording as a transferable effect size.'],
            ['Dream-Tac', 'Jointly models robot actions, future visual observations, and tactile dynamics with contact-gated fusion.', 'Section 4 reports 83.3% mean success versus 51.7% for Cosmos Policy: about 31.6 percentage points using the displayed rounded values. Each method has 20 trials per task across six tasks, using its best-performing checkpoint under the stated selection rule.', 'The abstract calls the gain 31.7%; it is not a 31.7% relative improvement. Its 2.9x training and 1.8x inference speedups concern specified compute configurations, not end-to-end control or safety.'],
            ['TouchWorld', 'Combines predicted tactile subgoals with visuo-tactile action generation and fast tactile residual correction.', 'Across six tasks, the preprint reports 65.0% clean success and 53.7% under perturbations, 15.7 and 18.5 percentage points above its strongest reported baseline.', 'It is a hierarchical predictive-and-reactive system, not a common-score comparison with the other rows.'],
            ['ViTacWorld', 'Generates aligned visual-tactile-action rollouts for data augmentation and action-conditioned policy evaluation.', 'Table 1 evaluates four robot tasks with 10 trials per task and policy condition. Adding generated rollouts to real demonstrations improves the reported averages, with results depending on the policy.', 'Generated successful trajectories are still partly selected by manual inspection. A useful rollout generator is not automatically a calibrated predictor of real policy success.'],
            ['FeelWorld', 'Predicts contact state, a force-related 3D tactile latent, slip, and visual futures for contact-aware planning.', 'The preprint reports 10-step LPIPS from 0.084 to 0.058, 61% lower LPIPS than the visual baseline after 80 steps, and 81.7% average zero-shot planning success.', 'The planning comparison uses 40 trials per method on each of three tasks. LPIPS is not force accuracy; the CEM planner searches a six-step horizon and executes two actions before replanning.'],
          ],
        },
      },
      {
        heading: 'How predicted touch enters robot planning',
        body: [
          'A candidate action can be rolled through the model to produce an imagined visual and tactile sequence. A planner can then score that sequence for contact creation, stability, slip, task progress, or failure risk. ViTacWorld adds another use: generating rollouts to augment tactile policy data and evaluating candidate policies under controlled action sequences.',
          'Prediction and feedback have different jobs. TouchWorld explicitly separates slower semantic and predictive planning from high-frequency tactile residual correction. That division is important because an imagined contact future can guide an action, while measured touch still has to correct errors when the real object, friction, alignment, or force differs from the model.',
        ],
        bullets: [
          'Observe: synchronize vision, tactile data, robot state, and the action that caused contact',
          'Predict: generate future visual, contact, tactile, or slip state for candidate actions',
          'Score: define task progress and contact-risk costs that can be checked in the predicted rollout',
          'Act: execute only the selected action or short action chunk',
          'Correct: use fresh tactile feedback when real contact diverges from the prediction',
          'Log: preserve prediction error, measured touch, robot state, and outcome for later evaluation',
        ],
      },
      {
        "id": "prediction-execution-contract",
        "heading": "What happens between a predicted contact and a robot command?",
        "body": [
          "A forecast horizon is not a feedback-loop frequency. Before choosing a model, write down which observations are measured, which are imagined, who selects the action, and when fresh sensor data can change an action already in progress. These interface questions are more transferable than a ranking of unrelated success percentages."
        ],
        "table": {
          "headers": [
            "Interface",
            "Concrete source example",
            "Evaluation question"
          ],
          "rows": [
            [
              "Initial context to an open-loop plan",
              "VT-WM conditions planning on initial RGB and touch; its goal cost is visual.",
              "Can a disturbance after planning change the selected sequence, or does the controller need a separate intervention?"
            ],
            [
              "Joint future and action generation",
              "Dream-Tac predicts action chunks with future observations.",
              "How old is the measured input when each command executes, and what happens during inference delay?"
            ],
            [
              "Nominal actions plus fresh residual correction",
              "TouchWorld commits four corrected actions before refreshing its residual prediction in the described implementation.",
              "At the actual robot rate, how long can new contact information wait before altering a command?"
            ],
            [
              "Generated observations for later policy training",
              "ViTacWorld uses selected synthetic rollouts to augment demonstrations.",
              "Does the trained policy improve on held-out hardware trials, and who accepted or rejected each generated trajectory?"
            ]
          ]
        },
        "links": [
          {
            "label": "VT-WM planning method",
            "href": "https://arxiv.org/html/2602.06001v1#S3.SS3"
          },
          {
            "label": "TouchWorld implementation and evaluation",
            "href": "https://arxiv.org/html/2607.07287v1#S4"
          },
          {
            "label": "Tactile feedback evaluation guide",
            "href": "/guides/tactile-feedback-for-physical-ai"
          }
        ]
      },
      {
        id: 'evaluation-protocol',
        heading: 'A minimum evaluation protocol',
        body: [
          'World-model evaluation needs both offline and embodied evidence. Image similarity can diagnose visual rollout quality, but contact prediction needs its own labels or measurements. Planning claims need repeated real-robot trials, comparable baselines, trial counts, held-out conditions, and failures that can be replayed.',
          'Split sequential tactile data by complete trajectory, object, task, sensor, or embodiment according to the transfer claim. Random frame splits can place nearly identical moments from one contact event on both sides of evaluation and make prediction look more general than it is.',
        ],
        bullets: [
          'Visual-only, tactile-reactive, and no-world-model baselines',
          'Contact onset, tactile-state, slip, and visual prediction reported separately',
          'Short- and long-horizon rollout error with uncertainty',
          'Real-robot success, failure mode, disturbance, and trial count',
          'Held-out objects, surfaces, tasks, sensors, and robot embodiments',
          'Online latency, planning budget, tactile update rate, and correction-loop rate',
        ],
      },
      {
        heading: 'Claim boundary for the 2026 evidence',
        body: [
          'This comparison was first published on August 15, 2026. On November 4 we rechecked the cited arXiv full-paper versions and their evaluation protocols. This does not assert their latest publication or artifact-release status. The authors’ results are not independent validation, certification, production benchmarks or proof that one model is best across robots.',
          'Do not compare isolated percentages across rows. Each paper uses different prediction targets, horizons, tasks, policies, sensors, baselines, and success definitions. Open the primary source, confirm the current version and released assets, then reproduce the relevant task and hardware contract before making an engineering decision.',
        ],
      },
      {
        id: 'world-model-updates',
        heading: 'September update: human touch and synthetic policy data',
        body: [
          'DexTouch-WM adds a separate data-transfer question to the five-system comparison above. Its September 17 preprint keeps robot pretraining data fixed while adding human tactile demonstrations with a shared taxel layout and retargeted pose representation. The largest human-data condition improves contact prediction, but that improvement does not consistently carry into policies trained with generated observations.',
          'In the reported four-task real-robot evaluation, the mixed-data world model produces lower policy-training scores than the real-data baseline for all three tested policies. These are normalized task scores, not binary success rates. Prediction quality, policy-ranking agreement, and final task behavior therefore need separate evaluation. This source update was checked on September 18, 2026; the original five-system table retains its own review scope.',
        ],
        links: [
          { label: 'DexTouch-WM results, task-score definitions, and access review', href: '/research/dextouch-wm-human-touch-world-model-2026' },
          { label: 'DexTouch-WM primary paper', href: 'https://arxiv.org/abs/2609.20649' },
        ],
      },
    ],
    faqs: [
      {
        question: 'What is a visuo-tactile world model?',
        answer:
          'It is an action-conditioned model that predicts future visual and tactile state. The tactile output may represent contact, force-related state, slip, a tactile image, a learned latent, or a policy subgoal.',
      },
      {
        question: 'Why add touch to a robot world model?',
        answer:
          'Touch exposes contact dynamics that cameras may miss under occlusion or ambiguous alignment. It can help a model represent whether contact begins, remains stable, slips, jams, or changes after an action.',
      },
      {
        question: 'Is a tactile world model the same as a tactile foundation model?',
        answer:
          'No. World model describes an action-conditioned predictive role. Foundation model implies broad pretraining and transfer across downstream tasks. A system can be one, both, or neither depending on its actual training and evidence.',
      },
      {
        question: 'Which metric should compare visuo-tactile world models?',
        answer:
          'There is no single sufficient metric. Use modality-specific prediction error, physical consistency, planning or policy improvement, real-robot task outcomes, latency, and held-out transfer under the same protocol.',
      },
      {
        question: 'Are 2026 visuo-tactile world models production ready?',
        answer:
          'The sources reviewed here are preprints. Production readiness still needs independent reproduction plus evidence for latency, calibration drift, durability, failure recovery, sensor replacement, and the target robot environment.',
      },
    ],
    relatedLinks: [
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Connect world-model prediction to the broader robot policy and embodied-reasoning stack.' },
      { label: 'FeelWorld research brief', href: '/research/feelworld-visuo-tactile-world-model-2026', description: 'Review hierarchical contact, tactile-state, slip, and planning evidence.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Compare representations, policies, world-model roles, and transfer claims.' },
      { label: 'Dream-Tac research brief', href: '/research/dream-tac-tactile-world-action-model-2026', description: 'Read the action-conditioned tactile-future analysis.' },
      { label: 'TouchWorld news brief', href: '/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026', description: 'See how predictive planning and fast tactile correction are separated.' },
      { label: 'TouchWorld model record', href: '/robot-vla-models#model-touchworld', description: 'Inspect the structured model evidence separately from the comparison guide.' },
      { label: 'Robot world model evidence table', href: '/robot-world-models#world-model-evidence', description: 'Compare prediction targets, conditioning roles, real-robot protocols, artifacts, and evidence boundaries.' },
      { label: 'EgoTouch dataset record', href: '/datasets#dataset-egotouch', description: 'Inspect the human tactile resource used for TouchWorld world-model pretraining.' },
      { label: 'TouchWorld evaluation protocol', href: '/benchmarks#benchmark-touchworld-real-robot', description: 'Review the six-task clean and perturbation protocol without treating it as an independent leaderboard.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Evaluate trajectories, sequence splits, signals, and transfer limits.' },
      { label: 'Robot hand tactile sensor', href: '/applications/robot-hand-tactile-sensor', description: 'Connect model inputs to fingertip, palm, and whole-hand sensing.' },
      { label: 'Research index', href: '/research-index', description: 'Browse structured source, evidence, modality, and limitation records.' },
    ],
    sources: [
      { label: 'Visuo-Tactile World Models preprint', href: 'https://arxiv.org/abs/2602.06001' },
      { label: 'Dream-Tac tactile world-action model preprint', href: 'https://arxiv.org/abs/2606.08737' },
      { label: 'TouchWorld predictive-and-reactive tactile model preprint', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'EgoTouch and TouchAnything preprint', href: 'https://arxiv.org/abs/2605.13083' },
      { label: 'ViTacWorld scalable visuo-tactile world model preprint', href: 'https://arxiv.org/abs/2607.22530' },
      { label: 'FeelWorld hierarchical contact prediction preprint', href: 'https://arxiv.org/abs/2607.24267' },
    ],
    paperBriefIds: ['feelworld-visuo-tactile-world-model-2026', 'dream-tac-tactile-world-action-model-2026'],
  },
  {
    revisionNote: "November 4, 2026: added a worked metric-reading example and qualified no-touch comparisons. The 13 existing benchmark records retain their individual source dates; no benchmark run.",
    path: '/benchmarks',
    title: "Tactile Robotics Benchmarks: Task Suites",
    description: "Interpret tactile benchmarks by scoring rule, trial unit, split and adaptation budget; separate partial progress from full success and repeated training.",
    introduction: "Tactile robotics benchmark refers to an evaluation contract specifying contact tasks, sensor inputs, hardware, data splits and metrics. A tactile robotics benchmark supports comparison only when those conditions match. This index retains 13 task suites and records whether cross-lab comparability is established, with source and protocol limits beside each entry.",
    h1: "Tactile Robotics Benchmarks and Task Suites (2026)",
    kicker: 'Structured benchmark directory',
    intent: 'Research directory for tactile benchmark robotics, tactile sensing benchmarks, robot manipulation evaluation, and visuo-tactile benchmark searches.',
    published: '2026-08-19',
    updated: "2026-11-04",
    priority: 0.91,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'resources',
    keywords: ['tactile benchmark robotics', 'tactile sensing benchmark', 'robot tactile benchmark', 'tactile manipulation benchmark', 'visuo-tactile benchmark'],
    quickAnswer: [
      'A tactile robotics benchmark is a defined evaluation contract: task, sensor input, robot or collection platform, data split, metric, baseline, and version. A dataset becomes a benchmark only when it is paired with a reproducible protocol.',
      'Benchmark scores are not portable across different tactile sensors, robots, objects, control rates, or success definitions. Compare systems only inside the same protocol or reproduce both under one shared setup.',
      'For a manipulation claim about touch, plan a relevant no-touch or ablated comparison and disclose its training and deployment differences. Representation accuracy alone does not establish better robot behavior.',
    ],
    sections: [
      {
        "id": "benchmark-score-reconstruction",
        "heading": "Reconstruct the score before comparing the percentage",
        "body": [
          "Two papers can both write \"success rate\" while measuring different outcomes. ReTouch v2 explicitly uses normalized task scores: one standard task is binary and the others award partial credit. Its mean therefore cannot be read as the percentage of trials that completed every task requirement.",
          "For an arithmetic illustration, imagine ten hypothetical attempts, each earning half of the available progress points and none completing the full task. Mean progress is 50%, while full completion is 0/10. These numbers are a teaching example, not research results. A score definition is part of the evidence, not a footnote that can be discarded."
        ],
        "table": {
          "headers": [
            "Reported quantity",
            "Reconstruct from the source",
            "Comparison limit"
          ],
          "rows": [
            [
              "Binary completion",
              "Successful full attempts divided by evaluated attempts",
              "Record retries, timeouts, exclusions and assistance"
            ],
            [
              "Normalized progress",
              "Task rubric, component weights and partial credit",
              "Do not convert a mean score into a count of completed trials"
            ],
            [
              "Macro-average",
              "Per-task result and weighting across tasks",
              "Does not necessarily equal a pooled trial-level rate"
            ],
            [
              "Repeated rollouts",
              "Trials for one trained checkpoint under stated conditions",
              "Not independent training seeds or evidence across laboratories"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Match the intervention as well as the task",
            "body": [
              "For a tactile contribution claim, describe how the no-touch condition was produced. Disabling a stream at inference can create an observation distribution the policy never saw; retraining without touch can change training cost and model capacity. Either comparison can be informative when its question and adaptation budget are explicit. Neither automatically isolates all causal effects of adding hardware.",
              "Retain the exact method, source version, trial unit and denominator beside every exported comparison. The 13 directory records remain separate source-defined suites; the new reading example does not add a benchmark or claim an independently reproduced result."
            ]
          }
        ],
        "links": [
          {
            "label": "ReTouch v2: evaluation protocol and task scoring",
            "href": "https://arxiv.org/html/2608.01824v2#A2.SS3"
          },
          {
            "label": "Tactile model adaptation accounting",
            "href": "/tactile-foundation-models#representation-adaptation-ledger"
          },
          {
            "label": "Plan a matched tactile evaluation",
            "href": "/guides/tactile-sensor-benchmark-robot-manipulation"
          }
        ]
      },
      {
        heading: 'What makes a tactile benchmark credible?',
        body: [
          'A credible benchmark states what is held constant and what is allowed to vary. At minimum, it identifies the physical data unit, sensor and robot configuration, training information, split unit, metric, baseline, evaluation repetitions, and failure definition.',
          'Tactile data are unusually vulnerable to leakage because adjacent frames from the same press, grasp, or trajectory can be nearly identical. The correct split unit follows the claim: hold out presses for new-contact evaluation, materials for material generalization, sensors for cross-sensor transfer, and objects or tasks for manipulation transfer.',
        ],
        bullets: [
          'Input contract: raw tactile images, taxel arrays, force vectors, touch plus vision, or learned embeddings',
          'Independence unit: frame, contact sequence, object, material, task, sensor, robot, or laboratory',
          'Outcome: perception accuracy, prediction error, task success, recovery, latency, or safety event',
          'Reproducibility: released data, split manifest, evaluation code, hardware description, and version',
        ],
      },
      {
        heading: 'Benchmark families are not one leaderboard',
        body: [
          'The directory includes representation suites, multimodal understanding tests, cross-sensor transfer protocols, full-hand benchmarks, and closed-loop manipulation challenges. They answer different questions and should not be collapsed into a single ranking.',
        ],
        table: {
          headers: ['Benchmark family', 'Primary question', 'Typical unit', 'Useful output', 'Common mistake'],
          rows: [
            ['Representation', 'Does an encoder preserve contact information that transfers to downstream tasks?', 'Tactile frame, clip, or contact sequence', 'Frozen-encoder task metrics and data-efficiency curves', 'Treating average improvement across unlike tasks as one universal score'],
            ['Cross-sensor', 'Does a model survive a change in sensor design or instance?', 'Held-out sensor or sensor instance', 'Zero-shot gap and few-shot recovery', 'Mixing frames from the same physical contact across train and test'],
            ['Multimodal', 'Can touch align with vision, language, audio, or robot state?', 'Aligned example or trajectory', 'Retrieval, classification, generation, or prediction metrics', 'Ignoring timestamp error or generated-label quality'],
            ['Manipulation', 'Does tactile input improve closed-loop task behavior?', 'Episode or repeated real-robot trial', 'Success, recovery, time, damage, and intervention rate', 'Reporting perception accuracy without a touch-disabled task baseline'],
          ],
        },
      },
      {
        heading: 'Minimum evaluation contract for tactile manipulation',
        body: [
          'A useful task-level comparison fixes the gripper or hand, object set, initial-state distribution, controller budget, tactile preprocessing, vision inputs, and success rule. It then repeats trials across relevant disturbances and reports both aggregate results and failure categories.',
        ],
        bullets: [
          'No-touch or disabled-touch baseline on the same robot and task',
          'Repeated trials across objects, poses, contact conditions, and disturbances',
          'Latency from physical contact through sensing, inference, command, and actuation',
          'Calibration drift, sensor replacement, wear, and reinitialization procedure',
          'Failure taxonomy: miss, slip, jam, drop, excess force, timeout, or unsafe contact',
        ],
      },
      {
        heading: 'How to use the directory',
        body: [
          'Filter by benchmark type, task, sensor, and year, then open the primary paper and official project or code page. Record the exact version you use. “Open source” on a project page does not automatically establish the license of every dataset, model weight, or bundled asset.',
          'The evidence-boundary column is deliberate. It prevents a benchmark’s strongest reported result from being generalized beyond its sensor, robot, task, split, or publication status.',
        ],
      },
      {
        heading: 'Bench2Dex: bimanual simulation and scene changes',
        body: [
          'The September 14, 2026 Bench2Dex preprint reports 26 task and embodiment settings spanning 12 dexterous hands, with about 1,300 human-teleoperated simulation demonstrations. Its tactile interface encodes local contact geometry into image-like maps; it does not reproduce a particular physical sensor or provide calibrated force measurements.',
          'The main policy comparison separates matched scenes, visual-context changes, geometry changes, and independently sampled combined changes. It measures stable success and dependency-valid stage progress. The 50 evaluation rollouts per cell are not independent retraining runs, and the tasks are not fully crossed with all hands. The public code and data listings were checked on September 18; dataset, asset, and checkpoint licensing still require separate confirmation.',
        ],
        links: [
          { label: 'Bench2Dex scores, HDF5 schema, and resource audit', href: '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026' },
          { label: 'Bench2Dex official project', href: 'https://bench2dex.github.io/' },
        ],
      },
    ],
    faqs: [
      { question: 'What is a tactile robotics benchmark?', answer: 'It is a reproducible evaluation contract for a tactile perception, representation, or robot-control question. It specifies inputs, hardware, data splits, metrics, baselines, and evaluation conditions.' },
      { question: 'Can benchmark scores be compared across tactile sensors?', answer: 'Only when both systems use a shared protocol that controls sensor mounting, calibration, data, robot, task, metric, and evaluation version. Otherwise the numbers describe different experiments.' },
      { question: 'Is a tactile dataset automatically a benchmark?', answer: 'No. A dataset supplies observations. A benchmark adds defined tasks, splits, metrics, baselines, and evaluation code or instructions.' },
      { question: 'Which baseline matters most for tactile manipulation?', answer: 'Use a task-matched no-touch or ablated comparison and disclose training, adaptation, observation and controller differences. Disabling an input alone may create a distribution shift, so interpret the result within that intervention.' },
    ],
    relatedLinks: [
      { label: 'From tactile sensing to robot action', href: '/guides/tactile-feedback-for-physical-ai', description: 'Compare six studies with success definitions, trial counts and resource limits.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Compare the underlying data, collection units, licenses, and split risks.' },
      { label: 'Tactile sensors', href: '/sensors', description: 'Compare the hardware signals and integration boundaries behind benchmark inputs.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'Connect perception metrics to closed-loop robot behavior.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Review representation, prediction, and transfer claims.' },
      { label: 'TouchWorld evaluation protocol', href: '/benchmarks#benchmark-touchworld-real-robot', description: 'Inspect an author-defined six-task real-robot protocol and its single-platform boundary.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Follow the signal-to-action stack.' },
      { label: 'Research index', href: '/research-index', description: 'Browse source-backed research records and limitations.' },
    ],
    sources: [
      { label: 'HT-Bench preprint', href: 'https://arxiv.org/abs/2606.19161v2' },
      { label: 'Sparsh and TacBench project', href: 'https://sparsh-ssl.github.io/' },
      { label: 'ObjectFolder benchmark project', href: 'https://objectfolder.stanford.edu/' },
      { label: 'RCT dataset and benchmark project', href: 'https://faerber-lab.github.io/RCT/' },
      { label: 'ManiSkill-ViTac 2025 paper', href: 'https://arxiv.org/abs/2411.12503' },
      { label: 'TactiDex preprint', href: 'https://arxiv.org/abs/2607.09190' },
      { label: 'TouchWorld tactile foundation model preprint', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'TouchWorld official project page', href: 'https://phanes-lab.github.io/TouchWorld-website/' },
    ],
    paperBriefIds: ['tacverse-cross-sensor-tactile-dataset-2026', 'ht-bench-full-hand-tactile-representations-2026'],
  },
  {
    path: '/sensors',
    title: "Tactile Sensor Comparison by Type and Output",
    description: "Use this tactile sensor comparison to check resolution, force range, sample rate, interface and sources. Compare optical, magnetic and soft sensor records.",
    introduction: "Tactile sensing is the conversion of physical interaction at a surface into observable signals. Geometry, force or contact state may then be inferred through device-specific calibration and processing; a recorded signal is not automatically used by a policy. This tactile sensing index covers 17 sensors across vision-based, magnetic and soft sensing systems. Compare spatial resolution, force range, sampling rate, interface and public specification sources; a missing published value is not a measured zero.",
    h1: "Tactile sensing for robots: sensor comparison",
    kicker: 'Source-reviewed sensor directory',
    intent: 'Technical directory for tactile sensors for robots, tactile sensor robot hand, robot gripper sensors, optical tactile sensors, and magnetic tactile skins.',
    published: '2026-08-19',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: clarified the sensing definition and added a raw-signal-to-task comparison. Existing 17 records retain their individual review dates; no device test or current price/stock audit.",
    priority: 0.92,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['tactile sensors for robots', 'tactile sensor robot hand', 'robot gripper tactile sensor', 'vision-based tactile sensor', 'magnetic tactile skin', 'soft tactile sensor', 'how much does a tactile sensor cost'],
    startHere: {
      heading: "Choose a comparison route",
      links: [
        { label: "Robotiq TSF-85", href: "/sensors/robotiq-tsf-85", description: "Pressure and vibration rates, official SDK and integration limits." },
        { label: "DIGIT tactile sensor", href: "/sensors/digit", description: "Original hardware specifications, Python frames and calibration limits." },
        { label: "GelSight Mini", href: "/sensors/gelsight-mini", description: "Read the integration and evidence guide before selecting hardware." },
          { label: "ReSkin magnetic tactile sensing", href: "/sensors/reskin", description: "Understand the sensing approach and source-bounded integration requirements." },
          { label: "Compare by manipulation task", href: "/sensors#task-selection", description: "Shortlist by grasping, slip, insertion or full-hand coverage." },
      ],
    },
    quickAnswer: [
      'A robot tactile sensor converts physical contact into measurable signals such as images, pressure, normal and shear force, vibration, temperature, or magnetic-field change. The best sensor is the one whose signal, geometry, rate, durability, and interface match the task.',
      'Vision-based sensors provide dense contact images but need a camera, lighting, compliant surface, and inference pipeline. Magnetic skins can be thin and fast but still require magnetometers, calibration strategy, and protection from mounting and field variation.',
      'Do not select a sensor from spatial resolution alone. Compare contact coverage, shear sensitivity, latency, force range, drift, replaceability, wear, wiring, middleware, and closed-loop task evidence.',
    ],
    sections: [
      {
        "id": "sensor-output-chain",
        "heading": "Compare the output chain before comparing specifications",
        "body": [
          "A sensor record can describe raw acquisition, a reconstructed quantity or a task classifier. Keep those stages visible. Original DIGIT produces images; calibrated geometry or force needs additional processing. XELA's Allegro V4 Curved page separates 368 sensing positions from 1,472 measurements, because each position reports three touch axes and internal temperature. Neither an image pixel nor an axis count is automatically an independent taxel.",
          "The correct comparison begins with the output your application needs. If you need force in newtons, ask for the calibration reference and valid loading conditions. If you need slip detection, ask how slip onset was independently labelled and measured. Resolution, force-estimation error and detector accuracy are different quantities."
        ],
        "table": {
          "headers": [
            "Output stage",
            "What to preserve",
            "Unsupported shortcut"
          ],
          "rows": [
            [
              "Raw signal",
              "Image, counts or electrical/field response, acquisition settings and time",
              "Calling every raw value a calibrated force"
            ],
            [
              "Estimated physical quantity",
              "Algorithm, calibration reference, units, frame and valid range",
              "Applying one device's error to another mounting or cover"
            ],
            [
              "Task event or state",
              "Label definition, decision threshold and timing",
              "Treating a classifier score as guaranteed recovery"
            ],
            [
              "Robot response",
              "Policy/controller interface and measured outcome",
              "Treating a high sampling rate as end-to-end control bandwidth"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Preserve model and configuration specificity",
            "body": [
              "The same XELA page lists 275 Hz for the full Allegro configuration and different maxima for selected modules. Generic marketing text elsewhere on a product page must not overwrite the configuration-specific table. The existing uSkin profile separates Allegro and Tesollo layouts; use that profile instead of combining their sizes, counts or rates.",
              "The 17 directory entries are dated research and product records, not a live stock or price feed. Unknown means the reviewed evidence did not establish a field. Request the exact revision and configuration, then compare candidates under the same reference and task protocol."
            ]
          }
        ],
        "links": [
          {
            "label": "XELA Allegro V4 Curved: configuration-specific table",
            "href": "https://xelarobotics.com/products/for-allegro-hand-v4-curved/"
          },
          {
            "label": "Model-specific uSkin evidence",
            "href": "/sensors/xela-uskin"
          },
          {
            "label": "Original DIGIT output and calibration boundaries",
            "href": "/sensors/digit"
          },
          {
            "label": "Define calibration reference and conditions",
            "href": "/guides/tactile-sensor-calibration"
          }
        ]
      },
      {
        id: 'human-demonstration-gloves',
        heading: 'Selecting tactile gloves for human demonstration capture',
        body: ['A human recording glove needs a separate acceptance test from a robot fingertip sensor. Specify calibration per wearing session, contact units, sensor locations, clock alignment and the mapping from human observations to robot actions.', 'The October 29 Tactus preprint illustrates the distinction between measurement and deployment evidence. Its 11.0 mm fingertip relative-error result uses offline optimization with wrist alignment. Do not use it as an online absolute-position specification. This is a source review, not a product listing or RoboSkin hardware test.'],
        table: { headers: ['Collection decision', 'Evidence to preserve', 'Acceptance question'], rows: [
          ['Force measurement', 'Reference load, calibration version and session ID', 'Does reference agreement survive a new wearing session?'],
          ['Pose tracking', 'Coordinate frames and causal versus offline processing', 'Was this estimate available when the controller needed it?'],
          ['Time alignment', 'Capture timestamps, missing samples and clock offsets', 'Do contact, image and action observations describe the same event?'],
          ['Robot transfer', 'Embodiment mapping and matched robot evaluation', 'Does the signal improve the target robot task under a controlled comparison?'],
        ] },
        links: [{ label: 'Tactus original manuscript, Tables III and IV', href: 'https://arxiv.org/html/2610.39076v1' }, { label: 'Tactus data-collection evidence and evaluation plan', href: '/news/tactus-tactile-glove-data-collection' }, { label: 'Check 12 questions before collecting demonstrations', href: '/reports/tactile-ai-robot-skin-landscape-2026#evaluation-checklist' }],
      },
{
      "id": "optical-comparison",
      "heading": "GelSight vs DIGIT vs TacTip: what should you compare?",
      "body": [
            "GelSight is both a sensing technology name and a manufacturer name. This comparison uses GelSight Mini and the original DIGIT; Digit 360 is a separate device. TacTip is a family of designs, so choose a particular variant before comparing specifications.",
            "This is a source-based selection guide, not a head-to-head hardware test. A camera frame rate is not an end-to-end control rate, and an image is not a calibrated force measurement."
      ],
      contextLinks: [{ before: 'Start with the ', label: 'tactile sensing definition', href: '/technology', after: ' to distinguish measured signals from inferred geometry, force and contact state before reading these comparisons.' },
          { before: 'For servicing those optical fingertips, follow the ', label: 'gel replacement and maintenance guide', href: '/guides/optical-tactile-sensor-maintenance', after: ' and match the instructions to the installed sensor.' },
        ],
      "table": {
            "headers": [
                  "System",
                  "Contact observation",
                  "Integration decision",
                  "Limit to preserve"
            ],
            "rows": [
                  [
                        "GelSight Mini",
                        "Tactile RGB images, surface topography cues and marker motion",
                  "Check the camera workflow, mounting and reconstruction software for your robot",
                        "The manufacturer documents this model; force and slip accuracy require a defined model and protocol."
                  ],
                  [
                        "Original DIGIT",
                        "Tactile RGB images and contact geometry cues",
                        "Check fingertip mounting and the archived design / Python interface repositories",
                        "Raw images do not automatically provide force or slip; keep original DIGIT separate from Digit 360."
                  ],
                  [
                        "TacTip",
                        "Internal marker displacement in a soft optical fingertip",
                        "Choose a geometry, camera, skin and inference pipeline before integration",
                        "No single specification describes the whole sensor family."
                  ]
            ]
      },
      "links": [
            {
                  "label": "GelSight Mini official software and integration examples",
                  "href": "https://github.com/gelsightinc/gsrobotics"
            },
            {
                  "label": "Original DIGIT paper",
                  "href": "https://arxiv.org/abs/2005.14679"
            },
            {
                  "label": "TacTip review and sensor family",
                  "href": "https://arxiv.org/abs/2105.14455"
            },
            {
                  "label": "Plan tactile sensor calibration",
                  "href": "/guides/tactile-sensor-calibration"
            }
      ]
},
{
      "id": "task-selection",
      "heading": "Tactile sensor comparison by manipulation task",
      "body": [
            "Use these task requirements to build a shortlist, then test that shortlist under matching objects, loads, mounts and controller settings. These are evaluation criteria, not measured rankings or claims that a sensor family is always best."
      ],
      contextLinks: [{ before: 'For a learned estimator or policy, inspect the ', label: 'tactile dataset directory', href: '/datasets', after: ' for matching sensor inputs, task labels, splits and access conditions before committing to a hardware/data pairing.' }],
      "table": {
            "headers": [
                  "Task",
                  "Signal to investigate",
                  "What to measure",
                  "Common selection mistake"
            ],
            "rows": [
                  [
                        "Grasping fragile objects",
                        "Contact distribution and calibrated normal-force cues",
                        "Object damage, grasp success and force overshoot at matched loads",
                        "Choosing the highest image resolution without checking force calibration."
                  ],
                  [
                        "Slip detection and recovery",
                        "Time-varying shear, marker motion or vibration cues",
                        "Detection delay, false alarms and recovery success across materials",
                        "Treating a raw tactile image or advertised frame rate as validated slip detection."
                  ],
                  [
                        "Insertion and alignment",
                        "Local contact geometry and directional contact cues",
                        "Insertion success, peak contact force and recovery under pose errors",
                        "Comparing results obtained with different tolerances, parts or controllers."
                  ],
                  [
                        "Dexterous hands and full-hand coverage",
                        "Fingertip detail plus contact coverage across fingers and palm",
                        "Missed contacts, wiring constraints, latency and repeatability after replacement",
                        "Assuming one fingertip sensor measures contacts across the whole hand."
                  ]
            ]
      },
      "links": [
            {
                  "label": "Slip detection methods and evaluation",
                  "href": "/guides/slip-detection-robot-hand"
            },
            {
                  "label": "Robot-hand tactile sensor selection",
                  "href": "/applications/robot-hand-tactile-sensor"
            },
            {
                  "label": "ROS 2 tactile integration and timing",
                  "href": "/guides/ros2-tactile-sensing"
            },
            {
                  "label": "Design a robot manipulation benchmark",
                  "href": "/guides/tactile-sensor-benchmark-robot-manipulation"
            }
      ]
},
      {
        heading: 'Robot tactile sensor taxonomy',
        body: [
          'Tactile sensors should first be grouped by physical transduction principle and deployment geometry. A fingertip image sensor, magnetic skin patch, distributed palm array, and whole-body safety surface solve different contact problems even if all are called tactile sensors.',
        ],
        table: {
          headers: ['Sensor family', 'Raw observation', 'Typical strength', 'Integration cost', 'Evidence to request'],
          rows: [
            ['Vision-based tactile', 'Camera image of a deforming gel or internal markers', 'Dense local contact geometry and reusable computer-vision tooling', 'Camera volume, lighting, gel wear, image bandwidth, learned calibration', 'Raw frame rate, contact area, replacement repeatability, force or slip validation'],
            ['Magnetic skin', 'Magnetometer response to a magnetized elastomer or embedded magnets', 'Thin, fast, replaceable contact surfaces and three-axis cues', 'Magnetic layout, sensor-to-skin spacing, field interference, calibration', 'Cross-instance transfer, drift, overload behavior, mounting sensitivity'],
            ['Resistive / capacitive array', 'Taxel-level resistance or capacitance change', 'Distributed pressure coverage and compact electronics', 'Routing, crosstalk, hysteresis, curvature, protective layers', 'Taxel pitch, force range, sampling architecture, bend and temperature effects'],
            ['Fluid-filled biomimetic', 'Electrode impedance, fluid pressure, vibration, and temperature', 'Multimodal fingertip sensing with compliant contact', 'Mechanical maintenance, nonlinear calibration, platform adapters', 'Per-modality bandwidth, force reconstruction, skin replacement, task results'],
          ],
        },
        contextLinks: [
          { before: 'Compare contact images and distributed electrical measurements in the ', label: 'optical versus capacitive sensor guide', href: '/guides/optical-vs-capacitive-tactile-sensors', after: '.' },
          { before: 'For a named magnetic alternative, read the ', label: 'Melexis Tactaxis profile', href: '/sensors/melexis-tactaxis', after: ' with its dated prototype and module evidence.' },
        ],
      },
      {
        heading: 'Selection starts from the contact event',
        body: [
          'Choose the signal from the failure the robot must prevent or recover from. Fine insertion may need local contact geometry and shear. Fragile grasping may prioritize stable normal-force cues and low-latency slip detection. Whole-body safety may prefer broad coverage and robust event detection over fingertip-scale images.',
        ],
        bullets: [
          'Task: contact detection, force control, slip recovery, texture, pose, insertion, or collision safety',
          'Geometry: fingertip, finger link, palm, gripper pad, arm, torso, curved shell, or flexible surface',
          'Signal path: analog front end, camera stream, embedded processor, timestamp, bus, ROS 2 message, and controller',
          'Maintenance: gel or skin replacement, calibration, cleaning, wear, overload, temperature, and cable strain',
        ],
      },
      {
        id: 'challenges-and-limitations',
        heading: 'Challenges & Limitations',
        body: [
          'Maintenance changes the input distribution. The original DIGIT paper identifies elastomer wear and manufacturing variation in optical tactile sensing, including possible recalibration or retraining after replacement. Treat its durability experiment as evidence for the tested gels and abrasion conditions, not a lifetime specification for every optical sensor.',
          'Image detail does not establish calibrated accuracy. GelSight’s official Mini FAQ distinguishes 2D camera images, derived 3D point clouds and a learned pressure-force mapping, and states that Mini is not a metrology device. Record the sensor, processing model and reference measurements together; camera resolution alone cannot rank force or reconstruction accuracy.',
          'A nominal stream rate does not establish delivery to a controller. ROS 2 documentation explains that incompatible QoS can block messages and best-effort transport may lose samples. A sensor specification therefore needs a separate acquisition, transport and controller timing check before it can support a closed-loop comparison.',
        ],
        links: [
          { label: 'DIGIT v1: wear, variability and replacement limits', href: 'https://arxiv.org/html/2005.14679v1#S3' },
          { label: 'GelSight Mini official FAQ: derived outputs and accuracy scope', href: 'https://github.com/gelsightinc/gsrobotics/blob/321d6a22da64529138ff10237335038fd8c5189f/README.md' },
          { label: 'ROS 2 Lyrical: QoS delivery and compatibility', href: 'https://github.com/ros2/ros2_documentation/blob/lyrical/source/ROS-Framework/interfaces/topics/About-Quality-of-Service-Settings.rst' },
        ],
      },
      {
        heading: 'Specifications are not task performance',
        body: [
          'A manufacturer or paper may report frame rate, taxel pitch, force error, or durability under a controlled setup. Those figures describe that configuration. Mounting, protective layers, contact material, robot vibration, preprocessing, inference, and controller timing can change the useful result.',
          'For procurement or experiment design, preserve the source URL and exact model. Where a reviewed primary source does not state a rate or specification, this directory says so instead of inferring a family-wide value.',
        ],
      },
      {
        heading: 'Minimum validation before robot deployment',
        body: [
          'Validate the complete sensor-to-action loop on the target robot. First measure no-contact drift, contact repeatability, saturation, and timing. Then run the real task with touch enabled and disabled, including sensor replacement and disturbed contacts.',
        ],
        contextLinks: [{ before: 'Use the ', label: 'ROS 2 tactile message and replay tutorial', href: '/guides/ros2-tactile-sensing', after: ' to practice message units, validity and recording semantics before integrating a separately verified hardware acquisition path.' }],
        bullets: [
          'Timestamp stability and end-to-end latency under full robot load',
          'Repeatability across sensor instances, skins, gels, mounts, and days',
          'Normal, shear, slip, or contact-state accuracy under the intended materials',
          'Closed-loop task improvement plus false-positive and failure-recovery behavior',
        ],
      },
      {
        "heading": "From sensor selection to calibrated data",
        "body": [
          "Tactile sensing in robotics requires more than choosing a sensing principle. Establish whether the output is an image, arbitrary-unit signal, reconstructed geometry or calibrated force; record settings, reference measurements and validity semantics before comparing results.",
          "For original DIGIT and GelSight Mini, the calibration guide separates baselines, depth reconstruction and force estimation. The Python exercise lets you practice quality checks without purchasing either device."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          },
          {
            "label": "Connect the measurements to tactile manipulation",
            "href": "/tactile-manipulation"
          }
        ]
      },
      tactileSensorCostSection,
    ],
    faqs: [
      ...tactileSensorCostFaqs,
      { question: 'What tactile sensors are used in robot hands?', answer: 'Common choices include vision-based tactile fingertips, magnetic skins, distributed force arrays, and multimodal biomimetic fingertips. The right choice depends on hand geometry, contact task, control rate, and maintenance constraints.' },
      { question: 'Are vision-based tactile sensors force sensors?', answer: 'They produce images of a deforming interface. Force can be estimated after calibration or learned mapping, but a raw tactile image is not automatically a calibrated force measurement.' },
      { question: 'What is a taxel?', answer: 'A taxel is a tactile sensing element in an array, analogous to a pixel only at the level of spatial indexing. Taxels can measure different physical quantities and may not have independent responses.' },
      { question: 'Which tactile sensor has the best resolution?', answer: 'There is no task-independent winner. Spatial resolution must be considered with field of view, force or shear sensitivity, latency, bandwidth, durability, calibration, and closed-loop evidence.' },
    ],
    relatedLinks: [
      {
        "label": "GelSight vs DIGIT: detailed selection guide",
        "href": "/guides/gelsight-vs-digit",
        "description": "Compare integration work, calibration, task fit and a matched evaluation plan."
      },
      { label: 'Robot skin', href: '/robot-skin', description: 'Connect individual sensors to distributed robot surfaces.' },
      { label: 'Robot hand tactile sensors', href: '/applications/robot-hand-tactile-sensor', description: 'Map fingertip, finger, and palm coverage to manipulation tasks.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Build a fair task-based sensor comparison.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Review shared evaluation suites and evidence boundaries.' },
      { label: 'ROS 2 tactile sensing', href: '/guides/ros2-tactile-sensing', description: 'Trace sensor data through logging, replay, and robot middleware.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'See how contact signals affect robot actions.' },
      { label: 'Vision-based tactile intelligence review', href: '/research/vision-based-tactile-intelligence-robotics-survey-2026', description: 'Compare four optical readout families and three levels of tactile information without treating inferred force as a direct measurement.' }
    ],
    sources: [
      { label: 'DIGIT paper', href: 'https://arxiv.org/abs/2005.14679' },
      { label: 'ReSkin primary project article', href: 'https://ai.meta.com/blog/reskin-a-versatile-replaceable-low-cost-skin-for-ai-research-on-tactile-perception/' },
      { label: 'AnySkin paper', href: 'https://arxiv.org/abs/2409.08276' },
      { label: 'GelSlim 4.0 paper', href: 'https://arxiv.org/abs/2409.19770' },
      { label: 'TacTip review', href: 'https://arxiv.org/abs/2105.14455' },
      { label: 'Insight paper', href: 'https://www.nature.com/articles/s42256-021-00439-3' },
      { label: 'Vision-Based Tactile Intelligence for Robotics review preprint', href: 'https://arxiv.org/html/2608.15490v1' },
    ],
    paperBriefIds: ['vision-based-tactile-intelligence-robotics-survey-2026', 'open-source-magnetic-tactile-calibration-2024', 'full-hand-tactile-sensing-2025'],
  },
  {
    path: '/tactile-manipulation',
    title: 'Tactile Manipulation for Robot Hands and Grippers',
    description:
      "Compare tactile observations, inferred contact, action targets and controller timing; plan manipulation trials with explicit outcome and evidence limits.",
    h1: 'Tactile manipulation: from contact to robot action',
    kicker: 'Tactile AI pillar',
    intent: 'Pillar guide for tactile manipulation, touch-guided robot manipulation, tactile robot control, dexterous manipulation, and contact-rich robotics.',
    published: '2026-08-19',
    updated: "2026-11-18",
    revisionNote: "November 18, 2026: added cable-shape estimation, adaptation and sensor-loss boundaries from the November 17 preprint. Preserved TactileLab, APXpress and earlier interface guidance; no hardware test.",
    priority: 0.93,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['contact state recognition', 'tactile manipulation', 'touch-guided robot manipulation', 'tactile robot control', 'contact-rich manipulation', 'dexterous manipulation tactile sensing', 'robot grasp slip detection'],
    quickAnswer: [
      'Tactile manipulation is robot manipulation that uses measured contact to estimate physical state and change an action. The loop is contact → sensor → tactile representation → state estimate or policy → robot command → new contact.',
      'Touch is most useful after vision becomes ambiguous: during grasp closure, slip, occluded insertion, deformable-object handling, and contacts whose force or stability cannot be inferred reliably from an external image.',
      'A tactile model is not enough. Useful manipulation requires synchronized robot state, low-latency sensing, a controller or policy that can act on touch, and task-level evidence against a no-touch baseline.',
    ],
    sections: [

      {
        id: 'tactile-cable-shape-estimation',
        heading: 'Can touch estimate an occluded cable shape?',
        body: [
          'A November 17, 2026 preprint estimates a cable curve from four DIGIT sensors and relative gripper pose. One gripper is fixed; the other moves quasi-statically. Motion capture supplies training labels, not deployment input. This is a state estimator, not evidence of completed cable-routing tasks.',
          'Table I reports 30.52 mm mean per-vertex RMSE for the proposed model versus 55.00 mm for pose-only estimation. Its 61.5 ms mean inference time is not end-to-end control latency. These are author-reported measurements on the study setup, not RoboSkin tests.',
          'Transfer to a USB cable and a larger steel cable requires new labelled samples and fine-tuning; zero-shot performance deteriorates. Retraining with fewer sensors also differs from losing a sensor at runtime: masking channels without retraining degrades accuracy faster. The paper plans code, model and dataset release after publication acceptance; this review does not establish a usable release.',
          'For an evaluation handoff, record cable material and dimensions, grasp constraints, label collection, adaptation data, sensor-loss handling and a separate closed-loop task outcome. Do not turn a shape-error result into an insertion or routing success claim.'
        ],
        links: [
          { label: 'Original preprint and submission date', href: 'https://arxiv.org/abs/2611.22990v1' },
          { label: 'Setup, Table I, transfer and sensor-loss protocol', href: 'https://arxiv.org/html/2611.22990v1' },
          { label: 'Plan a matched manipulation benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation' },
        ],
      },
{
        "id": "tactilelab-contact-assumption",
        "heading": "TactileLab: record the contact assumption before transfer",
        "body": [
                "The November 5 TactileLab preprint uses simulated tactile flow alongside contact depth for contact-rich learning. Its real-to-sim transfer assumes sticking contact; abrupt contact changes or slip may violate that assumption. The paper also identifies poor flow recovery from markerless GelSight Mini. A sensor that supplies images does not necessarily expose the tangential cue needed by this mapping.",
                "For a transfer trial, record which contact regime the policy expects, what the sensor makes observable, and how violations are detected. Evaluate the translated observation separately from the complete policy. Treat a lost contact as an outcome to explain, not a trial to remove. These are proposed experiment checks, not RoboSkin hardware results. The official project still listed code as coming soon on November 8."
        ],
        "links": [
                {
                        "label": "TactileLab contact-flow review",
                        "href": "/news/tactilelab-shear-sensitive-simulation"
                },
                {
                        "label": "TactileLab v1 limitations",
                        "href": "https://arxiv.org/html/2611.07881v1"
                },
                {
                        "label": "Official project and code status",
                        "href": "https://yijionglin.github.io/tactilelab/"
                }
        ]
},
      {
        "id": "panotac-representation-boundary",
        "heading": "Dense tactile representations can contain interpolated observations",
        "body": [
          "PanoTac’s November 2, 2026 preprint combines a dense piezoresistive contact array with ten three-axis magnetometers per fingertip. Its normal field fuses contact shape with magnetic magnitude; shear-related responses are interpolated onto the shared grid. The resulting dense three-channel input is not an independent calibrated three-axis measurement at every location.",
          "Its author-reported manipulation comparison uses 20 rollouts per policy per task. The full representation ties dense-normal input on complete grain scooping and exceeds sparse three-axis input by one test-tube rollout; the overall advantage should not become a universal sensor ranking. Encoders also differ between input representations. For an evaluation, preserve raw versus transformed signals, the task denominator, matched conditions and the failure that each modality is intended to resolve. RoboSkin.ai has not tested this hardware or policy."
        ],
        "links": [
          {
            "label": "PanoTac: representation, per-task evidence and hardware limits",
            "href": "/research/panotac-spatial-pressure-shear-feedback-limits-2026"
          },
          {
            "label": "Original PanoTac representation and ablations",
            "href": "https://arxiv.org/html/2611.03520v1"
          }
        ]
      },
      contactStateSection,
      {
        heading: 'The tactile manipulation control loop',
        body: [
          'Physical contact changes a sensor surface or taxel array. The system timestamps and preprocesses that signal, estimates a contact state or embedding, then changes grip force, pose, trajectory, or recovery mode. The action creates the next contact observation, closing the loop.',
          "CW-WAM separates measured wrench input from a predicted wrench reference: past wrist force/torque measurements condition the model; its predicted motion and wrench guide a separate admittance controller, which compares predicted and measured loads to correct pose. The authors report roughly 0.5–0.6-second model queries on one RTX 5090, excluding network communication. Their 20 Hz admittance loop and 1 kHz robot controller are separate execution rates, not model inference speeds.",
          "Evidence comes from four Franka tasks using a wrist six-axis F/T sensor, not a skin array. Adding admittance reduced force-reference error without changing insertion or wiping success rates. Tests stayed within the demonstration distribution, with manually chosen gains and compliant directions; they do not establish new-task generalization or industrial safety. These are author-reported results, not RoboSkin experiments. Code, weights and reuse terms remain unverified here.",
        ],
        links: [
          { label: 'CW-WAM v1: control interface and evaluation', href: 'https://arxiv.org/html/2610.30117v1' },
          { label: 'Compare measured-force admission in FR-VLA', href: '/robot-vla-models#fr-vla-force-admission' },
        ],
        table: {
          headers: ['Layer', 'Question', 'Typical output', 'Failure if omitted'],
          rows: [
            ['Contact and sensor', 'What happened at the interface?', 'Pressure, shear, slip cue, vibration, image, or contact event', 'The controller acts without direct physical evidence'],
            ['Alignment and representation', 'Which robot state and action produced the touch?', 'Timestamped feature, contact map, or multimodal latent', 'The model learns spurious or delayed associations'],
            ['State or policy', 'What does contact mean for the current task?', 'Pose correction, stability estimate, tactile subgoal, or action', 'Rich touch data never changes behavior'],
            ['Control and recovery', 'How should the robot respond now?', 'Force, velocity, joint, gripper, or mode command', 'Detection arrives but cannot prevent a drop, jam, or unsafe force'],
          ],
        },
      },
      {
        "id": "contact-information-and-command-interfaces",
        "heading": "Separate contact information from the command interface",
        "body": [
          "Before choosing a policy, identify what is observed, what is inferred and what the controller is asked to execute. A force value in a dataset can be an input, a target or an auxiliary training label. These roles require different calibration and runtime checks.",
          "The examples below compare interfaces in source-reported systems, not their task scores. Different robots, tasks, training and operator assistance prevent a common performance ranking. The final column is a proposed integration question, not a result demonstrated by RoboSkin.ai."
        ],
        "table": {
          "headers": [
            "Reported interface",
            "Observation and executed target",
            "Question before reuse"
          ],
          "rows": [
            [
              "HACo compliant motion",
              "Tactile and torque inputs condition compliant motion references. The compliant-intent residual is auxiliary supervision, not another execution offset.",
              "Which saved fields train the model, and which exact fields reach your controller?"
            ],
            [
              "Wrench-ACT force action",
              "Measured follower wrench is an input; demonstrated target wrench supervises the action. The force-mode controller retains velocity damping.",
              "Are units, frames and damping specified, and is operator-assisted setup counted separately?"
            ],
            [
              "Torque-change grasping",
              "Calibrated motor-current changes provide an indirect contact cue. The student commands joint-position changes.",
              "Can the task tolerate loss of absolute static-load information?"
            ],
            [
              "Geometry-based whole-hand regulation",
              "Tracked object geometry and joints imply contact candidates; optimization allocates desired forces. They are not contact-force measurements.",
              "What happens to the command when the pose is stale or the optimization fails?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Specify timing at each boundary",
            "body": [
              "Record sensor acquisition, observation age, inference duration, command update and low-level tracking separately. Whole-hand regulation illustrates why this matters: its reported solve-time reciprocal is about 84 Hz, while hardware contact updates follow the 30 Hz object tracker. CW-WAM's rates above describe another distinct arrangement.",
              "For your evaluation, keep acquisition and execution timestamps, invalid-data flags, command saturation, fallback events and human interventions. Score the physical outcome as well as the signal or tracking error. A low measured load during a failed insertion is not evidence of successful compliant manipulation."
            ]
          },
          {
            "heading": "APXpress case: motor-network timing is not tactile sampling",
            "body": [
              "Inova's November 9, 2026 supplier announcement describes a prototype developed with Lattice and DLR connecting 18 motors, joint sensors and 10 tactile sensors. It reports closing the motion-control loop within one 10 kHz period, with communication dead time below 10 microseconds. Local field-oriented control runs faster than that network cycle. Joint-angle and tactile data use a separate schedule on the shared network. These statements do not establish 10 kHz tactile sampling or a contact-to-action response below 10 microseconds.",
              "Read the numbers as claims about specified parts of a demonstrator, not a certified tactile controller. The announcement does not provide a tactile calibration protocol, an end-to-end tactile response measurement or a matched manipulation-success comparison. We have not independently tested the hardware or verified a safety certification. The published sensor count also does not establish the spatial resolution or coverage available to a policy.",
              "For an integration review, request three distinct records: the timestamp boundaries and clock alignment used for the communication measurement; the delivered tactile sample rate and sample age under simultaneous motor and sensor traffic; and the time from a defined physical contact to the chosen actuator response. Include delayed, missing and repeated observations in the proposed test, and record the controller's fallback rather than inferring it from bandwidth. This is our suggested evidence checklist, not a test reported for the prototype or performed by RoboSkin.ai."
            ],
            "links": [
              { "label": "Inova announcement: separate motor and sensor schedules", "href": "https://www.presseagentur.com/inova/detail.php?lang=en&pr_id=7857" },
              { "label": "ROS 2 tactile pipeline: timestamps, replay and hardware limits", "href": "/guides/ros2-tactile-sensing" },
              { "label": "Specify tactile calibration before controller reuse", "href": "/guides/tactile-sensor-calibration" }
            ]
          }
        ],
        "links": [
          {
            "label": "HACo: auxiliary targets and public artifact scope",
            "href": "/news/haco-haptic-active-compliance-dexterous-manipulation"
          },
          {
            "label": "Wrench-ACT: assistance, commands and force statistics",
            "href": "/news/wrench-act-direct-wrench-control-manipulation"
          },
          {
            "label": "Torque alignment: calibration and static-load limits",
            "href": "/news/torque-observation-alignment-direct-drive-grasping"
          },
          {
            "label": "Whole-hand regulation: geometry and hardware timing",
            "href": "/news/whole-hand-force-regulation-without-tactile-sensors"
          },
          {
            "label": "HACo primary method",
            "href": "https://arxiv.org/html/2609.36596v1"
          },
          {
            "label": "Wrench-ACT primary method",
            "href": "https://arxiv.org/html/2609.37552v1"
          },
          {
            "label": "Torque-alignment primary method",
            "href": "https://arxiv.org/html/2609.29031v1"
          },
          {
            "label": "Whole-hand regulation primary method",
            "href": "https://arxiv.org/html/2609.30082v1"
          }
        ],
        "contextLinks": [
          {
            "before": "Use the ",
            "label": "sensor calibration guide",
            "href": "/guides/tactile-sensor-calibration",
            "after": " for measurement references, then the task protocol to evaluate the action."
          },
          {
            "before": "Define your comparison with the ",
            "label": "robot manipulation benchmark checklist",
            "href": "/guides/tactile-sensor-benchmark-robot-manipulation",
            "after": "."
          }
        ]
      },
      {
        heading: 'Where tactile manipulation changes the task',
        contextLinks: [
          { before: 'For in-hand rotation, use the ', label: 'hand-layout comparison and acceptance checklist', href: '/robot-hands#anthropomorphic-vs-symmetric-tactile-hands', after: ' to separate geometry, sensing and task outcomes before selecting hardware.' },
        ],
        body: [
          'Touch should be added where it resolves a physical uncertainty. More sensor channels are not automatically useful; the controller must connect a specific tactile event to a specific action or recovery rule.',
        ],
        bullets: [
          'Grasp stabilization: detect incipient slip and adjust grip before a drop',
          'Insertion and assembly: infer contact direction, jamming, seating, and alignment under occlusion',
          'In-hand manipulation: track local object motion while fingers reorient or roll an object',
          'Deformable and fragile objects: regulate contact without relying on appearance alone',
          'Surface following and tool use: maintain contact state across geometry and disturbances',
        ],
      },
      {
        heading: 'Model roles in tactile manipulation',
        body: [
          'A tactile encoder compresses sensor observations. A state estimator predicts variables such as contact location, pose, force, or slip. A policy maps observations to actions. A world model predicts future contact under candidate actions. These roles may share a backbone, but the labels are not interchangeable.',
          'Foundation-model language should be reserved for systems with broad pretraining and demonstrated downstream transfer. A strong policy on a small task suite can be valuable without being a foundation model.',
        ],
      },
      {
        heading: 'Evidence ladder for touch-guided control',
        body: [
          'This ladder is a planning aid for a manipulation claim, not a certification scale: each stage answers a different question. A perception result may be sufficient for perception, while a control benefit needs physical task evidence. The most useful result connects a tactile signal to an action and then shows repeatable improvement under held-out objects, disturbances, sensor replacement, or other deployment-relevant variation.',
        ],
        bullets: [
          'Level 1: raw signal responds to contact under controlled loading',
          'Level 2: perception metric on independent contacts, objects, or sensors',
          'Level 3: offline policy or prediction result on held-out trajectories',
          'Level 4: closed-loop robot improvement over a matched no-touch baseline',
          'Level 5: repeated transfer across tasks, hardware instances, and real operating conditions',
        ],
      },
      {
        heading: 'Tactile feedback to a human operator',
        body: [
          'Tactile information can also close a human-in-the-loop control path. The Missing Touch study maps GelSight Mini contact images to a 32-DoF fingertip display and reports more natural, consistent motion in two 2-DoF teleoperation tasks. It measures operator trajectories, not an autonomous tactile policy, and it does not establish the same effect for multifinger robot hands or complex dexterous manipulation.',
          'This distinction matters: feedback rendered to a human can improve how demonstrations are collected, while autonomous tactile manipulation still requires a trained model or controller and closed-loop robot evaluation.',
        ],
      },
      {
        heading: 'Open research problems',
        body: [
          'Tactile manipulation still faces hardware diversity, limited shared datasets, inconsistent evaluation, calibration drift, contact-sequence leakage, and weak transfer across sensors and embodiments. Whole-hand and humanoid systems also add bandwidth, wiring, coverage, and safety constraints.',
          'The practical research direction is not touch instead of vision. It is aligned vision, language, proprioception, and touch with an evaluation that shows which modality changes which physical outcome.',
        ],
      },
      {
        "heading": "Prepare tactile feedback before a manipulation trial",
        "body": [
          "For tactile sensing in robotics, a plausible heatmap is only an observation. Define the calibrated quantity, clock alignment, contact validity and task outcome before evaluating a grasp or insertion. Keep a sensor acquisition failure separate from a policy action failure.",
          "Use reference measurements to assess the sensor, preserve missing data in processing, and record observation/action episodes for later inspection. The synthetic tutorials teach the data workflow; real manipulation outcomes still need a robot, reference protocol and repeated trials."
        ],
        "links": [
          {
            "label": "Plan DIGIT and GelSight Mini calibration",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Run tactile CSV quality checks and plots in Python",
            "href": "/guides/python-tactile-data-processing"
          },
          {
            "label": "Plan robot demonstration collection",
            "href": "/robot-teleoperation"
          },
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          }
        ]
      },
    ],
    faqs: [
      ...contactStateFaqs,
      { question: 'What is tactile manipulation?', answer: 'It is robot manipulation that uses measured contact to estimate physical state and update actions such as grip force, pose, trajectory, or recovery mode.' },
      { question: 'Why is touch useful when a robot already has cameras?', answer: 'Cameras can lose contact information under occlusion and often cannot directly observe pressure, shear, slip, seating, or hidden local motion. Touch supplies evidence at the physical interface.' },
      { question: 'Does tactile sensing always improve manipulation?', answer: 'No. Improvement depends on sensor placement, signal quality, synchronization, latency, model, controller, and task. It should be shown against a matched no-touch baseline.' },
      { question: 'Is tactile manipulation the same as haptics?', answer: 'They overlap but are not identical. Tactile manipulation focuses on sensing and controlling robot-object contact; haptics can also include rendering force or touch back to a human operator.' },
    ],
    relatedLinks: [
      { label: 'From tactile sensing to robot action', href: '/guides/tactile-feedback-for-physical-ai', description: 'Compare six studies with success definitions, trial counts and resource limits.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Start with the broad grasping, insertion, dexterity, learning, and evaluation map.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Follow the full sensing, representation, model, and action stack.' },
      { label: 'Visuo-tactile robotics', href: '/visuo-tactile', description: 'Combine external vision with local contact evidence.' },
      { label: 'Tactile sensors', href: '/sensors', description: 'Compare the physical inputs used by manipulation systems.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Evaluate perception and task outcomes under reproducible protocols.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Find aligned contact, vision, robot-state, and action data.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Place contact feedback inside multimodal Physical AI.' },
      { label: 'Slip detection', href: '/guides/slip-detection-robot-hand', description: 'Trace slip signals into grasp recovery.' },
    ],
    sources: [
      ...contactStateSources,
      { label: 'The Missing Touch spatial tactile feedback preprint', href: 'https://arxiv.org/abs/2608.19372' },
      { label: 'Sparsh and TacBench paper', href: 'https://arxiv.org/abs/2410.24090' },
      { label: 'ManiSkill-ViTac 2025 challenge paper', href: 'https://arxiv.org/abs/2411.12503' },
      { label: 'FreeTacMan project', href: 'https://opendrivelab.com/FreeTacMan' },
      { label: 'VTDexManip project', href: 'https://lqts.github.io/VTDexManip/' },
      { label: 'TactiDex preprint', href: 'https://arxiv.org/abs/2607.09190' },
    ],
    paperBriefIds: ['missing-touch-spatial-tactile-feedback-teleoperation-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'dream-tac-tactile-world-action-model-2026'],
  },
  {
    revisionNote: "November 4, 2026: rechecked the grant and publication records and added a source-selection guide. Historical dates remain unchanged; full chapter access and modern product performance are not claimed.",
    path: '/research/eu-roboskin-project',
    title: 'EU ROBOSKIN Project (2009-2012): History and Research',
    description:
      "Verify the historical EU ROBOSKIN grant and 2013 paper separately. Distinguish project objectives, archived records and present-day robot-skin evidence.",
    h1: 'The EU FP7 ROBOSKIN project: history, scope and sources',
    kicker: 'Historical research project',
    intent: 'Entity and disambiguation page for the ROBOSKIN project, EU robot skin research, FP7-231500, and the 2013 ROBOSKIN conference paper.',
    published: '2026-08-20',
    updated: "2026-11-04",
    priority: 0.8,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['ROBOSKIN project', 'EU ROBOSKIN project', 'FP7-231500', 'robot skin research project', 'large-area tactile skin', 'The ROBOSKIN Project Challenges and Results'],
    quickAnswer: [
      'ROBOSKIN was a European Union FP7 research project on skin-based technologies and robot capabilities. CORDIS records grant agreement 231500, a project period from 1 May 2009 to 30 April 2012, and coordination by the University of Genoa.',
      'The project investigated tactile feedback from robotic skin covering large areas of a robot body. A 2013 Springer conference chapter documented its challenges and reported results.',
      'The former EU ROBOSKIN consortium and the current RoboSkin.ai website are separate entities. RoboSkin.ai did not participate in the FP7 project and does not claim endorsement by its authors, partners, Springer Nature, or the European Commission.',
    ],
    sections: [
      {
        "id": "historical-source-selection",
        "heading": "Choose the source that can answer the historical question",
        "body": [
          "The grant record and the research paper serve different purposes. CORDIS establishes the formal project identity; the Springer record identifies a later publication. Neither a record archive date nor this page’s review date changes when the project ran. Cite the relevant original record when making a historical statement.",
          "The public Springer abstract and bibliographic record were reviewed for this page. The full subscription chapter was not inspected during this update, so no new detailed experimental results are inferred from it. The CORDIS objectives describe intended work, not a list of commercially certified capabilities."
        ],
        "table": {
          "headers": [
            "Question",
            "Best starting source",
            "Limit of that source"
          ],
          "rows": [
            [
              "What was funded, and when?",
              "CORDIS grant 231500",
              "Funding and objectives do not quantify achieved sensor performance"
            ],
            [
              "Which publication discusses the project?",
              "Springer DOI and the university publication record",
              "Public abstract and metadata do not expose the full experimental protocol"
            ],
            [
              "Can a present robot use the technology?",
              "Current hardware, interface and evaluation documentation",
              "Historical consortium participation does not establish current supply or support"
            ],
            [
              "Is the present RoboSkin.ai site affiliated?",
              "The independent-site disclosure on this page",
              "A shared name is not evidence of institutional continuity"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Use the history to frame a modern engineering question",
            "body": [
              "The enduring question is how distributed contact observations become useful robot behavior. For a current system, ask which body regions are covered, how observations are calibrated and timed, and which action changes because of contact. Answer those questions with evidence from the current configuration rather than transferring an old project objective into a new specification.",
              "Preserve the grant identifier and publication DOI in a citation note. Add the claim being supported and the source section, so a reader can distinguish project administration from research evidence. This is a suggested reading practice, not a claim that the historical consortium validated present-day products."
            ]
          }
        ],
        "links": [
          {
            "label": "CORDIS: formal grant record",
            "href": "https://cordis.europa.eu/project/id/231500"
          },
          {
            "label": "Springer: chapter record and public abstract",
            "href": "https://link.springer.com/chapter/10.1007/978-3-7091-1379-0_43"
          },
          {
            "label": "University of Hertfordshire: publication metadata",
            "href": "https://researchprofiles.herts.ac.uk/en/publications/the-roboskin-project-challenges-and-results/"
          },
          {
            "label": "Current large-area skin integration questions",
            "href": "/humanoid-robot-skin"
          },
          {
            "label": "Current sensing and signal interpretation",
            "href": "/technology"
          }
        ]
      },
      {
        heading: 'Verified project record',
        body: [
          'The European Commission CORDIS record is the controlling source for the grant identity, programme, dates, coordinator, participants, and funding. It lists ROBOSKIN under the FP7 information and communication technologies programme and the cognitive systems, interaction, and robotics topic.',
          'The project is closed. Historical university profiles and publication databases can preserve useful context, but their dates or programme labels may differ; this page therefore uses CORDIS for the formal grant record.',
        ],
        table: {
          headers: ['Field', 'Verified record', 'Source boundary'],
          rows: [
            ['Grant agreement', '231500', 'European Commission CORDIS'],
            ['Project period', '1 May 2009 to 30 April 2012', 'European Commission CORDIS'],
            ['Programme', 'FP7-ICT; cognitive systems, interaction, and robotics', 'European Commission CORDIS'],
            ['Coordinator', 'Universita degli Studi di Genova, Italy', 'European Commission CORDIS'],
            ['Total cost', 'EUR 4,668,535', 'CORDIS reporting record'],
            ['EU contribution', 'EUR 3,557,139', 'CORDIS reporting record'],
          ],
        },
      },
      {
        heading: 'What the project set out to investigate',
        body: [
          'The Springer chapter describes the project goal as developing and demonstrating robot capabilities based on tactile feedback from robotic skin covering large areas of the robot body. The research problem was not just a sensitive material sample: it included the availability of embedded tactile technology at a scale suitable for robot experiments.',
          'The stated application direction included robots operating more effectively and safely in unconstrained environments and interacting or cooperating with people and other robots. Those are historical project objectives, not claims that every capability reached commercial deployment.',
        ],
      },
      {
        heading: 'Institutions recorded by CORDIS',
        body: [
          'CORDIS names the University of Genoa as coordinator and records participation by EPFL, the University of Cagliari, the Italian Institute of Technology, the University of Hertfordshire, the University of Wales Newport, and TechOnYou Srl.',
          'The 2013 conference chapter lists authors spanning several of those institutions. Author order and institutional participation should be taken from the original publication and CORDIS records rather than inferred from later web pages.',
        ],
      },
      {
        heading: 'The 2013 conference paper',
        body: [
          'The chapter “The ROBOSKIN Project: Challenges and Results” appears in the ROMANSY 19 proceedings, volume 544 of the CISM International Centre for Mechanical Sciences series, on pages 351-358. Springer records DOI 10.1007/978-3-7091-1379-0_43 and publication in 2013.',
          'The chapter is a primary project-era source. RoboSkin.ai links to the publisher record and a university research profile so readers can verify the title, author list, abstract, venue, pagination, and DOI.',
        ],
      },
      {
        heading: 'What this historical record does not prove',
        body: [
          'A project objective or prototype-era result does not automatically establish present-day product availability, body-scale deployment, durability, safety certification, dataset access, or performance on modern tactile-learning benchmarks.',
          'For current technical decisions, use the historical project to understand the development of large-area tactile skin, then verify modern sensors, datasets, benchmarks, and closed-loop robot evidence separately.',
        ],
        bullets: [
          'Do not treat an old project goal as a current commercial specification',
          'Do not infer affiliation between RoboSkin.ai and the former consortium',
          'Do not transfer a result across robots, sensor generations, or tasks without new evidence',
          'Cite the Springer DOI for the paper and CORDIS grant 231500 for the formal project record',
        ],
      },
    ],
    faqs: [
      { question: 'Is RoboSkin.ai the website of the EU ROBOSKIN project?', answer: 'No. RoboSkin.ai is an independent research and intelligence platform. It did not participate in the former FP7 consortium and does not claim endorsement by the project partners.' },
      { question: 'When did the EU ROBOSKIN project run?', answer: 'CORDIS records a start date of 1 May 2009 and an end date of 30 April 2012.' },
      { question: 'Who coordinated the ROBOSKIN project?', answer: 'The European Commission CORDIS record names Universita degli Studi di Genova in Italy as coordinator.' },
      { question: 'What did the ROBOSKIN project research?', answer: 'It investigated skin-based tactile technologies and robot capabilities supported by tactile feedback across large areas of a robot body.' },
      { question: 'Where is the main project paper?', answer: 'Springer Nature Link hosts the 2013 conference chapter under DOI 10.1007/978-3-7091-1379-0_43.' },
    ],
    relatedLinks: [
      { label: 'Robot skin', href: '/robot-skin', description: 'Read the current system-level definition and technology map.' },
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'Connect historical large-area skin research to present humanoid tactile stacks.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Follow touch signals from sensing into representations, models, and robot actions.' },
      { label: 'Robot skin papers', href: '/research/robot-skin-papers', description: 'Browse source-backed paper routes and evidence limits.' },
      { label: 'Tactile research index', href: '/research-index', description: 'Compare modern sensing principles, modalities, form factors, and limitations.' },
      { label: 'Editorial policy', href: '/editorial-policy', description: 'Review source hierarchy, correction, and evidence-boundary rules.' },
    ],
    sources: [
      { label: 'European Commission CORDIS project record for grant 231500', href: 'https://cordis.europa.eu/project/id/231500' },
      { label: 'European Commission CORDIS reporting record', href: 'https://cordis.europa.eu/project/id/231500/reporting' },
      { label: 'Springer chapter: The ROBOSKIN Project: Challenges and Results', href: 'https://link.springer.com/chapter/10.1007/978-3-7091-1379-0_43' },
      { label: 'University of Hertfordshire publication record', href: 'https://researchprofiles.herts.ac.uk/en/publications/the-roboskin-project-challenges-and-results/' },
      { label: 'University of Hertfordshire historical project record', href: 'https://researchprofiles.herts.ac.uk/en/projects/roboskin/' },
    ],
  },
  {
    path: '/visuo-tactile',
    title: "Visuo-Tactile Robotics: Vision, Touch and Control",
    description:
      "Learn how visuo-tactile robotics combines visual and contact information. Compare sensing roles, data alignment and the robot decisions they support.",
    h1: 'Visuo-tactile robotics: combining sight and touch',
    kicker: 'Multimodal tactile AI pillar',
    intent: 'Pillar guide for visuo-tactile perception, visuo-tactile manipulation, vision touch fusion, multimodal tactile AI, and robot learning.',
    published: '2026-08-19',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: reviewed the full guide and primary sources; added training/runtime distinctions, task-specific evaluation decisions and six detailed report links. No robot reproduction is claimed.",
    priority: 0.92,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['visuo-tactile', 'visuo-tactile perception', 'visuo-tactile manipulation', 'vision touch fusion robotics', 'multimodal tactile AI', 'visuo-tactile representation learning'],
    quickAnswer: [
      'Visuo-tactile robotics combines external visual observations with touch measured at the robot-object interface. Vision explains scene context and approach; touch explains what happens during physical contact.',
      'The two modalities must be aligned by time, robot state, contact event, and task. Concatenation can be a useful baseline, but its output alone does not show whether a policy relies on contact information.',
      'Visuo-tactile methods are studied for material understanding, contact localization, grasp stability, insertion and action-conditioned prediction. Their suitability depends on the sensor, task and evaluation protocol.',
    ],
    sections: [
      {
        heading: 'Why vision and touch are complementary',
        body: [
          'Vision offers broad spatial context before contact, but can be occluded by the hand, gripper, or object. Touch is local and contact-dependent. Depending on the sensor, calibration and estimator, it can provide evidence of deformation, slip, pressure, shear or relative motion; a single tactile channel does not measure every quantity.',
        ],
        table: {
          headers: ['Question', 'Vision contributes', 'Touch contributes', 'Combined use'],
          rows: [
            ['Where should the robot move?', 'Scene, object, pose, free space, and semantic context', 'Local contact onset and boundary', 'Approach visually, then correct from contact'],
            ['Is the grasp stable?', 'Object motion and gross hand-object geometry', 'Slip, shear, pressure distribution, and local deformation', 'Detect instability that is visually occluded or delayed'],
            ['Is an insertion aligned?', 'Hole, connector, and tool pose before occlusion', 'Evidence of contact direction, obstruction or seating, subject to sensor calibration', 'Compare alignment, full seating and connection checks separately'],
            ['What will happen after an action?', 'Future scene and object appearance', 'Future contact state, slip, and local physical response', 'Build action-conditioned visuo-tactile predictions'],
          ],
        },
      },
      {
        heading: 'Four visuo-tactile model roles',
        body: [
          'Visuo-tactile is a modality description, not one model architecture. The same data can support cross-modal representation learning, state estimation, action policies, or future prediction. Claims should name the role and evaluation target.',
        ],
        bullets: [
          'Representation: align visual and tactile examples in a reusable embedding space',
          'Perception: estimate material, contact location, object pose, force, slip, or stability',
          'Policy: map current vision, touch, and robot state to an action',
          'World model: predict future visual and tactile state under a candidate action',
        ],
      },
      {
        "id": "training-and-runtime-touch",
        "heading": "Separate touch used for training from touch available during execution",
        "body": [
          "Start with the interface you need to improve: a reusable representation, a contact estimate, a learning reward or the robot's next action. These outputs require different evidence. A model trained with tactile labels may run from vision alone; an image produced by an internal tactile camera still measures a contacted sensor surface. Neither should be confused with an external camera predicting an unseen contact."
        ],
        "table": {
          "headers": [
            "Role and example",
            "What touch does",
            "Decision before adoption"
          ],
          "rows": [
            [
              "Representation — PROPRA",
              "Sensor histories are pretrained using recorded robot state and future actions; the policy later uses current histories.",
              "Match the sampling recipe and distinguish fine-tuned policy encoders from frozen diagnostic probes."
            ],
            [
              "Reward — TaRL",
              "Tactile sequences supervise progress used during policy learning.",
              "Test the reward labels, then test the learned policy. A transferred reward does not establish a transferred policy."
            ],
            [
              "Estimation — TouchSight and ZeroTouch",
              "Measured training references support contact or wrench estimates from vision; their evaluations have different output units and tasks.",
              "Verify the reference, masks and error distribution. Generated or inferred contact remains distinct from runtime measurement."
            ],
            [
              "Policy — TACTIC and cluttered grasping",
              "Enabled contact channels influence action generation; other feedback may remain in the common controller.",
              "Keep controller, demonstrations and task criteria fixed when asking whether an observation helps."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Trace one contact through the system",
            "body": [
              "For an insertion pilot, record the external camera observation, tactile acquisition time, measured or inferred contact field, model input, predicted action, executed reference and success check. Decide in advance whether completion means alignment, full seating or an independently verified connection. Those events can have different outcomes even in the same video.",
              "Repeat the comparison with a specified held-out condition, such as a changed cartridge or obstructed camera, while preserving the controller and reset procedure. Log first-attempt success, retries, missed contact, excessive load and interventions separately. This is a proposed evaluation design, not a claim that every cited paper performed it or that RoboSkin ran the experiment."
            ]
          }
        ],
        "links": [
          {
            "label": "PROPRA: anchor and sampling distinctions",
            "href": "/news/propra-fingertip-sensor-pretraining"
          },
          {
            "label": "TaRL: reward labels and policy transfer",
            "href": "/news/tarl-tactile-reward-learning-demonstrations"
          },
          {
            "label": "TouchSight: measured, generated and inferred data",
            "href": "/news/touchsight-twintouch-bare-hand-tactile-prediction"
          },
          {
            "label": "ZeroTouch: prediction errors and stopping",
            "href": "/news/zerotouch-tactile-supervision-visual-grasp-control"
          },
          {
            "label": "TACTIC: task-stage and encoder comparisons",
            "href": "/news/tactic-tactile-encoder-fusion-benchmark"
          },
          {
            "label": "Cluttered grasping: policy inputs and compliance",
            "href": "/news/when-touch-matters-cluttered-dexterous-grasping"
          },
          {
            "label": "Calibrate a physical tactile reference",
            "href": "/guides/tactile-sensor-calibration"
          }
        ]
      },
      {
        heading: 'Alignment is the hidden infrastructure',
        body: [
          'A visually observed object and a tactile frame are useful as a pair only when the system knows which contact, pose, action, and time produced them. Camera clocks, tactile frame rates, robot joint states, actions, and force measurements can drift or arrive at different rates.',
          'Datasets should preserve contact sequences and trajectories, not only extracted frames. That allows users to keep correlated events together during splitting and reconstruct the action-to-contact timeline.',
        ],
        bullets: [
          'Hardware timestamps or measured clock offsets for every modality',
          'Robot pose, joints, gripper state, and executed action aligned to contact',
          'Contact-start, contact-end, slip, recovery, and task-outcome events',
          'Split manifests grouped by trajectory, object, material, sensor, or task',
        ],
      },
      {
        heading: 'How to prove that touch helps',
        body: [
          'A multimodal model can ignore one input and still perform well from dataset bias. Use modality ablations, shuffled or delayed touch controls, occlusion and disturbance tests, and a matched vision-only baseline. For manipulation, report whether the added tactile path changes task success, recovery, force, or damage rather than only representation metrics.',
        ],
      },
      {
        heading: 'Relationship to tactile AI and Physical AI',
        body: [
          'Visuo-tactile perception sits inside the broader tactile AI stack. Language can add task semantics, proprioception supplies the robot’s internal state, and measured touch adds local contact evidence. Together they support Physical AI systems that must act under real-world uncertainty.',
          'A visuo-tactile world model is one specialized branch. It predicts future multimodal state; it is not synonymous with every vision-touch encoder or manipulation policy.',
        ],
      },
    ],
    faqs: [
      { question: 'Is an optical tactile image the same as vision predicting touch?', answer: 'No. An optical tactile sensor observes deformation at its physical contact surface. An external or wrist camera predicting touch estimates contact without that direct measurement. Check which input exists at execution time and how its output is calibrated.' },
      { question: 'Does better contact prediction prove better robot control?', answer: 'No. Prediction needs a suitable reference, units and held-out error analysis. Robot control additionally needs matched task trials, timing, controller behavior and failure or intervention records.' },
      { question: 'What is visuo-tactile perception?', answer: 'It is the joint use of visual and tactile observations to estimate properties or contact states that either modality alone may represent incompletely.' },
      { question: 'What is visuo-tactile manipulation?', answer: 'It is robot manipulation in which both vision and touch influence actions, such as approach, grasp stabilization, insertion correction, reorientation, or recovery.' },
      { question: 'How should vision and touch data be synchronized?', answer: 'Use measured timestamps or clock offsets and align both modalities with robot pose, joint state, gripper state, action, and contact events. Preserve trajectories so alignment can be audited.' },
      { question: 'Is a visuo-tactile model a world model?', answer: 'Not necessarily. A world model predicts future state conditioned on action. A visuo-tactile encoder or policy may fuse sight and touch without predicting the future.' },
    ],
    relatedLinks: [
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'Connect fused perception to closed-loop robot actions.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'Compare action-conditioned visual and tactile prediction systems.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Find aligned touch, vision, language, robot-state, and action resources.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Separate representations, policies, and predictive model roles.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Evaluate multimodal alignment, transfer, and task outcomes.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Place sight and touch inside multimodal embodied intelligence.' },
    ],
    sources: [
      { label: 'Touch and Go paper', href: 'https://arxiv.org/abs/2211.12498' },
      { label: 'TVL project', href: 'https://tactile-vlm.github.io/' },
      { label: 'ObjectFolder project and benchmarks', href: 'https://objectfolder.stanford.edu/' },
      { label: 'FreeTacMan project', href: 'https://opendrivelab.com/FreeTacMan' },
      { label: 'Sparsh project and TacBench', href: 'https://sparsh-ssl.github.io/' },
    ],
    paperBriefIds: ['freetacman-robot-free-visuotactile-data-collection-2025', 'feelworld-visuo-tactile-world-model-2026'],
  },
  {
    path: '/humanoid-robots',
    title: 'Humanoid Robots: Physical AI, Hands & Tactile Sensing',
    description:
      "Evaluate humanoid robots by observation, planning, control and task outcomes; compare tactile sensing, contact models, timing and evidence boundaries.",
    h1: 'Humanoid robots: intelligence, manipulation and touch',
    kicker: "Humanoid systems and evidence",
    intent: 'Broad definition and research map for humanoid robots, humanoid robotics, general-purpose robots, robot hands, whole-body control, and Physical AI.',
    published: '2026-08-20',
    updated: "2026-11-04",
    revisionNote: 'November 4, 2026: reviewed the full overview and official sources; added observation-to-control comparisons, timing and evaluation records. Research results remain author-reported; original publication date is retained.',
    priority: 0.96,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'applications',
    keywords: ['humanoid robots', 'humanoid robotics', 'Physical AI robots', 'general-purpose robots', 'humanoid robot hands', 'humanoid robot manipulation', 'whole-body control', 'humanoid tactile sensing'],
    quickAnswer: [
      'A humanoid robot is a physical robot whose body plan or capabilities are designed around human-scale environments, often including a torso, arms, hands or grippers, and legs or another mobile base.',
      'The humanoid robotics stack combines perception, embodied reasoning, planning, whole-body control, manipulation, hardware, data, simulation, and safety. A human-like shape does not by itself make a robot autonomous or general purpose.',
      'Touch matters when a humanoid must grasp, insert, hand over, balance on uncertain support, or detect contact with a person or object. Robot skin and tactile sensors provide contact evidence that vision and proprioception may not expose directly.',
    ],
    sections: [
      {
        heading: 'What makes a robot humanoid',
        body: [
          'Humanoid usually describes embodiment rather than intelligence. A system may resemble a person in body layout while still executing narrow, pre-programmed, teleoperated, or carefully staged tasks. Useful comparisons must separate body form, mobility, manipulation, autonomy, and evidence.',
          'Human-centered environments motivate the form factor: doors, shelves, tools, stairs, workstations, and handover spaces were designed around human reach and motion. That creates opportunities for shared infrastructure but also difficult requirements for balance, dexterity, reliability, energy use, and safe contact.',
        ],
      },
      {
        heading: 'The humanoid robotics stack',
        body: [
          'A humanoid is a system of coupled layers. Progress in one layer does not prove readiness in the others, so research and product claims should identify the complete tested stack.',
        ],
        table: {
          headers: ['Layer', 'Primary job', 'Questions to verify', 'Touch connection'],
          rows: [
            ['Perception', 'Estimate people, objects, geometry, motion, and contact context', 'Which sensors, conditions, latency, and failure cases were tested?', 'Actual outputs depend on modality: pressure or shear may be measured; slip may be inferred'],
            ['Reasoning and planning', 'Translate goals into feasible task and motion sequences', 'Is planning online, scripted, or assisted by a human?', 'Contact state can confirm whether a planned step physically succeeded'],
            ['Whole-body control', 'Coordinate balance, locomotion, reach, and manipulation', 'Which body, terrain, speed, load, and disturbances were evaluated?', 'Foot and body contact can expose support and collision state'],
            ['Hands and end effectors', 'Grasp, insert, reorient, operate tools, and hand over objects', 'Is the result gripper-level, multi-finger, bimanual, or full-body?', 'Fingertip and palm sensing supports grasp and slip feedback'],
            ['Safety and evaluation', 'Limit hazardous behavior and measure repeatability', 'Are stops, recovery, human proximity, force, and failure rates reported?', 'Distributed contact sensing can contribute to a layered safety system'],
          ],
        },
      },
      {
        heading: 'High-interest research lanes',
        body: [
          'Current humanoid coverage spans foundation models, vision-language-action policies, embodied reasoning, whole-body control, dexterous manipulation, simulation, synthetic data, teleoperation, and safety. These labels describe different engineering roles and should not be collapsed into one ranking.',
        ],
        bullets: [
          'Whole-body locomotion and loco-manipulation across uneven or constrained spaces',
          'Dexterous and bimanual manipulation with hands, grippers, tools, and deformable objects',
          'Robot learning from demonstrations, human video, simulation, and multi-robot datasets',
          'Vision-language-action models and embodied reasoning for instruction-conditioned behavior',
          'Safety, reliability, cycle time, recovery, maintainability, and human-robot interaction',
        ],
      },
      {
        heading: 'Why touch is a strategic gap',
        body: [
          'Vision is valuable before contact and proprioception measures the robot’s internal configuration, but neither directly measures every event at a covered fingertip, palm, foot, arm, or body surface. Contact can be occluded, compliant, distributed, or too local to infer reliably from an external camera.',
          'The tactile route is not touch instead of vision. It is synchronized vision, language, proprioception, force or torque, and surface touch, followed by an action or safety response whose value is tested against a matched baseline.',
        ],
      },
      {
        "id": "observation-planning-control",
        "heading": "Separate observation, planning, control and physical confirmation",
        "body": [
          "A humanoid demonstration combines several loops with different inputs and timing. Start with a concrete task: selecting a tool, carrying it while walking, then applying it. Seeing the tool, producing an action sequence, tracking that sequence and confirming its effect are separate obligations. A fast component does not establish fast or reliable completion of the whole task.",
          "The examples below are author-reported research, not RoboSkin experiments or a ranking. Some use measured surface signals; others use geometry or internal robot state. The distinction determines which failures their results can address."
        ],
        "table": {
          "headers": [
            "Example and layer",
            "What is observed or computed",
            "Boundary for integration"
          ],
          "rows": [
            [
              "HumanoidToolBench: task evaluation",
              "Head RGB and robot state; tool-contact and completion events",
              "Event percentages are not a nested funnel; 50 Hz commands can execute longer open-loop chunks"
            ],
            [
              "InterEvolve: task specification",
              "Simulator reward-program search; replayed latent prompts with feedback control",
              "Search is separate from execution; object-state estimation remains a dependency"
            ],
            [
              "Reactive hand bracing: contact planning",
              "Depth geometry and predicted post-contact stability",
              "About 10 ms planning does not include arm travel or reliable support confirmation"
            ],
            [
              "Uni-VLaT: tactile-conditioned action",
              "Pooled whole-body tactile history and predicted motion chunks",
              "A 500 Hz low-level controller does not establish a 500 Hz tactile VLA"
            ],
            [
              "TactileStep: locomotion feedback",
              "Calibrated and compressed sole-pressure features",
              "Sampling, clipping and thresholds limit the interpretation of force and support"
            ],
            [
              "CAMP: approach planning on a fixed arm",
              "Known static geometry and coupled arm-hand paths",
              "An arm-only pregrasp result is not humanoid locomotion or completed contact manipulation"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Build a task-specific evidence record",
            "body": [
              "Before adopting a result, record robot and sensor revisions, the physical quantity actually measured, observation timestamps, model request and completion times, executed action horizon, contact-confirmation rule and final task criterion. Keep planning time separate from execution and from any human reset or intervention.",
              "Use counts with their denominators: successful rollouts, retained demonstrations, prefix trajectories, sampled contact events and repeated hardware trials answer different questions. A threshold-triggered comparison, single training seed or checkpoint chosen on physical rollouts should remain visible in the evaluation record.",
              "For a tool-use pilot, define selection, retention during movement, target contact and completed work separately. Record failures even if a later recovery succeeds. Compare the added sensing under matched conditions; do not infer industrial readiness or certified safety from a research demonstration."
            ]
          }
        ],
        "links": [
          {
            "label": "HumanoidToolBench event interpretation",
            "href": "/news/humanoidtoolbench-tool-selection-mobile-execution"
          },
          {
            "label": "InterEvolve search and execution",
            "href": "/news/interevolve-reward-program-humanoid-manipulation"
          },
          {
            "label": "Reactive hand-bracing timing",
            "href": "/news/reactive-humanoid-multi-contact-hand-bracing"
          },
          {
            "label": "Uni-VLaT representation and control",
            "href": "/news/univlat-whole-body-tactile-vla-humanoid"
          },
          {
            "label": "TactileStep feature meanings",
            "href": "/news/tactilestep-sole-pressure-humanoid-locomotion"
          },
          {
            "label": "CAMP approach-planning contracts",
            "href": "/news/camp-cooperative-arm-hand-motion-planning"
          }
        ]
      },
      {
        heading: 'How to evaluate humanoid claims',
        body: [
          'A useful humanoid result identifies the embodiment, task, environment, autonomy level, sensing inputs, control frequency, number of trials, baseline, intervention policy, and failure modes. A demonstration video can establish that an event occurred; it does not establish generality, reliability, or deployment readiness.',
        ],
        bullets: [
          'Separate tabletop manipulation, mobile manipulation, and whole-body humanoid control',
          'Record whether the system was autonomous, teleoperated, reset by a person, or selected from multiple trials',
          'Report task success with speed, force, damage, recovery, and out-of-distribution conditions where relevant',
          'Treat company demonstrations, preprints, peer-reviewed papers, benchmarks, and deployments as different evidence levels',
        ],
      },
      {
        heading: '2026 field signals and evidence boundaries',
        body: [
          'The International Federation of Robotics lists AI and autonomy among its 2026 industry trends and discusses humanoid reliability and efficiency as conditions for industrial competition. NVIDIA’s official humanoid materials emphasize data, simulation, foundation models, onboard compute, dexterous hands, and deployment workflows. Google DeepMind’s Gemini Robotics 2 announcement describes VLA, embodied reasoning, whole-body control, and manipulation across multiple embodiments.',
          'These are important field signals, not proof that all humanoids share the same capabilities. RoboSkin.ai uses them to map the stack, then routes touch-specific claims to source-backed robot-skin, hand, dataset, benchmark, and manipulation pages.',
        ],
      },
    ],
    faqs: [
      { question: 'Does a 500 Hz controller mean a humanoid AI model decides at 500 Hz?', answer: 'No. Sensor acquisition, model inference, action-chunk execution and motor control can use different schedules. Record observation age and the next feedback opportunity as well as the low-level command rate.' },
      { question: 'Does reaching a contact pose prove a manipulation task succeeded?', answer: 'No. A planned or reached pose is different from confirmed support, a retained grasp or completed work. Keep those outcomes and their trial denominators separate.' },
      { question: 'What is a humanoid robot?', answer: 'A humanoid robot uses a human-related body plan or capability set to operate in human-scale environments. The term describes embodiment and does not automatically mean the robot is autonomous or general purpose.' },
      { question: 'Why do humanoid robots need tactile sensing?', answer: 'Depending on modality, calibration and coverage, surface sensing can measure local contact variables or help infer slip, seating and support. Verify the required output and its contribution to a matched task; a tactile sensor does not automatically supply every contact property.' },
      { question: 'Are humanoid robots the same as Physical AI?', answer: 'No. Humanoids are one embodiment of Physical AI. Physical AI also includes other robots and autonomous machines that perceive, reason, and act in the physical world.' },
      { question: 'What should a humanoid robot benchmark report?', answer: 'It should identify the robot, task, environment, autonomy level, inputs, baseline, trials, success criteria, interventions, and failure modes. Hardware and software versions also matter.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place humanoid embodiment inside the full AI perception, policy, control, and feedback loop.' },
      { label: 'Verified robot platforms', href: '/robots', description: 'Trace named humanoids and research configurations to bounded model-training, evaluation, and demonstration evidence.' },
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'Map whole-hand, arm, foot, and body tactile sensing.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Follow grasping, insertion, dexterity, and contact-rich tasks.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Understand vision-language-action models and where touch fits.' },
      { label: 'Physical AI', href: '/physical-ai', description: 'Connect humanoid embodiment to physical-world perception and action.' },
      { label: 'Robot hand tactile sensors', href: '/applications/robot-hand-tactile-sensor', description: 'Compare fingertip, finger, palm, and full-hand sensing roles.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Find robot, sensor, task, modality, format, and license records.' },
      { label: 'Humanoid locomotion touch brief', href: '/research/tac4loco-plantar-tactile-humanoid-locomotion-2026', description: 'Review source-bounded plantar tactile evidence.' },
    ],
    sources: [
      {"label": "humanoidtoolbench tool selection mobile execution \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.02089v1"},
      {"label": "interevolve reward program humanoid manipulation \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.02196v1"},
      {"label": "reactive humanoid multi contact hand bracing \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.00823v1"},
      {"label": "univlat whole body tactile vla humanoid \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.35450v1"},
      {"label": "tactilestep sole pressure humanoid locomotion \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.28959v1"},
      {"label": "camp cooperative arm hand motion planning \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.29021v1"},
      { label: 'International Federation of Robotics 2026 trends', href: 'https://ifr.org/ifr-press-releases/news/top-5-global-robotics-trends-2026' },
      { label: 'International Federation of Robotics humanoid position paper', href: 'https://ifr.org/ifr-press-releases/news/humanoid-robots-vision-and-reality-paper-published-by-ifr' },
      { label: 'Google DeepMind Gemini Robotics 2', href: 'https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/' },
      { label: 'NVIDIA humanoid robots technical overview', href: 'https://www.nvidia.com/en-us/use-cases/humanoid-robots/' },
      { label: 'NVIDIA Isaac GR00T reference humanoid announcement', href: 'https://nvidianews.nvidia.com/news/nvidia-open-humanoid-robot-reference-design' },
    ],
    paperBriefIds: ['tac4loco-plantar-tactile-humanoid-locomotion-2026', 'ht-bench-full-hand-tactile-representations-2026', 'humanoid-visual-tactile-action-dataset-2025'],
  },
  {
    path: '/robot-vla-models',
    title: "VLA Robotics Models: Interfaces and Touch",
    description: "Learn how VLA robotics models turn perception and instructions into actions. Compare input interfaces, tactile feedback and limits of reported results.",
    introduction: "VLA robotics refers to vision-language-action systems that use visual observations and language instructions to produce or condition robot actions. This VLA robotics guide covers 11 selected source-reviewed VLA records, including their parameters, training data, weight availability and tactile input. Source availability and reported results do not establish independent reproduction or readiness for your robot.",
    h1: "VLA Robotics Models: Architecture, Open Weights and Touch Input",
    kicker: 'Vision-language-action guide',
    intent: 'Definition and comparison guide for robot VLA models, vision-language-action policies, action interfaces, embodied reasoning boundaries, and tactile VLA systems.',
    published: '2026-08-20',
    updated: "2026-12-12",
    revisionNote: "December 12, 2026. Added a source-checked OpenVLA simulation command for one rollout per task. No model or robot run was performed. Individual model records retain their review dates.",
    priority: 0.95,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'technology',
    keywords: ['omnimodal VLA', 'robot VLA models', 'vision-language-action model', 'VLA robotics', 'vision language action policy', 'robot action model', 'multimodal robot policy', 'tactile VLA', 'vision language action model architecture', 'vision language action models open source', 'efficient vision language action models', 'vision language action model benchmark'],
    quickAnswer: [
      'A robot vision-language-action model, usually shortened to VLA, uses visual observations and language instructions to produce or condition robot actions. Implementations differ in action representation, training data, embodiment coverage, control rate, and whether a separate planner or controller is required.',
      'A VLA is not automatically a world model or an embodied reasoning system. A world model predicts future state; embodied reasoning can decompose and monitor tasks; a VLA maps observations and instructions toward physical action.',
      'Touch can extend a VLA during contact-rich manipulation by adding pressure, shear, slip, deformation, or contact-state evidence. The useful test is whether tactile input changes closed-loop outcomes under matched conditions.',
    ],
    sections: [
      {
        "id": "vla-interface-handoff",
        "heading": "Worked handoff: a valid action vector can still mean the wrong motion",
        "body": [
          "Consider a hypothetical seven-value output sent to a different robot. One policy may encode an end-effector displacement in a local frame, while an adapter expects an absolute pose or a velocity in another frame. A vector can pass a shape check and still command the wrong movement. The Open X-Embodiment paper explicitly notes that coarse action alignment retains differing frames and absolute, relative or velocity meanings.",
          "Resolve that mismatch before adding touch or comparing checkpoints. Trace a documented output through normalization, frame conversion, gripper convention and execution timing. Then identify where a fresh contact observation can change behavior: the next model call, a regenerated action suffix, an interpolating controller or a separate bounded residual. These are different integration changes, not interchangeable tactile-input checkmarks."
        ],
        "table": {
          "headers": [
            "Handoff record",
            "Proposed evidence",
            "What remains unproven"
          ],
          "rows": [
            [
              "Model to adapter",
              "Named checkpoint, output dimensions, units, reference frame and normalization constants",
              "That another robot interprets the same array identically"
            ],
            [
              "Adapter to controller",
              "Converted command, executed horizon and applied limits",
              "That accepting a command means completing the task"
            ],
            [
              "Contact to action",
              "Observation timestamp and the specific module whose output changes",
              "That merely recording touch creates feedback"
            ],
            [
              "Attempt to reported result",
              "Full completion or partial-credit rule, assistance and number of independent attempts",
              "That a progress score is a fraction of fully successful trials"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Keep catalog layers separate",
            "body": [
              "This guide owns the selected detailed VLA records and the tactile integration map. The broader model matrix also includes explicitly labelled related planners and policies; its 19 rows are not the same cohort as this guide's 11 VLA records. Neither selection is an exhaustive inventory of every major model.",
              "Use the original source-review date on each record when judging availability. A new reading-guide revision does not mean all repositories were freshly checked, all components are released or an experiment was reproduced. The worked handoff above is an editorial example; it is not a robot motion test."
            ]
          }
        ],
        "links": [
          {
            "label": "Open X-Embodiment: action alignment limits",
            "href": "https://arxiv.org/html/2310.08864v9#S4.SS1"
          },
          {
            "label": "Broader comparison matrix and inclusion rules",
            "href": "/vla/models"
          },
          {
            "label": "Tactile integration mechanisms",
            "href": "/robot-vla-models#tactile-vla-integration-index"
          },
          {
            "label": "Replay is not a live latency measurement",
            "href": "/guides/ros2-tactile-sensing#verification-ladder"
          }
        ]
      },
      omnimodalSection,
      {
        id: 'vlda-delta-training-inference',
        heading: 'What is VLDA in robotics, and does inference need future images?',
        body: [
          'VLDA means Vision-Language-Delta-Action. In the October 19, 2026 paper by Lingsen Zhang, Wei Li and colleagues, Delta is a compact representation of task-relevant state change, not “Data”. It connects visual-language understanding to action refinement.',
          'VLDA versus VLA versus world-action models: a direct VLA maps observations toward actions; world-action approaches connect future prediction with control in different ways. VLDA adds an explicit compact transition interface rather than requiring complete future-state prediction. This is an architectural distinction, not a universal performance ranking.',
          'Training uses a future primary-camera image to supervise change. Inference uses current RGB views, proprioception and instructions, without observed future images. The documented inputs do not include tactile skin. Learning from training trajectories and action supervision is not data-free autonomous learning.',
          'The authors report four physical tasks on GALAXEA R1 Lite and AgileX Cobot Magic, with 25 trials per method, task and platform. Unrelated background motion can contaminate transition selection; the horizon is fixed; cross-embodiment transition transfer remains future work. These are author experiments, not RoboSkin tests.',
          'Reviewed October 20, 2026, v1. The author project provides Code and Model links. Checkpoint licensing and reproducibility remain unverified; the LoongForge framework license does not establish model-weight reuse terms.',
        ],
        bullets: [
          'Before adapting this approach, map each current observation to its future training target and action horizon. Check timestamps, camera identity and train/test separation; do not let future observations leak into deployment inputs.',
          'For a reproduction decision, request the exact checkpoint, model card, applicable license and runnable recipe. Evaluate background distractors, timing and your robot separately before inferring transfer.',
        ],
        links: [
          { label: 'VLDA v1: training inputs, physical protocol and limitations', href: 'https://arxiv.org/html/2610.25874v1' },
          { label: 'VLDA author project: Paper, Code and Model entrances', href: 'https://baidu-baige.github.io/LoongForge/projects/vlda.html' },
          { label: 'Contrast FR-VLA force admission with transition modeling', href: '#fr-vla-force-admission' },
          { label: 'Compare robot learning data and supervision requirements', href: '/robot-learning' },
          { label: 'Trace world-model prediction and control boundaries', href: '/robot-world-models' },
          { label: 'Discuss a scoped research evidence review', href: '/research-services' },
        ],
      },
      {
        id: 'fr-vla-force-admission',
        heading: 'FR-VLA force admission: force-aware VLA versus direct conditioning',
        body: [
          'In the October 19, 2026 FR-VLA preprint, visual-language context estimates when force should influence action. Measured wrench history follows a separate action-side pathway. Unlike simply appending force measurements to robot state, force admission modulates attention to that pathway. Its signed, uncertainty-attenuated signal is not a binary contact detector or a certified safety switch.',
          'Does FR-VLA use tactile skin? The reported UR5e and UR3e experiments use built-in six-axis force/torque measurements, not distributed tactile skin arrays. Offline force and gripper signals supervise phase learning; inference estimates phase from visual-language context while measured force remains available to the action pathway.',
          'The authors evaluate five tasks across six task/stage bins, with 20 trials per method per bin. These are author-reported experiments, not a RoboSkin replication or a cross-paper ranking. Reported limitations include small, fine-grained action corrections; the force tokenizer is pretrained separately for each task, so broad transfer is not established.',
          'Source review: October 20, 2026, paper v1. The project page returned an access error during this check. Runnable code, weights and their licenses remain unverified; the paper license alone does not establish implementation reuse or deployment readiness.',
        ],
        bullets: [
          'Before integration, document the wrench frame, units, bias correction and timestamps alongside the action interface. Do not substitute a skin pressure map for a six-axis wrench without a validated conversion.',
          'Plan matched force-on/off and direct-conditioning comparisons on your own task. Record failures, force peaks, recovery and observation-to-action delay; keep independent controller limits outside the learned admission mechanism.',
        ],
        links: [
          { label: 'FR-VLA v1: methods, experimental protocol and limitations', href: 'https://arxiv.org/html/2610.25981v1' },
          { label: 'FR-VLA paper record and version history', href: 'https://arxiv.org/abs/2610.25981' },
          { label: 'Compare tactile sensors with force-torque sensors', href: '/technology#tactile-vs-force-torque' },
          { label: 'Discuss a scoped research evidence review', href: '/research-services' },
        ],
      },
      {
        "id": "choose-a-vla",
        "heading": "How to choose a VLA model for your robot",
        "body": [
          "There is no single best VLA model across robots and tasks. Use the source-reviewed model index below to reject incompatible candidates before comparing success rates. The following decision order does not change the individual records or their review dates."
        ],
        "table": {
          "headers": [
            "Your requirement",
            "First check",
            "Next step"
          ],
          "rows": [
            [
              "Run an available policy",
              "Code, checkpoints, inference recipe, hardware requirements and separate licenses.",
              "Distinguish a project-page announcement from runnable artifacts; reproduce the documented example first."
            ],
            [
              "Adapt to your robot",
              "State fields, action units, coordinate frame, gripper convention and normalization.",
              "Compare with your dataset and controller contract before fine-tuning."
            ],
            [
              "Use live tactile feedback",
              "A documented tactile input and a trained pathway that can influence the action.",
              "Use the tactile mechanism map; adding a dataset column does not establish model support."
            ],
            [
              "Recover during contact",
              "Control timing, intervention rules, disturbances and measured recovery on a matching task.",
              "Evaluate a matched vision-only or no-touch baseline and report failures with trial counts."
            ]
          ]
        },
        "links": [
          {
            "label": "Inspect demonstration and action fields in LeRobot",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Select tactile training data by task",
            "href": "/datasets#choose-by-learning-task"
          },
          {
            "label": "Compare tactile encoders separately from policies",
            "href": "/tactile-foundation-models#sparsh-vs-unitouch"
          }
        ]
      },
      {
        heading: 'What enters and leaves a robot VLA',
        body: [
          'The common high-level description is vision plus language to action. Depending on the implementation, a system may also use robot state, action history, camera geometry, embodiment identifiers, depth, force, tactile signals or a high-level plan. The output may be joint commands, end-effector motion, action chunks, discrete tokens, trajectories, or inputs to another controller.',
          'Because the interface differs, model names and parameter counts do not create a fair performance ranking. Readers need the task, robot, data, action space, inference setting, and evaluation protocol.',
        ],
      },
      {
        id: 'vision-language-action-model-architecture',
        heading: 'How do vision-language-action models work? An architecture walkthrough',
        body: [
          'A useful vision-language-action model architecture has three interfaces to inspect: observations entering the model, multimodal features carrying task context, and an action head producing commands. A camera image and an instruction such as "place the cup on the tray" are encoded together; robot state may supply the current pose or gripper position. The action head then predicts values in the action representation used during training.',
          'Architectures differ in how they generate those values. An autoregressive head can decode discrete action tokens in sequence. Diffusion or flow-matching heads can generate continuous action sequences through iterative refinement. These are design choices, not an automatic quality ranking: the robot interface, training coverage and inference budget still determine whether a model is a candidate for a task.',
        ],
        table: {
          headers: ['Architecture interface', 'What to inspect', 'Failure to catch before deployment'],
          rows: [
            ['Observation encoder', 'Camera views, image size, language prompt, robot state and history.', 'Missing views or a different state order can change the input seen by the trained policy.'],
            ['Multimodal backbone', 'How visual, language and robot features interact; which parts are adapted.', 'Language understanding alone does not establish a learned robot action mapping.'],
            ['Action head', 'Tokens or continuous values, action dimensions, horizon and decoding steps.', 'A valid output tensor may still use the wrong frame, units or gripper convention.'],
            ['Execution adapter', 'Unnormalization, command limits, timing and controller interface.', 'The commanded action and the action physically executed can differ.'],
          ],
        },
        links: [
          { label: 'OpenVLA: an example of a VLA action interface', href: 'https://arxiv.org/abs/2406.09246' },
          { label: 'π0: a flow-based robot action model', href: 'https://www.physicalintelligence.company/download/pi0.pdf' },
        ],
      },
      {
        id: 'vla-action-chunks-and-control-rate',
        heading: 'Action chunks, continuous trajectories and feedback timing',
        body: [
          'An action chunk is a sequence of future commands predicted together. Predicting a longer chunk can reduce how often the model must run, but executing the entire sequence before observing again also delays reaction to a changed scene or unexpected contact. Prediction horizon, executed horizon and controller frequency are separate settings: a model can predict many steps while the robot executes only a prefix and then replans.',
          'The October 2026 Vela preprint explores a different output representation: a fixed set of spline control points plus a motion-dependent horizon describes a continuous trajectory. The trajectory can be sampled at chosen control times. This is a useful example of current research on action representation; sampling more often does not mean the model receives new observations or makes a fresh decision at every sample.',
          'For tactile manipulation, trace the complete feedback route. If slip is detected during a chunk, determine whether it can trigger a new policy call, change a residual controller, interrupt execution or only enter the next scheduled observation. A faster command stream alone does not prove faster contact response.',
        ],
        links: [
          { label: 'Vela preprint: adaptive action curves and prediction horizons', href: 'https://arxiv.org/abs/2610.05230' },
          { label: 'Follow contact measurements into tactile manipulation', href: '/tactile-manipulation' },
        ],
      },
      {
        heading: 'VLA, VLM, world model and embodied reasoning',
        body: [
          'These model categories can be connected inside one system, but they answer different questions. Keeping the roles separate makes research comparisons more useful.',
        ],
        table: {
          headers: ['Model role', 'Core question', 'Typical output', 'Touch opportunity'],
          rows: [
            ['Vision-language model', 'What is in the scene and what does the instruction mean?', 'Text, labels, plans, spatial or semantic representations', 'Describe contact context or interpret tactile-language pairs'],
            ['Vision-language-action model', 'What should the robot do next?', 'Robot action, action token, trajectory, or action chunk', 'Use live touch to refine contact-rich actions'],
            ['World or world-action model', 'What state may follow this action?', 'Predicted visual, tactile, latent, reward, or contact future', 'Predict slip, force-related state, or future tactile observations'],
            ['Embodied reasoning system', 'How should a long task be decomposed, monitored, and recovered?', 'Subgoals, tool calls, constraints, or task status', 'Use contact as evidence that a physical step succeeded or failed'],
          ],
        },
      },
      {
        heading: 'Data and embodiment determine the model boundary',
        body: [
          'Robot data is heterogeneous: cameras, calibration, joint layouts, control spaces, grippers, hands, task labels, demonstration quality, and reset policies differ across platforms. A multi-embodiment model must represent those differences rather than assume that all actions share the same meaning.',
          'Dataset size alone does not establish coverage. Evaluate which robots, tasks, environments, failure cases, sensor streams, and licenses are present, and whether test splits prevent leakage from repeated trajectories or objects.',
        ],
      },
      {
        heading: 'Where tactile sensing fits',
        body: [
          'Most VLA descriptions start with images and instructions. Contact-rich tasks create a second timescale: visual planning may operate relatively slowly while slip, force, or local deformation can require faster feedback. A tactile pathway can enter the main policy, a specialized contact controller, a predicted future, or a high-frequency correction layer.',
          'The reviewed tactile systems now expose six materially different integration paths. T-Rex adds multi-rate tactile refinement; ReTouch recursively refreshes predicted touch and the remaining action suffix; τ uses future visual change to supervise tactile representations during training; UniTacVLA combines semantic touch reasoning, future-touch prediction, and residual correction; ViTaR restricts touch to bounded residual modulation around a frozen VLA; and VLA-Touch separates tactile-assisted planning from action interpolation.',
          'Their source-reported results belong to different robots, datasets, trial units, scoring rules, baselines, and artifact states. The mechanism map below preserves those boundaries and deliberately publishes no cross-paper rank score.',
        ],
        links: [
          { label: 'Compare tactile demonstrations, frozen models and action interfaces', href: `${tactileIclComparisonPage.path}#methods-and-interfaces` },
          { label: 'Inspect the VLA-Touch controller and available artifacts', href: '/vla/models#vla-touch' },
          { label: 'Compare contact prediction with live action correction in two wiping tasks', href: '/robot-world-models#wiping-evidence' },
        ],
      },
      {
        heading: 'How to evaluate a robot VLA',
        body: [
          'A robust evaluation should identify the training resources, robot embodiment, task family, visual conditions, action interface, control rate, inference hardware, intervention rules, and real-robot trial protocol. Generalization should name what changed: object, scene, instruction, robot, sensor, task, or dynamics.',
        ],
        bullets: [
          'Compare against matched policy and no-language or no-touch ablations where the claim requires them',
          'Report task completion, speed, recovery, safety constraints, and physical side effects rather than only offline loss',
          'Separate simulation, replay, benchmark, staged demonstration, and repeated real-robot evidence',
          'Check whether the model, code, weights, data, and evaluation procedure are actually accessible',
        ],
      },
      {
        heading: 'Model ecosystem and release boundaries',
        body: [
          'The detailed index separates eleven VLA records. Gemini Robotics 2, RT-2, OpenVLA 7B, π0, and Isaac GR00T N1 do not document live tactile input in the reviewed releases. T-Rex, ViTaR, ReTouch, τ, UniTacVLA, and VLA-Touch do. In the August 22 source review, T-Rex exposed a comparatively complete combination of public checkpoints, model code, inference code, and a downloadable tactile dataset subset.',
          'The August 22 review recorded ReTouch as paper-only, with ViTaR and τ announcing code to come. A September 15 check of the linked repositories still found UniTacVLA to be a project-page placeholder and VLA-Touch to provide partial code and resource links while marking its modified RDT inference implementation for future release. A paper, repository shell, dataset, controller checkpoint, and complete reproducible policy are different resources; project links alone do not establish successful reproduction.',
          'Use this comparison for action interfaces and tactile feedback. For broader pretraining and transfer questions, continue to the robot foundation-model directory. Dataset, benchmark, and manipulation guides provide the task and evaluation context needed to judge a model for your own robot.',
        ],
      },
      {
        id: 'open-and-efficient-vla-deployment',
        heading: 'Open-source and efficient vision-language-action models: deployment choices',
        body: [
          'When looking for open-source vision-language-action models, check code, weights, training data and licenses separately. A public repository or downloadable checkpoint does not establish an unrestricted license or a complete reproduction. The model records below preserve release-specific evidence; the checklist here helps turn an available release into a deployment shortlist.',
          'Efficient vision-language-action models should be compared using an end-to-end budget. Measure observation capture and preprocessing, model inference, communication, action decoding and execution delay on the intended hardware. Parameter count, tokens per second or an author-reported inference rate alone does not tell you how old the observation is when the robot moves.',
        ],
        table: {
          headers: ['Deployment choice', 'Practical benefit to investigate', 'Tradeoff to measure'],
          rows: [
            ['Smaller backbone or fewer input tokens', 'Lower memory use or shorter inference time.', 'Task success under occlusion, small objects and varied instructions.'],
            ['Fewer action-generation steps or compressed action output', 'Less decoding work per prediction.', 'Action precision, smoothness and recovery under the same task protocol.'],
            ['Longer chunks or asynchronous inference', 'More continuous command delivery between model calls.', 'Observation age, interruption behavior and reaction to unexpected contact.'],
            ['Local versus remote inference', 'Fit available compute and integration constraints.', 'Communication delay and variability, data handling, and behavior if a response is late.'],
          ],
        },
        links: [
          { label: 'OpenVLA official code and deployment instructions', href: 'https://github.com/openvla/openvla#readme' },
          { label: 'OpenPI policy recipes and interfaces', href: 'https://github.com/Physical-Intelligence/openpi#readme' },
        ],
      },
      {
        "heading": "Before using vision language action models, check the data contract",
        "body": [
          "Vision language action models connect visual observations and instructions to action outputs, but their runnable recipes accept specific data interfaces. The two public recipes below illustrate why a dataset directory or shared container format is not enough. These README-level requirements were checked on September 16, 2026; training and inference were not run for this review.",
          "The model index below retains its model-specific source-review dates, input modalities, artifact availability, training-data summaries and original sources. The broader robot foundation-model page covers the wider model taxonomy; this page focuses on action interfaces and the evidence for live tactile input. Unconfirmed means the reviewed source does not establish a capability, not that the capability is impossible."
        ],
        "table": {
          "headers": [
            "Recipe and primary source",
            "Input / code",
            "Data requirement",
            "Tactile support in this recipe"
          ],
          "rows": [
            [
              "OpenVLA base recipe [S1]",
              "README inference example uses an image and language prompt; public repository contains fine-tuning code.",
              "Documented training loader uses RLDS mixtures; custom data needs conversion/registration and matching observation/action transforms. A LeRobot folder is not a direct replacement.",
              "Unconfirmed in the reviewed base README. Do not infer support from the ability to store an additional column."
            ],
            [
              "OpenPI π0 / π0.5 recipes [S2]",
              "Public code and checkpoints; image, prompt and robot state processing depend on the selected policy configuration.",
              "The custom-data guide uses LeRobot conversion, a data configuration, input/output transforms and state/action normalization. Match the pinned dependency and selected embodiment; this does not establish support for every v3 export.",
              "Unconfirmed in these reviewed recipes. A tactile-aware adapter and trained pathway would require separate evidence."
            ]
          ]
        },
        "links": [
          {
            "label": "[S1] OpenVLA official README: inference and RLDS fine-tuning",
            "href": "https://github.com/openvla/openvla#readme"
          },
          {
            "label": "[S2] OpenPI official README: fine-tuning on your own data",
            "href": "https://github.com/Physical-Intelligence/openpi#readme"
          },
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Robot foundation models: broader model roles",
            "href": "/robot-foundation-models"
          }
        ]
      }
    ],
    faqs: [
      ...omnimodalFaqs,
      { question: 'What is a robot VLA model?', answer: 'A robot vision-language-action model uses visual observations and language instructions to produce or condition robot actions. Architectures and action interfaces vary, so the term does not specify one model design.' },
      { question: 'Where can I find VLA model code and weights?', answer: 'OpenVLA’s official project links its code and model checkpoints. Access differs across other VLA systems: some release weights and training code, while others provide a paper, a repository placeholder, or only selected controllers and datasets. Check the access and license fields for the exact release before planning a reproduction.' },
      { question: 'What is the difference between UniTacVLA and VLA-Touch?', answer: 'UniTacVLA combines tactile understanding, future-touch prediction, and residual action correction. VLA-Touch adds tactile-language feedback to planning and uses a controller to refine VLA actions. Their robots, evaluation protocols, and public artifacts differ, so the reported results are not directly comparable.' },
      { question: 'Is a VLA the same as a robot foundation model?', answer: 'Not always. A VLA may be trained as a broad reusable foundation model or for a narrower robot and task set. Foundation-model claims require evidence for transfer, adaptation, or reuse.' },
      { question: 'Do robot VLA models use touch?', answer: 'Some do, but many are vision-language-action systems without live tactile input. Touch may be fused into the policy, used by a fast correction layer, or predicted by a world model.' },
      { question: 'How should VLA models be compared?', answer: 'Compare them only after aligning robot embodiment, tasks, inputs, action space, data, baselines, control rate, and real-robot evaluation. Unlike settings should not be collapsed into a leaderboard.' },
      { question: 'How do vision-language-action models work?', answer: 'They encode visual observations and a language instruction, often together with robot state, then generate actions through a trained action head. The output may be discrete tokens, continuous action chunks or trajectory parameters. An execution adapter and robot controller must interpret that output in the documented units, frame and timing.' },
      { question: 'What makes a vision-language-action model efficient for deployment?', answer: 'Efficiency depends on memory, observation processing, inference, communication and action execution on the target hardware. Smaller models, compressed outputs and fewer decoding steps can reduce computation, but compare task success and feedback delay as well. A high controller frequency does not establish that the model replans at the same rate.' },
      { question: 'Which vision-language-action model benchmark should I use?', answer: 'Choose a benchmark that matches the claimed task and generalization setting, then keep the embodiment, observation streams, action interface, training data and evaluation budget aligned. Simulation and real-robot trials answer different questions. For tactile claims, include a matched no-touch comparison and contact-related outcomes rather than relying only on a general manipulation score.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place VLA policies inside the full perception, reasoning, control, action, and feedback loop.' },
      { label: 'Physical AI', href: '/physical-ai', description: 'Place VLA action generation inside an embodied sensing, control, safety, and feedback system.' },
      { label: 'Robot platforms and embodiments', href: '/robots', description: 'Audit the hardware and setup behind each training, zero-shot, fine-tuned, or demonstration claim.' },
      { label: 'Robot AI research organizations', href: '/organizations', description: 'Trace verified developer and contributor relationships to normalized research organizations.' },
      { label: 'Robot foundation models', href: '/robot-foundation-models', description: 'Compare broader model roles, training data, embodiment transfer, access, and evidence.' },
      { label: 'Robot world models', href: '/robot-world-models', description: 'Separate future prediction and action-conditioned rollouts from action selection.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Compare touch representations, predictive models, and policy roles.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Connect VLA policies to demonstrations, datasets, training paradigms, and evaluation.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Compare broad robot observation, action, embodiment, access, and license records.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'Review action-conditioned contact prediction and planning evidence.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Connect model outputs to grasping, insertion, dexterity, and recovery.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Place VLA models inside the full humanoid hardware and control stack.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Audit robot, sensor, task, signal, format, and access coverage.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Separate shared evaluation protocols from dataset access.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Map multimodal inputs, contact logs, models, and action loops.' },
    ],
    sources: [
      ...omnimodalSources,
      { label: 'Google DeepMind Gemini Robotics 2', href: 'https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/' },
      { label: 'Google DeepMind Gemini Robotics model overview', href: 'https://deepmind.google/models/gemini-robotics/' },
      { label: 'NVIDIA Isaac GR00T developer overview', href: 'https://developer.nvidia.com/isaac/gr00t' },
      { label: 'Hugging Face LeRobot v0.6 release', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'Physical Intelligence pi0 technical report', href: 'https://www.physicalintelligence.company/download/pi0.pdf' },
      { label: 'RT-2 vision-language-action paper', href: 'https://arxiv.org/abs/2307.15818' },
      { label: 'OpenVLA paper', href: 'https://arxiv.org/abs/2406.09246' },
      { label: 'OpenVLA official project, code and models', href: 'https://openvla.github.io/' },
      { label: 'Vela adaptive action curve parametrization preprint', href: 'https://arxiv.org/abs/2610.05230' },
      { label: 'T-Rex tactile-reactive manipulation preprint', href: 'https://arxiv.org/abs/2606.17055' },
      { label: 'T-Rex official repository', href: 'https://github.com/ZhuoyangLiu2005/T-Rex' },
      { label: 'T-Rex public dataset subset', href: 'https://huggingface.co/datasets/zekaiwang/trex_dataset' },
      { label: 'ReTouch contact-rich manipulation preprint', href: 'https://arxiv.org/abs/2608.01824' },
      { label: 'ViTaR bounded tactile residual adaptation preprint', href: 'https://arxiv.org/abs/2608.15816' },
      { label: 'τ touch-augmented VLA preprint', href: 'https://arxiv.org/abs/2607.24485' },
      { label: 'UniTacVLA tactile understanding and prediction preprint', href: 'https://arxiv.org/abs/2606.31723' },
      { label: 'UniTacVLA repository and release status', href: 'https://github.com/ZhangXD-666/UniTacVLA' },
      { label: 'VLA-Touch official repository', href: 'https://github.com/jxbi1010/VLA-Touch' },
    ],
    paperBriefIds: ['t-rex-tactile-reactive-dexterous-manipulation-2026', 'dream-tac-tactile-world-action-model-2026', 'feelworld-visuo-tactile-world-model-2026'],
  },
  {
    path: '/robot-manipulation',
    title: 'Robot Manipulation: Learning, Grasping, Touch & Dexterity',
    description:
      "Compare robot manipulation by observation, decision and outcome; distinguish grasp retries, tactile feedback, training data and task-level evaluation.",
    h1: 'Robot manipulation: learning, control and tactile feedback',
    kicker: "Manipulation methods and evidence",
    intent: 'Broad pillar for robot manipulation, robotic manipulation, dexterous manipulation, robot grasping, contact-rich tasks, manipulation learning, and tactile feedback.',
    published: '2026-08-20',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: reviewed the full guide, source routes and embedded briefs; added contact-decision and attempted-trial comparisons, and refreshed PRISM access wording. Research results remain author-reported.",
    priority: 0.95,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'applications',
    keywords: ['robot manipulation', 'robotic manipulation', 'dexterous manipulation', 'robot grasping', 'contact-rich manipulation', 'robot hand control', 'force control robotics', 'manipulation learning'],
    quickAnswer: [
      'Robot manipulation is the process of using a robot arm, hand, gripper, or whole body to change the state of an object or environment through actions such as grasping, moving, inserting, turning, folding, or tool use.',
      'A manipulation system combines perception, state estimation, planning or policy learning, robot control, end-effector hardware, data, and evaluation. Contact-rich tasks also need evidence about force, slip, deformation, seating, and recovery.',
      'Tactile sensing is valuable after contact begins or vision becomes occluded. It can support grasp stabilization, insertion correction, deformable-object handling, dexterity, and failure recovery when the controller can act on the signal in time.',
    ],
    sections: [
      {
        heading: 'The robot manipulation stack',
        body: [
          'Manipulation begins before contact with scene understanding and motion planning, then becomes a contact and control problem as the hand or gripper reaches the object. A complete system needs a defined observation, action, end effector, controller or policy, task objective, and evaluation protocol.',
        ],
        bullets: [
          'Perception: objects, geometry, materials, people, obstacles, and contact context',
          'Planning or policy: task sequence, grasp, trajectory, action chunk, or recovery choice',
          'Control: position, velocity, impedance, force, torque, or a learned command with explicit execution and feedback timing',
          'End effector: parallel gripper, suction, multi-finger hand, soft gripper, or tool',
          'Feedback: vision, proprioception, force or torque, tactile arrays, and task outcome',
        ],
      },
      {
        heading: 'Manipulation task families',
        body: [
          'A model that succeeds at pick-and-place has not automatically solved insertion, deformable objects, tool use, or multi-finger dexterity. Task families create different sensing, control, and evaluation requirements.',
          'PRISM reports 5,000+ trajectories across 25+ industrial tasks and multiple robot and teleoperation configurations, including insertion, packaging, installation, and conveyor sorting. Tactile observations cover only an unspecified subset. The official project now links a ModelScope data route, but this review did not verify its payload or reuse terms. The paper describes the collection; it is not an independently audited open benchmark.',
        ],
        table: {
          headers: ['Task family', 'Physical challenge', 'Useful feedback', 'Evidence to report'],
          rows: [
            ['Pick, place, and regrasp', 'Pose error, grasp stability, occlusion, and object variation', 'Vision, proprioception, slip, pressure distribution', 'Objects, poses, trials, drops, speed, and recovery'],
            ['Insertion and assembly', 'Jamming, tight tolerance, seating, and hidden contact', 'Force, torque, contact direction, tactile state', 'Tolerance, clearance, forces, failures, and completion criteria'],
            ['Dexterous in-hand manipulation', 'Many contacts, underactuation, rolling, sliding, and reorientation', 'Full-hand touch, joint state, local slip and shear', 'Hand, objects, contact coverage, success, and intervention'],
            ['Deformable-object handling', 'State is high-dimensional and changes under contact', 'Vision, distributed touch, force, and action history', 'Material range, initial states, damage, generalization, and repeatability'],
            ['Tool use and long-horizon tasks', 'Sequencing, constraints, changing contact modes, and recovery', 'Language, vision, contact confirmation, and task progress', 'Autonomy, subtask success, resets, time, and failure taxonomy'],
          ],
        },
      },
      {
        heading: 'Hands, grippers and whole-body manipulation',
        contextLinks: [
          { before: 'The ', label: 'Cartesian Hand case study', href: '/news/cartesian-hand-all-linear-in-hand-manipulation', after: ' shows why the mechanism, object setup and released software must be checked separately when evaluating in-hand manipulation.' },
        ],
        body: [
          'A two-finger gripper can be reliable and easier to control for many industrial tasks. Multi-finger hands add contact options and human-tool compatibility but also increase sensing, calibration, action-space, control, and maintenance complexity. Whole-body manipulation adds balance, mobility, reach, and environmental contacts.',
          'Compare systems by the task and embodiment they actually test, not by assuming that more degrees of freedom always produce better manipulation.',
        ],
      },
      {
        heading: 'Learning, VLA policies and world models',
        body: [
          'Modern manipulation research includes imitation learning, reinforcement learning, diffusion or flow-based policies, vision-language-action models, and predictive world or world-action models. These methods can share data and components while serving different roles.',
          'Language can specify a task, vision can establish scene context, proprioception can expose robot configuration, and touch can ground the policy in physical contact. A world model may predict what follows an action, while a controller still needs to execute and correct the motion.',
        ],
      },
      {
        heading: 'When tactile feedback changes the task',
        body: [
          'Tactile feedback is most defensible when the experiment isolates what changes after adding touch. A matched vision-only or no-touch baseline, synchronized inputs, latency reporting, disturbance tests, and closed-loop outcomes help show whether the contact pathway is doing useful work.',
          'T-Rex investigates tactile-reactive VLA manipulation, while ReTouch investigates online-refined tactile prediction for contact-rich dexterity. Both are 2026 preprints with source-specific robots, datasets, baselines, and tasks. Their reported results should not be transferred to other systems without new evidence.',
          'ADEPT provides a narrower matched example: one Flexiv-Sharpa square-and-round insertion condition reports 3/10 final success with vision only and 8/10 with visuo-tactile input, using ten physical trials per modality. That comparison is tied to one fixed-workbench hand, tactile representation, task, and training recipe; it is not a universal tactile-manipulation gain.',
        ],
      },
      {
        "id": "contact-decisions",
        "heading": "Map contact evidence to a specific decision",
        "body": [
          "Before choosing a model, write down the decision the robot must make: continue closing, lift, search again, choose an object, change a demonstration or stop a trial. The same word—touch—can describe a direct measurement, an inferred contact proxy, a training signal or an exploration objective. Those roles need different validation."
        ],
        "table": {
          "headers": [
            "Decision",
            "Source-specific example",
            "What the result does not establish"
          ],
          "rows": [
            [
              "When to lift or regrasp",
              "Blind Grasp Reflex coordinates an arm using a score inferred from hand proprioception.",
              "The score is not calibrated payload capacity or direct slip/force sensing; retry-window success differs from first-attempt success."
            ],
            [
              "When to retry after losing a grasp during transport",
              "FoRe checks whether force falls to or below its setup-specific contact threshold while the grasp command remains active; an intentional release command is a different transition.",
              "The authors tested a DOBOT CR10AF with a Robotiq EPick vacuum gripper, not tactile skin. Reported end-to-end task completion is not a per-retry success rate."
            ],
            [
              "When to stop tactile search",
              "DA-GRD stops when sufficient planar belief mass supports a common grasp.",
              "Geometric coverage is not a measured probability of task success, and successful-episode probe counts omit failed-attempt cost."
            ],
            [
              "Which object to retrieve",
              "GLoTouch combines known geometry with global force probing and local tactile matching.",
              "A development-set recognition result does not establish complete retrieval of unfamiliar objects."
            ],
            [
              "What behavior to demonstrate",
              "Better Curriculum logs behavior shaped by a tactile gripper reflex.",
              "A tactile-free learner does not inherit an independent runtime contact controller merely by imitating its trajectories."
            ],
            [
              "Which prior data to reuse",
              "PHASE retrieves contact-phase segments for offline policy training.",
              "Few target demonstrations do not mean no prior data, zero-shot transfer or online retrieval during execution."
            ],
            [
              "Where to collect experience",
              "TacEx rewards modality-specific prediction disagreement in simulation.",
              "Contact-seeking curiosity does not enforce safe forces or demonstrate physical deployment."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Keep a complete attempted-trial record",
            "body": [
              "For a proposed insertion evaluation, define the starting pose, allowed retries, full-seating criterion, time limit and permitted interventions before running it. Record every attempted trial, including protective stops, timeouts, dropped objects and resets. Report first-attempt completion separately from eventual completion within a retry window; report elapsed time across failures as well as the successful subset.",
              "Then connect observation to action: retain sensor or proxy identity, calibration, acquisition time, command time, controller state and executed motion. Keep collection, training, model selection and evaluation data roles explicit. A boundary inferred from a complete demonstration may be valid offline while requiring a different detector during execution. This is suggested engineering documentation, not a new experiment performed by RoboSkin or a guarantee supplied by the cited studies.",
              "Recovery when the initial approach never establishes contact remains unverified; FoRe relies on that contact to advance to the stage where its loss-of-grasp detector can invoke a retry."
            ]
          }
        ],
        "links": [
          {
            "label": "Blind Grasp Reflex: score and retry-window interpretation",
            "href": "/news/blind-grasp-reflex-proprioceptive-dexterous-hand"
          },
          {
            "label": "DA-GRD: grasp coverage and probe cost",
            "href": "/news/da-grd-tactile-grasp-recovery"
          },
          {
            "label": "GLoTouch: search and matching decisions",
            "href": "/news/glotouch-global-local-haptic-search"
          },
          {
            "label": "Better Curriculum: demonstration and runtime control",
            "href": "/news/better-curriculum-tactile-reflex-fragile-grasping"
          },
          {
            "label": "PHASE: prior data and offline contact segmentation",
            "href": "/news/phase-tactile-retrieval-few-shot-insertion"
          },
          {
            "label": "TacEx: reward-free collection versus rewarded steering",
            "href": "/news/tacex-tactile-curiosity-robot-exploration"
          },
          {
            "label": "Create a tactile calibration record",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Scope a source-based integration review",
            "href": "/research-services"
          },
          {
            "label": "FoRe preprint: command-aware recovery, physical setup and contact limitation",
            "href": "https://arxiv.org/html/2611.27011v1#S3.SS5"
          }
        ]
      },
      {
        heading: 'How to compare manipulation results',
        body: [
          'A credible comparison aligns the task, robot, end effector, observations, training data, action budget, controller rate, objects, environment, and evaluation procedure. It also states whether failures were retried, demonstrations were selected, or a person intervened.',
        ],
        bullets: [
          'Use task success together with time, force, drops, damage, recovery, and safety constraints',
          'Separate perception metrics from real-robot task outcomes',
          'Group train and test splits by trajectory, object, scene, sensor, or embodiment when leakage is possible',
          'Treat a staged demonstration, benchmark score, preprint result, and production deployment as different evidence levels',
        ],
      },
    ],
    faqs: [
      { question: 'Does a high grasp score mean the object is secure?', answer: 'Not by itself. A learned score, geometric coverage threshold and measured force are different signals. Check how the score was calibrated, which controller decision it permits and whether physical retention was tested under the intended motion.' },
      { question: 'Can touch help a robot policy that has no tactile input?', answer: 'Yes, touch can shape demonstrations or provide training supervision. That does not automatically give the deployed policy a tactile feedback loop. Check whether a separate sensor-based controller remains active during execution.' },
      { question: 'What is robot manipulation?', answer: 'Robot manipulation is the use of an arm, hand, gripper, tool, or whole body to intentionally change an object or environment through physical action.' },
      { question: 'What is dexterous manipulation?', answer: 'Dexterous manipulation uses coordinated contacts and motion to perform tasks such as reorientation, multi-finger control, tool use, or handling objects with tight physical constraints.' },
      { question: 'Why is tactile sensing useful for robot manipulation?', answer: 'Depending on the sensor and calibration, touch can provide local contact, deformation, pressure or shear evidence after contact begins. Slip, seating and hidden motion may require inference and task-specific validation; one tactile channel does not measure them all.' },
      { question: 'How should robot manipulation systems be evaluated?', answer: 'Align the robot, end effector, task, inputs, data, controller, objects, trials, success criteria, interventions, and failure reporting before comparing results.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place manipulation inside the full perception, planning, policy, control, and feedback loop.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'Follow the contact-to-action loop in detail.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Compare demonstrations, reinforcement, datasets, simulation, and tactile learning.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Understand instruction-conditioned robot policies and model roles.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Connect manipulation to hands, whole-body control, and Physical AI.' },
      { label: 'Robot hand tactile sensors', href: '/applications/robot-hand-tactile-sensor', description: 'Map fingertip, finger, palm, and full-hand sensing.' },
      { label: 'Slip detection', href: '/guides/slip-detection-robot-hand', description: 'Trace slip evidence into grasp correction and recovery.' },
      { label: 'Tactile sensor benchmark', href: '/guides/tactile-sensor-benchmark-robot-manipulation', description: 'Compare sensors by task and evidence boundary.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Find aligned observations, actions, robots, sensors, and licenses.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Review shared tasks, splits, metrics, baselines, and protocols.' },
    ],
    sources: [
      { label: 'PRISM official project and data route', href: 'https://tengbo-yu.github.io/PRISM/' },
      { label: 'PRISM contact-rich industrial manipulation dataset preprint', href: 'https://arxiv.org/abs/2608.17962' },
      { label: 'Google DeepMind Gemini Robotics 2', href: 'https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/' },
      { label: 'T-Rex tactile-reactive manipulation preprint', href: 'https://arxiv.org/abs/2606.17055' },
      { label: 'ReTouch contact-rich manipulation preprint', href: 'https://arxiv.org/abs/2608.01824' },
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
      { label: 'ManiSkill-ViTac challenge paper', href: 'https://arxiv.org/abs/2411.12503' },
      { label: 'FreeTacMan project', href: 'https://opendrivelab.com/FreeTacMan' },
      { label: 'ADEPT visuo-tactile dexterous reinforcement-learning preprint', href: 'https://arxiv.org/abs/2608.19182' },
    ],
    paperBriefIds: ['adept-visuo-tactile-dexterity-rl-2026', 'prism-contact-rich-industrial-skill-dataset-2026', 'ht-bench-full-hand-tactile-representations-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'dream-tac-tactile-world-action-model-2026', 't-rex-tactile-reactive-dexterous-manipulation-2026', 'hitac-wam-hierarchical-tactile-world-action-model-2026', 'tactidex-tactile-guided-dexterous-benchmark-2026'],
  },
  {
    path: '/robot-learning',
    title: 'Robot Learning Data: Datasets, Formats & Evaluation',
    description:
      "Choose robot learning data and compare adaptation methods; inspect action interfaces, observation timing, human supervision and held-out evaluation.",
    h1: 'Robot learning data: datasets, formats and evaluation',
    kicker: "Data, adaptation and evaluation",
    intent: 'Definition and research map for robot learning, imitation learning, reinforcement learning, robot datasets, sim-to-real transfer, policy training, and tactile learning.',
    published: '2026-08-20',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: reviewed the full learning overview and added a comparison of memory, parameters, runtime context and human supervision. Earlier dataset records and local exercises retain their original dates and source versions; no new robot experiment or reproduction is claimed.",
    priority: 0.94,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'resources',
    keywords: ['robot learning', 'robot learning data', 'robotics machine learning', 'imitation learning robotics', 'reinforcement learning robots', 'robot learning datasets', 'sim-to-real robotics', 'robot policy learning', 'tactile robot learning', 'LeRobot'],
    startHere: {
      heading: 'Find and check robot learning data',
      links: [
        { label: 'Choose a dataset starting point', href: '#robot-data-starting-points', description: 'Compare five source-linked routes by task, format, rights and first check.' },
        { label: 'Inspect one episode before scaling', href: '#one-episode-preflight', description: 'Download decision and action-contract records with evidence fields.' },
        { label: 'Find broader dataset sources', href: '/robotics-datasets', description: 'Explore the directory after narrowing your task and embodiment.' },
      ],
    },
    quickAnswer: [
      'Robot learning data includes observations, robot state, actions, task context and outcomes used to train or evaluate a robot model. Start with the task and action interface, then check sensing, timing, held-out splits, access and license. Dataset size alone does not establish that the data fits your robot.',
      'Robot learning is the use of data and experience to train robots to perceive, predict, or act instead of specifying every behavior as a fixed rule. The training signal may come from demonstrations, rewards, self-supervision, simulation, human feedback, or combinations of these sources.',
      'A useful robot-learning claim must name the robot, observations, action space, data, task, training method, evaluation split, autonomy level, and real-world trial protocol. Model size or dataset size alone does not establish physical capability.',
      'Tactile observations can help when contact state is poorly observed by the available vision and proprioception. Check the particular sensor and task: pressure, shear, slip and seating are not interchangeable measurements, and an added modality needs a matched evaluation of benefit and cost.',
    ],
    sections: [
      robotDatasetStartingPoints,
      {
        id: 'choose-robot-learning-data',
        heading: 'How to choose robot learning data',
        contextLinks: [
          { before: 'When considering human hand-object recordings, read the ', label: 'DexOAK retargeting and replay evidence checklist', href: '#dexoak-object-aware-retargeting', after: ' before treating reconstructed motion as executable robot training data.' },
        ],
        body: [
          'First decide what you want to learn: a visual or tactile representation, an action policy, a reward or a dynamics model. Human video, robot demonstrations and tactile records can serve different roles; a video dataset is not automatically a set of executable robot-action targets.',
          'Use the checklist before downloading or converting data. Follow the original dataset for access and license terms, and the format guide for storage and field conventions. A common format does not make different robots, action units or train-test splits interchangeable.',
        ],
        table: {
          headers: ['Decision', 'What to inspect', 'Why it changes your choice'],
          rows: [
            ['Task and embodiment', 'Robot, end effector, objects, tasks, resets and failed attempts.', 'Reject data that does not represent the behavior or hardware you need.'],
            ['Action contract', 'Command versus measured state, joint or end-effector space, units, frames and gripper convention.', 'Similar field names do not establish compatible action targets.'],
            ['Sensor and timing contract', 'Camera, proprioception, touch, timestamps, calibration and missing observations.', 'A recorded modality must be aligned and supported by the training recipe.'],
            ['Access and reuse', 'Original download, version, dataset license and separate code or model terms.', 'Public metadata does not establish that files are downloadable or reusable for your purpose.'],
            ['Evaluation split', 'Held-out objects, scenes, tasks, operators or embodiments and repeated trajectories.', 'Match the split to the transfer claim and avoid training-test leakage.'],
          ],
        },
        links: [
          { label: 'Find broad robotics datasets and their original sources', href: '/robotics-datasets' },
          { label: 'Compare tactile datasets by task and release evidence', href: '/datasets' },
          { label: 'Inspect LeRobot episode fields and conversion checks', href: '/guides/lerobot-dataset-format' },
          { label: 'Plan new demonstration collection', href: '/robot-teleoperation#teleoperation-data-checklist' },
        ],
      },
      robotDataPreflight,
      {
        heading: 'The robot-learning loop',
        body: [
          'Robot learning connects observations to actions through a training objective and an evaluation protocol. Observations may include cameras, depth, language, proprioception, force, torque, or tactile signals. Actions may be joint commands, end-effector motion, gripper state, trajectories, or action chunks.',
          'The loop is only as reliable as its data and evaluation. Demonstration quality, timing, calibration, resets, interventions, failed attempts, and hardware changes can all alter what the learned policy actually represents.',
        ],
        bullets: [
          'Collect synchronized observations, robot state, actions, task context, and failure metadata',
          'Train a policy, representation, reward model, dynamics model, or reusable foundation model',
          'Evaluate on held-out tasks, objects, scenes, robots, sensors, or physical conditions',
          'Measure real-robot success, speed, recovery, force, damage, and intervention instead of only offline loss',
        ],
      },
      {
        heading: 'Major learning paradigms',
        body: [
          'Robot-learning labels describe different supervision and optimization choices. Many practical systems combine several of them, so comparisons should identify the exact training and deployment role.',
        ],
        table: {
          headers: ['Approach', 'Learning signal', 'Typical strength', 'Evidence boundary'],
          rows: [
            ['Imitation learning', 'Expert or teleoperated demonstrations', 'Directly learns behaviors represented in the demonstrations', 'Sensitive to demonstration coverage and distribution shift'],
            ['Reinforcement learning', 'Reward from interaction or simulation', 'Can optimize behavior through trial and feedback', 'Reward design, safety, sample cost, and sim-to-real transfer must be reported'],
            ['Offline robot learning', 'Previously collected trajectories', 'Reuses data without new online exploration during training', 'Cannot assume the logged data covers every useful action or failure'],
            ['Self-supervised representation learning', 'Structure inside unlabeled or weakly labeled observations', 'Can create reusable visual, tactile, or multimodal features', 'Representation scores do not automatically prove closed-loop task value'],
            ['Vision-language-action policy', 'Robot trajectories paired with images and instructions', 'Connects task language and observations to actions', 'Embodiment, action interface, data mix, and real-robot evaluation determine scope'],
          ],
        },
      },
      {
        "id": "learning-change-contract",
        "heading": "What changes when a robot learns or adapts?",
        "body": [
          "A frozen neural checkpoint does not guarantee fixed behavior. Memory, a retrieved goal, an updated residual policy or a human-selected stage can change the deployed system. Before choosing more data, identify which component is allowed to change and which evidence would establish its value. These source-reviewed examples use different tasks and are not a performance ranking."
        ],
        "table": {
          "headers": [
            "Example",
            "Changing component",
            "Receiving evaluation question"
          ],
          "rows": [
            [
              "Continual 6-DoF grasping",
              "Outcome and demonstration memory around a frozen encoder",
              "Is feedback allowed during evaluation, and is merged memory being mistaken for sequential hardware learning?"
            ],
            [
              "OccluDex",
              "Human-pretrained frozen representation plus a trained control policy",
              "Do contact thresholds and channels transfer, and are the objects and occlusion protocol matched?"
            ],
            [
              "FunCo-Grasp",
              "Annotated hand morphology and generated grasp configuration",
              "Are the new hand geometry, IK fit and physical grasp validated separately?"
            ],
            [
              "LiMA",
              "Task-trained weights and periodically refreshed intent",
              "How old is the cached context when a new observation affects an action?"
            ],
            [
              "VisForce",
              "User-selected stage and retrieved offline goal at inference",
              "Who chooses the phase, and do actuator cues represent the contact quantity required?"
            ],
            [
              "Res-HIL",
              "Learned residual around a frozen base policy",
              "How much monitoring, intervention and reset work is required, beyond human-control time?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Keep an adaptation record",
            "body": [
              "For a proposed experiment, save the model and memory versions, training data, runtime context, sensor timestamps, human decisions and evaluation freeze point. Separate unique demonstrations from duplicated replay samples. Report unsuccessful attempts and resets alongside successful-cycle time. A retained action chunk, a controller update and an optimizer step are different clocks.",
              "Choose the data route only after that interface is explicit. Representation learning needs suitable observation coverage; policy learning additionally needs compatible action targets and task outcomes. Runtime goals need a documented preparation and selection process. More records cannot resolve an undefined action frame, a missing observation or an evaluation that quietly permits adaptation."
            ]
          }
        ],
        "links": [
          {
            "label": "Continual grasping: memory and recall budgets",
            "href": "/news/continual-6dof-grasp-synthesis-memory"
          },
          {
            "label": "OccluDex: contact representation transfer",
            "href": "/news/occludex-visuo-tactile-self-occlusion-dexterity"
          },
          {
            "label": "FunCo-Grasp: hand geometry and physical evidence",
            "href": "/news/funco-grasp-cross-embodiment-dexterous-grasping"
          },
          {
            "label": "LiMA: intent freshness and amortized latency",
            "href": "/news/lima-asynchronous-diffusion-dexterous-manipulation"
          },
          {
            "label": "VisForce: stage selection and force cues",
            "href": "/news/visforce-visual-force-grounding-dexterous-manipulation"
          },
          {
            "label": "Res-HIL: supervision and residual updates",
            "href": "/news/res-hil-human-guided-residual-rl-manipulation"
          }
        ]
      },
      {
        heading: 'Data is part of the robot system',
        body: [
          'Open X-Embodiment, DROID, and the LeRobot ecosystem illustrate different routes toward reusable robot data: cross-embodiment aggregation, a large real-world manipulation dataset, and a standardized open data and tooling ecosystem. They are complementary examples, not interchangeable benchmarks.',
          'A dataset record should expose the robot, sensor streams, control interface, task labels, trajectory unit, timing, calibration, collection policy, train-test split, access path, and license. Without those fields, scale is difficult to interpret and reuse is harder to audit.',
        ],
      },
      {
        heading: 'Simulation and sim-to-real transfer',
        body: [
          'Simulation can generate experience, perturbations, labels, and repeatable evaluation without exposing hardware to every trial. Transfer to a physical robot still depends on geometry, dynamics, contact, sensing, latency, control, and observation differences between the simulator and the deployed system.',
          'Report what was randomized, adapted, calibrated, or fine-tuned, and separate simulation success from repeated physical trials. A simulator benchmark can test a method under controlled conditions; it does not by itself establish real-world reliability.',
          'ADEPT is a current source-bounded example: it pretrains generic object reposing in simulation, then trains each embodiment and downstream task independently before transferring student policies to two physical workbench systems without real-world fine-tuning. Its use of “zero-shot sim-to-real” does not mean zero-shot transfer to a new hand, sensor, task, or robot.',
          "SoftMimicGen adapts a small library of deformable-object demonstrations into successful simulated trajectories for policy training. Its three real-robot comparisons distinguish simulation-only and joint training; the towel result ties the real-only baseline. The source review separates generation acceptance, policy success and the RGB-D deployment pathway from untested tactile claims.",
        ],
        links: [{ label: "SoftMimicGen: method, real-robot evidence and tactile limits", href: '/research/softmimicgen-synthetic-data-sim-to-real-2026' }],
      },
      {
        heading: 'Tactile robot learning',
        body: [
          'Tactile in-context learning uses examples in the model input rather than updating its parameters. Tactile-ETA pairs action segments with before-and-after camera views, robot state and tactile observations; it retains tactile endpoints and selected change frames in ordered demonstrations. The frozen agent also receives current sensing and execution feedback.',
          'In four simulated tasks, the authors keep two expert demonstrations, current inputs and the execution interface fixed. Adding tactile observations inside the demonstrations raises mean success from 15.75% to 24%, with 100 trials per task and condition; not every task improves. On Wipe Board and Pick Up Chips, each condition has current vision and touch: one aligned multimodal demonstration versus none yields 3/5 versus 0/5 successes per task. This is not a touch-versus-no-touch comparison or an industrial reliability estimate.',
          'Decisions occur between motion segments, so this context does not replace fast tactile feedback control during execution. These are author-reported results from the October 20, 2026 v1 preprint, with source and code inspection updated October 22; RoboSkin has not run the controller or reproduced the results. Task coverage and hardware samples are small.',
          'A separate Lift Bottle ablation in the same v1 holds the two demonstrations, their visual-motion content and current sensing fixed: endpoints yield 27/100 successes, all historical tactile frames 2/100, and endpoints plus a selected change pair 36/100. This supports testing action-aligned frame selection, not a general claim that dense touch is harmful. The separate TacTalent Astra study changes touch in both demonstrations and online inputs, so its modality comparison answers a different question.',
          'Touch can enter robot learning as raw tactile images, force or pressure arrays, compact contact representations, predicted future observations, a reward signal, or a fast correction pathway. The right representation depends on the sensor, task, controller rate, and data available.',
          'ManiSkill-ViTac provides a primary-source example of a simulation benchmark focused on visuo-tactile manipulation. Physical tactile datasets and full-hand benchmarks add different evidence. Results should stay attached to their robot, sensor, task, split, and protocol.',
          'UniVTAC makes those units explicit: 205,826 samples pretrain a tactile encoder, 400 paper-reported trajectories train eight task policies, the September inventory lists 800 task HDF5 files for each of Isaac Sim 4.5 and 5.1, and 450 physical demonstrations support three real-world tasks. Evaluation rollouts are outcomes rather than additional training data.',
          'In ADEPT, the tactile pathway is limited to five vision-based fingertips on one Flexiv-Sharpa student. The paper reports 3/10 vision-only versus 8/10 visuo-tactile final success in one matched insertion condition with ten trials per modality. This is useful causal evidence inside that condition, not proof of cross-sensor or cross-hand transfer.',
        ],
        table: {
          headers: ['Role of tactile data', 'What changes?', 'What to check before reuse'],
          rows: [
            ['Fine-tuning', 'An optimizer changes model parameters using training records.', 'Separate training and held-out episodes; retain sensor calibration and the action contract.'],
            ['Demonstrations in context', 'Examples condition a fixed model at inference.', 'Keep observations aligned with actions, segment order and outcomes; distinguish recorded touch from current touch.'],
            ['Execution feedback', 'New observations inform the next decision or controller correction.', 'Measure observation age, decision interval and actuation latency; a supplied touch stream alone does not establish a fast control loop.'],
          ],
        },
        links: [
          { label: 'Tactile-ETA v1: controlled comparisons, limitations and hardware protocol', href: 'https://arxiv.org/html/2610.27613v1' },
          { label: 'Compare Tactile-ETA and the TacTalent Astra setup, with a matched frame-selection plan', href: '/guides/tactile-in-context-learning-tactile-eta-vs-gpt-6-astra' },
          { label: 'Inspect episode fields, timing and action conventions', href: '/guides/lerobot-dataset-format' },
          { label: 'Connect tactile feedback to manipulation outcomes', href: '/tactile-manipulation' },
          { label: 'Scope a robot-data and integration evidence review', href: '/research-services' },
        ],
        bullets: [
          'Synchronize touch with camera frames, pose, joint state, action, and contact events',
          'Compare against matched no-touch or shuffled-touch baselines where tactile value is claimed',
          'Test occlusion, slip, insertion, deformable objects, or disturbances that make contact information relevant',
          'Report sensor calibration, wear, drift, replacement, and latency when they can affect the learned behavior',
        ],
      },
      {
        heading: 'How to evaluate robot-learning claims',
        body: [
          'Evaluation should make the claimed generalization axis explicit. A new object, background, instruction, robot, sensor, task, or dynamics setting tests a different kind of transfer. Combining them into one broad label hides the actual boundary.',
        ],
        table: {
          headers: ['Question', 'What to record', 'Why it matters'],
          rows: [
            ['What was learned?', 'Policy, representation, reward, dynamics, plan, or controller role', 'Prevents different model roles from being ranked as if they were identical'],
            ['What data was used?', 'Robots, tasks, trajectories, modalities, failures, licenses, and splits', 'Defines the experience available to the model'],
            ['What changed at test time?', 'Object, scene, instruction, embodiment, sensor, task, or physics', 'Names the actual generalization claim'],
            ['How physical was the evidence?', 'Replay, simulation, staged demo, repeated real-robot trials, or deployment', 'Separates offline performance from physical reliability'],
            ['What happened when it failed?', 'Retries, resets, intervention, damage, safety stops, and recovery', 'Exposes operational cost and robustness'],
          ],
        },
      },
      {
        heading: 'Open tooling and the 2026 ecosystem',
        body: [
          'Hugging Face describes LeRobot as an open robotics ecosystem for models, datasets, and tools. Its official v0.6.0 release expands policy evaluation and model-development workflows. These releases are useful infrastructure signals; any capability claim still needs the named policy, dataset, robot, task, and evaluation result.',
          'Google DeepMind’s Gemini Robotics materials represent another branch of the field: models intended to connect multimodal understanding and robot action. RoboSkin.ai keeps those broad model developments connected to the narrower question of when tactile evidence improves contact-rich behavior.',
        ],
      },
      {
        id: 'collective-experience-learning-fert',
        heading: 'Collective experience learning: what does “without human corrections” remove?',
        body: [
          'The October 19, 2026 preprint by Chao Yu, Shu’ang Yu and colleagues at Tsinghua University, AgiBot and Infinigence AI names three distinct pieces: collective experience learning (CEL), the shared-policy learning paradigm; failure-guided experience retrieval fine-tuning (FERT), its algorithm; and FATS, the fault-tolerant asynchronous training system.',
          'FERT uses observations before a failed execution ends to retrieve successful fleet segments. Their recorded actions become prioritized supervised fine-tuning targets. Compared with imitation learning from new expert demonstrations, it changes the source and selection of action supervision; it still learns by fitting successful actions.',
          '“Without additional expert corrections” applies after expert SFT and HG-DAgger initialization. Humans still label episode outcomes and reset environments. Inputs include RGB views and proprioception, not tactile skin. This is not unattended learning.',
          'The authors evaluate each policy/task over 120 trials split between two held-out AgiBot G2 robots. That tests other instances of the same platform, not cross-model transfer. Holding collection time per robot fixed gives larger fleets more total experience, so fleet size alone cannot explain the gains. These are author experiments, not RoboSkin tests. Source review: October 20, 2026, v1.',
        ],
        bullets: [
          'Budget initial demonstrations and corrective teleoperation separately from ongoing outcome labeling, resets, maintenance and failed-run review. Ask for operator time per successful episode before estimating labor savings.',
          'Keep robot identity, policy version, outcome labels, failed-query provenance and retrieved-success provenance in the data contract. Audit retrieval quality and prevent held-out robot data from entering training.',
          'To isolate a fleet-size effect, compare equal total data or interaction budgets as well as equal time per robot. Predefine task success, intervention rules and held-out instances.',
        ],
        links: [
          { label: 'CEL paper v1: FERT, human supervision and evaluation protocol', href: 'https://arxiv.org/html/2610.25736v1' },
          { label: 'Learning from Fleet Experience: paper and version history', href: 'https://arxiv.org/abs/2610.25736' },
          { label: 'CEL author project page', href: 'https://cel-robot-learning.github.io/' },
          { label: 'Inspect the teleoperation data contract', href: '/robot-teleoperation#teleoperation-data-checklist' },
          { label: 'Compare VLA action interfaces and evidence', href: '/robot-vla-models' },
          { label: 'Scope a research and integration evidence review', href: '/research-services' },
        ],
      },
{
        "id": "card-contact-source-comparison",
        "heading": "CARD: inferred contact, measured touch and replay feedback",
        "body": [
                "CARD (October 27, 2026 preprint) separates demonstration sources: Vid-HACO infers contact from monocular video; tactile gloves measure pressure; sources without force measurements receive synthesized force targets. A shared hand-contact representation and semantic human-region-to-robot-link mapping produce motion and contact targets. Inferred contact and synthesized force are not sensor measurements.",
                "Unlike the DexOAK reference-and-RL pipeline below, CARD examines retargeting and replay. Its tactile tracker requires measured fingertip force, an admittance loop and joint-impedance control. The paper calls replay open-loop because it has no object-pose estimate or learned policy, while retaining local force feedback. Tactile-free embodiment demonstrations use different accommodations; they do not establish equivalent force tracking.",
                "The authors report contact fidelity pooled over anchor-frames, not autonomous task success. Their separate SHARPA Wave tracker ablation uses three tasks with ten trials each; it is not a general reliability estimate. Before adoption, distinguish source observations, generated targets, semantic mapping and available hardware feedback. RoboSkin has not reproduced these experiments or verified code, data or reuse licenses."
        ],
        "links": [
                {
                        "label": "CARD v1: source representation, replay and evaluation",
                        "href": "https://arxiv.org/html/2610.36539v1"
                },
                {
                        "label": "DexTaG: tactile guidance during policy training",
                        "href": "/news/dextag-tactile-guided-dexterous-retargeting"
                },
                {
                        "label": "Review robot-data interfaces",
                        "href": "/research-services"
                }
        ]
},
      {
        id: 'dexoak-object-aware-retargeting',
        heading: 'DexOAK: from human hand-object motion to robot references',
        body: [
          'DexOAK (Object-Aware Kinematic Retargeting) uses structured human hand-object motion capture to produce robot wrist and joint references. Its inputs include human keypoints and object geometry, not arbitrary video or tactile sensor recordings. Contact-aware geometry is not a measured touch signal.',
          'An interaction-graph optimizer supplies training references. A learned retargeter then generates references without solving each new frame, with contact and collision objectives refining the mapping. A separate residual reinforcement-learning stage corrects dynamics; a plausible hand pose alone is not an executable trajectory.',
          'The authors report 46/56 successful open-loop replays on a UR5 with a right Allegro hand across Take out, Close gate, Pour, Unplug and Cut. They select the first successful simulation rollout per policy, then repeat it four times. Objects are manually reset near the simulated starting pose. This measures repeatability after selection, not end-to-end success over arbitrary human inputs; failed simulation policies can reduce the hardware denominator.',
          'The project page shows seven tasks: the five main-table tasks plus held-out Close Laptop and Press Button, each reported at 10/12 hardware replays. Those two use a frozen retargeter but still receive task-specific RL. The seven-task showcase and five-task 46/56 total therefore describe different sets.',
          'Reviewed October 20, 2026 against the October 19 v1 preprint and author project page. These are author experiments, not RoboSkin reproduction results. The project’s GitHub label has no repository destination and is marked pending; code, weights, release terms and runnable reproduction are unverified.',
          'For a data-conversion decision, keep a record of what each stage adds or removes. The checklist below is editorial guidance: require evidence for the intended robot and task before budgeting a conversion pipeline, and preserve failed or rejected inputs alongside the retained trajectories.',
        ],
        table: {
          headers: ['Handoff', 'What to retain', 'Acceptance question'],
          rows: [
            ['Human recording to reference', 'Object geometry and motion, hand keypoints, frames, units, timing and source reuse terms.', 'Can the target hand reach the required contacts without penetration or impossible joints?'],
            ['Reference to simulated rollout', 'Reference version, robot model, dynamics assumptions, RL budget, seeds and all attempted sequences.', 'Does the downstream controller execute the object interaction, and how often does refinement fail?'],
            ['Simulation to hardware replay', 'Selection rule, excluded policies, unique trajectories, repeat counts, resets and outcome definitions.', 'Is the reported result conditional on a successful simulation, and does it tolerate realistic starting-state changes?'],
            ['Replay to reusable robot data', 'Commanded targets versus measured state, timestamps, observations, failures and split membership.', 'Can a learner consume these records without confusing reference motion with executed actions or leaking repeated trajectories across splits?'],
          ],
        },
        links: [
          { label: 'DexOAK v1: method and hardware protocol', href: 'https://arxiv.org/html/2610.26762v1' },
          { label: 'Author project: main and held-out demonstrations', href: 'https://fspinola.github.io/dexoak/' },
          { label: 'Human observations versus recorded robot actions', href: '/robot-teleoperation#passive-observation-vs-teleoperation-data-for-robot-learning' },
          { label: 'Check robot episode fields before conversion', href: '/guides/lerobot-dataset-format' },
          { label: 'Scope a robot-data evidence review', href: '/research-services' },
        ],
      },
    ],
    faqs: [
      { question: 'Can a robot adapt while its neural weights stay frozen?', answer: 'Yes. Memory contents, retrieved demonstrations or runtime goals can change behavior without updating the encoder. Record those states alongside model weights, and distinguish memory adaptation from parameter learning and feedback control.' },
      { question: 'What is robot learning?', answer: 'Robot learning uses data or experience to train robot perception, prediction, or action instead of specifying every behavior as a fixed rule.' },
      { question: 'What is the difference between imitation learning and reinforcement learning for robots?', answer: 'Imitation learning learns from demonstrated behavior. Reinforcement learning improves behavior using a reward signal from interaction or simulation. Systems can combine both.' },
      { question: 'What makes a robot-learning dataset useful?', answer: 'It should identify the robot, observations, actions, task context, timing, calibration, trajectory unit, collection policy, splits, access path, and license.' },
      { question: 'Why does robot learning need tactile data?', answer: 'Tactile data can help when relevant contact changes are poorly observed by other sensors. It is not universally required: compare the same task and policy with matched sensing conditions, and include calibration, latency and failure costs.' },
      { question: 'How should sim-to-real results be judged?', answer: 'State what was trained in simulation, what was randomized or adapted, which physical robot and tasks were tested, how many trials were run, and which failures or interventions occurred.' },
    ],
    relatedLinks: [
      { label: 'Passive observation versus teleoperation data', href: '/robot-teleoperation#passive-observation-vs-teleoperation-data-for-robot-learning', description: 'Choose between video pretraining, structured handheld demonstrations and recorded robot actions.' },
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place learning methods inside the complete model, robot, action, and feedback system.' },
      { label: 'Robot platforms and embodiments', href: '/robots', description: 'Separate training coverage, evaluation hardware, configuration identity, and demonstration-only evidence.' },
      { label: 'Robot foundation models', href: '/robot-foundation-models', description: 'Compare reusable model roles, data, embodiment transfer, access, and evidence.' },
      { label: 'VLA robotics: models, code and tactile feedback', href: '/robot-vla-models', description: 'Place vision-language-action policies inside the broader robot-learning stack.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Connect learning methods to grasping, insertion, dexterity, and contact-rich tasks.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Follow the path from touch signals to robot perception and action.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Filter source-reviewed resources by robot, sensor, task, modality, and license.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Review tasks, protocols, metrics, baselines, and evidence boundaries.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Separate reusable tactile representations, predictive models, and policies.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Connect learned robot behavior to multimodal physical-world feedback.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Map learning, control, hands, locomotion, safety, and tactile sensing.' },
      { label: 'ADEPT visuo-tactile dexterity', href: '/research/adept-visuo-tactile-dexterity-rl-2026', description: 'Review an embodiment-specific RL and sim-to-real result with a matched tactile ablation.' },
      { label: 'UniVTAC tactile simulation and learning', href: '/research/univtac-platform-encoder-benchmark-2026', description: 'Trace encoder samples, policy trajectories, hosted task episodes, physical demonstrations, and evaluation rollouts as separate evidence.' },
    ],
    sources: [
      {"label": "continual 6dof grasp synthesis memory \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.01301v1"},
      {"label": "occludex visuo tactile self occlusion dexterity \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.39017v1"},
      {"label": "funco grasp cross embodiment dexterous grasping \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.39006v1"},
      {"label": "lima asynchronous diffusion dexterous manipulation \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.28431v1"},
      {"label": "visforce visual force grounding dexterous manipulation \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.25785v1"},
      {"label": "res hil human guided residual rl manipulation \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.30023v1"},
      { label: 'Hugging Face LeRobot v0.6.0', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'Hugging Face LeRobot documentation', href: 'https://huggingface.co/docs/lerobot/index' },
      { label: 'Open X-Embodiment', href: 'https://arxiv.org/abs/2310.08864' },
      { label: 'DROID robot manipulation dataset', href: 'https://arxiv.org/abs/2403.12945' },
      { label: 'Google DeepMind Gemini Robotics', href: 'https://deepmind.google/models/gemini-robotics/' },
      { label: 'ManiSkill-ViTac', href: 'https://arxiv.org/abs/2411.12503' },
      { label: 'ADEPT reinforcement-learning preprint', href: 'https://arxiv.org/abs/2608.19182' },
      { label: 'UniVTAC simulation, representation, and benchmark preprint', href: 'https://arxiv.org/abs/2602.10093' },
    ],
    paperBriefIds: ['univtac-platform-encoder-benchmark-2026', 'adept-visuo-tactile-dexterity-rl-2026', 'ht-bench-full-hand-tactile-representations-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'dream-tac-tactile-world-action-model-2026', 't-rex-tactile-reactive-dexterous-manipulation-2026', 'robotacdex-humanoid-visual-tactile-action-dataset-2026'],
  },
  {
    path: '/robot-hands',
    title: 'Robot Hands: Dexterity, Sensors & Comparison Guide',
    description:
      "Compare robot hands by mechanics, measured signals and task evidence; review passive coupling, contact estimates, software releases and acceptance checks.",
    h1: 'Robot hands: dexterity, sensing and evidence',
    kicker: "Robot hand selection and evidence",
    intent: 'Technical category guide for robot hands, robotic hands, humanoid robot hands, dexterous hands, tactile robot hands, and robot hand versus gripper searches.',
    published: '2026-08-21',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: reviewed the full guide and sources; added mechanics-to-task comparisons, qualified sensing claims and corrected HRDexDB contact provenance. Existing rotation and Robotiq upgrade sections remain; original publication date is retained.",
    priority: 0.94,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'technology',
    keywords: ['robot hands', 'robotic hands', 'humanoid robot hands', 'dexterous robot hand', 'tactile robot hand', 'robot hand sensors', 'five-finger robot hand', 'robot hand comparison', 'robot gripper vs robot hand', 'dexterous manipulation'],
    quickAnswer: [
      'A robot hand is an end effector with fingers or multiple articulated contacts designed to grasp, reorient, manipulate, or use objects. The term covers simple adaptive hands as well as highly actuated anthropomorphic systems.',
      'A multi-finger hand can create more contact configurations than a two-finger gripper, but it also increases mechanical, sensing, calibration, control, data, and maintenance complexity. More joints do not guarantee better task performance.',
      'Depending on modality and calibration, fingertip, finger and palm sensors can measure or help infer local contact properties after vision becomes occluded. Pressure, shear, slip and grasp state are different outputs; verify which ones the actual system estimates or measures, then test their value through task outcomes.',
    ],
    sections: [
      {
        heading: 'Robot hand, adaptive hand, or gripper?',
        contextLinks: [
          { before: 'For a mechanism-focused example, read the ', label: 'Cartesian Hand review and verified code/CAD resources', href: '/news/cartesian-hand-all-linear-in-hand-manipulation', after: '. It separates the paper’s configured-object trials from the limitations of the released control stack.' },
        ],
        body: [
          'End-effectors should be selected for the work they must perform. A parallel gripper can be reliable for repetitive pick-and-place, while a multi-finger hand can support more grasp shapes, in-hand motion, and tools designed for people. Adaptive or underactuated hands sit between these categories by allowing several joints to conform with fewer independently controlled actuators.',
          'The words hand, gripper, dexterous, and anthropomorphic do not establish capability by themselves. A defensible comparison names the joints and actuators, sensing, payload and object range, control interface, cycle time, durability, task protocol, and failure behavior actually tested.',
        ],
        table: {
          headers: ['End-effector class', 'Typical advantage', 'Typical engineering cost', 'Where touch can help'],
          rows: [
            ['Parallel or two-finger gripper', 'Simple action space and repeatable opposing contact for suitable objects', 'Limited grasp geometry and in-hand reconfiguration', 'Detect first contact, seating, slip, and grip imbalance'],
            ['Adaptive or underactuated hand', 'Passive or coupled conformance around varied shapes', 'Internal joint state and contact distribution may be harder to infer', 'Reveal which fingers contacted and how load is distributed'],
            ['Fully or highly actuated multi-finger hand', 'More controllable contacts for reorientation and human-tool compatibility', 'Larger action space, calibration burden, data demand, and maintenance surface', 'Support contact-rich policies, slip response, and grasp-state estimation'],
            ['Soft hand or soft gripper', 'Compliance can reduce geometric precision requirements and peak contact', 'Material behavior, wear, hysteresis, and precise state estimation can be difficult', 'Measure distributed deformation and contact across compliant surfaces'],
          ],
        },
      },
      {
        heading: 'The robot-hand technology stack',
        body: [
          'A robot hand is a coupled mechatronic and software system. Mechanical design sets reachable contact configurations; actuation and transmission determine controllability; sensors expose joint and contact state; the controller turns those signals into coordinated motion; and the policy or planner selects actions for a task.',
        ],
        bullets: [
          'Mechanics: finger count, joint layout, thumb opposition, compliance, workspace, and replaceable contact surfaces',
          'Actuation: electric, tendon-driven, pneumatic, hydraulic, direct-drive, geared, or underactuated mechanisms',
          'State sensing: encoders, current, force or torque, fingertip touch, finger and palm arrays, and external vision',
          'Control: position, impedance, force, synergy, trajectory, policy, or layered high- and low-frequency control',
          'Integration: wrist interface, power, communication, calibration, robot middleware, logging, and safety behavior',
        ],
      },
      {
        heading: 'How to compare robot hands without a misleading leaderboard',
        body: [
          'Degrees of freedom and actuator count describe architecture, not universal dexterity. Payload, fingertip force, speed, repeatability, tactile coverage, compliance, environmental tolerance, power, mass, maintenance, software access, and task evidence all matter. Values from different test methods should not be placed in one ranked table without aligning definitions and conditions.',
          'For procurement or research selection, record whether each specification is a manufacturer statement, a calibrated measurement, a peer-reviewed result, an independent benchmark, or an observation from a demonstration. Unknown fields should stay unknown rather than being inferred from a product image or marketing name.',
          "Robotiq's 2FC illustrates upgrade-versus-replacement evaluation: the manufacturer describes adding TSF fingertips and an AI Hub to 2F-85 or 2F-140 grippers. Originally reviewed October 23 and rechecked November 4, 2026: pre-orders still advertise Q1 2027 shipping, not an in-stock commitment. The 1000 Hz specification applies to dynamic sensing, not end-to-end latency or the complete control loop.",
          "Request a revision-matched bill of materials, timestamped logs with clock-alignment and packet-loss checks, and exact Contact Core skill interfaces, software versions, licenses and delivery milestones. Existing control, tactile and simulation repositories do not establish that every new 2FC skill SDK is released; a saved repository list is not live availability evidence. Agree object-specific slip, recovery and wear acceptance criteria. These are manufacturer claims and proposed checks, not RoboSkin hardware tests.",
        ],
        links: [
          { label: 'Robotiq 2FC: upgrade and shipping scope', href: 'https://robotiq.com/physical-ai-grippers' },
          { label: 'Contact Core software and compatibility overview', href: 'https://robotiq.com/contact-core-robotiq' },
          { label: 'TSF-85 specifications and revision-level compatibility', href: '/sensors/robotiq-tsf-85' },
        ],
        table: {
          headers: ['Comparison field', 'What to record', 'Evidence check'],
          rows: [
            ['Kinematics and actuation', 'Controllable joints, coupled joints, actuators, workspace, and control modes', 'Use current manuals, interface documentation, or a named experimental setup'],
            ['Physical operating range', 'Mass, dimensions, payload, force, speed, environmental and duty constraints', 'Keep units and test conditions; do not mix peak and continuous values'],
            ['Sensing', 'Joint state, force or torque, tactile modality, coverage, rate, calibration, and replaceability', 'Separate built-in sensing from optional or research-added sensors'],
            ['Software and data', 'API, middleware, command interface, logs, simulator, examples, and license', 'Verify the exact hardware and software version'],
            ['Task evidence', 'Objects, trials, success criteria, speed, interventions, failures, and baseline', 'Treat official demos, preprints, peer review, and independent tests as different evidence levels'],
          ],
        },
      },
      {
        "id": "mechanics-measurement-task",
        "heading": "Connect mechanics, measurement and task evidence",
        "body": [
          "Start with the job: what must the hand move, what contact condition must it observe, and what counts as completion? A mechanical feature can improve contact without measuring it. A contact estimator can produce an alarm without controlling the hand. A learned policy can succeed in simulation without establishing a hardware operating limit. Keep those contributions separate when assembling a shortlist."
        ],
        "table": {
          "headers": [
            "Design or method",
            "Evidence it contributes",
            "Separate integration question"
          ],
          "rows": [
            [
              "Cartesian Hand",
              "Simple fingertip kinematics and configured procedures for mechanism-constrained objects",
              "Does the actual build reproduce object-level motion, contact handling and the required application outcome?"
            ],
            [
              "Berkeley QUAD Hand",
              "Passive finger coupling, zero-current backdrivability and calculated resistive heating",
              "What contact forces, temperatures and dynamic outcomes occur under the intended active controller?"
            ],
            [
              "Anthropomimetic forearm",
              "Direction-dependent wrist stiffness under controlled tendon activation",
              "Does the desired compliance persist after rebuilding, under dynamic loading and during the target task?"
            ],
            [
              "CoPRE",
              "Arm-level contact alarms inferred from joint signals",
              "Are calibration, detection deadline and application response validated for this payload and motion distribution?"
            ],
            [
              "SpectRobot",
              "A mechanically coupled vibration history used for a sorting policy",
              "Does the representation retain the needed signal after changing the sensor, mounting or gripper?"
            ],
            [
              "Outcome-sensitive catching",
              "Simulated demonstration selection and policy evaluation around impact",
              "Are complete-task success, failed catches and measured hardware impact all accounted for?"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Use one task record across hardware and software revisions",
            "body": [
              "For a proposed cap-opening task, record the cap and bottle, starting pose, permitted setup attempts, hand revision, control-stack commit, calibration and contact observations. Evaluate opening and retention separately from any downstream requirement such as torque or liquid dispensing. Count failed approaches, slips, retries and interventions; do not transfer a configured-object paper result to a new assembly by name alone.",
              "Then change one relevant condition at a time: an object geometry, pad replacement, controller setting or deployment environment. Preserve the previous revision and measurement definition so the result can be compared. A static posture, a low passive movement threshold, an inferred contact score and a successful task are useful evidence for different decisions; none alone establishes the others. This is a proposed evaluation workflow, not an additional RoboSkin hardware experiment."
            ]
          }
        ],
        "links": [
          {
            "label": "Cartesian Hand: kinematics and released-stack limits",
            "href": "/news/cartesian-hand-all-linear-in-hand-manipulation"
          },
          {
            "label": "QUAD Hand: passive and active performance questions",
            "href": "/news/berkeley-quad-hand-asymmetric-qdd-design"
          },
          {
            "label": "Carpal forearm: stiffness and build repeatability",
            "href": "/news/anthropomimetic-forearm-carpal-stiffness"
          },
          {
            "label": "CoPRE: contact alarms and calibration scope",
            "href": "/news/copre-proprioceptive-contact-detection"
          },
          {
            "label": "SpectRobot: acquisition and representation contract",
            "href": "/news/spectrobot-high-bandwidth-single-point-tactile-sensing"
          },
          {
            "label": "Catching: task completion and conditional impact metrics",
            "href": "/news/outcome-sensitive-impact-aware-dexterous-catching"
          },
          {
            "label": "Plan a tactile calibration record",
            "href": "/guides/tactile-sensor-calibration"
          },
          {
            "label": "Scope a hand and contact evidence review",
            "href": "/research-services"
          }
        ]
      },
      {
        id: 'anthropomorphic-vs-symmetric-tactile-hands',
        heading: 'Anthropomorphic versus symmetric hands: a tactile rotation case',
        body: [
          'An October 19, 2026 preprint compares two modified LEAP layouts using AnyRotate: each has four fingers, 16 actuated joints and four TacTip optical fingertips. “Full tactile” means contact indicators, contact-pose and force features, not raw RGB fed end-to-end to the policy.',
          'Simulation compares full tactile, binary contact and proprioception on 12 unseen objects. Hardware uses only full tactile: ten objects, five trials per object/hand orientation, a 30-second limit and palm-axis rotation. Revolutions are estimated visually. Without reduced-touch hardware ablations, this does not establish a causal real-robot benefit from richer touch.',
          'The authors report greater rotation progress and more even cumulative finger loading for the symmetric layout under this protocol. Orientation-group means are equally weighted; aggregate rate is the ratio of aggregate rotations to duration. Additional load recordings use image-model force estimates, not independent force/torque ground truth.',
          'Compliant physical fingertips, rigid simulation contacts and residual dynamics mismatch limit transfer. Arbitrary-axis simulation is not arbitrary-axis hardware evidence. Source review: October 20, 2026, v1; author experiments, not RoboSkin tests. Code, weights and reproduction readiness were not verified.',
          'For a buyer shortlist, choose from the contact geometry required by your job. For repeated rotation, assess how opposing fingers can release, recontact and support the object through the required gravity orientations. For human-tool compatibility or constrained access, assess thumb opposition, approach clearance and reachable contacts on those specific objects. A human-like silhouette or a higher sensor-channel count is not an acceptance result.',
          'The table below is a proposed acceptance plan, not additional findings from the paper. Agree thresholds and failure rules before testing, and keep each candidate on a comparable evaluation budget. Rotation evidence does not establish assembly performance, tool-use competence or production durability.',
        ],
        table: {
          headers: ['Acceptance question', 'Keep comparable', 'Request and review'],
          rows: [
            ['Can it perform our rotation task?', 'Object geometry, mass and surface; starting grasp; rotation axis; gravity orientation.', 'Per-object and per-orientation results, including drops, jams, resets and invalid trials. Avoid a single pooled winner.'],
            ['Is progress faster or merely sustained longer?', 'Trial limit, stopping rules and measurement method.', 'Revolutions, duration and rate with explicit denominators. Prefer pose tracking or auditable video; retain censored time-limit trials.'],
            ['How do the fingertips share load?', 'Sensor revision, contact material and calibration procedure.', 'Per-finger force traces, force-time integrals and peaks. Separate the sum of force magnitudes from net force; validate estimates against an independent reference on your hardware.'],
            ['Does richer touch justify its integration cost?', 'Same hand, controller, training budget and test set.', 'Matched full-touch, binary-contact and proprioception trials on hardware. Record calibration drift, missing data, latency and uncertainty alongside task outcomes.'],
            ['Will the result survive deployment?', 'Target duty cycle, environment and maintenance procedure.', 'Repeat after sensor replacement and wear. Require separate evidence for assembly, tools and endurance; inspect the exact software release and reuse terms.'],
          ],
        },
        links: [
          { label: 'Primary paper v1: morphology, tactile observations and hardware protocol', href: 'https://arxiv.org/html/2610.26759v1' },
          { label: 'Paper record and submission history', href: 'https://arxiv.org/abs/2610.26759' },
          { label: 'TacTip sensor-family record and version boundaries', href: '/sensors#sensor-tactip' },
          { label: 'Tactile versus force-torque measurement', href: '/technology#tactile-vs-force-torque' },
          { label: 'Scope a hand and sensor evidence review', href: '/research-services' },
        ],
      },
      {
        heading: 'Tactile sensing across fingertips, fingers, and palms',
        body: [
          'A fingertip sensor can resolve local contact for insertion, slip response, or texture-related tasks. Finger and palm sensing can expose load paths and contacts that a fingertip-only layout misses. Whole-hand systems increase coverage but create routing, calibration, durability, bandwidth, and representation challenges.',
          'The Nature Machine Intelligence full-hand tactile sensing work and the HT-Bench/HandTouch preprint are useful research examples, but they answer different questions. The first demonstrates an integrated full-hand sensing approach; the second proposes data and evaluation tracks for learned full-hand representations. Neither source proves that one sensor or representation is best for every hand and task.',
        ],
      },
      {
        heading: 'Robot hands in humanoid and dexterous manipulation research',
        body: [
          'Google DeepMind’s Gemini Robotics 2 announcement reports experiments across whole-body Apollo hardware, a multi-finger Sharpa hand, and a Franka Duo gripper setup. Those are official developer-reported evaluations, not an independent cross-hand benchmark. They show why embodiment and end-effector must remain attached to every task result.',
          'TactiDex, HRDexDB, and related preprints investigate tactile skill transfer or reusable hand data. Their datasets, robots, sensors, object sets, and protocols differ, so reported results should remain source-bounded rather than being converted into a universal hand ranking.',
          'ADEPT compares two different arm-hand workbenches but does not train one cross-hand checkpoint. Its KUKA-Allegro student is vision-only; the five-fingertip tactile pathway and 3/10-versus-8/10 matched result belong only to the Flexiv-Sharpa square-and-round insertion condition.',
        ],
        table: {
          headers: ['Research asset', 'Hand or sensing role', 'What it can support', 'Boundary'],
          rows: [
            ['HT-Bench / HandTouch', 'Full-hand tactile data and learned representation evaluation', 'Cross-task tactile representation research', '2026 preprint with named sensors, tasks, splits, and evaluation tracks'],
            ['TactiDex', 'Aligned human tactile and kinematic state for tactile-guided dexterous transfer', 'Single- and bimanual skill-transfer research', '2026 preprint; results belong to its capture and robot deployment setup'],
            ['HRDexDB', 'Human and robot grasp records with RGB, reconstructed geometry, robot state and object-pose trajectories', 'Cross-hand grasp research and geometry-derived contact-label evaluation', '2026 preprint; geometry-derived contact labels are not measured tactile streams, and scale does not establish policy transfer'],
            ['Gemini Robotics 2', 'Official manipulation evaluation across different end effectors and embodiments', 'VLA and whole-body system research context', 'Developer-reported task results, not a neutral robot-hand benchmark'],
            ['ADEPT', 'Embodiment-specific RL on KUKA-Allegro and Flexiv-Sharpa workbenches', 'Matched vision-only and visuo-tactile evidence on one Flexiv-Sharpa insertion condition', 'Ten trials per modality; not a cross-hand checkpoint, foundation model, or hand leaderboard'],
          ],
        },
      },
      {
        heading: 'Evidence checklist for a tactile robot hand',
        body: [
          'A useful tactile-hand evaluation starts with a task that genuinely depends on contact: occluded grasping, slip, insertion, reorientation, deformable objects, handover, or disturbance recovery. It then aligns the hand, objects, sensors, controller, trial count, success definition, and no-touch baseline.',
        ],
        bullets: [
          'Report tactile placement, modality, rate, calibration, latency, wear, and missing-contact regions',
          'Synchronize touch with joint state, camera frames, action commands, and task events',
          'Compare matched touch and no-touch conditions when claiming a tactile benefit',
          'Record drops, excessive force, damage, retries, human intervention, and recovery as well as task success',
        ],
      },
    ],
    faqs: [
      { question: 'Does backdrivability mean a hand measures contact force?', answer: 'No. A low movement-onset load describes a mechanical response under a specified controller state. Calibrated force measurement and active force control require separate sensing, calibration and dynamic evaluation.' },
      { question: 'Is a public control repository enough to reproduce a hand demonstration?', answer: 'Check the exact code and hardware revision, released assets, dependencies and experiment protocol. A rewritten stack or an object-free simulator may not implement the system that produced the paper results.' },
      { question: 'What is a robot hand?', answer: 'A robot hand is an end effector with fingers or multiple articulated contacts used to grasp, reorient, manipulate, or operate objects. Designs range from adaptive hands to highly actuated anthropomorphic systems.' },
      { question: 'Is a robot hand better than a robot gripper?', answer: 'Not universally. A gripper may be simpler and more repeatable for constrained tasks. A multi-finger hand can offer more contact configurations and tool compatibility but increases control, sensing, data, and maintenance complexity.' },
      { question: 'Why do robot hands need tactile sensors?', answer: 'Touch can supply local contact evidence when external vision is occluded. The actual output depends on sensor modality, coverage and calibration; slip or seating may be inferred rather than directly measured. Verify the required variable on the intended task.' },
      { question: 'How should robot hands be compared?', answer: 'Align kinematics, actuation, physical limits, sensing, software, task, objects, trials, success criteria, interventions, failures, and evidence level. Do not rank hands by degrees of freedom alone.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Connect hand embodiment and sensing to robot policies, control, and physical outcomes.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Place hands inside whole-body Physical AI systems.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Connect end-effectors to grasping, insertion, reorientation, and tool use.' },
      { label: 'Robot hand tactile sensors', href: '/applications/robot-hand-tactile-sensor', description: 'Compare fingertip, finger, palm, and full-hand sensing roles.' },
      { label: 'Tactile manipulation', href: '/tactile-manipulation', description: 'Follow the closed-loop path from contact to corrective action.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Understand instruction-conditioned policies and embodiment boundaries.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Find broader manipulation, teleoperation, and multi-embodiment data resources.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Use the dedicated touch-data directory.' },
      { label: 'ADEPT visuo-tactile dexterity', href: '/research/adept-visuo-tactile-dexterity-rl-2026', description: 'Inspect the exact arm-hand configurations, tactile ablation, and transfer boundary.' },
    ],
    sources: [
      { label: 'HRDexDB v3: reconstruction and contact-label provenance', href: 'https://arxiv.org/html/2604.14944v3' },
      { label: 'Nature Machine Intelligence full-hand tactile sensing paper', href: 'https://www.nature.com/articles/s42256-025-01053-3' },
      { label: 'HT-Bench full-hand tactile representation preprint', href: 'https://arxiv.org/abs/2606.19161v2' },
      { label: 'TactiDex tactile-guided dexterous benchmark preprint', href: 'https://arxiv.org/abs/2607.09190' },
      { label: 'HRDexDB multi-hand grasp database preprint', href: 'https://arxiv.org/abs/2604.14944' },
      { label: 'Google DeepMind Gemini Robotics 2', href: 'https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/' },
      { label: 'ADEPT dexterous reinforcement-learning preprint', href: 'https://arxiv.org/abs/2608.19182' },
    ],
    paperBriefIds: ['adept-visuo-tactile-dexterity-rl-2026', 'ht-bench-full-hand-tactile-representations-2026', 'full-hand-tactile-sensing-2025', 't-rex-tactile-reactive-dexterous-manipulation-2026', 'tactidex-tactile-guided-dexterous-benchmark-2026'],
  },
  {
    revisionNote: "November 4, 2026: reviewed public standard records and the NIST proposal, and added an evidence-handoff framework. No paid standard text was accessed, and no conformity assessment or physical validation was performed.",
    path: '/robot-safety',
    title: 'Robot Safety: Standards, Sensors & Evidence',
    description:
      "Review robot safety evidence: industrial scope, integration, tactile-sensor limits and performance benchmarks, with a practical evidence-handoff checklist.",
    h1: 'Robot safety: standards, sensing and validation',
    kicker: "Scope, integration and evidence",
    intent: 'Technical orientation for robot safety, humanoid robot safety, industrial robot safety, collaborative robot safety, collision detection, safety sensors, and robot skin safety searches.',
    published: '2026-08-21',
    updated: "2026-11-04",
    priority: 0.93,
    changeFrequency: 'monthly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['robot safety', 'humanoid robot safety', 'industrial robot safety', 'collaborative robot safety', 'robot collision detection', 'robot safety sensors', 'robot skin safety', 'ISO 10218 2025', 'human robot contact safety'],
    quickAnswer: [
      'Robot safety is a system-level discipline covering hazard identification, risk assessment, inherently safer design, protective measures, validated controls, integration, operating procedures, maintenance, and incident response. No single sensor makes a robot safe.',
      'ISO 10218-1:2025 addresses industrial robots, while ISO 10218-2:2025 addresses industrial robot applications and robot cells. Their scope should not be applied automatically to every service, medical, public-space, or research humanoid system.',
      'Robot skin and tactile sensors can contribute contact or collision information, but their safety role depends on coverage, detection threshold, latency, diagnostics, failure behavior, control integration, validation, and the applicable regulatory and standards context.',
    ],
    sections: [
      {
        "id": "reflex-controller-authority",
        "heading": "A fast reflex still needs control authority after contact",
        "body": [
          "ReflexArc’s November 3, 2026 preprint separates a rapid tactile withdrawal from the learned policy that continues to command the same joints. Its integration method addresses a specific failure: the policy can interpret the withdrawal as tracking error and steer back toward contact. The author-reported controlled collision comparison is not a safety certification or RoboSkin.ai test.",
          "For an evidence handoff, retain sensor acquisition, event detection, accepted motor command and physical response as separate timestamps. Then inspect the next policy commands and sustained recovery. A short tactile-to-command delay does not establish stopping response, coverage or a validated protective function. Request the raw policy target, reflex contribution and executed target on one timeline; do not infer cooperation from a single successful withdrawal."
        ],
        "links": [
          {
            "label": "ReflexArc: timing boundaries, controlled comparison and controller conflicts",
            "href": "/research/reflexarc-tactile-reflex-latency-humanoid-control-2026"
          },
          {
            "label": "Original ReflexArc method and evaluation",
            "href": "https://arxiv.org/html/2611.04424v1"
          }
        ]
      },
      {
        heading: 'Safety is a layered system, not a sensor feature',
        body: [
          'A complete robot-safety argument starts with the intended use and foreseeable misuse, identifies hazards throughout the lifecycle, estimates risk, applies risk-reduction measures, and verifies that the resulting system behaves as required. Mechanical limits, motion planning, control architecture, protective equipment, sensing, human procedures, and maintenance can all contribute.',
          'Terms such as collaborative, compliant, soft, force-limited, autonomous, or covered in robot skin are not safety certifications. They describe possible design properties whose effect must be evaluated in the final application and environment.',
        ],
        table: {
          headers: ['Layer', 'Role', 'Evidence to retain'],
          rows: [
            ['Intended use and hazard analysis', 'Define people, tasks, environment, lifecycle, misuse, and hazardous events', 'Assumptions, hazard log, risk assessment method, and unresolved risks'],
            ['Inherently safer design', 'Reduce hazard through geometry, mass, energy, speed, force, access, or mechanical constraints', 'Design requirements, calculations, drawings, and test records'],
            ['Protective and control measures', 'Limit or stop hazardous behavior and detect relevant conditions', 'Architecture, performance requirements, diagnostics, latency, fault tests, and validation'],
            ['Information and operations', 'Set training, procedures, inspection, maintenance, and residual-risk communication', 'Manuals, training records, checklists, change control, and incident records'],
          ],
        },
      },
      {
        heading: 'What ISO 10218:2025 covers',
        body: [
          'The public ISO record describes ISO 10218-1:2025 as safety requirements for industrial robots and ISO 10218-2:2025 as the companion standard for industrial robot applications and robot cells. The ISO robotics overview also lists ISO/TS 15066:2016 for collaborative industrial robot applications.',
          'Scope matters. The public ISO 10218-1 page lists exclusions, including service and medical applications. A humanoid used in a factory cell may intersect industrial-robot requirements differently from a service humanoid in a home, hospital, or public space. Determine the applicable edition, jurisdiction, product category, integrator responsibilities, and conformity route with qualified safety and legal professionals.',
          'This page is a technical research map, not legal advice, a risk assessment, or a certification decision. Applicable standard texts and local requirements must be checked for formal compliance work; this summary does not establish legal applicability or conformity.',
        ],
      },
      {
        heading: 'Industrial, collaborative, and humanoid safety are not interchangeable',
        body: [
          'Industrial robot safety often assumes a defined application, cell, tooling, workpiece, integration, and operating mode. Collaborative applications require evaluation of how people and the robot share a workspace. A mobile or humanoid platform can add locomotion, balance, batteries, whole-body contact, changing environments, general-purpose tools, learned behavior, and human proximity.',
          'Those added capabilities broaden the hazard and validation surface. A humanoid benchmark can help make performance measurable, but performance benchmarking is not the same as demonstrating safety compliance.',
        ],
        table: {
          headers: ['Context', 'Typical system boundary', 'Additional questions'],
          rows: [
            ['Industrial robot application', 'Robot, end effector, workpiece, cell, safeguards, and operating procedures', 'Who integrated the cell, which modes exist, and how are changes validated?'],
            ['Collaborative industrial application', 'Shared or sequential workspace with specified collaborative operations', 'Which hazards, contact cases, speeds, forces, separation functions, and foreseeable misuse were assessed?'],
            ['Mobile or humanoid robot', 'Whole mobile body, manipulation, environment, software, people, and changing tasks', 'How are falls, balance loss, body contact, tool use, learned behavior, communications, and recovery handled?'],
          ],
        },
      },
      {
        heading: 'Where collision, force, and robot-skin sensing fit',
        body: [
          'External perception can monitor people and obstacles before contact. Joint torque, motor current, force-torque sensors, proximity sensors, bumpers, and surface tactile arrays can expose different parts of a collision or contact event. Their coverage and failure modes differ, so they may complement one another.',
          'Robot skin is particularly relevant to distributed surface contact that a wrist sensor may not localize. But a research tactile array should not be described as a safety-rated protective device unless its claimed function, architecture, diagnostics, fault response, and validation satisfy the applicable requirements.',
        ],
        bullets: [
          'Map blind spots, joints, seams, tools, carried objects, hands, feet, and replaceable covers',
          'Measure detection threshold, spatial coverage, response time, end-to-end stopping response, drift, wear, and fault behavior',
          'Have qualified personnel define controlled validation for relevant contact, disconnection, saturation, damage, timing and communication faults',
          'Validate the complete sensing-to-control chain in the final robot application',
        ],
      },
      {
        heading: 'Evidence and benchmark boundaries',
        body: [
          'NIST’s Humanoid Robot Baseline Performance Benchmark project proposes low-footprint locomotion and manipulation tasks with quantifiable performance metrics and common comparison. It can improve measurement discipline and adoption readiness, but NIST does not present that project page as a safety certification scheme.',
          'Research papers can establish sensor behavior or robot performance under named conditions. Manufacturer material can document intended features. A conformity assessment, application risk assessment, and validated safety function answer different questions. RoboSkin.ai labels these evidence levels instead of combining them into one safety claim.',
        ],
      },
      {
        "id": "safety-evidence-handoff",
        "heading": "Keep performance evidence separate from protective-function evidence",
        "body": [
          "A supplier may provide a sensor test, a robot specification and a successful demonstration. Those documents answer different questions. Before comparing claims, identify the system boundary, the person responsible for integration and the requirement each item is meant to support. The table below is an editorial review aid, not a standards clause list or a completed risk assessment."
        ],
        "table": {
          "headers": [
            "Evidence offered",
            "What it can support",
            "What remains to be established"
          ],
          "rows": [
            [
              "Sensor calibration or detection test",
              "The stated device response under a named setup",
              "Coverage, mounting, faults and the effect on the complete protective function"
            ],
            [
              "Industrial robot documentation",
              "The documented robot configuration and applicable manufacturer claim",
              "End effector, workpiece, integration, operating modes and hazards outside that scope"
            ],
            [
              "Repeated manipulation or mobility trials",
              "Performance under a defined task and assistance protocol",
              "Unobserved conditions, unresolved hazards and application-specific safety requirements"
            ],
            [
              "Protective-function validation record",
              "The requirement and system configuration actually assessed",
              "Whether later mechanical, sensor, software or environmental changes invalidate its assumptions"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "An illustrative sensor-replacement review",
            "body": [
              "Suppose a research team replaces a worn tactile cover and updates the model that interprets its signals. A successful demonstration with the new cover does not establish that the old detection, timing or fault assumptions remain valid. Record the changed components, calibration, covered locations, software versions and evidence owner; identify the validation that the responsible safety engineer requires before relying on a protective function. This is a hypothetical review example, not a tested installation.",
              "Keep sensing latency, communication/decision latency and physical response distinct. Retain failures and interventions with the result, and define how invalid or stale data is handled within the assessed architecture. An absence of recorded collisions is not a substitute for a hazard analysis or a specified fault response."
            ]
          },
          {
            "heading": "Check both scope and publication status",
            "body": [
              "The current public ISO 10218 records address the industrial robot and its application separately, and exclude mobility-related hazards of manipulators on mobile platforms from their stated coverage. A mobile manipulator therefore needs a broader scope review than the arm alone. ISO also lists the proposed successor to ISO 13482:2014 as a final draft under development at this review date; a draft is not an already published replacement. Determine the applicable editions and local requirements for the actual use rather than treating a standard number as universal approval."
            ]
          }
        ],
        "links": [
          {
            "label": "ISO 10218: robot, integration and mobile-system scope",
            "href": "/news/iso-10218-2025-industrial-robot-safety-scope"
          },
          {
            "label": "NIST humanoid proposal: reporting assistance and incomplete trials",
            "href": "/news/nist-humanoid-baseline-performance-benchmark-2026"
          },
          {
            "label": "Inspect sensor calibration and reference measurements",
            "href": "/guides/tactile-sensor-calibration"
          }
        ]
      },
      {
        heading: 'Robot-safety validation checklist',
        body: [
          'Validation should trace each safety-related requirement to a method, acceptance criterion, result, and retained record. Software, model, payload, tooling, speed, environment, sensor, network, and operating-mode changes may invalidate earlier assumptions and need controlled review.',
        ],
        bullets: [
          'Name the applicable standard, edition, clause-owned requirement, local rule, and responsible party',
          'Trace hazards to design measures, protective measures, residual risks, and verification evidence',
          'Define an appropriate controlled validation plan for normal operation, foreseeable misuse, faults, recovery, maintenance and degraded sensing',
          'Retain versioned configurations, calibration, test equipment, raw logs, failures, interventions, and approvals',
        ],
      },
    ],
    faqs: [
      { question: 'Does replacing a tactile cover preserve earlier safety evidence?', answer: 'Not automatically. The change can affect sensing, calibration, mounting and response. The responsible integrator must assess which assumptions and validation remain applicable to the complete protective function; a successful demonstration alone does not answer that question.' },
      { question: 'What does robot safety include?', answer: 'Robot safety includes intended-use definition, hazard analysis, risk assessment, inherently safer design, protective measures, validated controls, integration, procedures, maintenance, and incident response.' },
      { question: 'Does ISO 10218:2025 cover every humanoid robot?', answer: 'No. ISO 10218-1:2025 covers industrial robots and ISO 10218-2:2025 covers industrial robot applications and cells. The applicable requirements for a humanoid depend on its use, product category, jurisdiction, integration, and other standards or regulations.' },
      { question: 'Can robot skin make a humanoid safe?', answer: 'Robot skin can contribute contact information, but no single sensor makes a humanoid safe. Its role depends on coverage, latency, diagnostics, failure response, control integration, validation, and the rest of the risk-reduction system.' },
      { question: 'Is a humanoid performance benchmark a safety certification?', answer: 'No. A performance benchmark can make locomotion or manipulation results comparable. Safety certification and application risk assessment address different requirements and evidence.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place model behavior, low-level control, physical safeguards, and feedback in one system map.' },
      { label: 'Humanoid robots', href: '/humanoid-robots', description: 'Map embodiment, control, manipulation, sensing, and evidence.' },
      { label: 'Humanoid robot skin', href: '/humanoid-robot-skin', description: 'Review whole-body tactile coverage and safety-layer boundaries.' },
      { label: 'Robot skin', href: '/robot-skin', description: 'Understand distributed tactile surfaces and system integration.' },
      { label: 'Robot hands', href: '/robot-hands', description: 'Connect end-effector sensing to contact-rich tasks and safe handling.' },
      { label: 'Physical AI and touch', href: '/physical-ai-touch', description: 'Place contact evidence inside multimodal embodied systems.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Review contact tasks, failure modes, and outcome reporting.' },
      { label: 'ISO 10218:2025 scope brief', href: '/news/iso-10218-2025-industrial-robot-safety-scope', description: 'Read the public-source scope summary and compliance boundary.' },
      { label: 'NIST humanoid benchmark brief', href: '/news/nist-humanoid-baseline-performance-benchmark-2026', description: 'Separate a performance-benchmark proposal from a safety determination.' },
    ],
    sources: [
      {"label": "ISO 10218-2:2025 public application and cell scope", "href": "https://www.iso.org/standard/73934.html"},
      {"label": "ISO 13482:2014 published personal-care scope", "href": "https://www.iso.org/standard/53820.html"},
      {"label": "ISO/FDIS 13482 proposed successor: under development", "href": "https://www.iso.org/standard/83498.html"},
      { label: 'ISO 10218-1:2025 public standard record', href: 'https://www.iso.org/standard/73933.html' },
      { label: 'ISO robotics standards overview', href: 'https://www.iso.org/cms/live/live/en/sites/isoorg/home/sectors/engineering/robotics.html' },
      { label: 'NIST Humanoid Robot Baseline Performance Benchmark', href: 'https://www.nist.gov/el/intelligent-systems-division-73500/humanoid-robot-baseline-performance-benchmark' },
      { label: 'NIST Robotics program', href: 'https://www.nist.gov/el/robotics' },
      { label: 'NIST humanoid performance standards video', href: 'https://www.nist.gov/video/how-performance-standards-can-pave-way-humanoid-adoption' },
    ],
  },
  {
    path: '/robotics-datasets',
    title: 'Robotics Datasets for Robot Learning & Manipulation',
    description:
      "Choose public, licensed, or commissioned robotics datasets by embodiment, actions, modalities, access, rights, conversion cost, and acceptance evidence.",
    h1: 'Robotics datasets: data for robot learning and evaluation',
    kicker: 'Robot data pillar',
    intent: 'Structured guide for robotics datasets, robot learning datasets, manipulation datasets, LeRobot datasets, VLA training data, teleoperation data, and humanoid datasets.',
    published: '2026-08-21',
    updated: "2026-11-29",
    revisionNote: "November 29, 2026: added a full public-versus-commissioned dataset decision workflow, acceptance receipt, delivery checks and cost boundary for teams evaluating whether to buy robotics datasets. Source records remain version-bounded; no dataset payload, robot, loader or policy was tested. November 16, 2026: added a GEAR DexUMI readiness matrix. Earlier evidence retained.",
    priority: 0.95,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'resources',
    keywords: ['robotics datasets', 'robot learning datasets', 'robot manipulation datasets', 'LeRobot datasets', 'VLA training data', 'robot teleoperation dataset', 'humanoid robot dataset', 'robot demonstration data', 'multi-embodiment robot data'],
    quickAnswer: [
      'A robotics dataset is a structured collection of robot observations, states, actions, task context, outcomes, or environment records used to train, evaluate, or reproduce robotic systems.',
      'Useful dataset scale is not only the number of frames or trajectories. Robot embodiment, action interface, task diversity, failures, calibration, timing, train-test splits, access, and license determine what can be learned or compared.',
      'This page covers broad robot learning, manipulation, teleoperation, VLA, and humanoid data. Use public data when its embodiment, action contract, access, rights, and evaluation split fit the decision; commission or license new data only when the missing evidence is explicit and acceptance can be tested.',
      'RoboSkin.ai’s /datasets directory remains the specialized hub for tactile and visuo-tactile robotics datasets; its current record count is generated from the catalog rather than repeated here as a fixed number.',
    ],
    sections: [
      {
        id: 'public-data-or-commissioned-data',
        heading: 'Should you use a public dataset or commission new robot data?',
        body: [
          'Start with the policy decision, not a trajectory target. A team training a language-conditioned tabletop policy needs different evidence from a team validating contact-rich insertion, whole-body humanoid control, or a new tactile sensor. Write the target embodiment, observation channels, action interface, control rate, task family, environment variation, held-out conditions, and rights needed for deployment. Then compare each available dataset against that contract.',
          'Public data is the lower-friction choice when the embodiment and action semantics are close enough to support pretraining, representation learning, or a documented baseline. Open X-Embodiment is useful for cross-embodiment research but retains constituent-dataset differences. DROID standardizes a Franka-based collection platform and publishes successful and failed trajectories. BridgeData V2 provides WidowX manipulation data in raw and RLDS-oriented forms. These sources establish what their projects report; they do not establish compatibility with a different hand, controller, sensor, product environment, or commercial use.',
          'Commissioned or separately licensed data becomes relevant when the missing part is material: an unavailable sensor channel, a proprietary workcell, safety-critical edge cases, a specific action space, regional privacy constraints, or rights that the public release does not grant. Buying more episodes does not repair an undefined action convention or an evaluation split that leaks objects, operators, scenes, or sessions.',
        ],
        bullets: [
          'Use public data for pretraining or a baseline when the source contract and reuse terms are documented.',
          'Use a conversion pilot when the source data is relevant but the container, clocks, or action representation differ.',
          'Commission new data only after the missing coverage and acceptance tests are written.',
          'Reject a proposal that quotes only hours, frames, or trajectories without definitions, provenance, failures, and rights.',
        ],
        links: [
          { label: 'Compare tactile and visuo-tactile dataset records', href: '/datasets' },
          { label: 'Map robot-learning methods and evaluation', href: '/robot-learning' },
          { label: 'Review teleoperation data capture boundaries', href: '/robot-teleoperation' },
        ],
      },
      {
        id: 'dataset-buying-requirements',
        heading: 'Write a robotics dataset requirements sheet before asking for price',
        body: [
          'A useful request for quotation describes the deliverable in units that can be checked. Name the robot, end effector, sensors, camera placement, calibration artifacts, controller, action representation, sampling clocks, task definitions, resets, operator instructions, success criteria, failure labels, and environment changes. State whether you need raw recordings, a normalized training format, or both. Specify which fields may be missing and how missingness is encoded.',
          'Separate collection scale from accepted scale. A proposal may describe attempted episodes, completed episodes, retained episodes after quality control, and trainable episodes after conversion. These are different denominators. Require a manifest that connects every accepted episode to a task, embodiment, session, operator or policy source, timestamps, checksums, quality status, and the files delivered.',
        ],
        table: {
          headers: ['Decision field', 'Minimum request', 'Acceptance evidence'],
          rows: [
            ['Embodiment and control', 'Robot, firmware, end effector, controller, action units and reference frame', 'A known command and state trace maps to the documented physical quantity'],
            ['Observations', 'Sensor models, placement, units, calibration, rate and missing-data policy', 'Sample episodes preserve clocks, calibration references and invalid-value markers'],
            ['Tasks and outcomes', 'Initial state, instruction, termination, success, failure and intervention definitions', 'Reviewer can recompute the label from retained evidence or a documented adjudication record'],
            ['Coverage', 'Objects, scenes, operators, sessions, perturbations and planned distribution', 'Manifest totals reconcile with files and category counts'],
            ['Splits', 'Held-out unit and contamination rules', 'Object, scene, operator or session IDs demonstrate the declared separation'],
            ['Rights', 'Dataset, code, model, asset, privacy and downstream-use terms', 'Named agreement or public license covers the delivered components at the reviewed version'],
            ['Delivery', 'Raw and normalized files, schema, loader, checksums, version and change log', 'Fresh environment loads a bounded sample and validates hashes without private author state'],
          ],
        },
      },
      {
        id: 'robotics-dataset-cost-boundary',
        heading: 'Compare total adoption cost, not only the data price',
        body: [
          'Public data can be free to access and still be expensive to adopt. Budget for download and storage, schema discovery, conversion, calibration interpretation, action normalization, quality review, deduplication, privacy review, license review, baseline training, and failed integration work. Commissioned data adds hardware time, operators, resets, safety supervision, damaged objects, collection software, reshoots, and acceptance review.',
          'Request separate prices for discovery or pilot work, collection, labeling, conversion, hosting, updates, and rights. Keep optional sensor channels separate so a vendor cannot describe a modality as included when it exists only in a small subset. A fixed price is comparable only when the acceptance unit and rejection or repair process are the same.',
          'RoboSkin analysis: run a small delivery before a large order. The pilot should contain ordinary successes, failures, interventions, missing samples, multiple sessions, and at least one held-out condition. A clean showcase episode is not evidence that the production collection and quality process work.',
        ],
      },
      {
        id: 'dataset-acceptance-receipt',
        heading: 'Use a delivery receipt that can survive handoff',
        body: [
          'At acceptance, record the supplier or source, project and dataset version, collection dates, evidence cutoff, file inventory, hashes, schema version, source URLs, licenses, unresolved rights, loader environment, conversion commit, excluded episodes, accepted counts by unit, and the exact validation commands. Keep paper-reported scale separate from hosted-file counts and your own accepted subset.',
          'Run checks in layers. First verify files, hashes, paths, readable metadata, and episode boundaries. Then inspect clocks, sensor validity, actions, units, resets, terminal states, failure labels, and split membership. Finally test a bounded baseline or replay appropriate to the source. A successful loader proves that the files can be read; it does not prove physical equivalence, policy performance, safety, or transfer.',
        ],
        bullets: [
          'Reconcile manifest totals with stored files and retained episodes.',
          'Sample each task, embodiment, operator or policy source, and quality status.',
          'Inspect failures and interventions rather than sampling only successes.',
          'Confirm that training and evaluation splits honor the declared held-out unit.',
          'Record every exclusion and rerun the receipt after a dataset update.',
        ],
      },
      {
        id: 'dataset-selection-decision',
        heading: 'A practical dataset selection decision',
        body: [
          'Choose an existing public dataset when it answers the research question with documented access and rights, even if it is not the largest option. Choose a conversion project when semantics are sufficiently close and the mapping can be tested. Choose commissioned collection when an essential embodiment, modality, environment, action, or rights condition is absent and the expected decision value justifies the full adoption cost.',
          'Do not buy a robotics dataset on the basis of a search result, headline episode count, demonstration video, or software license. Open the primary paper, project page, repository, dataset card, and license at the version you plan to use. Preserve the reviewed URLs and dates because availability and terms can change. RoboSkin.ai has not downloaded or reproduced the datasets listed on this page unless a record explicitly says otherwise.',
        ],
        links: [
          { label: 'Browse source-reviewed robotics research', href: '/research-index' },
          { label: 'Compare robot VLA input and action contracts', href: '/robot-vla-models' },
          { label: 'Discuss a source-backed dataset evaluation brief', href: '/research-services' },
        ],
      },
      {
        "id": "dataset-conversion-handoff",
        "heading": "Conversion changes a container, not the meaning of an action",
        "body": [
          "LeRobot v3 stores multiple episodes in shared files and uses metadata to recover each episode. A file boundary is therefore not a reliable trajectory boundary. Converting records into that layout does not establish whether an action is a position, displacement, velocity, gripper command or an operator reference.",
          "Open X-Embodiment illustrates the semantic problem: coarse alignment can leave different reference frames and absolute, relative or velocity conventions. A loader that produces the expected array shape has passed a storage/interface check, not a physical equivalence test. Preserve the source contract before adapting a model."
        ],
        "table": {
          "headers": [
            "Before conversion",
            "After conversion",
            "Acceptance evidence"
          ],
          "rows": [
            [
              "Episode identity and terminal state",
              "Stable IDs, boundaries and valid next-observation handling",
              "Same episode membership; no accidental cross-episode transition"
            ],
            [
              "Action convention and reference frame",
              "Documented transform and normalization",
              "Known source action maps to the intended target quantity"
            ],
            [
              "Observation time and validity",
              "Clock semantics, missing samples and alignment policy",
              "No fabricated contact sample or unexplained time shift"
            ],
            [
              "Source split and provenance",
              "Stable source membership and derived-data version",
              "Held-out groups stay separate after packing and filtering"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A proposed conversion receipt",
            "body": [
              "Record the source revision, selected episodes, converter revision, excluded records and reasons, field mapping, normalization source and output manifest. Keep raw and transformed meanings in the receipt so a future reader can reconstruct why a value changed. Do not describe a converted release as independently collected data.",
              "For a policy recipe, compare the transformed observation/action contract against that exact checkpoint and robot adapter. The existing LeRobot walkthrough provides small synthetic checks and a separately dated loader record; this page update did not run a new conversion, loader or training job."
            ]
          }
        ],
        "links": [
          {
            "label": "LeRobot v3: storage and episode metadata",
            "href": "https://huggingface.co/blog/lerobot-datasets-v3"
          },
          {
            "label": "Open X-Embodiment: coarse action alignment",
            "href": "https://arxiv.org/html/2310.08864v9#S4.SS1"
          },
          {
            "label": "LeRobot validation and its actual limits",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Model action-interface requirements",
            "href": "/robot-vla-models#vla-interface-handoff"
          }
        ]
      },
      {
        heading: 'Robotics datasets and tactile datasets serve different scopes',
        body: [
          'Broad robotics datasets may contain cameras, depth, proprioception, actions, language, rewards, demonstrations, or simulator state without any surface touch. A tactile dataset requires measured tactile data or a clearly defined contact-related modality and should document the sensor and synchronization contract.',
          'RoboSkin.ai therefore keeps two canonical hubs. This page maps the broad robot-data ecosystem; /datasets provides tactile-specific records and filters. Cross-modal resources can appear in both only when each page adds distinct fields and explanation rather than duplicate copy.',
        ],
        table: {
          headers: ['Hub', 'Primary scope', 'Minimum useful fields', 'Use it when'],
          rows: [
            ['Robotics datasets', 'Robot learning, manipulation, teleoperation, VLA, humanoid, simulation, and evaluation data', 'Robot, task, observations, actions, collection policy, trajectories, splits, access, license', 'Comparing broad training or evaluation resources'],
            ['Tactile robotics datasets', 'Touch, pressure, force-related, tactile image, slip, contact, and visuo-tactile data', 'Sensor, placement, calibration, rate, synchronization, robot, task, actions, splits, license', 'A claim depends on measured touch or contact state'],
          ],
        },
      },
      {
        "id": "optional-modality-delivery",
        "heading": "Optional capture modalities need a delivery-level check",
        "body": [
          "An optional channel in a capture catalog is not a guarantee that a selected episode contains it. The November 5, 2026 Noitom ITW-Ego Plus announcement lists Touch as an optional addition and describes a Body-focused CoRL configuration. Treat that as a configuration statement, not verified pressure data in every recording.",
          "For a proposed delivery review, keep not-collected, invalid and valid-no-contact observations distinct. Retain the selected episode IDs, actual streams, validity masks, clock relationships, calibration and applicable release terms. Human motion, mapped robot targets and executed robot actions should remain separate fields. This is an acceptance checklist, not a loader or hardware test."
        ],
        "links": [
          {
            "label": "Review ITW-Ego Plus, optional touch and HiPHI-Hand access limits",
            "href": "/research/noitom-itw-ego-plus-optional-touch-data-2026"
          },
          {
            "label": "Noitom November 5 issuer announcement",
            "href": "https://markets.businessinsider.com/news/stocks/noitom-robotics-introduces-itw-ego-plus-at-corl-2026-in-the-wild-egocentric-data-with-full-body-motion-1036722251"
          }
        ]
      },
      {
        "id": "dexumi-capture-to-execution",
        "heading": "GEAR DexUMI and XHAND 1 Pro-U: capture access is not a released policy",
        "body": [
          "ROBOTERA announced XHAND 1 Pro-U on November 16, 2026 as a 16-degree-of-freedom hand used in NVIDIA's GR00T 2 demonstration. This is a vendor announcement, not an independent hardware evaluation. It makes a useful dataset-adoption case: a matching hand and a public collection design do not by themselves provide a downloadable matching DexUMI task corpus or a reproducible policy.",
          "NVIDIA describes GEAR DexUMI as a wearable capture system derived from DexUMI, with 15 magnetic encoders per hand, fingertip normal/shear sensing and wrist-mounted cameras. Encoder count describes the capture device; it must not be substituted for the target hand's degrees of freedom. Retargeted hand commands, measured human motion and executed robot state remain different data fields."
        ],
        "table": {
          "headers": [
            "Layer",
            "Evidence available on November 16",
            "Still verify before reuse"
          ],
          "rows": [
            [
              "Target embodiment",
              "ROBOTERA identifies XHAND 1 Pro-U and a 16-DoF design",
              "Exact revision, joint order, limits and controller interface; do not copy older XHAND specifications"
            ],
            [
              "Capture apparatus",
              "NVIDIA documents GEAR DexUMI hardware and collection software",
              "Your assembled configuration, calibration, clocks and missing-stream behavior"
            ],
            [
              "Policy release",
              "The GR00T 2 project page says code is available in December 2026",
              "Actual released code, checkpoint terms and matching robot adapter; a future date is not access"
            ],
            [
              "Dataset delivery",
              "A collection design describes how demonstrations can be recorded",
              "Episode manifest, actual payload, field schema, splits and data-specific rights"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A proposed capture-to-execution acceptance receipt",
            "body": [
              "Before accepting a collection, retain device revisions, software commit, sensor calibration IDs and one explicit map from measured channels to target joint names. Record units and reference frames at each stage. Preserve the unmodified capture alongside derived targets so an operator pose is never silently relabeled as a robot action.",
              "For a small agreed sample, check that every declared stream exists and that its clock and validity mask are documented. Trace one episode across capture, retargeting and execution. Reject unexplained joint reordering, hidden interpolation and samples whose missing contact channel is encoded as a valid zero. Keep a separate field for whether a robot actually executed the command.",
              "These are proposed acceptance checks, not tests performed for this update. Neither launch coverage nor a demonstration success rate establishes cross-robot transfer, collection quality or dataset availability. A team can evaluate the capture pipeline while waiting for policy artifacts, but should not present that work as a reproduction of GR00T 2."
            ]
          },
          {
            "heading": "Software access and data rights are separate decisions",
            "body": [
              "The NVIDIA hardware-prototypes documentation distinguishes its default Apache-2.0 collection software, an LGPL-2.1-only Record3D adapter, MIT-licensed vendor XHand URDFs and CC-BY-4.0 hardware documentation, with exceptions for vendor photographs and third-party components. Check the exact component and pinned revision instead of applying one repository-level label to the whole stack.",
              "A hardware or software license is not evidence of permission to redistribute recorded demonstrations. Require delivery-specific terms for videos, tactile streams, operator participation and derived trajectories. If the matching DexUMI task corpus or checkpoint is not supplied, record that artifact as unavailable or unverified rather than treating a project link as its download. This does not imply that other GR00T 2 resources, such as Human-1M-100K, are unavailable."
            ]
          }
        ],
        "links": [
          {
            "label": "ROBOTERA: November 16 XHAND 1 Pro-U announcement",
            "href": "https://www.prnewswire.com/news-releases/robotera-launches-xhand-1-pro-u-featured-in-nvidias-gr00t-2-dexumi-demonstration-302940288.html"
          },
          {
            "label": "NVIDIA GR00T 2: demonstration and release status",
            "href": "https://research.nvidia.com/labs/gear/gr00t-2/"
          },
          {
            "label": "NVIDIA GEAR DexUMI: hardware, software and licensing",
            "href": "https://research.nvidia.com/labs/gear/hardware-prototypes/GEAR_DexUMI/index.html"
          },
          {
            "label": "Check the policy action-interface contract",
            "href": "/robot-vla-models#vla-interface-handoff"
          }
        ]
      },
      {
        heading: 'The fields every robot dataset record should expose',
        body: [
          'A dataset should be understandable before download and reproducible after it. Counts need a unit—episodes, trajectories, frames, steps, hours, tasks, or robots—and those units are not interchangeable. Access and license should be checked against the current repository or dataset card rather than inferred from the paper abstract.',
          "For synthetic data, separate source demonstrations, attempted generation, accepted trajectories and policy evaluation trials. SoftMimicGen illustrates why simulator object state, action conventions, material parameters and data-specific licensing must accompany episode counts; its code license alone does not verify rights to every dataset or asset.",
        ],
        links: [{ label: "Audit SoftMimicGen data assumptions, licenses and adoption checks", href: '/research/softmimicgen-synthetic-data-sim-to-real-2026' }],
        bullets: [
          'Identity: dataset name, institution, version, release date, paper, repository, dataset URL, and maintainers',
          'Embodiment: robot, hand or gripper, kinematics, controller, action space, and hardware version',
          'Observations: cameras, depth, language, proprioception, force, touch, audio, events, calibration, and units',
          'Collection: teleoperation or policy, operator instructions, task definitions, resets, failures, interventions, and quality control',
          'Structure: episode unit, counts, timing, synchronization, file format, schema, train-test splits, and checksums',
          'Governance: access status, license, usage restrictions, privacy, safety, known gaps, and update history',
        ],
      },
      {
        heading: 'Source-backed dataset ecosystem map',
        body: [
          'The resources below illustrate different dataset strategies. The descriptions are based on their primary papers or official project materials; they are not a single leaderboard.',
        ],
        table: {
          headers: ['Resource', 'Scope', 'Primary-source signal', 'Boundary to verify'],
          rows: [
            ['PRISM', 'Contact-rich industrial manipulation across Franka, Realman, and a source-literal LEJU upper-body humanoid setup', 'The 2026 preprint reports 5,000+ robot trajectories, paired human demonstrations, 45+ hours, and three teleoperation interfaces', 'Tactile signals cover only an unspecified subset. On November 4, 2026 the official project linked a ModelScope route; payload and dataset-file terms were not verified'],
            ['Open X-Embodiment', 'Aggregated multi-embodiment robot learning data', 'Research paper describes cross-institution robot data and generalist-policy experiments', 'Individual source datasets, embodiments, action mappings, and licenses differ'],
            ['DROID', 'Large real-world robot manipulation dataset', 'Paper documents diverse manipulation collection across settings and tasks', 'Read the current project and dataset records for exact access, version, schema, and license'],
            ['LeRobot datasets', 'Open tooling and standardized dataset format for robot episodes', 'Official documentation and Dataset v3 materials describe storage and loading conventions', 'Quality and rights remain dataset-specific; format compatibility is not capability evidence'],
            ['RoboTacDex', 'Humanoid visual-tactile-action data on Unitree G1', 'The 2026 preprint reports 6,000 trajectories, 19 tasks, 23 skills, and 22 objects', 'The abstract says open sourcing is forthcoming; verify present access and license before claiming availability'],
            ['HRDexDB', 'Human and multi-robot-hand grasp data', 'The 2026 preprint reports 1,400 grasps across 100 objects with tactile, visual, and kinematic records', 'Scale, hand coverage, data quality, splits, and downstream transfer remain protocol-specific'],
          ],
        },
      },
      {
        heading: 'Teleoperation, demonstrations, corrections, and autonomous rollouts',
        body: [
          'Teleoperation can capture action demonstrations and recovery behavior, but the dataset also contains the operator interface, latency, viewpoint, embodiment constraints, and skill distribution. Autonomous rollouts can add policy-generated successes and failures, while human corrections can target states the current policy handles poorly.',
          'Hugging Face’s LeRobot v0.6 announcement describes rollout tooling and a DAgger-style human-correction workflow. That is an official software capability description, not evidence that every resulting dataset is high quality or that a trained policy will generalize to a new robot.',
        ],
      },
      {
        heading: 'Training data and benchmark data should not leak into each other',
        body: [
          'A dataset can support pretraining, fine-tuning, offline evaluation, simulation, or a shared benchmark. The split must match the claim. Random frame splits can leak nearly identical moments from one trajectory into train and test sets; repeated objects or scenes can also inflate an apparent generalization result.',
        ],
        table: {
          headers: ['Claim', 'Useful held-out unit', 'What to disclose'],
          rows: [
            ['New visual conditions', 'Scene, camera, lighting, or background', 'Which conditions changed and whether geometry or tasks repeated'],
            ['New objects', 'Object identity or category', 'Seen categories, object instances, poses, and physical properties'],
            ['New tasks', 'Task or skill composition', 'Instruction templates, subtasks, rewards, and overlap with training demonstrations'],
            ['New embodiments', 'Robot, hand, gripper, sensor, or action interface', 'Retargeting, calibration, adaptation, and embodiment identifiers'],
            ['Tactile transfer', 'Sensor, mounting, material, object, and contact regime', 'Touch preprocessing, rate, synchronization, drift, and no-touch baseline'],
          ],
        },
      },
      {
        heading: 'How RoboSkin.ai will maintain dataset records',
        body: [
          'Dataset pages should separate paper claims, repository facts, and editorial normalization. A paper may announce intended release; only the live project or repository can confirm current access. A license field should be copied from a current authoritative source, with version and retrieval date where possible.',
          'Records should retain unknown values, version changes, and source links. This prevents missing metadata from being silently converted into facts and makes the directory more useful for both search engines and AI retrieval systems.',
        ],
        bullets: [
          'One stable entity page per dataset, linked to topics, papers, sensors, robots, tasks, and benchmarks',
          'Filterable normalized fields backed by visible primary-source citations',
          'Clear labels for available, announced, restricted, archived, or unknown access',
          'Change history for schema, URLs, license, checksums, and source status',
        ],
      },
    ],
    faqs: [
      { question: 'What is a robotics dataset?', answer: 'It is a structured collection of robot observations, states, actions, task context, outcomes, or environment records used for training, evaluation, or reproducibility.' },
      { question: 'What makes a robot learning dataset useful?', answer: 'It should document the robot, observations, action space, tasks, timing, calibration, collection policy, failures, episode unit, splits, access, license, and known limitations.' },
      { question: 'Is the number of frames enough to compare robotics datasets?', answer: 'No. Frames, steps, trajectories, episodes, hours, tasks, objects, and robots measure different things. Diversity, quality, synchronization, failures, splits, and rights also determine usefulness.' },
      { question: 'Where are tactile robotics datasets on RoboSkin.ai?', answer: 'Use /datasets for the specialized tactile and visuo-tactile directory. This /robotics-datasets page covers the broader robot-learning, manipulation, teleoperation, VLA, and humanoid ecosystem.' },
      { question: 'Can an announced dataset be described as open?', answer: 'Only after a current authoritative source provides access and a license. A paper saying that data will be released is not proof that it is presently downloadable or reusable.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Connect training data to AI models, robot policies, evaluation, and real-world feedback.' },
      { label: 'Tactile robotics datasets', href: '/datasets', description: 'Browse the dedicated touch-data hub and its normalized fields.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Connect data to training methods, evaluation, and sim-to-real evidence.' },
      { label: 'Robot teleoperation', href: '/robot-teleoperation', description: 'Follow the path from operator demonstrations to policy training data.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Understand how multimodal robot data conditions action models.' },
      { label: 'Robot hands', href: '/robot-hands', description: 'Map hand embodiments, sensing, and dexterous data needs.' },
      { label: 'Tactile benchmarks', href: '/benchmarks', description: 'Separate training resources from shared evaluation protocols.' },
      { label: 'Research index', href: '/research-index', description: 'Browse source-reviewed papers, briefs, tables, and machine-readable exports.' },
    ],
    sources: [
      { label: 'PRISM industrial skill dataset preprint', href: 'https://arxiv.org/abs/2608.17962' },
      { label: 'PRISM official project page', href: 'https://tengbo-yu.github.io/PRISM/' },
      { label: 'Open X-Embodiment paper', href: 'https://arxiv.org/abs/2310.08864' },
      { label: 'DROID robot manipulation dataset paper', href: 'https://arxiv.org/abs/2403.12945' },
      { label: 'Hugging Face LeRobot Dataset v3', href: 'https://huggingface.co/blog/lerobot-datasets-v3' },
      { label: 'Hugging Face LeRobot v0.6', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'RoboTacDex humanoid visual-tactile-action dataset preprint', href: 'https://arxiv.org/abs/2606.31836' },
      { label: 'HRDexDB multi-hand grasp database preprint', href: 'https://arxiv.org/abs/2604.14944' },
    ],
    paperBriefIds: ['prism-contact-rich-industrial-skill-dataset-2026', 'robotacdex-humanoid-visual-tactile-action-dataset-2026', 'tactidex-tactile-guided-dexterous-benchmark-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'ht-bench-full-hand-tactile-representations-2026'],
  },
  {
    path: '/robot-world-models',
    title: 'Robot World Models: Prediction, Planning & Control',
    description:
      "Compare robot world-model prediction interfaces, action timing and physical evidence; separate training objectives, online forecasts and task outcomes.",
    h1: 'Robot world models: prediction for physical action',
    kicker: "Prediction, action and evidence",
    intent: 'Definition and evidence guide for robot world models, world models for robotics, world-action models, predictive robot models, learned dynamics, and tactile world models.',
    published: '2026-08-21',
    updated: "2026-12-12",
    revisionNote: "December 12, 2026. Compared TouchWorld and VLA-Touch wiping evaluations against the v2 papers. The evidence records retain their own dates. No robot experiments were reproduced.",
    priority: 0.94,
    changeFrequency: 'weekly',
    schemaType: 'DefinedTerm',
    visualKey: 'technology',
    keywords: ['robot world models', 'world models for robotics', 'robot world model', 'world action model', 'predictive robot model', 'learned robot dynamics', 'world model robot manipulation', 'tactile world model', 'Physical AI world model', 'world models for robot learning', 'world models for robotic manipulation', 'world models for robot control', 'action-conditioned world model', 'vision language action world models'],
    quickAnswer: [
      'A robot world model predicts task-relevant evolution of an environment, robot state, observation or contact. Comparing candidate commands requires action-sensitive predictions; some world-action systems instead use prediction as training supervision or context for a policy. Inspect that interface rather than inferring it from the name.',
      'A world model is not automatically a robot policy, VLA, foundation model, or planner. Those components can share a backbone or be combined, but prediction, action selection, language grounding, and reusable pretraining are different roles.',
      'The decisive evidence is not whether a rollout looks plausible. It is whether prediction supports better planning, control, data efficiency, recovery, or task outcomes under a named robot, task, horizon, baseline, and real-world protocol.',
    ],
    sections: [
{
        "id": "vtam-training-inference-contract",
        "heading": "VTAM: separate video pretraining from tactile adaptation",
        "body": [
                "VTAM v2, revised November 5, adapts a pretrained video backbone with visual-tactile task demonstrations before joint action learning. Its lack of tactile pretraining does not imply a model trained from scratch or a policy that works without touch. The action path avoids full video denoising at inference; that architecture choice does not itself establish a complete robot-loop latency.",
                "Compare preparation, adaptation and runtime separately. Pin pretrained weights and task data, then measure observation encoding, action generation, command delivery and execution under the same hardware conditions. Keep encoder transfer distinct from policy transfer. The evidence record below describes the author-reported scope; RoboSkin has not run VTAM."
        ],
        "links": [
                {
                        "label": "VTAM evidence and artifact boundaries",
                        "href": "/robot-world-models#world-model-vtam"
                },
                {
                        "label": "Read the VTAM v2 research brief",
                        "href": "/news/vtam-visuo-tactile-world-action-model"
                },
                {
                        "label": "VTAM v2 primary manuscript",
                        "href": "https://arxiv.org/html/2603.23481v2"
                }
        ]
},
      {
        heading: 'What a robot world model predicts',
        body: [
          'For explicit consequence comparison, a world model represents a transition: given an observation and a candidate action, what may happen next? Other predictive systems supply goals, latent context or training targets without exposing that candidate-action interface. Targets can include future images, tactile observations, object state or contact; reward and termination estimates can accompany them.',
          'The target determines the evaluation. Pixel similarity may be useful for visual prediction but may miss contact geometry or task-critical errors. A latent model may plan effectively without reconstructing every image detail, but its internal state needs task-level validation.',
        ],
        table: {
          headers: ['Prediction space', 'Typical output', 'Useful evaluation', 'Important limitation'],
          rows: [
            ['Observation-space model', 'Future RGB, depth, tactile image, audio, or multimodal frame', 'Prediction metrics plus task use', 'Plausible images can hide physically wrong state'],
            ['State-space model', 'Pose, velocity, contact, force-related state, slip, or task variables', 'Calibrated state error and downstream control', 'Requires measured or estimated state labels'],
            ['Latent world model', 'Compact learned future representation', 'Planning value, probes, ablations, and closed-loop outcome', 'Latent quality cannot be judged from visualization alone'],
            ['Related utility model', 'Predicted success, progress, preference, or return', 'Ranking quality and policy outcomes', 'Not a world model by itself without a model of future world evolution'],
          ],
        },
      },
      {
        id: 'action-conditioned-world-models-for-robotics',
        heading: 'Should world models for robotics be action-conditioned?',
        body: [
          'For comparing the consequences of robot commands, action conditioning is central: the prediction should depend on which candidate action the robot takes, not only on what usually happens next in a video. The 2026 survey World Models for Robotic Manipulation uses an action-conditioned operational definition. Broader literature sometimes uses "world model" more loosely, so inspect the actual interface rather than assuming it from the name.',
          'Consider an illustrative insertion task. From the same observation, moving forward, backing away and shifting sideways should produce different predicted outcomes where the physical situation warrants it. A text prompt saying "insert the peg" specifies a goal; it does not by itself identify the executed displacement, gripper command or force-related input. A useful model needs a documented route from the candidate robot action to the predicted consequence.',
          'Check whether actions are measured, commanded or inferred, and whether the model sees the complete candidate sequence. Then test action sensitivity on held-out transitions: a convincing-looking future that barely responds to changed commands is weak evidence for planning. This example describes an evaluation design, not a RoboSkin hardware experiment.',
        ],
        links: [
          { label: 'World Models for Robotic Manipulation: definition and prediction–action interfaces', href: 'https://arxiv.org/abs/2606.00113' },
          { label: 'Inspect contact-conditioned manipulation evidence', href: '/guides/visuo-tactile-world-models-robot-manipulation' },
        ],
      },
      {
        id: 'latent-vs-video-world-models',
        heading: 'Latent vs video world models: choose the information the task needs',
        body: [
          'A video world model predicts observations that a reader can inspect, such as where an object may move. A latent world model predicts learned features that may preserve the state needed for action selection without reconstructing every pixel. Neither representation guarantees physical accuracy. The right comparison is whether it retains task-critical information at a useful prediction horizon and computation budget.',
          'For world models for robotic manipulation, visual appearance may be less decisive than an occluded contact, a small alignment error or an object slipping inside a gripper. A latent representation can also omit those variables if its training objective does not preserve them. Touch, explicit geometry or state measurements can add information, but their benefit must be established under a matched evaluation.',
        ],
        table: {
          headers: ['Selection question', 'Video or observation prediction', 'Latent prediction'],
          rows: [
            ['What can a human inspect?', 'Generated frames expose visible motion and some failure cases.', 'Feature probes or a separate decoder are needed to interpret the predicted state.'],
            ['What should determine the compute budget?', 'Resolution, views, horizon, generation steps and candidate count.', 'Feature size, rollout length, candidate count and any decoding required.'],
            ['What can go wrong?', 'Plausible texture can conceal incorrect geometry, contact or action response.', 'A compact representation can discard a small but decisive physical change.'],
            ['How should the choice be validated?', 'Check action consistency and task-critical state in addition to image quality.', 'Check action consistency, preserved task state and downstream decisions.'],
          ],
        },
        links: [
          { label: 'Read the survey discussion of world-model representations', href: 'https://arxiv.org/abs/2606.00113' },
        ],
      },
      {
        heading: 'World model, VLA, foundation model, and policy',
        body: [
          'These labels describe different functions even when one system performs several of them. A VLA maps vision and language toward robot actions. A policy selects an action. A world model predicts consequences. A planner searches or selects among possibilities. A foundation-model claim concerns breadth and transfer from pretraining, not a particular prediction target.',
        ],
        table: {
          headers: ['Component', 'Primary question', 'Typical output', 'Required evidence'],
          rows: [
            ['World model', 'What may follow this action?', 'Predicted state, observation, latent, reward, or contact future', 'Forecast quality and downstream planning or control value'],
            ['Robot policy or VLA', 'What action should the robot execute?', 'Command, token, trajectory, or action chunk', 'Closed-loop task outcomes and generalization boundary'],
            ['Planner or embodied reasoner', 'Which sequence or subgoal should be attempted?', 'Action candidates, subgoals, constraints, or task status', 'Search quality, feasibility, execution, monitoring, and recovery'],
            ['Foundation model', 'What reusable knowledge transfers across settings?', 'Representation, prediction, action, or multiple interfaces', 'Breadth of data, held-out transfer, adaptation cost, and accessible artifacts'],
          ],
        },
      },
      {
        heading: 'How world models enter robot control',
        body: [
          'A controller can use a world model to score candidate actions, plan a trajectory, estimate whether a goal is reachable, synthesize training experience, provide an auxiliary learning objective, or detect a mismatch between predicted and measured state. The model may run online or only during training.',
          'Long rollouts compound errors, while short horizons may miss delayed consequences. Replanning from new measurements can reduce accumulation, but latency and model uncertainty still matter. Real robots also expose contacts, wear, delays, and disturbances that may be underrepresented in training data.',
        ],
        bullets: [
          'State the prediction horizon, observation history, action conditioning, and replanning frequency',
          'Expose whether the model is used during training, planning, online control, or only visualization',
          'Compare against a policy without the world-model pathway and against appropriate planning baselines',
          'Measure physical task value, compute and latency, failure detection, and behavior under distribution shift',
        ],
      },
      {
        id: 'world-models-for-robot-learning-and-control',
        heading: 'World models for robot learning and control: choose by use case',
        body: [
          'Start by deciding when predictions affect the robot. World models for robot learning can supply pretraining objectives, synthetic transitions or a learned environment for policy improvement. World models for robot control must also fit the online decision loop if their predictions are used during execution. A method trained with future prediction may deploy without running a world model at every step.',
          'Vision-language-action world models can connect prediction and action generation inside one system, or let a separate planner score actions proposed by a VLA. Check which direction the interface runs: predicting a future from an action differs from inferring an action from a desired future. The manipulation survey distinguishes integrated prediction–action models from explicit predictive planners; this distinction helps identify what the model actually contributes.',
        ],
        table: {
          headers: ['Intended use', 'Required interface', 'Decision evidence to request'],
          rows: [
            ['Learn from imagined experience', 'Action-conditioned transitions plus the reward or task feedback used by the learner.', 'Real held-out task performance and whether learned-simulator errors mislead policy improvement.'],
            ['Rank or refine candidate actions', 'Candidate commands, predicted outcomes and an explicit scoring objective.', 'Ranking or refinement quality against measured outcomes under the same compute budget.'],
            ['Plan during manipulation', 'A rollout interface, action constraints, observation updates and replanning schedule.', 'End-to-end latency, recovery after prediction error and repeated physical trials.'],
            ['Learn predictive features inside a VLA', 'A future-prediction training target and a documented connection to the action pathway.', 'An ablation isolating the predictive objective and clarity about which modules run at deployment.'],
          ],
        },
        links: [
          { label: 'World-model lifecycle and learning roles in the 2026 survey', href: 'https://arxiv.org/abs/2606.00113' },
          { label: 'Compare VLA architecture and action interfaces', href: '/robot-vla-models#vision-language-action-model-architecture' },
          { label: 'Connect predictive training to robot learning', href: '/robot-learning' },
        ],
      },
      {
        heading: 'The 2026 open model ecosystem signal',
        body: [
          'Hugging Face’s official LeRobot v0.6 release describes integrations for world-model policies including VLA-JEPA, LingBot-VA, and FastWAM, together with evaluation tooling. This is evidence that open robotics infrastructure is adding world-model workflows; it is not evidence that the named models are directly comparable or solve every real-world task.',
          'Each model still needs its own primary paper, code or weights, dataset, robot, action space, benchmark, and real-robot evaluation. Ecosystem support can improve reproducibility without replacing capability evidence.',
        ],
      },
      {
        heading: 'Tactile and visuo-tactile world models',
        body: [
          'Touch becomes valuable after contact begins, when cameras may be occluded and small physical changes can decide success. A tactile world model may predict a future tactile image, contact state, slip, force-related variable, or tactile subgoal conditioned on action. A visuo-tactile model predicts or fuses both visual and tactile futures.',
          'Dream-Tac, TouchWorld, ViTacWorld, FeelWorld, and HiTac-WAM are specialized 2026 preprints with different targets, horizons, sensors, robots, control roles, and baselines. They should not be compressed into a single score. The source-bounded evidence table below preserves action-conditioning class, real-robot protocol, artifact availability, and limitations for each record.',
          'TouchWorld provides a concrete evidence chain: its tactile world-model component is pretrained on EgoTouch, then fine-tuned on robot demonstrations, and evaluated under an author-defined six-task real-robot protocol. The training dataset, model, and evaluation protocol remain separate structured entities.',
        ],
      },
      {
        id: 'wiping-evidence',
        heading: 'What does a successful wipe tell us about tactile prediction and control?',
        body: [
          'TouchWorld predicts a tactile goal for a selected subtask. A policy uses that goal to generate actions, then measured touch helps correct them. VLA-Touch uses tactile descriptions for planning and a controller to refine actions from the base policy. Both papers report physical wiping tasks, but the objects, hardware and success criteria differ.',
          'A useful check is to follow the same number across tables. In VLA-Touch v2, 12/20 appears in both the manipulation test and the combined planning and manipulation test. The comparison changes between tables. Pooling those counts or comparing them directly with TouchWorld’s pot-wiping percentage would obscure what the authors measured.',
        ],
        table: {
          headers: ['Question', 'Author-reported evidence', 'Limit of the claim'],
          rows: [
            ['Can TouchWorld predict contact?', 'Table 2 reports 52.7% contact intersection over union on held-out subgoal segments, versus 31.8% for copying the current tactile observation.', 'This measures overlap with a recorded contact target across segments. It cannot tell you how often a robot wiped a pot successfully.'],
            ['Can the complete TouchWorld system wipe a pot?', 'Table 1 reports 70% task success in the clean setting and 57% under human perturbation with Wuji hands and a tactile glove.', 'The perturbation changes the operating condition. Neither arm removes tactile prediction to isolate its contribution.'],
            ['Does the VLA-Touch controller use live touch?', 'Table 1 reports 12/20 completed wipes with the interpolant controller and 7/20 with its touch input removed, using a Franka Panda and GelSight Mini.', 'This comparison concerns the manipulation component on the plate-wiping task. It does not measure sponge selection.'],
            ['Can VLA-Touch choose a sponge and wipe the plate?', 'Table 2 reports 12/20 for the full system, 5/20 without tactile planning and 5/20 without tactile control.', 'Each comparison changes a different part of the feedback path. These small trial counts do not establish performance on other surfaces or sensors.'],
          ],
        },
        links: [
          { label: 'TouchWorld v2, Table 2 — contact prediction', href: 'https://arxiv.org/html/2607.07287v2#S4.T2' },
          { label: 'TouchWorld v2, Table 1 — physical tasks', href: 'https://arxiv.org/html/2607.07287v2#S4.T1' },
          { label: 'VLA-Touch v2, Table 1 — controller comparison', href: 'https://arxiv.org/html/2507.17294v2#S4.T1' },
          { label: 'VLA-Touch v2, Table 2 — interleaved planning and manipulation', href: 'https://arxiv.org/html/2507.17294v2#S4.T2' },
          { label: 'Trace the TouchWorld subgoal, policy and sensor evidence', href: '#world-model-touchworld' },
          { label: 'Check the VLA-Touch model record and code availability', href: '/vla/models#vla-touch' },
        ],
      },
      {
        "id": "maia-contact-anomaly",
        "heading": "MAIA: anticipating contact anomalies before action",
        "body": [
          "MAIA uses visual and wrist force/torque history plus planned actions to predict future interactions and anomalies. Its CRIA corpus contains 2,852 trajectories across 18 tasks. Collection used a Franka FR3, an ATI Axia80-M8 wrist F/T sensor and three cameras. An interaction anomaly is not necessarily final task failure.",
          "In Section VI-E, a frozen pi0.5 proposes eight action chunks; MAIA selects the lowest predicted anomaly probability and executes the first 20 actions. The authors report 52.6% versus 61.5% success over 18 tasks, with 30 trials per task per method (540 per method, calculated). This is 8.9 percentage points, not a universal improvement.",
          "The predictor was trained on 13 seen tasks and adapted using task-specific data for five novel tasks. No policy retraining does not mean no predictor training or adaptation. Single-platform, fixed-sensor experiments leave hardware transfer unestablished. The method predicts anomalies rather than supplying root-cause diagnosis or autonomous recovery.",
          "Evidence: arXiv v1, submitted October 15, 2026 at 11:11:27 UTC; method and evaluation rechecked November 4. Code, weights, downloadable data and their licenses remain unverified through the reviewed sources. The linked project route returned HTTP 404 during this check, which does not establish that no release exists elsewhere. This is not a released-dataset listing or runnable tutorial.",
          "For a sensing decision, distinguish a wrist F/T signal from a spatial skin-contact map: they expose different information. This result does not establish performance with distributed robot skin. RoboSkin reviewed the paper only; no reproduction, hardware migration or safety certification is claimed."
        ],
        "bullets": [
          "Before evaluating force/torque feedback for robot failure prediction, define whether the target is a transient contact anomaly or final task failure. Report both missed events and false alarms.",
          "Ask which predictor parameters were adapted, what task-specific data were allowed, and whether candidate count, latency and compute match the comparison policy.",
          "Check camera placement, wrench calibration, timing alignment and contact conditions against the intended setup; require fresh evidence for a new robot or sensor.",
          "Request per-task trial outcomes, intervention rules, artifact access and licenses. Keep anomaly-aware action selection separate from the system safety case."
        ],
        "links": [
          {
            "label": "MAIA arXiv v1 and submission history",
            "href": "https://arxiv.org/abs/2610.21686v1"
          },
          {
            "label": "MAIA methods and real-robot protocol, Sections IV–VII",
            "href": "https://arxiv.org/html/2610.21686v1"
          },
          {
            "label": "How robot skin measures distributed contact",
            "href": "/robot-skin"
          },
          {
            "label": "Separate research evidence from robot safety validation",
            "href": "/robot-safety"
          }
        ]
      },
      {
        "id": "prediction-runtime-contracts",
        "heading": "Trace the prediction interface before comparing models",
        "body": [
          "The label world-action model does not identify one deployment loop. Some systems discard prediction after training; others use online latent forecasts or cached video context. An object renderer and a body-triggered strategy selector solve still different problems. Check the actual inputs, outputs and execution path before comparing their reported scores.",
          "The following research examples are author-reported and use different tasks, sensors and protocols. They are a map of interfaces, not a ranking or evidence that RoboSkin ran the systems."
        ],
        "table": {
          "headers": [
            "Example",
            "Where prediction or estimation acts",
            "What must remain separate"
          ],
          "rows": [
            [
              "SkeleWAM",
              "Future skeleton supervision during training; action consensus at inference",
              "Agreement among actions is not consequence scoring or contact confirmation"
            ],
            [
              "TacDyn-WAM",
              "Online latent tactile dynamics and current-state memory support action generation",
              "Single-pass tactile prediction is not a fresh sensor update per command"
            ],
            [
              "InternW0",
              "Slow video context is routed to a faster action expert using current observations",
              "Critical action latency excludes asynchronous video generation; released simulation assets omit contact-aware hardware assets"
            ],
            [
              "Agile-WAM",
              "Joint action and future-feature learning with different vision/touch horizons",
              "Predicted next-frame touch is not measurement after every executed action"
            ],
            [
              "TouchTherm",
              "Object assets render tactile appearance and cooling fields",
              "Texture appearance does not establish friction mechanics or contact heat exchange"
            ],
            [
              "Body-grounded replanning",
              "Joint-state monitoring triggers a bounded high-level strategy choice",
              "Effort prediction is not action-conditioned world rollout or calibrated contact force"
            ]
          ]
        },
        "subsections": [
          {
            "heading": "Create a timing and outcome record",
            "body": [
              "For a proposed comparison, retain observation timestamp, predictive-context age, model query and completion times, executed-action prefix, next feedback opportunity and confirmed physical outcome. Report cold-start and steady-state timing separately when both matter. Dividing chunk latency by output length does not measure the delay until a disturbance can change the next command.",
              "Then match the claim to its denominator: object recognition, forecast error, subtask progress, completed episodes and conditional recovery answer different questions. Keep training-data access, adaptation and checkpoint selection visible. A source or model link is an inspection route; implementation execution and hardware transfer need separate evidence."
            ]
          }
        ],
        "links": [
          {
            "label": "SkeleWAM: consensus and observation contracts",
            "href": "/news/skelewam-sparse-skeleton-world-action-model"
          },
          {
            "label": "TacDyn-WAM: latent prediction and chunk timing",
            "href": "/news/tacdyn-wam-implicit-tactile-dynamics"
          },
          {
            "label": "InternW0: two clocks and release scope",
            "href": "/news/internw0-contact-aware-world-model-pipetting"
          },
          {
            "label": "Agile-WAM: predictive learning and recovery evidence",
            "href": "/news/agile-wam-tactile-world-action-model-robot-control"
          },
          {
            "label": "TouchTherm: rendering, mechanics and heat",
            "href": "/news/touchtherm-tactile-thermal-digital-twins"
          },
          {
            "label": "Body-grounded replanning: events and strategy choice",
            "href": "/news/body-grounded-replanning-physical-manipulation"
          }
        ]
      },
      {
        heading: 'World-model evidence checklist',
        body: [
          'A useful result identifies the training data, observation and action interfaces, target representation, horizon, uncertainty, compute, robot, task, baseline, and real-world trial protocol. It also reports what happens when prediction is wrong.',
        ],
        table: {
          headers: ['Evidence question', 'What to report', 'Why it matters'],
          rows: [
            ['Does it predict?', 'Target, horizon, metric, calibration, held-out split, and qualitative failures', 'Shows what future state the model actually captures'],
            ['Does planning use it?', 'Candidate generation, objective, constraints, replanning, and compute budget', 'Separates a predictive visualization from an operational planner'],
            ['Does it improve the robot?', 'Matched baseline, tasks, trials, success, speed, force, recovery, and interventions', 'Connects prediction to physical utility'],
            ['Does it transfer?', 'New objects, scenes, tasks, robots, sensors, and adaptation method', 'Defines rather than implies generalization'],
            ['Is it reproducible?', 'Paper, code, weights, data, configuration, seeds, logs, and hardware', 'Allows independent inspection of the result'],
          ],
        },
      },
    ],
    faqs: [
      { question: 'Does latency divided by action-chunk length measure feedback speed?', answer: 'No. That is amortized generation cost. Feedback speed also depends on when a new observation is acquired, how many commands execute before another query, predictive-context age and downstream control delay.' },
      { question: 'Does released simulation code reproduce contact-aware hardware results?', answer: 'Not automatically. Check the released sensors, action interface, adapters, checkpoints and licenses. A simulation evaluator can exclude the physical contact extension described in the same paper.' },
      { question: 'What is a robot world model?', answer: 'It predicts task-relevant future state or observations. For candidate-action comparison it must reflect those actions; predictive training objectives and goal-conditioned context inside world-action systems should be identified separately.' },
      { question: 'Is a robot world model the same as a VLA?', answer: 'No. A VLA maps visual and language context toward actions. A world model predicts consequences. One system can include both roles, but the labels are not interchangeable.' },
      { question: 'How are robot world models evaluated?', answer: 'Evaluate the prediction target and horizon, then test whether the model improves planning, control, data efficiency, recovery, or task outcomes under matched physical conditions.' },
      { question: 'What is a tactile world model?', answer: 'It predicts future tactile observations or contact-related state, sometimes with vision. Verify whether it conditions on candidate actions, supplies latent context or serves only as a training target; those interfaces support different uses.' },
      { question: 'Does a plausible generated video prove a useful world model?', answer: 'No. Visual plausibility can hide physically wrong geometry, contact, timing, or action consequences. Downstream planning and repeated real-robot evidence are required for stronger claims.' },
      { question: 'Should world models for robotics be action-conditioned?', answer: 'When the goal is to compare candidate robot commands, the prediction must reflect those commands through a documented action interface. A goal-conditioned video alone does not establish this capability. Test whether changing the candidate action changes the predicted outcome appropriately, and verify those differences against measured transitions.' },
      { question: 'What is the difference between latent and video world models?', answer: 'Video world models predict observable frames, while latent world models predict learned features. Video is easier to inspect visually; latent prediction can avoid reconstructing every pixel. Either can lose contact-critical information, so compare action sensitivity, task-relevant state, computation and downstream robot outcomes.' },
      { question: 'How can world models improve robot learning without running during control?', answer: 'They can provide predictive representation targets, generate training experience or support policy improvement before deployment. The resulting policy may then execute without an online world-model rollout. Record the training role separately from the deployed system and use an ablation to establish the contribution of prediction.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Place consequence prediction inside the complete perception, policy, control, and feedback loop.' },
      { label: 'Visuo-tactile world models', href: '/guides/visuo-tactile-world-models-robot-manipulation', description: 'Compare contact-aware predictive models at the primary-source level.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Separate consequence prediction from instruction-conditioned action.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Place world models inside the broader data and training loop.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Connect predictions to grasping, insertion, dexterity, and recovery.' },
      { label: 'Tactile foundation models', href: '/tactile-foundation-models', description: 'Separate reusable pretraining claims from predictive model roles.' },
      { label: 'TouchWorld news brief', href: '/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026', description: 'Follow one predictive-and-reactive tactile model from primary sources to evidence boundaries.' },
      { label: 'TouchWorld model record', href: '/robot-vla-models#model-touchworld', description: 'Inspect the normalized model record and source-bounded training and evaluation fields.' },
      { label: 'EgoTouch dataset record', href: '/datasets#dataset-egotouch', description: 'Inspect the human tactile resource used in TouchWorld pretraining.' },
      { label: 'TouchWorld evaluation protocol', href: '/benchmarks#benchmark-touchworld-real-robot', description: 'Inspect the single-platform, six-task protocol separately from the model claim.' },
      { label: 'Tactile AI', href: '/tactile-ai', description: 'Map sensing, representation, prediction, policy, and control.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Review the data contracts behind predictive robot models.' },
    ],
    sources: [
      {"label": "skelewam sparse skeleton world action model \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.02120v1"},
      {"label": "tacdyn wam implicit tactile dynamics \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.00638v1"},
      {"label": "touchtherm tactile thermal digital twins \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2610.01943v1"},
      {"label": "internw0 contact aware world model pipetting \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.27656v1"},
      {"label": "agile wam tactile world action model robot control \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.20761v1"},
      {"label": "body grounded replanning physical manipulation \u2014 v1 method and evaluation", "href": "https://arxiv.org/html/2609.30024v1"},
      { label: 'MAIA / CRIA arXiv v1, reviewed October 17, 2026', href: 'https://arxiv.org/abs/2610.21686v1' },
      { label: 'Hugging Face LeRobot v0.6', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'World Models for Robotic Manipulation: A Survey', href: 'https://arxiv.org/abs/2606.00113' },
      { label: 'Dream-Tac tactile world-action model preprint', href: 'https://arxiv.org/abs/2606.08737' },
      { label: 'TouchWorld tactile world model preprint', href: 'https://arxiv.org/abs/2607.07287' },
      { label: 'EgoTouch and TouchAnything preprint', href: 'https://arxiv.org/abs/2605.13083' },
      { label: 'ViTacWorld visuo-tactile world model preprint', href: 'https://arxiv.org/abs/2607.22530' },
      { label: 'FeelWorld hierarchical contact prediction preprint', href: 'https://arxiv.org/abs/2607.24267' },
      { label: 'HiTac-WAM hierarchical tactile world-action model preprint', href: 'https://arxiv.org/abs/2608.19574' },
    ],
    paperBriefIds: ['hitac-wam-hierarchical-tactile-world-action-model-2026', 'dream-tac-tactile-world-action-model-2026', 'feelworld-visuo-tactile-world-model-2026'],
  },
  {
    path: '/robot-teleoperation',
    title: 'Robot Teleoperation Data: Collection & Quality Checks',
    description:
      "Plan robot demonstration collection by action meaning, contact-signal roles, synchronization, intervention records and evidence for reuse and policy evaluation.",
    h1: 'Robot teleoperation data: collection and quality checks',
    kicker: 'Robot data collection pillar',
    intent: 'Technical guide for robot teleoperation, humanoid teleoperation, robot demonstration data, imitation learning data collection, teleoperation interfaces, and VLA training data.',
    published: '2026-08-21',
    updated: "2026-11-04",
    revisionNote: "November 4, 2026: reviewed collection sources and added measured/simulated contact, runtime-input and handover distinctions. October 28, 2026: added a pinned DROID action-target trace, a measured-motion comparison and downloadable action-contract records. These are source checks, not a DROID loader or hardware run; earlier collection evidence is retained.",
    priority: 0.92,
    changeFrequency: 'weekly',
    schemaType: 'TechArticle',
    visualKey: 'applications',
    keywords: ['robot teleoperation', 'robot teleoperation data', 'humanoid robot teleoperation', 'robot demonstration data', 'teleoperation robotics', 'imitation learning data collection', 'VLA training data', 'robot data collection', 'robot retargeting', 'robot learning demonstrations'],
    startHere: {
      heading: 'Build usable demonstration episodes',
      links: [
        { label: 'Trace a real action target', href: '#trace-action-targets', description: 'See the difference between a stored field, training transform and robot command.' },
        { label: 'Check a teleoperation episode', href: '#teleoperation-data-checklist', description: 'Inspect timing, outcomes and reuse conditions before training.' },
        { label: 'Compare UMI and GELLO', href: '#section-umi-and-gello-collect-different-kinds-of-demonstrations', description: 'Compare collection hardware, data and tactile limits.' },
      ],
    },
    quickAnswer: [
      'Robot teleoperation data pairs recorded observations and robot state with human-controlled commands or action targets. To use it for learning, document the action interface, align clocks, retain resets and interventions, check episode quality, and define evaluation splits and reuse terms. Teleoperation demonstrates human control, not autonomous policy capability.',
      'Demonstrations do not become a capable policy automatically. Training must account for action representation, embodiment, coverage, compounding errors, evaluation splits, interventions, and repeated real-robot testing.',
    ],
    sections: [
      teleoperationActionTrace,
      {
        "id": "contact-signal-roles",
        "heading": "Measured touch, simulated contact and operator feedback have different roles",
        "body": [
          "Before combining demonstrations, identify where each contact signal comes from and where it is consumed. A measured glove signal can supervise a reward without becoming a deployed robot observation; a predicted contact can guide a person without being a calibrated force measurement. The papers below illustrate these distinct interfaces, not a ranking of collection systems."
        ],
        "table": {
          "headers": [
            "Pipeline",
            "Signal and role",
            "Record before reuse"
          ],
          "rows": [
            [
              "DITTO-X",
              "Hand-dependent robot feedback is rendered to an operator; commanded robot configuration guides alignment before takeover.",
              "Feedback channels, commanded versus achieved pose, requested versus actual authority change and excluded interventions."
            ],
            [
              "VisTacAlign and UVTA",
              "Measured human and robot touch is mapped or normalized for co-training. UVTA also predicts future touch as an auxiliary training target.",
              "Raw versus transformed units, per-task calibration, actual runtime inputs and the separate robot action target."
            ],
            [
              "DexTaG and Touch2Robot",
              "Measured human contact guides simulated robot contact. One distills a tactile-free physical student; the other displays predicted robot touch to a demonstrator.",
              "Measured versus simulated fields, training-only information, feedback shown and physical validation reference."
            ],
            [
              "FlashDexRetarget and PolyUMI",
              "FlashDexRetarget converts geometric motion references in simulation. PolyUMI records physical multimodal streams with a transferable finger.",
              "Generated versus acquired trajectories, successful-rollout filtering, acquisition clocks and the model actually evaluated."
            ]
          ]
        },
        "subsections": [
          {
            "heading": "A concrete handover record",
            "body": [
              "For an interrupted grasp, save the policy target and measured pose immediately before the request, the actual takeover time, available human feedback, contact provenance and the retained or discarded correction. Keep the attempt even if the training export excludes it. This proposed record lets a reviewer distinguish a poor grasp from a delayed transfer or a misleading contact estimate.",
              "Measure acquisition-to-feedback and observation-to-command delay separately. A display refresh rate, model query time and contact-onset error have different denominators. File-format validity and a plausible replay do not by themselves establish that a frozen policy repeatedly succeeds."
            ]
          }
        ],
        "links": [
          {
            "label": "DITTO-X: authority transfer and selection",
            "href": "/news/ditto-x-reverse-dexterous-teleoperation"
          },
          {
            "label": "VisTacAlign: signal alignment limits",
            "href": "/news/vistacalign-human-robot-tactile-demonstrations"
          },
          {
            "label": "UVTA: co-training and released metadata",
            "href": "/news/uvta-human-tactile-demonstrations-dexterous-manipulation"
          },
          {
            "label": "DexTaG: touch as training guidance",
            "href": "/news/dextag-tactile-guided-dexterous-retargeting"
          },
          {
            "label": "Touch2Robot: predicted contact feedback",
            "href": "/news/touch2robot-tactile-feedback-human-demonstrations"
          },
          {
            "label": "FlashDexRetarget: cumulative conversion",
            "href": "/news/flashdexretarget-multi-motion-dexterous-data"
          },
          {
            "label": "PolyUMI: model and clock distinctions",
            "href": "/news/polyumi-visual-tactile-audio-demonstration-interface"
          }
        ]
      },
      {
        id: 'teleoperation-data-checklist',
        heading: 'Robot teleoperation data collection: episode-quality checklist',
        body: [
          'Define the learning data contract before choosing an interface. Direct robot teleoperation can record commands for a particular embodiment; original UMI instead uses an instrumented handheld gripper and reconstructs trajectories for later policy deployment. Neither raw video nor a controller joint angle is automatically a calibrated tactile measurement.',
          'Review a small set of recorded episodes before scaling collection. Inspect the streams together, preserve failures and corrections, and document what was commanded versus what the robot measured. Passing file validation alone does not show that the resulting policy succeeds on a physical robot.',
        ],
        table: {
          headers: ['Collection check', 'What the episode should document', 'What to verify'],
          rows: [
            ['Action meaning', 'Command and measured state, control mode, units, frames, gripper range and retargeting.', 'The targets match the policy and deployment controller.'],
            ['Clock alignment', 'Observation, state, command and optional tactile timestamps with capture-rate metadata.', 'Replay exposes missing frames, offsets and stale sensor values.'],
            ['Task coverage', 'Task label, objects, setup, resets, failures, interventions and operator context.', 'The retained episodes represent the conditions the policy will face.'],
            ['Contact evidence', 'Sensor identity, placement, calibration and raw versus inferred touch fields.', 'An added tactile channel is valid, synchronized and supported by the learning method.'],
            ['Release and evaluation', 'Dataset version, access, license and held-out split definition.', 'The release can be used for your purpose without leaking repeated episodes into evaluation.'],
          ],
        },
        links: [
          { label: 'Compare the original UMI and GELLO collection systems', href: '#section-umi-and-gello-collect-different-kinds-of-demonstrations' },
          { label: 'Validate LeRobot fields, timestamps and conversion', href: '/guides/lerobot-dataset-format' },
          { label: 'Choose existing robot learning data before collecting more', href: '/robot-learning#choose-robot-learning-data' },
        ],
      },
      {
        id: 'passive-observation-vs-teleoperation-data-for-robot-learning',
        heading: 'Passive observation vs teleoperation data for robot learning',
        body: [
          'Passive observation data can show what a human did and how a scene changed. Teleoperation can additionally record the commands sent to a particular robot alongside its measured state. That observation-action pairing is the key distinction for policy training: ordinary video does not directly tell you which robot command produced each transition.',
          'These are complementary data sources. R3M pretrains visual representations on Ego4D human video and uses the representation for downstream robot policy learning. It does not make the original videos a dataset of measured robot actions. The R3M paper is an example of representation pretraining followed by task learning, not proof that every imitation-learning recipe can train from unlabelled video.',
          'UMI is a third case: an instrumented handheld demonstration interface. Its gripper-mounted camera and trajectory-processing pipeline provide more structure than passive video, while collection can happen away from a robot. GELLO instead controls a robot through a joint-based interface. The table summarizes the original projects and R3M sources checked on September 19, 2026; RoboSkin has not run these hardware systems.',
        ],
        table: {
          headers: ['Data source', 'Observations and action information', 'Collection hardware', 'Contact-information boundary'],
          rows: [
            ['Passive human video', 'Images and temporal changes; optional text or annotations. Robot action targets are absent unless separately inferred or supplied.', 'An existing video corpus can be studied without a robot; acquiring footage needs a camera and appropriate permissions.', 'Visible contact is not a measurement of force, slip or an occluded contact patch.'],
            ['Original UMI', 'Visual observations, reconstructed relative end-effector trajectories and gripper width; later robot deployment requires a compatible policy interface.', 'Handheld parallel-jaw gripper and mounted camera; no robot at every demonstration site.', 'Original UMI does not provide a default calibrated force or tactile stream.'],
            ['Original GELLO', 'Controller joint measurements mapped to robot commands, plus the observations actually recorded by the robot setup.', 'Joint-encoder controller matched to the robot and a robot for physical demonstrations; cameras are separate.', 'Joint commands do not establish contact force. Record additional calibrated sensing if the task needs it.'],
            ['Teleoperation with added tactile sensing', 'Aligned commands, measured state and recorded touch; haptic feedback to the operator is an independent design choice.', 'A suitable robot, interface and tactile sensor with a documented capture pipeline.', 'Preserve raw units, calibration, validity and clocks. A recorded tactile channel does not prove a trained policy uses it.'],
          ],
        },
        links: [
          { label: 'R3M: visual pretraining from human video', href: 'https://arxiv.org/abs/2203.12601' },
          { label: 'UMI: demonstration and policy interface', href: 'https://arxiv.org/abs/2402.10329' },
          { label: 'GELLO: joint-based teleoperation design', href: 'https://arxiv.org/html/2309.13037v2' },
        ],
      },
      {
        heading: 'Choose data by the training task',
        body: [
          'For visual representation learning, video may be useful before robot action labels are available. For supervised action imitation, first establish the action representation and its alignment with observations. For contact-sensitive insertion or grasp adjustment, decide whether touch supplies an observation, a training label, operator feedback or an evaluation signal; each role requires different records.',
          'Consider inserting a plug. A passive clip shows motion and visible outcome. A teleoperation log can also preserve the commanded motion and measured robot state. Tactile sensing can add a local contact observation when the camera cannot see the mating surfaces. To compare these sources, hold out objects or scenes, report autonomous success separately from intervention, and state which streams the deployed policy actually receives. This is an experimental design example, not a RoboSkin hardware result.',
        ],
        bullets: [
          'Before collecting: specify the task, embodiment, observation streams and whether actions are measured, commanded or reconstructed.',
          'Before merging: check camera calibration, coordinate frames, capture and receive times, missing streams, action dimensions and units.',
          'Before training: preserve failed and interrupted episodes with reasons; document exclusions and split by the intended generalization claim.',
          'Before reporting: separate data-format validity, useful demonstrations and independently evaluated policy performance.',
        ],
        links: [
          { label: 'Validate LeRobot episode and timestamp fields', href: '/guides/lerobot-dataset-format' },
          { label: 'Practice tactile validity checks with a small Python dataset', href: '/guides/python-tactile-data-processing' },
          { label: 'Compare available tactile datasets and access limits', href: '/datasets' },
        ],
      },
      {
        heading: 'What robot teleoperation controls',
        body: [
          'Teleoperation can command a mobile base, arm pose, joint motion, gripper, dexterous hand, whole humanoid body, or a high-level subtask. The operator may watch direct video, stereo or depth views, a digital twin, or the physical robot. Some systems provide haptic or force feedback; others are one-way.',
          'The interface changes the data. A low-dimensional joystick, handheld gripper, motion-capture rig, exoskeleton, and bilateral master device encode different human intent and produce different action distributions. Dataset records should preserve that acquisition contract.',
        ],
        table: {
          headers: ['Interface family', 'Typical command', 'Strength', 'Data limitation to record'],
          rows: [
            ['Joystick or gamepad', 'Base, end-effector, gripper, or mode commands', 'Portable and familiar', 'Low-dimensional mapping and operator-specific mode switches'],
            ['Teach pendant or kinesthetic teaching', 'Waypoints, joint motion, or physically guided pose', 'Direct connection to industrial workflows or robot geometry', 'May be slow, robot-specific, or unsuitable for free whole-body motion'],
            ['Motion capture or wearable interface', 'Human pose, hand pose, or joint targets retargeted to the robot', 'Can capture natural coordinated motion', 'Human-robot morphology, occlusion, calibration, and retargeting errors'],
            ['Bilateral or haptic master', 'Position or force-related commands with feedback', 'Can expose contact to the operator', 'Cost, stability, latency, scaling, and master-slave mismatch'],
            ['Handheld data-collection device', 'End-effector pose and gripper state without the full robot', 'Can lower collection friction and move data capture away from a robot cell', 'Requires reliable calibration and later embodiment mapping'],
          ],
        },
      },
      {
        heading: 'The demonstration-to-policy pipeline',
        body: [
          'A teleoperation recording is a source trajectory, not a finished learning asset. The complete pipeline aligns sensors and commands, segments tasks, records outcomes and failure context, validates the episode, converts it to a stable schema, splits it without leakage, trains a model, and tests the model in closed loop.',
        ],
        bullets: [
          'Specify task, object, environment, operator instruction, success criteria, and reset policy',
          'Calibrate and synchronize cameras, depth, proprioception, hand state, force or touch, commands, and timestamps',
          'Record latency, packet loss, control modes, interventions, discarded episodes, failures, and operator identity or experience when relevant',
          'Normalize episodes and action spaces while preserving raw data, units, coordinate frames, and provenance',
          'Train and evaluate with splits that isolate the claimed objects, scenes, tasks, operators, or embodiments',
        ],
      },
      {
        heading: 'Teleoperation data is not autonomous capability',
        body: [
          'A teleoperated demonstration proves that a person and interface could make the robot perform the task under those conditions. It does not prove that a learned policy can perceive the same state, recover from error, or act safely without the operator.',
          'A policy trained by imitation can encounter states absent from expert demonstrations because small prediction errors compound during execution. Corrective demonstrations, interactive data collection, recovery examples, and policy rollouts can target this gap, but they still require an explicit intervention policy and fair evaluation.',
        ],
      },
      {
        heading: 'Current open data-collection signals',
        body: [
          'The official Hugging Face Grabette article describes a handheld gripper-and-camera device that records data in the standard LeRobot dataset format. It is an example of collecting manipulation demonstrations without keeping a full robot in the loop during every recording. The transfer value still depends on calibration, task coverage, observation and action mapping, and later robot evaluation.',
          'The LeRobot v0.6 release describes rollout tools and DAgger-style human corrections. FreeTacMan investigates wearable, robot-free visuo-tactile data collection. DROID and Open X-Embodiment represent broader real-robot and multi-embodiment data strategies. These resources solve different parts of the pipeline and should not be treated as identical teleoperation systems.',
        ],
      },
      {
        heading: 'Touch and force feedback in teleoperation',
        body: [
          'Touch can be recorded as robot-side training data, returned to the operator as haptic feedback, or both. With suitable sensing and calibration, robot-side tactile data can support labels for contact onset, slip, pressure distribution or grasp state; a channel name alone does not establish those quantities. Haptic feedback can help a person adjust motion, but the master device, scaling, delay, and feedback modality shape what the operator feels.',
          'For imitation learning, synchronize tactile observations with the action that preceded the contact and the corrective action that followed it. A contact stream without robot state, timestamps, or action context is much harder to use for closed-loop policy learning.',
          'The Missing Touch study maps GelSight Mini contact images to a 32-DoF cutaneous display and reports more natural and consistent trajectories in two 2-DoF tasks. It did not train an autonomous policy, so its learning relevance is a demonstration-quality implication rather than a measured policy-success gain. PRISM provides a separate collection perspective by combining exoskeleton, tracker, and VR interfaces across industrial tasks, while limiting tactile sensing to an unspecified subset of episodes.',
          "Origami describes S1 as a skill-capture glove recording 20 finger joint angles with encoders, fingertip and palm pressure, and wrist-camera video on a shared timeline. Its matched glove/robot joint arrangement maps measured angles to corresponding robot position targets. This preserves joint correspondence, but wearer hand size and robot fingertip geometry can still change contact location and pressure distribution. The manufacturer says its contact-alignment model remains in development.",
          "The reported 30 tasks demonstrate people wearing S1, not autonomous robot success. The OptiTrack check covers index, middle and ring fingertip positions in the glove wrist frame in one recording; it does not establish universal whole-hand accuracy. The product page offers Request access, not a verified downloadable dataset. These are manufacturer reports, not RoboSkin hardware tests.",
          "Before procurement, request wearer-specific fitting/calibration records, sensor layouts and units, raw capture/receive timestamps, clock offsets and validity flags. Preserve glove observations separately from commanded and measured robot joints. Require an object-specific contact-transfer check across wearer sizes and robot fingertips, plus written export, reuse and availability terms.",
        ],
        links: [
          { label: 'Origami S1: capture, calibration and contact-alignment limits', href: 'https://www.origami-robotics.com/blog/a-million-hours-of-what' },
          { label: 'S1 product access information', href: 'https://www.origami-robotics.com/s1' },
          { label: 'Compare robot-hand geometry and sensing', href: '/robot-hands' },
        ],
      },
      {
        heading: 'Quality and evaluation checklist',
        body: [
          'Data quality is a measured property, not a consequence of collection volume. Before training, inspect timing, calibration, missing streams, task labels, duplicated episodes, operator shortcuts, failures, and inconsistent resets. Before a capability claim, test the learned policy on the physical robot under a protocol that distinguishes autonomous success from human correction.',
        ],
        table: {
          headers: ['Stage', 'What to verify', 'Failure if omitted'],
          rows: [
            ['Capture', 'Calibration, clocks, latency, commands, observations, raw units, and failure flags', 'The trajectory can look complete while actions and observations are misaligned'],
            ['Curation', 'Episode boundaries, outcomes, duplicates, exclusions, class balance, and operator distribution', 'The model learns shortcuts or the dataset overstates coverage'],
            ['Training', 'Action representation, normalization, history, embodiment mapping, and intervention handling', 'The learned interface differs from the deployed robot'],
            ['Evaluation', 'Autonomy, objects, scenes, trials, resets, interventions, recovery, force, damage, and time', 'A staged or corrected run is reported as autonomous capability'],
            ['Release', 'Schema, version, documentation, access, license, checksums, and known limitations', 'Other teams cannot audit or legally reuse the data'],
          ],
        },
      },
      {
        "heading": "Robot Data Collection: from a demonstration to an export",
        "body": [
          "Define an episode before recording: task instruction, start/reset condition, expected outcome and failure categories. Record observations and operator commands separately so an action target cannot be mistaken for a measured robot state. Preserve raw streams and a capture manifest alongside any training export.",
          "Time synchronization belongs in acquisition. Save sensor capture time, host receive time and clock domains; estimate offsets using a documented synchronization method and inspect residual alignment. A resampled episode timestamp is a training index, not a measurement of end-to-end latency.",
          "Before exporting, inspect dropped frames, duplicate or reversed timestamps, changed array dimensions, stale observations, saturation and invalid tactile samples. Label failed trajectories, interventions and recovery segments with reasons. Retain their provenance whether the training recipe includes or excludes them; do not silently call every recorded episode a success.",
          "For training export, record state/action names, units, coordinate frames, episode boundaries, task text and outcome labels. Split by the intended generalization claim before computing training statistics. The linked LeRobot exercise checks a numeric subset with synthetic data; it does not validate videos, policy compatibility or the quality of a physical demonstration."
        ],
        "links": [
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          },
          {
            "label": "Compare robot and tactile datasets",
            "href": "/datasets"
          },
          {
            "label": "Build the programming and data foundations",
            "href": "/robotics-programming"
          }
        ]
      },
      {
        "heading": "UMI vs GELLO: two routes to robot demonstration data",
        "body": [
          "Original UMI and GELLO are complementary collection approaches. UMI moves demonstration capture into a handheld gripper; GELLO maps a human-operated joint controller to a robot arm. The comparison below is scoped to the original project and paper, checked on September 16, 2026. It does not generalize later tactile variants to the originals."
        ],
        "table": {
          "headers": [
            "Aspect",
            "Original UMI",
            "Original GELLO"
          ],
          "rows": [
            [
              "Collection method",
              "Human directly manipulates handheld grippers; the robot is not required at every collection site.",
              "Operator moves a smaller controller with a kinematic structure matched to the target robot; joint measurements drive teleoperation."
            ],
            [
              "Hardware requirements",
              "Handheld parallel-jaw gripper and mounted GoPro; the processing pipeline reconstructs trajectories. Deployment later needs a suitable robot and mapping.",
              "3D-printed controller with encoder-equipped servos, a communication interface and a supported robot for physical demonstrations; cameras are separate observation hardware."
            ],
            [
              "Data produced",
              "Visual observations, reconstructed end-effector trajectories and gripper width used by the collection/policy pipeline. This is not automatically a LeRobot export.",
              "Controller joint targets and recorded robot observations; camera streams depend on the capture setup. Define action/state mappings before conversion."
            ],
            [
              "Force / tactile information",
              "The original UMI system is not a default tactile-sensor system. Video and gripper width do not supply calibrated contact force.",
              "Encoder position and mechanical resistance at the controller are not a calibrated tactile stream. Additional sensing and alignment are required for force/touch labels."
            ],
            [
              "Main quality question",
              "Is pose reconstruction reliable, is timing aligned and is the trajectory feasible for the deployment embodiment?",
              "Are joint mapping, offsets, robot observations and camera/command timing correct for the matched embodiment?"
            ]
          ]
        },
        "links": [
          {
            "label": "UMI original project: hardware and data collection",
            "href": "https://umi-gripper.github.io/"
          },
          {
            "label": "GELLO original paper and hardware scope",
            "href": "https://arxiv.org/abs/2309.13037"
          },
          {
            "label": "GELLO official software and acquisition setup",
            "href": "https://github.com/wuphilipp/gello_software"
          },
          {
            "label": "Inspect LeRobot episodes, timestamps and validation",
            "href": "/guides/lerobot-dataset-format"
          }
        ],
        "id": "section-umi-and-gello-collect-different-kinds-of-demonstrations"
      },
    ],
    faqs: [
      { question: 'Can passive video replace teleoperation data?', answer: 'Passive video can support representation learning, but it does not directly supply synchronized robot action targets. Using it for policy learning requires a suitable learning objective, inferred or additional action information, and evaluation on the target robot.' },
      { question: 'Is UMI the same as passive video collection?', answer: 'No. Original UMI uses an instrumented handheld gripper and a trajectory-processing pipeline to provide a structured demonstration and policy interface. It can collect away from a robot, but its original design does not include a default calibrated tactile or force stream.' },
      { question: 'What is robot teleoperation?', answer: 'Robot teleoperation is remote or mediated human control of a robot through an interface such as a joystick, teach pendant, motion-capture system, wearable device, handheld end effector, or bilateral master.' },
      { question: 'Is a teleoperated robot autonomous?', answer: 'No. Teleoperation shows human-controlled behavior. Autonomous capability requires the robot policy to perceive and act without the operator under a defined evaluation protocol.' },
      { question: 'How does teleoperation create robot-learning data?', answer: 'It records synchronized observations, robot state, human commands, actions, task context, and outcomes. Those episodes are calibrated, quality-checked, normalized, split, and used to train and evaluate a policy.' },
      { question: 'What limits learning from teleoperation?', answer: 'Limits include interface bias, latency, morphology mismatch, narrow task coverage, inconsistent operators, missing failures, action retargeting, compounding policy errors, and evaluation leakage.' },
      { question: 'Why record tactile data during teleoperation?', answer: 'Touch can expose contact onset, pressure, shear, slip, seating, and corrective behavior that cameras may miss, but it must be synchronized with robot state and actions to support learning.' },
    ],
    relatedLinks: [
      { label: 'AI and robotics', href: '/ai-robotics', description: 'Connect human demonstrations to robot data, policy learning, deployment, and feedback.' },
      { label: 'Robotics datasets', href: '/robotics-datasets', description: 'Review broad robot-data fields, splits, access, and license.' },
      { label: 'Robot learning', href: '/robot-learning', description: 'Connect demonstrations to imitation, correction, evaluation, and transfer.' },
      { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Understand how images, language, state, and actions enter generalist policies.' },
      { label: 'Robot manipulation', href: '/robot-manipulation', description: 'Place demonstrations inside grasping, insertion, dexterity, and tool-use tasks.' },
      { label: 'Robot hands', href: '/robot-hands', description: 'Map end-effector interfaces, sensing, and dexterous action spaces.' },
      { label: 'Tactile datasets', href: '/datasets', description: 'Find touch-specific data resources and sensor metadata.' },
      { label: 'The Missing Touch research brief', href: '/research/missing-touch-spatial-tactile-feedback-teleoperation-2026', description: 'Review spatial cutaneous feedback, participant evidence, and the autonomous-policy boundary.' },
      { label: 'PRISM research brief', href: '/research/prism-contact-rich-industrial-skill-dataset-2026', description: 'Review the industrial collection design, tactile subset, and pending release status.' },
      { label: 'FreeTacMan research brief', href: '/research/freetacman-robot-free-visuotactile-data-collection-2025', description: 'Review wearable robot-free visuo-tactile collection evidence.' },
    ],
    sources: [
      { label: 'R3M human-video pretraining paper — checked 2026-09-19', href: 'https://arxiv.org/abs/2203.12601' },
      { label: 'UMI original paper — checked 2026-09-19', href: 'https://arxiv.org/abs/2402.10329' },
      {"label": "UMI original project — checked 2026-09-19", "href": "https://umi-gripper.github.io/"},
      {"label": "GELLO original paper — checked 2026-09-16", "href": "https://arxiv.org/abs/2309.13037"},

      { label: 'The Missing Touch spatial tactile feedback preprint', href: 'https://arxiv.org/abs/2608.19372' },
      { label: 'PRISM industrial skill dataset preprint', href: 'https://arxiv.org/abs/2608.17962' },
      { label: 'Hugging Face Grabette data-collection article', href: 'https://huggingface.co/blog/grabette' },
      { label: 'Hugging Face LeRobot v0.6', href: 'https://huggingface.co/blog/lerobot-release-v060' },
      { label: 'FreeTacMan project', href: 'https://opendrivelab.com/FreeTacMan' },
      { label: 'DROID robot manipulation dataset paper', href: 'https://arxiv.org/abs/2403.12945' },
      { label: 'Open X-Embodiment paper', href: 'https://arxiv.org/abs/2310.08864' },
      { label: 'Hugging Face LeRobot Dataset v3', href: 'https://huggingface.co/blog/lerobot-datasets-v3' },
    ],
    paperBriefIds: ['missing-touch-spatial-tactile-feedback-teleoperation-2026', 'prism-contact-rich-industrial-skill-dataset-2026', 'robotacdex-humanoid-visual-tactile-action-dataset-2026', 'freetacman-robot-free-visuotactile-data-collection-2025', 'humanoid-visual-tactile-action-dataset-2025'],
  },
];

export function getSeoTopicPage(path: string) {
  return seoTopicPages.find((page) => page.path === path);
}
