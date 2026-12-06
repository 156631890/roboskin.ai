import type { SeoTopicPage } from '@/content/seo-topic-pages';

const clutterStudy = {
  label: 'Jiang, Dominguez and Seita: clutter, camera occlusion and sensing ablations (Table I and section V-F)',
  href: 'https://arxiv.org/html/2609.24068v2',
};
const regraspStudy = {
  label: 'Calandra et al.: choosing a grasp adjustment from vision and fingertip images',
  href: 'https://arxiv.org/abs/1805.11085v2',
};
const slipStudy = {
  label: 'Dong et al.: measuring incipient slip with GelSlim',
  href: 'https://arxiv.org/abs/1810.13381',
};

export const whenTouchGuide: SeoTopicPage = {
  path: '/guides/when-touch-is-worth-adding-to-vision',
  title: 'When Is It Worth Adding Touch to Robot Vision?',
  h1: 'When is it worth adding touch to robot vision?',
  description: 'Decide when tactile feedback improves a robot grasp. Compare vision-only, wrench and fingertip evidence, then design a matched trial to justify the cost.',
  introduction: 'Add touch when two grasps look alike on camera but need different actions once the fingers make contact. A slipping part may need a regrasp while a stable part can be lifted. If your robot usually misses the part before contact, improve the view first.',
  kicker: 'Robot manipulation guide',
  intent: 'Decide whether an observed handling failure justifies adding tactile feedback to a visual manipulation system.',
  published: '2026-12-07',
  updated: '2026-12-07',
  priority: 0.8,
  changeFrequency: 'monthly',
  schemaType: 'TechArticle',
  visualKey: 'applications',
  keywords: ['tactile feedback for robot vision', 'vision-only grasping', 'visuotactile manipulation', 'robot grasp slip detection'],
  quickAnswer: [
    'Find the first decision that went wrong in a failed episode. Pause the recording just before it. Could an operator identify the target and tell which surfaces were touching using only the camera frames available to the robot?',
    'Name the missing observation. A net load at the wrist may tell you the gripper met resistance. Two different fingertip contact patterns can produce a similar load. Choose the least costly signal that distinguishes the states your next action depends on.',
    'Attach the same fingertips in both trial conditions. Compare a vision baseline with a policy allowed to use the extra signal. Score completed episodes, including retries, delays and damage, on the object types you expect to handle.',
  ],
  sections: [
    {
      id: 'decision-table',
      heading: 'Which failures warrant a tactile trial?',
      body: [
        'Use a failure you can reproduce. The right-hand column gives a proposed test for your cell. The linked studies below the table show the evidence behind the contact examples.',
      ],
      table: {
        headers: ['What you see in the recording', 'First change to test', 'What would justify going further?'],
        rows: [
          ['The gripper approaches the wrong part or closes beside it. Both fingertips are still in free space.', 'Review target tracking, lighting and camera placement. For a transparent part, check its estimated pose before closure.', 'An independent view confirms the approach is correct and the remaining failures start at contact. Jiang et al. describe loss of the target in both camera views.'],
          ['A visible part can be picked and held consistently, with little rework.', 'Keep the visual baseline. Include the awkward objects as a separate test group.', 'Failures on those objects occur often enough to justify a remedy. On the open mat in Jiang et al., vision alone and the best combined policy each succeeded in four of five episodes.'],
          ['The target is in reach, but a finger may be pressing a bin wall or a neighboring part.', 'If an existing wrist load estimate is available, compare it first. Try local fingertip sensing when the location of contact changes the grasp decision.', 'The robot rejects a poor contact before lifting and completes more confined picks. Compare the wrench and fingertip variants in Jiang et al.'],
          ['The initial grasp looks plausible, yet the part shifts or drops as it is lifted.', 'Test a fingertip contact-patch or slip signal, and give the robot a specific choice to continue or regrasp.', 'Independent labels show timely detection, followed by more successful recoveries without excessive false stops. Dong et al. examine slip onset. Calandra et al. test regrasp decisions.'],
          ['A soft part buckles or carries an unacceptable mark despite a successful placement.', 'Define the damage criterion on the actual part. Compare available gripper position or load signals with a contact image in a pilot.', 'Blinded inspection finds fewer damaged pieces at an acceptable completion rate. Treat this as an application-specific test: grasp success in the cited studies cannot establish your material tolerance.'],
        ],
      },
      links: [clutterStudy, regraspStudy, slipStudy],
    },
    {
      id: 'what-the-studies-show',
      heading: 'How much did touch help in published experiments?',
      body: [
        'Jiang and colleagues changed the information available to a learned grasping policy on one LEAP hand. Across five tabletop scenes, the vision baseline finished 14 of 25 episodes successfully. Adding estimated forces and torques alone gave 15 of 25. Adding fingertip sensing elements (taxels) to vision gave 18 of 25. The best policy using all three inputs reached 24 of 25. Every policy also received joint-state information and ran with the same force-responsive low-level controller.',
        'Where the target sat mattered. In the three confined scenes, the best combined policy finished 15 of 15 episodes and vision alone finished 6 of 15. Each scene had five trials per policy, and a successful episode could include several attempts. Those counts support testing a contact-sensitive decision in clutter. They give a poor basis for predicting first-pick yield on another hand or object.',
      ],
      links: [
        clutterStudy,
        { label: 'Read the RoboSkin study brief and episode-level limitations', href: '/news/when-touch-matters-cluttered-dexterous-grasping' },
      ],
      subsections: [
        {
          heading: 'A second grasp gives touch a job',
          body: [
            'Calandra and colleagues equipped a two-finger gripper with GelSight sensors and trained a model on about 6,450 grasp trials. Given the current contact images and a candidate adjustment, it estimated the chance of a successful grasp. The useful question for a new application is whether a different contact pattern would actually change which adjustment the robot chooses. A predictor can score images accurately even when the permitted actions offer no way to recover.',
          ],
          links: [regraspStudy],
        },
        {
          heading: 'An early slip signal still needs time to matter',
          body: [
            'Dong and colleagues used motion within a GelSlim contact patch to detect the onset of local slip. Their method assumes a mostly rigid object, so a deforming surface needs its own validation. A small part of the patch can move while the object still looks stationary to an external camera. For your gripper, measure the interval from the first usable signal to irreversible motion. Compare that interval with acquisition, processing and response time. Count false alarms on stable grasps alongside successful recoveries.',
          ],
          links: [slipStudy],
        },
      ],
    },
    {
      id: 'matched-trial',
      heading: 'How do you run the smallest fair comparison?',
      body: [
        'Choose one failure class, one action the signal can change, and one complete unit of work. For a bin pick, write down what counts as success before collecting results: the requested part ends up in the correct tray, intact, inside the cycle-time budget. Keep a separate first-attempt count if a retry has a cost.',
      ],
      subsections: [
        {
          heading: '1. Match the equipment and the learning budget',
          body: [
            'Keep the sensor mounted for both conditions so that pad friction, compliance and finger width stay the same. Give condition A the existing camera and controller inputs. Condition B receives the same inputs plus the candidate contact signal. With learned policies, train each version on matched demonstrations with the same tuning budget. Blanking one input on a model trained to rely on it can produce an artificial failure. If wrench feedback runs inside the controller, keep it there for both conditions.',
          ],
        },
        {
          heading: '2. Pair the scenes and keep an independent record',
          body: [
            'Define scene blocks by object, layout and expected contact difficulty. Repeat comparable resets for A and B and randomize their order within each block. Reserve separate objects or sessions for evaluation. Record camera time, tactile sample time, decision time, action and final outcome against a common clock. Use independent video or a fixture observation to label slip, drops and damage, so the sensor does not grade its own predictions.',
          ],
        },
        {
          heading: '3. Report the disagreements',
          body: [
            'For each matched pair, tally both succeeded, only vision succeeded, only vision plus touch succeeded, or both failed. Those middle counts show rescues and regressions that the overall success rate hides. Report trials per condition, independent objects and sessions, and the spread across blocks. Mark a missing signal, a human rescue or a timeout explicitly. Check whether the improvement survives a new session and whether it costs extra time, retries or damaged parts.',
          ],
        },
      ],
      links: [
        { label: 'Download a blank sensor acceptance record (CSV)', href: '/tutorials/tactile-selection/acceptance-record.csv', download: true },
        { label: 'Choose slip labels and evaluate grasp recovery', href: '/guides/slip-detection-robot-hand' },
      ],
    },
    {
      id: 'cost-and-decision',
      heading: 'When does the improvement pay for the sensor?',
      body: [
        'Use the frequency of the problem in normal work. As an illustrative calculation, a cell handles 6,000 eligible picks per month. A repeatable four-percentage-point reduction in failures would avoid 240 failures. At $3 of avoidable rework per failure, the gross saving would be $720 per month. If only one tenth of the picks encounter the tested condition, the same effect there yields $72 per month across the cell. These figures are an example you can replace with your own counts.',
        'Compare the saving with installation and integration spread over the expected service life, replacement pads, recalibration, downtime and any slower cycles. Use a conservative improvement from held-out runs. Keep vision if it meets acceptance targets or the savings cannot cover those costs. An inconclusive pilot points to a more specific next test, such as checking late slip detections separately from poor initial contacts.',
      ],
    },
    {
      id: 'research-sprint',
      heading: 'Would a Research Sprint help with this decision?',
      body: [
        'If choosing which signal to pilot depends on comparing scattered papers, a RoboSkin Research Sprint can turn one question into a source-backed brief. Send the failing task, the current camera and gripper, and the decision you need to make. The free landscape sample shows how the comparison tables and source register are organized. Your own matched trials establish performance on the installed system.',
      ],
      links: [
        { label: 'Download the free Research Sprint sample report (PDF)', href: '/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf', download: true },
        { label: 'Ask about a Research Sprint for this decision', href: '/research-services#inquiry' },
      ],
    },
  ],
  faqs: [
    {
      question: 'Will touch help a robot find a transparent object?',
      answer: 'First check whether the predicted grasp pose is correct before contact. A fingertip sensor provides local information once it meets a surface. If the robot closes in free space, revise the visual setup. If it reaches the object reliably and then loses it, test touch on that later failure.',
    },
    {
      question: 'Is a wrist force/torque sensor enough for this task?',
      answer: 'A wrist measurement can be sufficient when the useful decision depends on total load or resistance. If the same wrist load can accompany a secure grip and an edge contact, test a local fingertip signal. Compare camera plus wrist feedback against camera plus wrist and fingertip feedback on the same task.',
      sources: [clutterStudy],
    },
  ],
  relatedLinks: [
    { label: 'Compare GelSight Mini and original DIGIT', href: '/guides/gelsight-vs-digit', description: 'Check mounting, usable contact area and matched evaluation for two optical sensors.' },
    { label: 'Choose a tactile sensor for a defined task', href: '/guides/how-to-choose-a-tactile-sensor', description: 'Turn a failed handling step into requirements for coverage, timing and validation.' },
    { label: 'Browse tactile manipulation datasets', href: '/datasets', description: 'Check which public recordings include aligned vision, touch and actions before training a baseline.' },
  ],
  sources: [clutterStudy, regraspStudy, slipStudy],
};
