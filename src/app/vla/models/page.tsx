import type { Metadata } from 'next';
import Link from 'next/link';
import VlaAssetLayout from '@/components/VlaAssetLayout';
import VlaComparisonMatrix from '@/components/VlaComparisonMatrix';
import { buildPageMetadata } from '@/lib/seo';
import { sparkCode, vlaCatalog } from '@/lib/vla-catalog';

export const metadata: Metadata = buildPageMetadata('/vla/models');
const sparkRelease = '0cd36312f9c8f153a5bfcd9fa50082ff09987225/pretrain_spark_0';

const readingGuide = {
  "id": "vla-shortlist-record",
  "heading": "Shortlist an executable configuration, not a headline score",
  "body": [
    "Use the filters to find candidates, then read the configuration behind each row. A tactile match may refer to a force/torque adaptation or a modular feedback path rather than the base checkpoint. A parameter count may cover a backbone, action head or complete policy. Neither field establishes that the system fits your sensor, compute or action interface.",
    "On November 4, 2026 we checked first-submission dates for all 19 papers against arXiv. At that time, ForceVLA2 and Vela advertised forthcoming code, VLA-Touch described its modified RDT inference script as forthcoming and the ViTaR page was unavailable. The December 19 release check covers Spark-0 alone."
  ],
  "table": {
    "headers": [
      "Shortlist field",
      "What to record",
      "Reason to defer a comparison"
    ],
    "rows": [
      [
        "Executable artifact",
        "Exact checkpoint, code revision and release completeness",
        "Only a paper, demo or partial component is available"
      ],
      [
        "Observation/action contract",
        "Cameras, touch variant, robot state, normalization and controller interface",
        "The source’s robot adapter is missing or differs from yours"
      ],
      [
        "Adaptation cost",
        "Required data, training procedure and documented execution assumptions",
        "A fine-tuned result is being treated as zero-shot behavior"
      ],
      [
        "Comparable outcome",
        "Task, split, trial unit, assistance and success definition",
        "The same percentage refers to different tasks or evaluation units"
      ],
      [
        "Reuse conditions",
        "Code, weights, data and dependency terms separately",
        "A repository license is being applied to every artifact"
      ]
    ]
  },
  "subsections": [
    {
      "heading": "Read one score before comparing two",
      "body": [
        "The Diffusion Policy abstract reports an average improvement over comparison methods, while other rows show task success or a mean over benchmark suites. An improvement is not itself a success rate. Likewise, the OpenVLA reference result in the OFT paper is a later LIBERO evaluation, not the original real-robot aggregate. Keep the cited experiment attached to the number.",
        "For each candidate, record one supported configuration and one unresolved dependency before ranking suitability. We reviewed documentation and release metadata without installing the models, downloading weights or running inference."
      ]
    }
  ],
  "links": [
    {
      "label": "Diffusion Policy: original metric wording",
      "href": "https://arxiv.org/abs/2303.04137"
    },
    {
      "label": "OpenVLA-OFT: evaluation source",
      "href": "https://arxiv.org/abs/2502.19645"
    },
    {
      "label": "VLA-Touch release scope",
      "href": "https://github.com/jxbi1010/VLA-Touch"
    },
    {
      "label": "Compare tactile integration roles",
      "href": "/robot-vla-models#tactile-vla-integration-index"
    },
    {
      "label": "Plan an evidence review",
      "href": "/research-services"
    }
  ]
};

