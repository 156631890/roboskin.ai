import Link from 'next/link';
import OpenVlaDecoder from './OpenVlaDecoder';
import trace from '../../public/tutorials/openvla/trace.json';
import type { RobotAiModelEntry } from '@/lib/robot-ai-models';

const openVlaSource = 'https://github.com/openvla/openvla/blob/c8f03f48af692657d3060c19588038c7220e9af9';

const startingPoints = [
  {
    id: 'openvla-7b',
    purpose: 'Explore an open VLA baseline',
    summary: 'OpenVLA maps images and instructions to robot actions. Its official project links model checkpoints and a training codebase; adapting it still requires a compatible robot interface and task data.',
    access: 'Project with code and model links',
    source: 'https://openvla.github.io/',
  },
  {
    id: 'unitacvla',
    purpose: 'Study tactile understanding and prediction',
    summary: 'UniTacVLA connects tactile reasoning and prediction with action correction. The linked repository currently contains a project-page placeholder, so it is a research reference with no runnable release there.',
    access: 'Repository placeholder',
    source: 'https://github.com/ZhangXD-666/UniTacVLA',
  },
  {
    id: 'vla-touch',
    purpose: 'Explore tactile planning and action refinement',
    summary: 'VLA-Touch adds tactile feedback to planning and a controller that refines VLA actions. Its README links code, data and controller checkpoints, but still lists the modified RDT inference script as coming soon.',
    access: 'Partial implementation and resource links',
    source: 'https://github.com/jxbi1010/VLA-Touch',
  },
];

