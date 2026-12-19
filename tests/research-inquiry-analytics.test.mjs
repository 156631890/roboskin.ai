import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { selectedQuestion } from '../src/lib/quote.mjs';
const guide = JSON.parse(readFileSync('public/buying-checklists.json'));
import * as delivery from '../src/lib/form-delivery.mjs';
import { researchInquiryEvent } from '../src/lib/research-inquiry-analytics.mjs';

const compiled = ts.transpileModule(readFileSync('src/components/CommercialInquiryForm.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function mount(fetcher, endpoint = '/api/contact', hash = '', studies = []) {
  const hooks = []; let index = 0; let tree; const stages = []; const requests = []; const exports = {};
  runInNewContext(compiled, {
    window: { location: { hash } }, exports, process: { env: { NEXT_PUBLIC_CONTACT_FORM_ENDPOINT: endpoint } },
    require(name) {
      if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
      if (name === 'react') return {
        useEffect(run) { const i = index++; if (!hooks[i]) { hooks[i] = true; run(); } },
        useRef(initial) { return hooks[index++] ??= { current: initial }; },
        useState(initial) { const i = index++; hooks[i] ??= { value: initial }; return [hooks[i].value, value => { hooks[i].value = typeof value === 'function' ? value(hooks[i].value) : value; }]; },
      };
      if (name === '../../public/buying-checklists.json') return { default: guide };
      if (name === '@/lib/quote.mjs') return { selectedQuestion };
      if (name === '@vercel/analytics') return { track() {} };
      if (name === '@/content/site') return { site: { contact: { inquiryEmail: 'test@example.invalid' } } };
      if (name === '@/components/AntiSpamChallenge') return { default: 'AntiSpamChallenge' };
      if (name === '@/lib/research-inquiry-analytics.mjs') return { emitResearchInquiryStage: stage => stages.push(stage) };
      if (name === '@/lib/form-delivery.mjs') return {
        ...delivery,
        submitInquiry: (endpoint, payload) => delivery.submitInquiry(endpoint, payload, async (...args) => { requests.push(args); return fetcher(...args); }),
      };
      throw new Error(`Unexpected import ${name}`);
    },
  });
  function nodes(node) { return Array.isArray(node) ? node.flatMap(nodes) : node && typeof node === 'object' ? [node, ...nodes(node.props?.children)] : []; }
  function render() { index = 0; tree = exports.default({ studies }); }
  function change(predicate, value, checked = false) {
    nodes(tree).find(predicate).props.onChange({ target: { value, checked } }); render();
  }
  render();
  render();
  return {
    stages, requests,
    question() { return nodes(tree).find(node => node.type === 'textarea').props.value; },
    consent() { return nodes(tree).find(node => node.props?.type === 'checkbox' && node.props.required).props.checked; },
    openEmailDraft() { nodes(tree).find(node => node.type === 'a' && node.props.href?.startsWith('mailto:')).props.onClick(); render(); },
    fill() {
      change(n => n.type === 'input' && n.props.autoComplete === 'name', 'Private name');
      change(n => n.type === 'input' && n.props.autoComplete === 'organization', 'Private company');
      change(n => n.type === 'input' && n.props.type === 'email', 'private@example.com');
      change(n => n.type === 'textarea', 'Private decision details');
      change(n => n.type === 'input' && n.props.type === 'checkbox' && n.props.required, '', true);
    },
    submit() { const result = tree.props.onSubmit({ preventDefault() {} }); render(); return result.finally(render); },
  };
}

test('accepted stage requires an acknowledged delivery, with no form content in telemetry', async () => {
  const app = mount(async () => Response.json({ ok: true, status: 'accepted', receiptId: 'local-only' }));
  app.fill();
  assert.deepEqual(app.stages, ['start']);
  await app.submit();
  assert.deepEqual(app.stages, ['start', 'submit', 'accepted']);
  assert.equal(app.requests.length, 1);
  assert.ok(app.requests[0][1].body.includes('Private decision details'), 'the actual delivery still receives its intended fields');
  assert.ok(!JSON.stringify(app.stages).includes('Private'));
  app.fill();
  assert.deepEqual(app.stages, ['start', 'submit', 'accepted', 'start'], 'a new inquiry can start after success');
});

test('validation, unacknowledged HTTP 200 and delivery failure never count as accepted', async () => {
  const invalid = mount(async () => { throw new Error('must not fetch invalid input'); });
  await invalid.submit();
  assert.deepEqual(invalid.stages, ['submit', 'error']);
  assert.equal(invalid.requests.length, 0);
  for (const fetcher of [async () => Response.json({ ok: true }), async () => Response.json({ success: false }, { status: 503 }), async () => { throw new Error('timeout'); }]) {
    const app = mount(fetcher); app.fill(); await app.submit();
    assert.deepEqual(app.stages, ['start', 'submit', 'error']);
  }
});

test('repeated submits while a request is pending emit one attempt and one accepted result', async () => {
  let finish;
  const app = mount(() => new Promise(resolve => { finish = resolve; }));
  app.fill(); const first = app.submit(); await app.submit();
  assert.deepEqual(app.stages, ['start', 'submit']);
  assert.equal(app.requests.length, 1);
  finish(Response.json({ success: 'true' })); await first;
  assert.deepEqual(app.stages, ['start', 'submit', 'accepted']);
});

test('stage validation excludes preview hosts, lookalike origins, unrelated routes and arbitrary details', () => {
  for (const location of ['https://preview.vercel.app/research-services', 'https://roboskin.ai.evil.example/research-services', 'http://roboskin.ai/research-services', 'https://roboskin.ai/contact', 'invalid']) {
    assert.equal(researchInquiryEvent(location, 'accepted'), null);
  }
  for (const stage of ['private@example.com', { stage: 'accepted' }, null]) assert.equal(researchInquiryEvent('https://roboskin.ai/research-services', stage), null);
});


test('email-app handoff has its own intent event and cannot become an accepted inquiry', () => {
  const app = mount(async () => { throw new Error('Opening an email draft must not submit'); }, null);
  app.fill();
  app.openEmailDraft();
  assert.deepEqual(app.stages, ['start', 'email_draft_open']);
  assert.equal(app.requests.length, 0);
  assert.deepEqual(researchInquiryEvent('https://roboskin.ai/research-services', 'email_draft_open'), {
    name: 'research_inquiry_email_draft_open', parameters: { form_id: 'research-services', page_path: '/research-services' },
  });
  assert.equal(app.stages.includes('submit'), false);
  assert.equal(app.stages.includes('accepted'), false);
});

test('opening a scope question never marks consent, starts tracking or submits the form', () => {
  const app = mount(() => assert.fail(), '/api/contact', '#inquiry-mini');
  assert.equal(app.question(), guide.entries.find(row => row.id === 'mini').researchQuestion);
  assert.equal(app.consent(), false);
  assert.deepEqual(app.stages, []);
  assert.deepEqual(app.requests, []);
  app.fill();
  assert.equal(app.question(), 'Private decision details');
  assert.deepEqual(app.stages, ['start']);
});

test('model examples prefill only an approved, editable question and never submit or opt in', () => {
  const studies = [{ id: 'study-physics', researchQuestion: 'How far will a part slide?' }];
  for (const [hash, expected] of [
    ['#inquiry-study-physics', studies[0].researchQuestion],
    ['#inquiry-study-physics?consent=true', ''],
    ['#inquiry-study-unknown', ''],
  ]) {
    const app = mount(() => assert.fail(), '/api/contact', hash, studies);
    assert.equal(app.question(), expected);
    assert.equal(app.consent(), false);
    assert.deepEqual(app.stages, []);
    assert.deepEqual(app.requests, []);
    app.fill();
    assert.equal(app.question(), 'Private decision details');
  }
});
