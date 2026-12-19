// A free slide on a level surface. The grid update deliberately uses the end
// velocity for the entire step, including a partial last step. No motor inputs.
export const gravity = 9.81;
export const controls = [
  { key: 'speed', label: 'Release speed', unit: 'm/s', min: 0.05, max: 0.8, step: 0.01, initial: 0.4 },
  { key: 'friction', label: 'Kinetic friction', unit: '', min: 0.05, max: 0.8, step: 0.01, initial: 0.2 },
  { key: 'step', label: 'Time step', unit: 'ms', min: 1, max: 50, step: 1, initial: 40 },
];

export function slide(speed, friction, step) {
  const values = [speed, friction, step];
  if (controls.some(({ min, max }, i) => !Number.isFinite(values[i]) || values[i] < min || values[i] > max)
    || !Number.isInteger(step)) throw new RangeError('Use the displayed speed, friction and time step ranges.');
  const a = gravity * friction;
  const stop = speed / a;
  const distance = speed * stop / 2;
  const count = Math.ceil(stop * 1000 / step);
  const rows = [];
  let x = 0;
  for (let i = 0; i <= count; i++) {
    const ms = step * i;
    const t = Math.min(ms / 1000, stop);
    const v = i === count ? 0 : Math.max(0, speed - a * t);
    if (i) x += v * step / 1000;
    rows.push({ ms, v, exact: t * (speed - a * t / 2) * 1000, numerical: x * 1000 });
  }
  return { rows, stopMs: stop * 1000, exact: distance * 1000, numerical: x * 1000, error: (distance - x) * 1000 };
}

export function slideCsv(speed, friction, step) {
  const { rows } = slide(speed, friction, step);
  return ['example,initial_m_s,mu_k,gravity_m_s2,step_ms,t_ms,speed_m_s,analytical_mm,grid_mm,shortfall_mm',
    ...rows.map(r => ['synthetic_slide',speed,friction,gravity,step,r.ms,r.v.toFixed(8),r.exact.toFixed(8),r.numerical.toFixed(8),(r.exact-r.numerical).toFixed(8)].join(',')),
  ].join('\r\n') + '\r\n';
}
