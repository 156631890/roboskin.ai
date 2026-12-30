import type { SeoTopicPage } from '@/content/seo-topic-pages';
import guide from '../../public/robotics-procurement.json';

const common = {
  published: guide.reviewed, updated: guide.reviewed, priority: 0.83,
  changeFrequency: 'monthly' as const, schemaType: 'TechArticle' as const,
};
const hardware = { label: 'Humanoid robot prices', href: '/guides/humanoid-robot-price', description: 'Check purchase, subscription and development terms.' };
const providers = { label: 'Physical AI companies', href: '/physical-ai-companies', description: 'Choose a supplier by what the project needs delivered.' };
const forecasts = { label: 'World models vs LLMs', href: '/guides/world-model-vs-llm', description: 'Distinguish a forecast from a plan or a control command.' };
const data = { label: 'Embodied AI data collection', href: '/embodied-ai#procurement', description: 'Price a pilot by the episodes that pass acceptance.' };
const models = { label: 'Robot world models', href: '/robot-world-models', description: 'Check predictive results in robot planning papers.' };
const docs = (items: {name:string;source:string}[]) => Array.from(new Set(items.map(x=>x.source))).map(href=>({
  href, label: items.filter(x=>x.source===href).map(x=>x.name).join(' / ') + ' · primary source',
}));

export const priceGuide: SeoTopicPage = {
  ...common, path: hardware.href, visualKey: 'applications', updated: guide.priceReviewed,
  title: 'Humanoid Robot Prices for Unitree G1, R1, H2 and NEO',
  h1: 'How much does a humanoid robot cost?',
  description: 'Unitree lists the G1 at $13,500 and the H2 at $29,900 before shipping and tax. Compare seven Unitree editions and 1X NEO plans, then export a pilot budget.',
  introduction: 'The Unitree G1 starts at $13,500. Unitree also lists the R1 AIR at $4,900, the R1 at $5,900 and the H2 at $29,900 before shipping and tax. All three EDU editions require a quote. For home use, 1X lists NEO at $499 per month or $20,000 for Early Access ownership.',
  kicker: 'Humanoid robot buying guide',
  revisionNote: 'USD listings checked against manufacturers. Prices can change by region and configuration. RoboSkin does not sell or rent these robots.',
  intent: 'Compare the cost of a humanoid robot by edition, development access and pilot requirements.',
  keywords: ['humanoid robot price','buy a humanoid robot','Unitree G1 EDU price','Unitree R1 price','NEO robot price'],
  quickAnswer: [
    'If the robot must run your own policy, ask for the exact edition and its documented control interface. Price that configuration before choosing a hand or collecting demonstrations.',
    'Treat a deposit, a subscription and a purchase as different commitments. The $200 shown on the 1X order page is a deposit. Do not add it to the full price without checking how it is credited.',
    'For H2, the standard and EDU columns each list 31 joints. Only the EDU column lists secondary development and hand options. The $29,900 standard price leaves those options unpriced.',
  ],
  sections: [
    { id: 'choose-edition', heading: 'Which edition belongs on your shortlist?',
      body: ['A lab that wants to replay finger trajectories and a team that wants a supervised demonstration might both request a G1. Their acceptance tests are different. The lab needs the interface, timestamps and rights to write and read the relevant signals. The demonstration team needs to know which motions arrive ready to run and who must operate them.'],
      table: { headers:['Use case','First question','Evidence to request','Reason to pause'],rows:[
        ['University research','Can our program control the relevant joints?','An API reference for the quoted edition, a sample log and the supported software versions.','The demo uses an EDU build but the quote describes the standard unit.'],
        ['Factory trial','Can it execute the specified handoff in our workcell?','Consecutive cycles with the same bin, load and receiving station. Count interventions and resets.','The proposal only covers the base robot and excludes workcell integration.'],
        ['Home assistance','Which steps require a remote operator?','A task list with assistance conditions, data access settings and cancellation terms.','The seller cannot explain who can view the camera feed during help sessions.'],
      ]},links:[{label:'Compare humanoid manufacturers by model',href:'/humanoid-robot-companies'},{label:'Separate operator input from autonomous operation',href:'/humanoid-robots#model-test'}] },
    { id: 'g1-edu',heading:'Unitree G1 vs G1 EDU for manipulation research',
      body:['The $13,500 G1 has 23 joints. The G1 EDU column lists 23 to 43 joints, secondary development and an optional three-finger hand. The Dex3-1 can itself take optional tactile arrays. Ask for a quote that identifies the arm and hand revision, compute module, control rate, camera stream and any extra license. Check whether finger positions are commanded individually or through preset grasps.',
      'For slip detection, request a trace containing one grasp, a disturbance and the recovery. Ask which values are measured at the fingertips, which are estimated from motor currents and whether they share a clock. If tactile sensing is an add-on, include the mounting hardware, drivers and calibration in the quote.'],
      links:[{label:'Check robot hand selection criteria',href:'/robot-hands'},{label:'Audit ROS 2 sensor timestamps',href:'/guides/ros2-tactile-sensing'}] },
    { id:'subscription',heading:'What does a year of a subscription buy?',
      body:['At the displayed rate, 12 payments of $499 total $5,988 before any other charges. That calculation assumes an unchanged monthly rate for 12 paid months. The Standard and Early Access plans list different benefits. Comparing their cash outlay alone leaves ownership, support and return obligations unresolved.',
      'For a trial, ask when billing begins, whether the plan has a minimum term and what happens to your recordings at cancellation. Record the answers alongside the price and the date of the written offer.'],
      links:[{label:'1X NEO ordering options',href:'https://www.1x.tech/order'},{label:'1X NEO assistance features',href:'https://www.1x.tech/neo'}] },
    {id:'request-quote',heading:'A request you can send to a supplier',
      body:['We plan to run [task] with [objects] at [site]. Please identify the exact robot, hands, sensors, software and development rights you would supply. List unit costs, one-time engineering, freight, taxes, recurring fees and replacement terms separately. State the delivery window, operator requirements and what happens if the trial misses [acceptance criterion].',
      'Attach a short video or dimensioned drawing of the task if you have permission to share it. Ask each vendor to mark anything the customer must supply. Keep a missing answer open until it is confirmed.'],
      links:[{label:'Review a research question before contacting suppliers',href:'#procurement'}]},
  ],
  faqs:[
    {question:'Where can I buy a humanoid robot?',answer:'Start with the manufacturer links in the price table. Confirm the seller, shipping destination, exact revision, return terms and service region before paying. This page provides independent research only.'},
    {question:'How much is a Unitree G1 EDU?',answer:'Unitree lists $13,500 for the standard G1 before shipping and tax. The G1 EDU row says to contact sales. Ask for separate prices for the hand, tactile arrays, compute and software access.'},
    {question:'How much should I allow for a robot hand?',answer:'Ask for the exact hand SKU, quantity, mounting adapter, controller and sensing option. A single-hand price can exclude integration or the second hand. Record a package already included in the base quote only once.'},
    {question:'Can the calculator compare ownership with a subscription?',answer:'It compares cash outlay over the same number of months. Enter the equipment and one-time charges for each option. It excludes resale value, financing, downtime and opportunity cost unless you model them separately.'},
  ],
  relatedLinks:[{label:'Humanoid robots',href:'/humanoid-robots',description:'Assess what the robot actually did in a demonstration.'},providers,data],
  sources:[...docs(guide.prices),{label:'1X · NEO and Expert Mode',href:'https://www.1x.tech/neo'}],
};

