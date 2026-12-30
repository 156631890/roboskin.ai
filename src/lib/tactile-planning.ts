export const interfaceSource = 'https://github.com/facebookresearch/digit-interface/blob/87a28bbf2beee8008a5308e9a12d72e1bc4fefb9';
export const fingerGuide = 'https://robotiq.com/hubfs/Tactile%20Sensor%20Fingertips/Tactile%20Sensors%20TSF-85%20-%20User%20Guide.pdf';
export const miniSheet = 'https://www.gelsight.com/wp-content/uploads/productsheet/Mini/GelSight_Datasheet_GSMini.pdf#page=3';

export const modes = [
  { name: 'QVGA', width: 320, height: 240, rates: [60, 30] },
  { name: 'VGA', width: 640, height: 480, rates: [30, 15] },
];

export const signals = [
  { label: 'GelSight Mini camera', hz: 25, evidence: 'Datasheet, p. 3', href: miniSheet },
  { label: 'TSF-85 pressure array', hz: 60, evidence: 'User guide, p. 10', href: fingerGuide + '#page=10' },
  { label: 'TSF-85 dynamic signal', hz: 1000, evidence: 'User guide, p. 11', href: fingerGuide + '#page=11' },
  { label: 'DIGIT QVGA request', hz: 60, evidence: 'Connection code', href: interfaceSource + '/digit_interface/digit.py#L68-L75' },
  { label: 'DIGIT VGA example', hz: 30, evidence: 'Mode table', href: interfaceSource + '/digit_interface/digit.py#L16-L28' },
];

// All the tools use integer units for comparisons, including inclusive thresholds.
export function readUnits(text: string, decimals: number, limit: number, allowZero = false) {
  const v = text.trim();
  if (!/^\d{1,8}(?:\.\d{1,3})?$/.test(v)) return null;
  const [whole, part = ''] = v.split('.');
  if (part.length > decimals) return null;
  const factor = 10 ** decimals;
  const result = Number(whole) * factor + Number(part.padEnd(decimals, '0'));
  return result <= limit * factor && (result > 0 || allowZero) ? result : null;
}

// Half-open interval [start, end). With unknown phase there are either
// floor(W / T) or ceil(W / T) ticks. At integral periods these coincide.
export function windowCounts(ms: string) {
  const us = readUnits(ms, 3, 1000);
  if (us === null) return null;
  return signals.map(s => {
    const count = (us * s.hz) / 1_000_000;
    return { ...s, min: Math.floor(count), max: Math.ceil(count), interval: 1000 / s.hz };
  });
}

export function inspectMode(index: number, rate: number) {
  const m = modes[index];
  if (!m || !m.rates.includes(rate)) return null;
  return { ...m, rate, interval: 1000 / rate, pixels: m.width * m.height,
    isConnection: index === 0 && rate === 60, inReadme: index === 1 && rate === 30 };
}

export function fitMini(width: string, height: string, edge: string) {
  const w = readUnits(width, 2, 1000), h = readUnits(height, 2, 1000), pad = readUnits(edge, 2, 1000, true);
  if (w === null || h === null || pad === null) return null;
  return [[w, h], [h, w]].map(([x, y]) => {
    const dx = 1860 - x - 2 * pad;
    const dy = 1430 - y - 2 * pad;
    return { x: x / 100, y: y / 100, dx: dx / 100, dy: dy / 100, fits: dx >= 0 && dy >= 0 };
  });
}

export const hands = [
  { name: 'Allegro Hand V4 Curved', tips: 4, perTip: 30, sections: 11, perSection: 16, palm: 72,
    source: 'https://xelarobotics.com/products/for-allegro-hand-v4-curved/' },
  { name: 'Tesollo DG-5F-M', tips: 5, perTip: 12, sections: 10, perSection: 3, palm: 24,
    source: 'https://xelarobotics.com/products/for-tesollo-hand/' },
];

export function handCoverage(index: number, tipInput: string, sectionInput: string, includePalm: boolean) {
  const h = hands[index];
  if (!h) return null;
  const tips = readUnits(tipInput, 0, h.tips, true);
  const sections = readUnits(sectionInput, 0, h.sections, true);
  if (tips === null || sections === null) return null;
  const tipPoints = h.perTip * tips, sectionPoints = h.perSection * sections;
  const palmPoints = includePalm ? h.palm : 0;
  const full = h.perTip * h.tips + h.perSection * h.sections + h.palm;
  const total = tipPoints + sectionPoints + palmPoints;
  return { total, full, diff: full - total, axes: total * 3, items: total * 4, tipPoints, sectionPoints, palmPoints };
}

export function timing(inputs: string[]) {
  if (inputs.length !== 5) return null;
  const nums = inputs.map((z, i) => readUnits(z, 3, 1000000, i !== 4));
  if (nums.some(x => x === null)) return null;
  const [start, end, flag, response, target] = nums as number[];
  if (end < start || flag < end || response < flag) return null;
  const lo = response - end, hi = response - start;
  const result = hi <= target ? 'Within limit' : lo > target ? 'Over limit' : 'Inconclusive';
  return { result, lo: lo / 1000, hi: hi / 1000, alarmLo: (flag - end) / 1000,
    alarmHi: (flag - start) / 1000, lag: (response - flag) / 1000,
    range: (end - start) / 1000, target: target / 1000 };
}