export default function VlaModelsPage() {
  return <VlaAssetLayout path="/vla/models" eyebrow="Source-linked model matrix" title="VLA model comparison"
    intro="Use this VLA model comparison to shortlist vision-language-action systems by observations, code and weight access, training data and source-specific results. Start with contact feedback when your task depends on touch.">
    <VlaComparisonMatrix entries={vlaCatalog} />
    <section className="pb-10">
      <div className="container-shell">
        <div className="signal-panel p-6 text-sm leading-relaxed text-[#c8d1de]">
          <h2 className="text-xl font-semibold text-white">How to read the VLA model comparison</h2>
          <p className="mt-3">Inclusion: published robot policies that connect visual observations and instructions to action, plus explicitly labeled related planners and policy methods needed to understand the field.
            PaLM-E is a related planner. The original Diffusion Policy is a visuomotor policy. To see how the outputs differ,
            compare <Link href="/guides/world-model-vs-llm" className="text-[#ffd5c5] underline underline-offset-4">a world model, an LLM and a VLA on the same pushing task</Link>.</p>
          <p className="mt-3">Sources: arXiv papers, official project pages and author-linked repositories. Each factual cell links its evidence. Year means first arXiv submission; access describes the source-review date.
            Updates are manual and event-driven: records are revised when a release or correction is checked against primary sources. There is no automatic refresh.</p>
          <p className="mt-3">“Open code” describes a released implementation, not unrestricted weights, data or a fully reproducible deployment. Partial releases and unknown availability have separate filters.
            “not found” records an unresolved field, not a zero value. A tactile checkmark includes documented contact-force sensing and identifies variant-only or modular integration in the row.</p>
          <p className="mt-3">Benchmark scores are examples from different tasks, robots, datasets and metrics, not a shared leaderboard. Parameter counts also differ in whether backbones or whole systems are counted.
            Follow the source before comparing numbers, and use the <Link href="/robot-vla-models#tactile-vla-integration-index" className="text-[#ffd5c5] underline underline-offset-4">existing tactile integration evidence map</Link> for deeper mechanism-level context.</p>
          <p className="mt-3"><Link href="/robot-vla-models#openvla-action-decoder" className="text-[#ffd5c5] underline underline-offset-4">Trace an OpenVLA action without a GPU</Link>. This Python example uses synthetic tokens and a published configuration to show how decoding works.</p>
        </div>
      </div>
    </section>
    <section id="spark-release" className="container-shell scroll-mt-24 pb-10" aria-labelledby="spark-release-heading">
      <div className="signal-panel p-6 md:p-8">
        <p className="text-sm text-soft">Spark-0 release check · December 19, 2026</p>
        <h2 id="spark-release-heading" className="mt-3 text-2xl font-semibold text-white">Why does Spark-0 store 54 values for a 58-dimensional action?</h2>
        <p className="mt-4 leading-relaxed text-soft">The <a className="underline" href={sparkCode}>standalone implementation</a> stores 7 pose values and 20 hand joints per side. Two sides give 2 × (7 + 20) = 54. In the <a className="underline" href={`https://huggingface.co/TianxingChen/Spark-0/blob/${sparkRelease}/config.full.yaml`}>checkpoint configuration</a>, each pose switches from three coordinates and a four-value quaternion to three coordinates and a six-value rotation. The model uses 2 × (9 + 20) = 58 values.</p>
        <p className="mt-4 leading-relaxed text-soft">Check the frame and units before passing an action to a controller. The configuration uses absolute camera-frame poses for state and pose deltas for actions. Its 50-step prediction horizon does not tell you how many steps the controller executes before replanning.</p>
        <p className="mt-4 leading-relaxed text-soft">We followed the <a href="https://xsparkai.com/Spark-0/" className="underline">project page</a> to the code and verified a <a className="underline" href={`https://huggingface.co/TianxingChen/Spark-0/tree/${sparkRelease}/checkpoints`}>step-400000 checkpoint listing</a>. We did not download the weights or run a robot. Check weight and MANO asset terms separately from the repository license.</p>
      </div>
    </section>
    <section id={readingGuide.id} className="pb-14">
      <div className="container-shell">
        <div className="signal-panel p-6 md:p-8">
          <p className="text-sm text-soft">Reading guide reviewed November 4, 2026. Original catalog review dates remain above; no model execution.</p>
          <h2 className="mt-4 text-3xl font-semibold text-white">{readingGuide.heading}</h2>
          {readingGuide.body.map((text) => <p key={text} className="mt-4 leading-relaxed text-soft">{text}</p>)}
          <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={readingGuide.heading}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr>{readingGuide.table.headers.map((text) => <th key={text} scope="col" className="border-b border-white/10 p-4 text-white">{text}</th>)}</tr></thead>
              <tbody>{readingGuide.table.rows.map((row) => <tr key={row[0]}>{row.map((text, index) => index === 0 ? <th key={text} scope="row" className="border-b border-white/10 p-4 align-top text-white">{text}</th> : <td key={text} className="border-b border-white/10 p-4 align-top leading-relaxed text-soft">{text}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {readingGuide.subsections.map((section) => <div key={section.heading} className="mt-6"><h3 className="text-xl font-semibold text-white">{section.heading}</h3>{section.body.map((text) => <p key={text} className="mt-3 leading-relaxed text-soft">{text}</p>)}</div>)}
          <ul className="mt-6 grid gap-3">{readingGuide.links.map((link) => <li key={link.href}><Link href={link.href} className="text-sm font-semibold text-[#ffd5c5] underline underline-offset-4">{link.label}</Link></li>)}</ul>
        </div>
      </div>
    </section>
  </VlaAssetLayout>;
}
