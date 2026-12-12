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
        Which RoboSkin name are you looking for?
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
      <section className="mt-10 max-w-3xl space-y-4 leading-relaxed text-soft">
        <h2 className="text-2xl font-semibold text-white">How to attribute the RoboSkin name</h2>
        <p>For an editorial definition, comparison or research synthesis, cite the specific RoboSkin.ai page and its displayed update date. If a claim comes from a paper linked there, cite that paper for the experiment and cite RoboSkin.ai for the analysis you used. The <Link href="/editorial-policy" className="text-accent underline">editorial policy</Link> explains how publication dates, revisions and corrections are handled.</p>
        <p>For evidence found in the <Link href="/research-index" className="text-accent underline">RoboSkin Tactile Research Index</Link>, capture the record and its source. For example, a sensor entry may organize a paper’s measurement by modality, form factor and output. The paper remains the reference for the measurement, its experimental conditions and the authors who reported it.</p>
        <p>For the products, identify the manufacturer before describing a capability. QiTeng’s entry refers to knitted outer covers. BeBop’s product page refers to a fabric-based tactile sensor. Use the manufacturer and product named in the source when writing a specification, request or comparison so the reader can trace the claim to the correct item.</p>
        <p>For the EU project, use grant number 231500 and the CORDIS record. For the MEMS work, use the DOI and the authors listed on the article. Both contain versions of the RoboSkin name, while the grant and DOI identify different research outputs.</p>
        <p>If a source gives only the name, verify the author or organization, the date and the object being described. Send the URL and the ambiguous sentence through the <Link href="/contact?requestType=research" className="text-accent underline">research contact page</Link> if a citation here needs clarification.</p>
      </section>
    </section>
  );
}
