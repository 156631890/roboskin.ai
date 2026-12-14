import SimulatorGuide from '@/components/SimulatorGuide';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata('/guides/tacex-vs-tacto');

export default function Page() {
  return <SimulatorGuide language="en" />;
}
