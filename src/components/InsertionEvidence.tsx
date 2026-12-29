export default function InsertionEvidence() {
  return (
    <section id="contact-wam" aria-labelledby="contact-wam-heading" className="container-shell scroll-mt-28 pb-14 text-soft">
      <p className="eyebrow">Two preprints · Author-reported results · 29 December 2026</p>
      <h2 id="contact-wam-heading" className="mt-3 text-2xl md:text-3xl font-semibold text-white">Does the robot need touch to finish an insertion?</h2>
      <p className="mt-4 leading-relaxed">In <a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2612.01086v2#S4.T3">Contact-WAM, Table 3</a>, a UR5e fully seated the plug in <strong>51 of 60 trials with touch</strong> and <strong>17 of 60 trials with tactile input removed at inference</strong>. The authors used the same checkpoint in both conditions. The difference was <strong>56.7 percentage points</strong> across these two tasks. An operator counted a shallow insertion as a failure.</p>
      <div role="region" aria-label="Contact-WAM insertion trials" tabIndex={0} className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm leading-relaxed [&_th]:text-white [&_th]:font-semibold [&_tr]:border-b [&_tr]:border-white/15 [&_th]:p-3 [&_td]:p-3 [&_th]:align-top [&_td]:align-top">
          <thead>
            <tr><th scope="col">Tactile input</th><th scope="col">USB</th><th scope="col">Ethernet</th><th scope="col">Fully seated</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Available</th><td>27/30</td><td>24/30</td><td>51/60 (85.0%)</td></tr>
            <tr><th scope="row">Removed at inference</th><td>9/30</td><td>8/30</td><td>17/60 (28.3%)</td></tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 leading-relaxed">The counts combine the paper’s “No rim” and “After rim” groups. The USB trials show why that split matters. Once the plug hit the rim, the robot recovered in <strong>12/15</strong> trials with touch and <strong>1/22</strong> without it. The researchers grouped trials by observed rim contact. These recovery counts describe different subsets of trials. See <a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2612.01086v2#A4">the protocol</a>.</p>
      <h3 className="mt-7 text-xl font-semibold text-white">Which result answers your control question?</h3>
      <div role="region" aria-label="How to interpret the control experiments" tabIndex={0} className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm leading-relaxed [&_th]:text-white [&_th]:font-semibold [&_tr]:border-b [&_tr]:border-white/15 [&_th]:p-3 [&_td]:p-3 [&_th]:align-top [&_td]:align-top">
          <thead>
            <tr><th scope="col">Question</th><th scope="col">Evidence to use</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Does the policy rely on measured touch?</th><td><a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2612.01086v2#S4.SS2">Contact-WAM §4.2</a> removes fingertip observations at test time. The success gap measures reliance on that input in this setup. It cannot isolate the effect of forecasting touch.</td></tr>
            <tr><th scope="row">How accurately does the model forecast touch?</th><td><a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2608.19574v1#S5.T2">HiTac-WAM, Table II</a> reports mean contact F1 of 0.921, 3D displacement L2 error of 0.058 mm and slip AUPRC of 0.247. Each metric measures a different prediction target.</td></tr>
            <tr><th scope="row">Do forecasts help choose an action?</th><td>With four candidates, task-progress ranking reached 35.6% mean task success and forecast-guided ranking reached 61.1%. <a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2608.19574v1#S5.F6">Figure 6</a> reuses the selection trials and adds 90 matched-seed trials for progress ranking.</td></tr>
            <tr><th scope="row">What happens when the robot checks the forecast during execution?</th><td>On IMETA-Y1, <a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2608.19574v1#S5.T1">HiTac-WAM, Table I</a> reports 61.1% for selection and 72.2% with verification and replanning. The authors ran 30 trials per method for each of three tasks — chip grasping, blackboard erasing and USB insertion. The USB figures alone were 40% and 50%.</td></tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 leading-relaxed">Even the USB endpoints differ. <a className="text-accent underline underline-offset-4" href="https://arxiv.org/html/2608.19574v1#S4">HiTac-WAM</a> also required the connector LED to activate and no sustained jam. Compare configurations within each study. The two preprints use different robots and success criteria. <strong>Neither study tested GPT-Ada.</strong></p>
    </section>
  );
}
