import report from '../../public/tutorials/lerobot-row-map/episode-index.json';

export { report };
const parseIndex = (v: string) => /^\d{1,7}$/.test(v.trim()) ? Number(v) : -1;
const pad = (value: number) => String(value).padStart(3, '0');

export function locateFrame(episode: string, local: string) {
  const index = parseIndex(episode), frame = parseIndex(local);
  const span = report.episodes[index];
  if (!span || frame < 0 || frame >= span.length) return null;
  const cameras = (['laptop','phone'] as const).map(key => {
    const entry = span[key];
    return {
      key,
      path: `videos/observation.images.${key}/chunk-${pad(entry.chunk)}/file-${pad(entry.file)}.mp4`,
      file: entry.file, offset: entry.offsetTicks / report.fps,
      seconds: (entry.offsetTicks + frame) / report.fps,
    };
  });
  return { span, frame, row: span.start + frame, localSeconds: frame / report.fps, cameras,
    terminal: span.stop === span.start + frame + 1 };
}

export function locateRow(value: string) {
  const row = parseIndex(value);
  const span = report.episodes.find(s => s.start <= row && row < s.stop);
  if (!span) return null;
  return locateFrame(String(span.episode), String(row - span.start));
}
