import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import CommercialInquiryForm from '@/components/CommercialInquiryForm';
import JsonLd from '@/components/JsonLd';
import { researchPositioning } from '@/components/ResearchResourceActions';
import { site } from '@/content/site';
import sampleReport from '@/content/sample-report-2026.json';
import procurement from '../../../public/robotics-procurement.json';
import studies from '../../../public/model-evaluation.json';
import buying from '../../../public/buying-checklists.json';
import buyerQuestions from '../../../public/resources/tactile-research-buyer-questions.json';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildPageJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata('/research-services');

const questions = [...studies.entries, ...procurement.entries].map(({ id, researchQuestion }) => ({ id, researchQuestion }));
const samplePdf = sampleReport.pdfPath;
const freeTacManCode = 'https://github.com/OpenDriveLab/FreeTacMan/blob/9285740a5d33385d3a9cf5ccdb185e3387b547bd';
const freeTacManCard = 'https://huggingface.co/datasets/OpenDriveLab/FreeTacMan/blob/030316fb41d6fa1e58cccb4bbe0f6fddbb932671/README.md';

const included = [
  ['Decision brief', 'An 8-12 page PDF that answers one defined commercial or technical question.'],
  ['Evidence register', '15-25 traceable primary or official sources with access notes and claim boundaries.'],
  ['Comparison matrix', 'A structured view of relevant sensors, datasets, models, labs, companies, or robot platforms.'],
  ['Readout', 'A 45-minute remote session and one factual clarification round within five business days.'],
];

const sprintQuestions = [
  'Which tactile sensors fit our dexterous robot-hand requirements?',
  'Which public datasets can support our visuo-tactile policy work?',
  'Who is building credible whole-body tactile sensing systems?',
  'What evidence exists for tactile foundation models in our task class?',
];