export const companyGuide: SeoTopicPage = {
  ...common, path: providers.href, visualKey:'resources',
  title:'Physical AI Companies by Product and Use Case',
  h1:'Physical AI companies by product and use case',
  description:'Compare ten Physical AI companies across robot hardware, policies, data collection and simulation. Check primary sources and draft a supplier shortlist.',
  introduction:'A robotics team may need a complete machine, a policy for an existing arm, training episodes or a simulated workcell. These purchases require different evidence. Start with the part your team cannot supply.',
  kicker:'Physical AI and embodied AI companies',
  revisionNote:'Selection is based on documented work in robotics or simulation. The order reflects product roles. No paid placement, market-share ranking or certification is implied.',
  intent:'Compare public evidence for companies working on Physical AI, including embodied systems and data infrastructure.',
  keywords:['physical ai companies','embodied ai companies','physical ai platform','robotics data collection companies','physical ai startups'],
  quickAnswer:[
    'If the job is moving totes between stations, ask for an integrated workcell test. Start with robot systems such as Digit and its integration software. A policy paper cannot tell you who will maintain the conveyor handoff.',
    'If you already have a robot, use the policy and data groups. Start with your action interface, sensors and rights to use the returned data. An open paper can help frame the task even if you cannot license its model.',
    'If you need virtual scenes or future observations, ask for one exported asset or a pair of predictions. Check that your team can replay them with its tools.',
  ],
  sections:[
    {id:'choose-provider',heading:'Which company should receive the first request?',
      body:['Suppose a gripper drops clear trays during transfer. A video generator might help if the camera loses the tray against a bright background. If the pose is correct until a finger slips, a new rendering may leave the failure untouched. Ask for sensor traces and compare them with the loss of contact before paying for more images.'],
      table:{headers:['What is missing?','First deliverable','What makes it useful?'],rows:[
        ['Physical robot system','Configured pilot with a named operator and integration owner','The task, workcell, tooling and reset procedure match the request.'],
        ['Embodied policy','A callable model or documented route to evaluation','Your observations fit its interface and a command can be decoded into your robot frame.'],
        ['Physical AI training data','A small pilot with accepted and rejected attempts','Timestamps, rights, task distribution and failure labels survive an independent review.'],
        ['World simulation','A scene or action-conditioned trajectory','An engineer can export and measure it against a reference recording.'],
      ]},links:[{label:'Inspect a grasp and slip example',href:'/tactile-ai#model-test'},{label:'Check collection rates per accepted episode',href:data.href}]},
    {id:'shortlist',heading:'How to compare two physical AI platforms without a sales demo',
      body:['Send the same short task description and one reference file to both teams. For a pick-and-place trial, specify the start and goal poses, objects, camera arrangement and what counts as a retry. Ask the supplier to flag each part it could demonstrate today and each part requiring engineering.',
      'Write down what you can reproduce from the response. A recorded demonstration can support a feasibility decision. A repeatable pilot also needs an environment description, a run log and the failed attempts. If a team only provides a research paper, classify its work as a research reference until access and deployment terms are confirmed.'],
      bullets:['Record the exact product or model revision, the deliverable and who owns integration.','Check rights to training data, derived models and retained logs separately.','Normalize one-time engineering, fixed commitments and fees per accepted result.','Use the same failure threshold and count every intervention on both sides.'],
      links:[{label:'Review a real-robot transfer claim',href:'/robot-foundation-models#model-test'},{label:'Distinguish a world generator from a robot policy',href:forecasts.href}]},
    {id:'inclusion',heading:'How this comparison was assembled',body:['Each row has a first-party project, product or technical source. Companies are grouped by the specific example reviewed here. A single company may work in several areas. The table includes research groups within companies and vendors at different stages of availability.',
      'Source descriptions are attributed claims. The questions in the last column are proposed by RoboSkin. For current availability, licensing, prices and private pilots, obtain written confirmation from the provider.']},
  ],
  faqs:[
    {question:'Are Physical AI companies and humanoid robot manufacturers the same?',answer:'Some build humanoids. Others specialize in collecting robot data, developing policies or generating environments. Ask which part of your system the company will deliver.'},
    {question:'Which companies work on embodied AI?',answer:'Physical Intelligence and Google DeepMind describe policies that take robot actions. Figure describes an integrated humanoid model. Each example has a different route to evaluation. Confirm access to the particular artifact before planning a pilot.'},
    {question:'Can RoboSkin procure equipment or provide a deployment team?',answer:'The Research Sprint compares evidence for a defined decision. The buyer arranges any supplier contract, on-site trial and hardware purchase directly.'},
  ],
  relatedLinks:[{label:'Physical AI',href:'/physical-ai',description:'Follow an action from a sensor to the resulting motion.'},hardware,{label:'Humanoid robot companies',href:'/humanoid-robot-companies',description:'Compare hardware-specific records and tactile disclosures.'},data],
  sources:docs(guide.companies),
};

