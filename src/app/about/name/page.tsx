import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildPageJsonLd, buildPageMetadata } from '@/lib/seo';

const path = '/about/name';
export const metadata = buildPageMetadata(path);

export default function NamePage() {
  return (
    <section className="container-shell py-16 md:py-24">
      <JsonLd data={buildGraphJsonLd([buildPageJsonLd(path), buildBreadcrumbJsonLd(path)])} />
      <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-sm text-soft">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/about">About</Link><span aria-hidden="true">/</span>
        <span aria-current="page">Name</span>
      </nav>
      <h1 className="max-w-4xl text-4xl font-bold md:text-5xl">
        Which RoboSkin are you looking for?
      </h1>
      <p className="mt-5 max-w-3xl leading-relaxed text-soft">
        RoboSkin.ai publishes independent, source-linked research on tactile robotics.
        The name also appears on QiTeng’s knitted robot covers, BeBop’s fabric sensor, a European research project and a paper on a MEMS sensor. Use the source for the item you mean to cite.
      </p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[38rem] border-collapse text-left text-sm leading-relaxed [&_th]:p-4 [&_td]:p-4 [&_tr]:border-b [&_tr]:border-white/15 [&_tr]:align-top [&_a]:text-accent [&_a]:underline">
          <caption className="pb-3 text-left font-semibold">RoboSkin names and their primary sources</caption>
          <thead><tr><th scope="col">Name</th><th scope="col">What it identifies</th><th scope="col">Where to verify it</th></tr></thead>
          <tbody>
            <tr>
              <th scope="row">RoboSkin.ai</th>
              <td>Independent editorial publication covering robot skin and tactile AI. Its editors maintain the RoboSkin Tactile Research Index.</td>
              <td><Link href="/">RoboSkin.ai homepage</Link></td>
            </tr>
            <tr>
              <th scope="row">QiTeng’s RoboSkin</th>
              <td>Dongguan Qiteng Intelligent Technology Co., Ltd. uses the brand for knitted outer covers for robots. Steven Yang discloses a past collaboration with the company.</td>
              <td><a href="https://www.iotesensor.cn/sz/ExhibitorView-7213">IOTE exhibitor profile (Chinese and English)</a><br />
                <Link href="/about#past-collaboration">Steven Yang’s disclosure</Link></td>
            </tr>
            <tr>
              <th scope="row">BeBop RoboSkin</th>
              <td>BeBop Sensors uses RoboSkin for its fabric-based tactile sensing product for robots.</td>
              <td><a href="https://bebopsensors.com/robotics/">BeBop Sensors robotics product page</a></td>
            </tr>
            <tr>
              <th scope="row">EU FP7 ROBOSKIN</th>
              <td>European research consortium, grant agreement 231500. The University of Genoa coordinated the project, which ran from 2009 to 2012.</td>
              <td><a href="https://cordis.europa.eu/project/id/231500">CORDIS project 231500</a><br />
                <Link href="/research/eu-roboskin-project">RoboSkin.ai project archive</Link></td>
            </tr>
            <tr>
              <th scope="row">MEMS RoboSkin paper</th>
              <td>Sensor paper by Thomas Kammerhofer, Thomas Fazokas and Thomas Thurner of Montanuniversität Leoben, published online on 29 September 2026 in <i>e+i Elektrotechnik und Informationstechnik</i>.</td>
              <td><a className="break-words" href="https://doi.org/10.1007/s00502-026-01455-0">DOI 10.1007/s00502-026-01455-0</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
