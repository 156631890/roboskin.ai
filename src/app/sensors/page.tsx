import { RateWindow } from '@/components/SensorChecks';
import { SensorComparisonTable } from '@/components/HubComparisonTables';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import TactileSensorExplorer from '@/components/TactileSensorExplorer';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { sensorDetailPages } from '@/content/sensor-detail-pages';
import { researchManufacturingRelations } from '@/lib/research-entity-relations';
import { buildTactileSensorsJsonLd } from '@/lib/seo';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';
import { tactileSensorEntries } from '@/lib/tactile-sensors';

const page = getSeoTopicPage('/sensors');

export function generateMetadata(): Metadata {
  if (!page) return { title: 'Tactile sensors topic not found' };
  return buildSeoTopicMetadata(page);
}

export default function TactileSensorsPage() {
  if (!page) notFound();
  const manufacturerOrganizationIds = Object.fromEntries(
    researchManufacturingRelations
      .filter((relation) => relation.fromType === 'sensor')
      .map((relation) => [relation.fromId, relation.toId]),
  );
  const manufacturerOrganizationLinks = Object.fromEntries(
    Object.entries(manufacturerOrganizationIds).map(([sensorId, organizationId]) => [
      sensorId,
      `/organizations#organization-${organizationId}`,
    ]),
  );
  const detailLinks = { ...Object.fromEntries(sensorDetailPages.map((item) => [item.path.split('/').at(-1)!, item.path])), uskin: '/sensors/xela-uskin' };

  return (
    <>
      <JsonLd data={buildTactileSensorsJsonLd(tactileSensorEntries, manufacturerOrganizationIds)} />
      <SeoTopicArticle page={page} leadHref="#task-selector" leadLabel="Choose by task" leadContent={
        <><TactileSensorExplorer
          entries={tactileSensorEntries}
          organizationLinks={manufacturerOrganizationLinks}
          detailLinks={detailLinks}
        /><RateWindow /><SensorComparisonTable detailLinks={detailLinks} /></>
      } />
    </>
  );
}
