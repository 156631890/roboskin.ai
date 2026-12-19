import type { SeoTopicPage } from '@/content/seo-topic-pages';
import { slide } from '@/lib/sliding-model.mjs';

const friction = { label: 'OpenStax · University Physics, kinetic friction', href: 'https://openstax.org/books/university-physics-volume-1/pages/6-2-friction' };
const motion = { label: 'OpenStax · Motion under constant acceleration', href: 'https://openstax.org/books/university-physics-volume-1/pages/3-4-motion-with-constant-acceleration' };
const solver = { label: 'MuJoCo documentation · Contact dynamics and numerical integration', href: 'https://mujoco.readthedocs.io/en/stable/computation/index.html' };
const soft = { label: 'MuJoCo documentation · Soft contact model', href: 'https://mujoco.readthedocs.io/en/stable/modeling.html' };
const predictor = { label: 'Assran et al. · V-JEPA 2 and the action-conditioned V-JEPA 2-AC', href: 'https://arxiv.org/abs/2506.09985' };
const gazebo = { label: 'Gazebo · Message exchange with ROS 2', href: 'https://gazebosim.org/docs/latest/ros2_integration/' };
const webots = { label: 'Cyberbotics · Webots simulator, sensors and controllers', href: 'https://cyberbotics.com/' };
const isaac = { label: 'NVIDIA Isaac Sim · Replicator tutorials', href: 'https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/index.html' };
const transfer = { label: 'Tobin et al. · Domain randomization for object localization', href: 'https://arxiv.org/abs/1703.06907' };

