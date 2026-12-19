import Link from 'next/link';
import examples from '../../public/model-evaluation.json';
import sample from '@/content/sample-report-2026.json';
import { site } from '@/content/site';

export function modelTest(path: string) {
  return examples.entries.find(item => item.url === site.url + path + '#model-test');
}

export function ModelRoutes() {
  const routes = [
    ['/physical-ai-companies', 'Physical AI companies', 'Who supplies a system, policy, data or simulation?'],
    ['/guides/world-model-vs-llm', 'World model vs LLM', 'Do you need a forecast, a plan or an action?'],
    ['/embodied-ai', 'Embodied AI', 'What changes when the robot body changes?'],
    ['/guides/robot-physics-models', 'Physics models', 'How far will a part slide after release?'],
    ['/robot-world-models', 'World models', 'Which action leads to a better outcome?'],
    ['/robot-vla-models', 'VLA models', 'How does an instruction become a command?'],
  ];
  return <nav className="signal-panel p-5" aria-label="Choose a robotics question">
    <h2 className="text-lg font-semibold text-white">Which question are you trying to answer?</h2>
    <ul className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
      {routes.map(([path, label, prompt]) => <li className="border-t border-white/15 pt-3" key={path}>
        <Link className="font-semibold text-accent underline underline-offset-4" href={path}>{label}</Link>
        <p className="mt-1 text-sm text-soft">{prompt}</p>
      </li>)}
    </ul>
  </nav>;
}

export default function ModelTest({ path }: { path: string }) {
  const item = modelTest(path);
  if (!item) return null;
  return <section id="model-test" aria-labelledby="model-test-title" className="container-shell scroll-mt-24 py-12">
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <p className="eyebrow">Worked example / {item.topic}</p>
        <h2 id="model-test-title" className="mt-3 max-w-3xl text-3xl font-semibold text-white">{item.heading}</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-soft">{item.example}</p>
        <dl className="mt-5 border-y border-white/15">
          {[
            ['Set up the test', item.check], ['Read the result', item.measure], ['What can go wrong', item.limit],
          ].map(([label, detail]) => <div key={label} className="grid gap-1 border-b border-white/10 py-3 last:border-0 md:grid-cols-[10rem_1fr] md:gap-4">
            <dt className="text-sm font-semibold text-accent">{label}</dt>
            <dd className="text-sm text-soft">{detail}</dd>
          </div>)}
        </dl>
        <p className="mt-4 text-sm text-soft"><Link className="underline underline-offset-4" href={item.nextUrl.slice(site.url.length)}>{item.nextLabel}</Link></p>
      </div>
      <aside className="signal-panel self-start p-5">
        <p className="eyebrow">Source and scope</p>
        <p className="mt-3 text-sm"><a href={item.source.url} className="font-semibold text-accent underline underline-offset-4">{item.source.title}</a></p>
        <p className="mt-2 text-sm text-soft">{item.source.finding}</p>
        <p className="mt-2 text-xs text-soft">The example is an illustration by RoboSkin.ai. Source checked <time dateTime={examples.reviewed}>{examples.reviewed}</time>.</p>
        <a href="/model-evaluation.json" className="mt-3 inline-block text-sm text-soft underline underline-offset-4">All {examples.entries.length} evaluation examples (JSON)</a>
        <div className="mt-5 border-t border-white/15 pt-4">
          <h3 className="font-semibold text-white">Research Sprint</h3>
          <p className="mt-2 text-sm text-soft">{item.researchQuestion}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-accent underline underline-offset-4">
            <a href={sample.pdfPath} download>Free sample (PDF)</a>
            <a href={'/research-services#inquiry-' + item.id}>Edit this research question</a>
          </div>
        </div>
      </aside>
    </div>
  </section>;
}
