import SimulatorGuide from '@/components/SimulatorGuide';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata('/zh/guides/tacex-vs-tacto');

export default function Page() {
  return <SimulatorGuide language="zh-Hans" />;
}