export const robotPhysicsGuide: SeoTopicPage = {
  path: '/guides/robot-physics-models',
  title: 'Robot Physics Models and Simulation Software',
  description: 'Choose robotics simulation software for contact, ROS 2 or camera tests. Change friction and time step in a sliding-block model and download the results.',
  introduction: 'A robot physics model predicts how forces and motion change a scene. When a pushed part travels too far, three explanations can look identical on video. The release speed may be wrong, the surface may be different, or the simulator may be taking steps that are too large.',
  h1: 'Robot physics models for contact and motion',
  kicker: 'Robotics simulation',
  intent: 'Choose a model for a contact task and separate numerical error from physical model mismatch.',
  published: '2026-12-19', updated: '2026-12-19', priority: 0.83, changeFrequency: 'monthly',
  schemaType: 'TechArticle', visualKey: 'technology',
  revisionNote: 'The worked example uses a one-dimensional calculation. No physics engine or physical robot was used to obtain these numbers.',
  keywords: ['robot physics models', 'robotics simulation', 'robot contact dynamics', 'simulation time step', 'robot world model'],
  quickAnswer: [
    'Use an equation when the assumptions fit a simple motion and you need a reference value. For a freely sliding block, initial speed and kinetic friction are enough to predict stopping distance on a level table.',
    'Use a physics engine when changing geometry, multiple contacts or constraints determine motion. Check how much the answer changes when you reduce the time step before you adjust the material parameters.',
    'Use a learned world model when observations and action histories carry information that is difficult to model explicitly. Validate it on withheld trajectories and check whether its predictions actually change a decision.',
  ],
  sections: [
    {
      id: 'choose-a-model', heading: 'Which model answers your question?',
      body: ['Consider a robot pushing a carton into a marked area. The camera sees the lid, the robot has a command history and a finger sensor can register release. The right starting point depends on which unknown would change your next decision.'],
      table: { headers: ['Approach', 'Question about the carton', 'Inputs to check', 'First test'], rows: [
        ['Analytical mechanics', 'How far does it travel after release?', 'Measured release speed, level surface, kinetic friction', 'Compare distance against the square of release speed.'],
        ['Rigid-body simulation', 'Will a corner rotate into the guide rail?', 'Shape, mass distribution, contact parameters and solver settings', 'Repeat with smaller time steps and compare first contact and final angle.'],
        ['Compliant contact model', 'How much does the finger pad compress?', 'Load and deformation data for the pad', 'Check unloading as well as loading against held-out measurements.'],
        ['Learned world model', 'Which candidate push is likely to finish inside the mark?', 'Past observations, candidate actions and prediction horizon', 'Compare the ranking of pushes with matched outcomes on new cartons.'],
        ['Hybrid model', 'Does a learned correction improve a simulator across surfaces?', 'Base simulation and residuals from measured trajectories', 'Evaluate the base and corrected model separately with a held-out material.'],
      ] },
      links: [soft, predictor, { label: 'See what robot world models predict', href: '/robot-world-models' }],
    },
    {
      id: 'sliding-assumptions', heading: 'A reference solution for a part sliding after release',
      body: [
        'The pusher has already let go. Treat the part as a block moving in one direction on a flat, horizontal surface. Ignore rotation, air resistance and changes in friction. Assume the normal load equals the weight. Kinetic friction has magnitude μₖmg, so the deceleration magnitude is μₖg. Mass cancels in this idealized case.',
        'For positive release speed v₀ and positive kinetic friction coefficient μₖ, time to rest is v₀ / (μₖg). Travel to rest is v₀² / (2μₖg). The lab uses g = 9.81 m/s², seconds for integration and millimetres for distance.',
        'For v₀ = 0.40 m/s and μₖ = 0.20, the block stops after about 204 ms and travels 40.77 mm. Doubling speed to 0.80 m/s quadruples travel to 163.10 mm. Doubling friction instead halves travel to 20.39 mm. That different sensitivity makes release speed a useful first measurement.',
      ], links: [friction, motion],
    },
    {
      id: 'time-step', heading: 'How a time step can masquerade as friction',
      body: [
        'At each step of duration h, calculate v_next = max(0, v_now − μₖgh). Then calculate x_next = x_now + h × v_next. This velocity-first update uses the lower speed for the whole interval. When the part stops between samples, it discards the travel during the final fraction of a step.',
        'The table holds the initial conditions fixed at 0.40 m/s and 0.20. It uses the same calculation as the interactive example. The difference is measured against the equation, with each column rounded independently.',
      ],
      table: { headers: ['Time step', 'First zero-speed sample', 'Grid distance', 'Shortfall'], rows: [40,20,10,1].map(step => {
        const result = slide(0.4, 0.2, step);
        return [step + ' ms', result.rows.at(-1)!.ms + ' ms', result.numerical.toFixed(2) + ' mm', result.error.toFixed(2) + ' mm'];
      }) },
      subsections: [{
        heading: 'Why fitting a coefficient too soon can mislead',
        body: ['Suppose the 40 ms result of 32.912 mm were mistaken for a physical observation. Substituting that distance in μₖ = v₀² / (2gd) gives about 0.248. The input coefficient was 0.20. An entirely numerical effect would look like roughly 24% more friction.',
          'The CSV contains the selected grid only. Read t_ms as elapsed time from release. Compare analytical_mm and grid_mm at the same time, then repeat with a smaller step. If the grid records zero travel for a moving block, the entire slide fitted inside the first step.'],
        links: [solver],
      }],
    },
    {
      id: 'contact-data', heading: 'What should a physical validation trace contain?',
      body: ['Start with one recorded run. Find the last frame in which the pusher is plausibly in contact and the first frame with a visible gap. Keep the interval if the exact release time is unknown. A finger sensor may tighten that interval if its clock and threshold are documented.'],
      table: { headers: ['Record', 'Keep with it', 'Mismatch to investigate'], rows: [
        ['Release event', 'Sensor clock, offset estimate and threshold', 'A detector delay shifts every post-release sample.'],
        ['Object motion', 'Position units, camera calibration and frame timestamps', 'A rotating corner can travel farther than the centre of mass.'],
        ['Initial speed', 'Time window used for the estimate', 'Including frames while the pusher still drives the object changes the estimate.'],
        ['Rest position', 'Velocity threshold and minimum dwell time', 'Brief pauses can be mistaken for the end of motion.'],
        ['Held-out conditions', 'Surface, object, direction and repeated trial IDs', 'A coefficient fitted to a single run may fail on another material.'],
      ] },
      links: [{ label: 'Audit clocks and timestamps in ROS 2', href: '/guides/ros2-tactile-sensing' }, { label: 'Plan a manipulation test', href: '/robot-manipulation#model-test' }],
    },
    {
      id: 'simulation-software', heading: 'Which robotics simulation software fits the test?',
      body: [
        'Choose the measurement first. For the carton example, a contact solver can help explain the final slide. A camera simulator can help explain a bad release estimate. Either tool can produce a convincing video while leaving the other question open.',
        'These are starting points drawn from the project documentation. They have overlapping features. RoboSkin has not benchmarked these packages against one another.',
      ],
      table: { headers: ['Tool to consider', 'Question to answer', 'Smallest useful trial', 'What remains unknown'], rows: [
        ['MuJoCo', 'How sensitive is the slide to the contact model?', 'Use a level surface and a known initial velocity. Halve the time step and compare stopping distance before fitting friction.', 'Whether the chosen contact parameters match your particular pad and surface.'],
        ['Gazebo with ROS 2', 'Will the controller receive the signals it expects?', 'Check that ros_gz_bridge supports the message type. Record one command and the returning joint states with their timestamps and frame names.', 'Whether the real driver and sensors have the same delay.'],
        ['Webots', 'Does the controller respond to the right sensor?', 'Place a target at a known distance, change one sensor reading and log the first motor command that changes.', 'How real actuator limits and noise affect that response.'],
        ['NVIDIA Isaac Sim with Replicator', 'Will camera placement bias the release estimate?', 'Keep the carton trajectory fixed. Render two camera poses with the same labels and compare the estimated release frames.', 'Whether the images reproduce the lighting and blur at the actual workcell.'],
      ] },
      subsections: [{
        heading: 'What to request before choosing a simulator',
        body: ['Give each team the same starting pose, units, input trace and tolerance. Request the scene file, software version, solver settings and timestamped output in return. A colleague should be able to change one parameter and reproduce the new result. If two runs disagree, align the clocks and coordinate frames before comparing the engines.'],
      }],
      links: [solver, gazebo, webots, isaac, { label: 'Check evidence before comparing robotics benchmarks', href: '/benchmarks#model-test' }],
    },
    {
      id: 'simulation-transfer', heading: 'When is a better simulator worth the effort?',
      body: [
        'Choose the tolerance from the task before fitting the model. For a hypothetical placement window of ±3 mm, the 40 ms example already consumes more than the entire error allowance. The 10 ms update falls within that allowance against the equation. Real surfaces, release timing and perception errors still need their own checks.',
        'A carton that yaws at release violates the translation-only assumption. A pad that springs back may still transfer energy while the gap opens. Record orientation or pad deformation and change the physical model before adding more training examples.',
        'If image appearance changes across workcells, randomized rendering can be a useful experiment. Tobin and colleagues studied transfer for visual localization. For a friction claim, vary surface and load separately and measure motion after release. An image-only evaluation cannot establish that transfer.',
      ], links: [transfer, { label: 'Separate simulated and physical transfer in embodied AI', href: '/embodied-ai#model-test' }],
    },
  ],
  faqs: [
    { question: 'How does a physics model differ from a robot world model?', answer: 'A physics model specifies how a system evolves through equations and constraints. A world model predicts future states or observations and may use physics, learned dynamics or both. A policy makes the separate decision of which action to take.' },
    { question: 'Does this reproduce a MuJoCo or Isaac Sim run?', answer: 'No. The lab implements one transparent sliding calculation in the browser. It has no collision solver, motor model, deformation or static friction phase.' },
    { question: 'Why does the grid predict a shorter distance?', answer: 'It uses the end speed over each interval of a slowing motion. That underestimates travel, especially when a single interval covers the entire slide. Other integration schemes can behave differently.' },
    { question: 'Can I estimate friction from an observed stop?', answer: 'Only under the stated assumptions and with speed and distance measured from the same release event. Test the estimate against another initial speed. A continuing push, rotation or changing surface can invalidate it.' },
  ],
  relatedLinks: [
    { label: 'Physical AI', href: '/physical-ai', description: 'Locate the model within a real sensing and control loop.' },
    { label: 'Embodied AI', href: '/embodied-ai', description: 'Identify what changes when the body or environment changes.' },
    { label: 'Robot world models', href: '/robot-world-models', description: 'Compare predictions and the decisions that use them.' },
    { label: 'Robot VLA models', href: '/robot-vla-models', description: 'Check how a selected action becomes a robot command.' },
  ],
  sources: [friction, motion, solver, soft, predictor, transfer, gazebo, webots, isaac],
};