export const worldGuide: SeoTopicPage = {
  ...common,path:forecasts.href,visualKey:'technology',
  title:'World Model vs LLM vs VLA: Examples and Tests',
  h1:'World model vs LLM vs VLA for Physical AI',
  description:'Compare world models, language models and VLA policies on one robot task. Explore Cosmos, Genie, Atlas and V-JEPA 2-AC and see how to test their outputs.',
  introduction:'A world model predicts how an environment might change. A large language model (LLM) can describe a plan. A vision-language-action (VLA) policy can turn observations and instructions into robot actions. A single system can combine all three roles.',
  kicker:'World models in AI',
  revisionNote:'The comparison uses public documentation and research papers. The numerical example is illustrative. No third-party model was run for this guide.',
  intent:'Understand the distinction between forecasting, language reasoning and action generation, then choose a test.',
  keywords:['world models','world model AI','world model vs LLM','world model vs VLA','world model API'],
  quickAnswer:[
    'For a robot pushing a carton, an LLM can propose a sequence of steps. A VLA can output a push. An action-conditioned world model can estimate where the carton would finish under each candidate push.',
    'A generated scene may be useful for perception tests even if it cannot accept a physical action. Check which input can change the result and whether the output uses the units you need.',
    'Use a simple physics equation or the current controller as a baseline. A world model is useful to the planner when its forecasts change the decision in a way you can measure.',
  ],
  sections:[
    {id:'one-task',heading:'Three ways to answer the same robot instruction',body:['Imagine the instruction “move the carton to the blue mark without hitting the rail.” The task sounds simple because the goal is easy to describe. The hard part is picking a motion that works on this surface.'],
      table:{headers:['Role','Input','Output you can inspect','Test to run'],rows:[
        ['LLM for planning','The instruction and a description of the scene','An ordered plan or tool request','Change the destination in the instruction. Check whether the plan respects the rail constraint.'],
        ['World model for prediction','Observed state and two candidate motions','Two future states, videos or latent representations','Keep the scene fixed and change only the motion. Check the predicted ordering against measured outcomes.'],
        ['VLA for acting','Images, instruction and any required robot state','An action token, vector or chunk of commands','Decode into the actual controller frame. Check whether swapping the target changes the command.'],
        ['Controller for execution','Motion targets and measured state','Commands, tracking error and recorded response','Inspect the actual release velocity and timestamp before blaming the prediction.'],
      ]},links:[{label:'OpenVLA project and evaluation details',href:'https://openvla.github.io/'},{label:'Decode a VLA action',href:'/robot-vla-models#openvla-action-decoder'}]},
    {id:'decision-test',heading:'When the more accurate forecast chooses the wrong push',
      body:['In this hypothetical replay, smaller final error is better. Both models score the same two pushes. Forecast A is closer to the measurements on average but reverses their order. Forecast B predicts both errors too high and still picks the better action.'],
      table:{headers:['Final distance from target','Push 1','Push 2','Preferred push'],rows:[
        ['Reference outcome','4 mm','6 mm','1'],
        ['Forecast A','5.5 mm','5 mm','2'],
        ['Forecast B','8 mm','10 mm','1'],
      ]},subsections:[{heading:'Score prediction error and decision cost separately',body:['Forecast A has a mean absolute error of (1.5 + 1) / 2 = 1.25 mm. It chooses push 2, which leaves the part 2 mm farther from the target than push 1. Forecast B has a mean error of 4 mm but no extra distance from its choice.',
      'If the planner rejects pushes predicted to miss by more than 7 mm, Forecast B rejects both candidates. Ranking alone then misses an important failure. Record the rejection rule, abstentions and interventions alongside the error.',
      'For real testing, use comparable initial states and repeated outcomes. A single logged action does not reveal what would have happened under the alternative. Keep predicted and measured results separate.']}],
      links:[{label:'Test model decisions in robot manipulation',href:'/robot-world-models#model-test'},{label:'Calculate sliding distance under constant friction',href:'/guides/robot-physics-models#friction-lab'}]},
    {id:'api',heading:'What should a world model API return?',body:['Before paying for usage, request one complete response and the inputs that produced it. For a scene generator, check geometry, camera coordinates and export rights. For a planner, check action units, horizon, step duration, output uncertainty and how late predictions are handled.'],
      bullets:['Ask whether the API accepts a robot action, a camera path, a text prompt or only an initial image.','Check whether the same seed and model version can be replayed. Preserve failed and rejected generations.','Compare fees per usable sequence. Include filtering, retries, storage and any conversion needed by the downstream simulator.','Request explicit terms for retained inputs, generated assets and downstream model training.'],
      links:[{label:'Compare simulation tools',href:'/guides/robot-physics-models#simulation-software'},{label:'Compare company and product roles',href:providers.href}]},
  ],
  faqs:[
    {question:'What is a world model in AI?',answer:'A world model represents how an environment behaves. It can predict future observations or internal states, sometimes conditioned on actions. The prediction may take the form of a video, a state vector or a latent representation.'},
    {question:'Can an LLM contain a world model?',answer:'A language model can encode relationships and make predictions. To test a world-model claim, specify the state, intervention, prediction horizon and outcome that could contradict the prediction.'},
    {question:'Can a world model replace a physics simulator?',answer:'It depends on the measurement. A generator may produce useful image variations. Contact force, slip timing or force limits require evidence in the relevant units, under the relevant conditions.'},
  ],
  relatedLinks:[models,providers,data],
  sources:[...docs(guide.models),{label:'Ha and Schmidhuber · World Models',href:'https://worldmodels.github.io/'},{label:'OpenVLA · Vision-language-action policy',href:'https://openvla.github.io/'}],
};