export default function ResearchServicesPage() {
  return (
    <>
      <JsonLd data={buildGraphJsonLd([buildPageJsonLd('/research-services'), buildBreadcrumbJsonLd('/research-services'), {
        '@type': 'Service',
        '@id': site.url + '/research-services#sprint',
        name: 'RoboSkin Research Sprint',
        url: site.url + '/research-services',
        provider: { '@id': site.url + '/#organization' },
        serviceType: 'Tactile robotics research',
        description: 'An independent decision brief, evidence register, comparison matrix and remote readout in five business days after kickoff.',
        offers: { '@type': 'Offer', name: 'Pilot Sprint', priceCurrency: 'USD', price: '1500', url: site.url + '/research-services#inquiry' },
      }])} />

      <section className="services-hero">
        <div className="container-shell services-hero-grid">
          <div className="services-hero-copy">
            <span className="eyebrow">Research services</span>
            <h1>Tactile robotics research services</h1>
            <p>The RoboSkin Research Sprint helps robotics teams make one decision from published evidence, such as whether recurring grasp failures justify a tactile sensing trial. The US$1,500 pilot delivers a brief in five business days after kickoff. Your team handles physical testing, vendor qualification and procurement.</p>
            <p className="services-positioning">{researchPositioning}</p>
            <div className="services-hero-actions">
              <a href="#inquiry" className="btn-primary">Request Sprint scope and availability</a>
              <a href={samplePdf} download className="services-text-link">Download the free sample report (PDF)</a>
              <a href="#buyer-questions" className="services-text-link">Find a question for your buying decision</a>
            </div>
          </div>
          <figure className="services-hero-visual">
            <Image
              src="/generated/authority/roboskin-index-cover.webp"
              alt="Illustration of a robotic hand and tactile sensor modules on the RoboSkin.ai research cover."
              fill
              priority
              sizes="(min-width: 960px) 46vw, 100vw"
              className="object-cover"
            />
          </figure>
        </div>
      </section>

      <nav aria-label="Research examples for buyers" className="container-shell flex flex-wrap gap-x-6 gap-y-3 py-6 text-sm text-accent underline underline-offset-4">
        {procurement.entries.map(entry => <Link key={entry.id} href={entry.url.slice(site.url.length)}>{entry.title}</Link>)}
      </nav>

      <section className="services-sprint" aria-labelledby="sprint-heading">
        <div className="container-shell services-sprint-grid">
          <div className="services-sprint-summary">
            <p className="section-label">RoboSkin Research Sprint</p>
            <h2 id="sprint-heading">One decision question. A defensible answer.</h2>
            <p>
              The Sprint converts a narrow tactile robotics question into a source-backed decision package. Scope is confirmed before work starts.
            </p>
            <dl>
              <div><dt>Pilot fee</dt><dd>US$1,500</dd></div>
              <div><dt>Delivery</dt><dd>5 business days after kickoff</dd></div>
              <div><dt>Scope</dt><dd>1 decision question</dd></div>
            </dl>
            <a href="#inquiry" className="services-inline-cta">Request scope and availability {'->'}</a>
          </div>
          <div className="services-deliverables" aria-label="Research Sprint deliverables">
            {included.map(([title, description]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="services-questions" aria-labelledby="questions-heading">
        <div className="container-shell">
          <div className="services-section-heading">
            <h2 id="questions-heading">Questions the Sprint can resolve</h2>
            <p>For example, a team choosing a dataset for a commercial prototype can start with our <Link href="/research/state-of-robot-touch-2026" className="underline underline-offset-4">public review of 27 tactile datasets</Link>. Eight records had both a public file listing and documented data terms in that review. For a paid brief, specify the exact release, intended use and whether you plan to redistribute any files. The brief can identify missing permissions and questions for the rights holder. It cannot grant permission.</p>
            <p>If you are considering a tactile sensor, the <Link href="/guides/when-touch-is-worth-adding-to-vision" className="underline underline-offset-4">touch-versus-vision decision guide</Link> can help you describe the contact event your camera misses.</p>
          </div>
          <div className="services-question-list">
            {sprintQuestions.map((question, index) => (
              <article key={question}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <p>{question}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="services-method" aria-labelledby="method-heading">
        <div className="container-shell services-method-grid">
          <div>
            <p className="section-label">Evidence policy</p>
            <h2 id="method-heading">Primary sources first. Commercial context stays labeled.</h2>
          </div>
          <div className="services-method-copy">
            <p>
              Research starts with papers, proceedings, official lab pages, project repositories, technical documentation, and company primary material. Secondary sources are discovery aids, not the default evidence layer.
            </p>
            <p>
              Sponsored inclusion cannot purchase a conclusion. Unknowns, incompatible benchmarks, missing licenses, and unverified claims remain visible in the final brief.
            </p>
            <Link href="/editorial-policy">Read the public source standard {'->'}</Link>
          </div>
        </div>
      </section>

      <section className="services-fit" aria-labelledby="fit-heading">
        <div className="container-shell services-fit-grid">
          <div>
            <h2 id="fit-heading">Where the service fits</h2>
            <ul>
              <li>Technical and product teams narrowing tactile sensor options for a specific robot hand or gripper</li>
              <li>Robot-hand or humanoid teams mapping datasets and models</li>
              <li>Strategy and investment teams screening a technical landscape</li>
              <li>Labs preparing a partner, grant, or procurement evidence pack</li>
            </ul>
          </div>
          <div>
            <h3>Outside the Sprint</h3>
            <ul>
              <li>Physical sensor testing or vendor qualification</li>
              <li>Certification, patent clearance, or legal opinions</li>
              <li>Unlabeled sponsored rankings or pay-to-win recommendations</li>
              <li>Guaranteed commercial, investment, or research outcomes</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="services-sample" aria-labelledby="sample-heading">
        <div className="container-shell services-sample-grid">
          <div>
            <p className="section-label">Free sample report</p>
            <h2 id="sample-heading">Inspect the structure before buying research.</h2>
            <p>The RoboSkin.ai sample is a nine-page landscape brief. Turn to pages 4–5 for the dataset comparison, page 8 for the method and page 9 for the 17 source URLs. The PDF preserves the <time dateTime={sampleReport.edition}>{sampleReport.edition}</time> edition.</p>
          </div>
          <div className="services-sample-actions">
            <Link href="/reports/tactile-ai-robot-skin-landscape-2026" className="btn-primary">Open sample report</Link>
            <a href={samplePdf} download>Download sample PDF</a>
          </div>
        </div>
      </section>

      <section id="worked-example" className="pb-12 pt-8 scroll-mt-28" aria-labelledby="worked-example-heading">
        <div className="container-shell">
          <h2 id="worked-example-heading" className="text-2xl font-semibold text-white md:text-3xl">Can one license entry cover FreeTacMan’s dataset and code?</h2>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-soft">Public worked example from RoboSkin.ai, <time dateTime="2026-12-07">December 7, 2026</time>. Suppose a robotics team needs to enter a dataset and its companion software in a reuse register before downloading either. Page 4 of the August sample lists MIT for FreeTacMan. Here is how to check which artifact that label describes.</p>
          <div className="mt-5 overflow-x-auto" role="region" aria-label="FreeTacMan evidence by artifact" tabIndex={0}>
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead><tr><th scope="col" className="p-3">Versioned source</th><th scope="col" className="p-3">What the publisher says</th><th scope="col" className="p-3">What to record</th></tr></thead>
              <tbody className="text-soft">
                <tr className="border-t border-white/10"><th scope="row" className="p-3"><a className="text-accent underline" href={freeTacManCard}>Provider’s dataset card</a></th><td className="p-3">The card declares MIT in its license field.</td><td className="p-3">Dataset card, revision 030316f. Record MIT as the provider’s label.</td></tr>
                <tr className="border-t border-white/10"><th scope="row" className="p-3"><a className="text-accent underline" href={`${freeTacManCode}/LICENSE`}>Code repository license</a></th><td className="p-3">The root file contains the Apache License, Version 2.0.</td><td className="p-3">Code repository, revision 9285740. Keep its license with the code entry.</td></tr>
                <tr className="border-t border-white/10"><th scope="row" className="p-3"><a className="text-accent underline" href={`${freeTacManCode}/README.md`}>README at the same revision</a></th><td className="p-3">The project uses Apache 2.0 “unless specified otherwise.”</td><td className="p-3">Flag file-specific notices for review once the team chooses its files.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-soft"><strong>Decision.</strong> Open two register entries, one for the dataset and one for the code. Attach the corresponding source and revision to each. Approval for a particular bundle still requires the team to identify the files and dependencies it will use and inspect their notices. This example covers documentation only.</p>
        </div>
      </section>

      <section id="scope-a-decision" className="pb-12 pt-8 scroll-mt-28">
        <div className="container-shell">
          <h2 className="text-2xl font-semibold text-white md:text-3xl">{"What makes a question ready for a source-based Sprint?"}</h2>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-soft">{"A useful brief names the choice, the constraints and the evidence needed to decide. The examples below illustrate scope; they are not client cases or tested recommendations."}</p>
          <ul className="mt-6 grid gap-4 lg:grid-cols-3">
            <li className="rounded-xl border border-white/10 p-5"><h3 className="text-lg font-semibold text-white">{"Too broad"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"Which tactile sensor is best?"}</p>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"No task, mounting geometry, output or acceptance condition is specified."}</p>
            </li>
            <li className="rounded-xl border border-white/10 p-5"><h3 className="text-lg font-semibold text-white">{"Ready to scope"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"Which documented sensor configurations could fit our gripper geometry and required output?"}</p>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"Provide the robot, contact surfaces, interface constraints and the primary specifications already available."}</p>
            </li>
            <li className="rounded-xl border border-white/10 p-5"><h3 className="text-lg font-semibold text-white">{"Outside a source review"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"Prove that the selected sensor meets our accuracy or safety requirement."}</p>
              <p className="mt-3 text-sm leading-relaxed text-soft">{"That requires an agreed physical test or certification process, which this Sprint does not provide."}</p>
            </li>
          </ul>
          <p className="mt-5 max-w-4xl text-sm leading-relaxed text-soft">{"For tactile sensor research on a robot hand, send the hand revision, mounting constraints and the signal needed for your task. A scoped brief can compare documented models, identify unknowns that block the shortlist, and list questions to resolve with the supplier or on a bench. Scope and availability are confirmed before work starts."}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm"><Link href="/reports/tactile-ai-robot-skin-landscape-2026" className="text-accent underline underline-offset-4">{"Inspect the free sample structure"}</Link><Link href="/methodology#evidence-types" className="text-accent underline underline-offset-4">{"Check what a source review establishes"}</Link><Link href="/contact?requestType=correction" className="text-accent underline underline-offset-4">{"Send a public-page correction instead"}</Link></div>
          <p className="mt-5 text-xs text-soft">Reading guidance updated <time dateTime="2026-11-04">November 4, 2026</time>.</p>
        </div>
      </section>

      <section id="buyer-questions" className="pb-12 pt-8 scroll-mt-28" aria-labelledby="buyer-questions-heading">
        <div className="container-shell">
          <h2 id="buyer-questions-heading" className="text-2xl font-semibold text-white md:text-3xl">Questions to ask before buying tactile technology or research</h2>
          <p className="mt-4 max-w-3xl text-soft">Choose the decision you face. Each entry gives a question for your brief, evidence to request and a source you can check.</p>
          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {buyerQuestions.decisions.map((decision) => (
              <details key={decision.id} id={`buyer-${decision.id.toLowerCase()}`} className="scroll-mt-28 py-3">
                <summary className="cursor-pointer py-1 font-semibold text-white">{decision.title}</summary>
                <div className="mt-3 max-w-3xl space-y-3 pb-3 text-sm leading-relaxed text-soft">
                  <p className="font-semibold text-white">{decision.question}</p>
                  <p>{decision.check}</p>
                  <p>{decision.limit}</p>
                  {decision.fixedQuestions.length > 0 && (
                    <ul aria-label="Related evaluation questions" className="list-disc space-y-1 pl-5">
                      {decision.fixedQuestions.map((item) => <li key={item.id}>{item.question}</li>)}
                    </ul>
                  )}
                  <p><Link href={decision.path} className="text-accent underline">{decision.guideLabel}</Link>{' · '}<a href={decision.source.url} className="text-accent underline">{decision.source.label}</a></p>
                </div>
              </details>
            ))}
          </div>
          <a className="mt-5 inline-block text-sm text-accent underline" href="/resources/tactile-research-buyer-questions.json" download>Download all buyer questions and sources (JSON)</a>
        </div>
      </section>

      <section id="sprint-kickoff" className="services-method scroll-mt-28" aria-labelledby="kickoff-heading">
        <div className="container-shell services-method-grid">
          <h2 id="kickoff-heading">Who will do the work, and when does the five-day Sprint start?</h2>
          <div className="services-method-copy">
            <p><Link href={site.editorial.lead.path}>{site.editorial.lead.name}</Link> provides the Sprint as the individual operator of RoboSkin.ai. Agree with him who will prepare the brief, check the evidence and lead the readout, and record those roles in your written scope.</p>
            <p>Send the decision question, relevant robot or dataset version, constraints and available source documents. Agree the kickoff and delivery dates in writing once the scope and inputs are ready. The five business days run from that kickoff. If inputs arrive late or the question changes, confirm the revised scope and dates in writing.</p>
            <p>At delivery, check the PDF against the agreed question and trace a conclusion through its comparison matrix to the source register. Use the included clarification round to flag a factual issue with its page and source. Check the <Link href="/terms#service-provider">contracting and payment details for custom work</Link> before accepting the quote.</p>
          </div>
        </div>
      </section>

      <section id="inquiry" className="services-inquiry relative" aria-labelledby="inquiry-heading">
        {[...buying.entries, ...questions].map(({ id }) => <span key={id} id={'inquiry-' + id} className="absolute top-0 scroll-mt-20" aria-hidden="true" />)}
        <div className="container-shell services-inquiry-grid">
          <div className="services-inquiry-intro">
            <p className="section-label">Commercial inquiry</p>
            <p>Edit the question to describe your task and constraints. For hardware prices, contact the manufacturer. Use our <Link href="/robot-grippers#buying-checks" className="underline">gripper checklist</Link> or <Link href="/robot-tactile-sensors#buying-checks" className="underline">sensor price comparison</Link> to prepare.</p>
            <h2 id="inquiry-heading">What decision will the brief inform?</h2>
            <p>For a touch-versus-vision question, describe the task, where vision loses track of contact, and what evidence would change your next experiment. We will reply within two business days with fit, proposed scope, timing, and payment steps.</p>
            <div>
              <span>Direct email</span>
              <a href={`mailto:${site.contact.inquiryEmail}`}>{site.contact.inquiryEmail}</a>
            </div>
          </div>
          <CommercialInquiryForm studies={questions} />
        </div>
      </section>
    </>
  );
}