export default function VlaQuickStart({ entries }: { entries: RobotAiModelEntry[] }) {
  return (
    <section id="vla-start" aria-labelledby="vla-start-title" className="scroll-mt-28 pb-14 md:pb-20">
      <div className="container-shell">
        <div className="grid gap-6 lg:grid-cols-[0.48fr_1fr]">
          <div>
            <p className="eyebrow">Start here</p>
            <h2 id="vla-start-title" className="mt-4 text-3xl font-bold text-white md:text-4xl">What is VLA in robotics?</h2>
          </div>
          <div>
            <p className="text-base leading-relaxed text-[#c8d1de]">
              VLA stands for vision-language-action. A VLA model takes a robot&apos;s visual observations and a language instruction
              and produces or conditions actions. The robot executes those actions and observes the result, closing the feedback loop.
            </p>
            <nav aria-label="VLA guide sections" className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[#ffd5c5]">
              <a href="#openvla-action-decoder" className="underline underline-offset-4 hover:text-white">Decode an action without a GPU</a>
              <Link href="/vla/models" className="underline underline-offset-4 hover:text-white">Sortable model comparison</Link>
              <Link href="/vla/timeline" className="underline underline-offset-4 hover:text-white">Model timeline</Link>
              <Link href="/vla/concepts" className="underline underline-offset-4 hover:text-white">VLA, VDA, world models and HFM</Link>
              <a href="#vla-research-update" className="underline underline-offset-4 hover:text-white">Recent papers and visual explanations</a>
              <a href="#first-vla-project" className="underline underline-offset-4 hover:text-white">Choose a first project</a>
              <a href="#vla-starting-points" className="underline underline-offset-4 hover:text-white">Model and code starting points</a>
              <a href="#vla-model-index" className="underline underline-offset-4 hover:text-white">Compare all {entries.length} models</a>
              <a href="#tactile-vla-integration-index" className="underline underline-offset-4 hover:text-white">Compare tactile mechanisms</a>
            </nav>
          </div>
        </div>

        <ol aria-label="How a VLA works" className="mt-7 grid gap-3 md:grid-cols-3">
          {[
            ['01 / Observe', 'Camera images and an instruction describe the scene and task. Some systems also use robot state or touch.'],
            ['02 / Predict an action', 'The policy produces action tokens, continuous commands or action chunks, depending on the model.'],
            ['03 / Execute and observe again', 'A robot controller executes the action. New observations let the system select or refine the next action.'],
          ].map(([label, description]) => (
            <li key={label} className="signal-panel p-5">
              <h3 className="font-mono text-sm font-semibold text-[#ffd5c5]">{label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#c8d1de]">{description}</p>
            </li>
          ))}
        </ol>

        <section id="first-vla-project" aria-labelledby="first-vla-project-title" className="mt-10 scroll-mt-28">
          <h3 id="first-vla-project-title" className="text-2xl font-semibold text-white">Which VLA robotics project can I start without a robot?</h3>
          <p className="mt-3 max-w-4xl leading-relaxed text-soft">
            With a laptop, <a className="text-accent underline" href="#openvla-action-decoder">decode seven example tokens in your browser</a>.
            To run the policy itself, use the simulation setup below.
          </p>
          <h4 className="mt-6 text-xl font-semibold text-white">Run OpenVLA in simulation</h4>
          <p className="mt-3 max-w-4xl leading-relaxed text-soft">
            Start with OpenVLA in LIBERO-Spatial. Follow the authors’{' '}
            <a href="https://github.com/openvla/openvla/tree/c8f03f48af692657d3060c19588038c7220e9af9#libero-simulation-benchmark-evaluations" className="text-accent underline">environment and LIBERO setup</a>,
            then run this shorter check from the repository root. It uses the Spatial checkpoint and the required center crop.
          </p>
          <pre className="mt-4 max-w-full overflow-x-auto rounded-md border border-white/10 bg-black/30 p-4 text-sm leading-relaxed text-[#d8dce4]" tabIndex={0} aria-label="OpenVLA simulation check"><code>{`python experiments/robot/libero/run_libero_eval.py \\
  --model_family openvla \\
  --pretrained_checkpoint openvla/openvla-7b-finetuned-libero-spatial \\
  --task_suite_name libero_spatial \\
  --center_crop True \\
  --num_trials_per_task 1`}</code></pre>
          <p className="mt-3 max-w-4xl leading-relaxed text-soft">
            The <a href="https://github.com/openvla/openvla/blob/c8f03f48af692657d3060c19588038c7220e9af9/experiments/robot/libero/run_libero_eval.py" className="text-accent underline">evaluation script</a>{' '}
            loops over every task in the suite. This command reduces its default of 50 trials to one per task.
            Check that the simulator completes each rollout and writes a log. For a performance estimate, repeat trials and
            record the task, checkpoint, seed, trial count and successes. This simulation cannot establish tactile feedback
            or physical robot performance. RoboSkin checked the source and did not run the model.
          </p>
          <p className="mt-3 text-sm text-soft">
            <Link href="/vla/models#openvla" className="text-accent underline">Check OpenVLA inputs, artifacts and benchmark conditions</Link>
          </p>
          <section id="openvla-action-decoder" aria-labelledby="decoder-heading" className="mt-9 max-w-4xl scroll-mt-28">
            <h4 id="decoder-heading" className="text-xl font-semibold text-white">How does OpenVLA turn a token into a gripper command?</h4>
            <p className="mt-3 leading-relaxed text-soft">
              In LIBERO-Spatial, changing the last token from 31809 to 31808 flips the simulator input from +1 to −1.
              The decoded values, 0.4941 and 0.5020, fall on opposite sides of 0.5. This example uses synthetic tokens and the published
              checkpoint settings. It runs without a GPU, model weights or a robot.
            </p>
            <OpenVlaDecoder />
            <p className="leading-relaxed text-soft">
              Hold the first six tokens at 31872. The <a href={openVlaSource + '/prismatic/extern/hf/modeling_prismatic.py#L496-L536'} className="text-accent underline">OpenVLA decoder</a> uses
              256 bin edges to define 255 centers. It rescales the first six values with each dimension’s 1st and 99th percentiles.
              The seventh skips that step. The <a href={openVlaSource + '/experiments/robot/libero/run_libero_eval.py#L219-L225'} className="text-accent underline">LIBERO evaluation loop</a> then
              applies <a href={openVlaSource + '/experiments/robot/robot_utils.py#L74-L105'} className="text-accent underline">two gripper conversions</a> to produce −sign(2g − 1), where g is the decoded value.
              A different controller can use a different sign convention.
            </p>
            <p className="mt-3 leading-relaxed text-soft">
              <a href="/tutorials/openvla/decode_spatial.py" download className="text-accent underline">Download the Python example</a> and run <code className="break-words">python decode_spatial.py</code> with Python 3.9 or later.
              It downloads only the <a href={trace.source + 'config.json'} className="text-accent underline">configuration</a> and <a href={trace.source + 'dataset_statistics.json'} className="text-accent underline">dataset statistics</a>,
              verifies both files and prints both actions. Compare your output with <a href="/tutorials/openvla/trace.json" className="text-accent underline">RoboSkin’s seven-value traces and file hashes</a>.
            </p>
          </section>
          <h4 className="mt-6 text-xl font-semibold text-white">How would I test whether touch changes the action?</h4>
          <p className="mt-3 max-w-4xl leading-relaxed text-soft">
            VLA-Touch offers a concrete comparison. The authors feed tactile descriptions to the planner and use a
            separate controller to refine the base policy’s actions. Pick one contact task, such as wiping. Keep the
            object, starting pose, instruction and success criterion fixed. Compare the base policy, planner feedback
            only, controller feedback only and both together. Log task completions and where contact was lost.
            This four-way comparison is a proposed experiment. The OpenVLA simulation exercise above measures a different task.
          </p>
          <p className="mt-3 text-sm text-soft">
            <a href="https://github.com/jxbi1010/VLA-Touch" className="text-accent underline">VLA-Touch architecture and released controller resources</a>
            {' · '}<Link href="/robot-world-models#wiping-evidence" className="text-accent underline">Compare two real-robot wiping protocols</Link>
          </p>
        </section>

        <div id="vla-starting-points" className="mt-10 scroll-mt-28">
          <h3 className="text-2xl font-semibold text-white">Model and code starting points</h3>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[#aeb8c7]">
            Choose by the work you want to do. These three examples cover a general VLA baseline and two tactile approaches;
            they are not a performance ranking. UniTacVLA and VLA-Touch repositories rechecked December 19, 2026.
            Checkpoints were not downloaded or run. Detailed evidence retains its own review dates below.
          </p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {startingPoints.map((point) => {
              const model = entries.find((entry) => entry.id === point.id);
              if (!model) throw new Error(`Missing VLA starting point: ${point.id}`);
              return (
                <article key={point.id} className="signal-panel flex min-w-0 flex-col p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#aeb8c7]">{point.purpose}</p>
                  <h4 className="mt-3 text-xl font-semibold text-white">{model.name}</h4>
                  <p className="mt-4 text-sm leading-relaxed text-[#c8d1de]">{point.summary}</p>
                  <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#ffd5c5]">{point.access}</p>
                  <div className="mt-auto flex flex-wrap gap-x-5 gap-y-3 pt-5 text-sm font-semibold text-[#ffd5c5]">
                    <a href={point.source} target="_blank" rel="noreferrer" aria-label={`${model.name} official source`} className="underline underline-offset-4 hover:text-white">Official source ↗</a>
                    <a href={`#vla-model-${point.id}`} className="underline underline-offset-4 hover:text-white">Compare evidence</a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <nav aria-label="Jump to a VLA model" className="mt-7 rounded-md border border-white/10 p-5">
          <p className="text-sm font-semibold text-white">Find a named model</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {entries.map((entry) => (
              <a key={entry.id} href={`#vla-model-${entry.id}`} className="rounded-md border border-white/15 px-3 py-2 text-sm text-[#c8d1de] hover:border-[#ff6b35]/50 hover:text-white">{entry.name}</a>
            ))}
          </div>
        </nav>
        <p className="mt-5 text-sm leading-relaxed text-[#aeb8c7]">
          Comparing broader model families? See the <Link href="/robot-foundation-models" className="font-semibold text-[#ffd5c5] underline underline-offset-4 hover:text-white">Robot AI Model Directory</Link>.
          {' '}For training data, use the <Link href="/robotics-datasets" className="font-semibold text-[#ffd5c5] underline underline-offset-4 hover:text-white">robotics dataset comparison</Link>.
        </p>
      </div>
    </section>
  );
}
