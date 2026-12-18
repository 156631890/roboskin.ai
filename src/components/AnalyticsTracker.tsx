'use client';

import { track as trackVercel } from '@vercel/analytics';
import { trackGeoEvent } from '@/lib/geoinflow.mjs';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { evidenceBatch, growthBatchForPath, resourceGrowthBatch } from '@/lib/growth-batches.mjs';
import { referralLandingSource } from '@/lib/referral-attribution.mjs';
import { publicResourceIntent, robotDataResource, sensorEvaluationResource } from '@/lib/google-analytics.mjs';

function cleanLabel(value: string) {
  return value.replace(/\s+/g, ' ').trim().slice(0, 80);
}

function track(...args: Parameters<typeof trackVercel>) {
  trackVercel(...args);
  trackGeoEvent(args[0], args[1]);
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const landingRecorded = useRef(false);
  const tutorialRecorded = useRef('');

  useEffect(() => {
    // Preserve first-landing events while the existing Analytics component hydrates.
    // This is the Vercel SDK queue; Analytics still owns script loading and delivery.
    window.va ??= (event, properties) => {
      window.vaq ??= [];
      window.vaq.push([event, properties]);
    };
  }, []);

  useEffect(() => {
    const tutorials = ['/robotics-programming', '/guides/ros2-tactile-sensing', '/guides/python-tactile-data-processing', '/guides/lerobot-dataset-format', '/guides/tactile-sensor-calibration'];
    if (tutorials.includes(pathname) && tutorialRecorded.current !== pathname) {
      track('Tutorial Visit', { path: pathname, batch: 'programming-2026-09-16' });
    }
    tutorialRecorded.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (landingRecorded.current) return;
    landingRecorded.current = true;

    const referral = referralLandingSource(window.location.href, document.referrer);

    if (referral) {
      track('Referral Landing', { source: referral, path: pathname, batch: growthBatchForPath(pathname) });
    }
  }, [pathname]);

  useEffect(() => {
    const seen = new Set<number>();

    function trackScrollDepth() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const depth = Math.round((window.scrollY / scrollable) * 100);
      [25, 50, 75].forEach((threshold) => {
        if (depth >= threshold && !seen.has(threshold)) {
          seen.add(threshold);
          track('Reading Depth', { depth: threshold, path: pathname, batch: growthBatchForPath(pathname) });
        }
      });
    }

    window.addEventListener('scroll', trackScrollDepth, { passive: true });
    return () => window.removeEventListener('scroll', trackScrollDepth);
  }, [pathname]);

  useEffect(() => {
    function trackIntent(event: MouseEvent) {
      const anchor = (event.target as HTMLElement).closest('a');
      if (!anchor) return;

      const url = new URL(anchor.href, window.location.href);
      const label = cleanLabel(anchor.textContent ?? '');
      const properties = { from: pathname, target: url.pathname, label, batch: growthBatchForPath(pathname) };

      const robotData = url.origin === window.location.origin ? robotDataResource(url.pathname) : null;
      if (robotData) {
        track(robotData.event === 'resource_download' ? 'Robot Data Resource Download' : 'Robot Data Resource Open', {
          from: pathname, target: url.pathname, resource_id: robotData.id,
        });
        return;
      }

      if (url.origin === window.location.origin && anchor.hasAttribute('data-resource-route')) {
        track('Research Resource Route Open', { ...properties, resource: anchor.getAttribute('data-resource-route')!, batch: resourceGrowthBatch });
      }

      if (url.origin === window.location.origin && url.pathname === '/resources/tactile-experiment-worksheet.csv') {
        track('Experiment Worksheet Download', { ...properties, batch: resourceGrowthBatch });
        return;
      }

      if (url.origin === window.location.origin && anchor.hasAttribute('data-search-route')) {
        track('Search Route Open', { ...properties, section: url.hash, batch: '2026-09-20-search-entry-routes' });
      }

      const resource = publicResourceIntent(new URL(window.location.href), url, anchor.dataset?.resourceEntry);
      if (resource) {
        const { resource_id, resource_entry } = resource.parameters;
        const intent = { from: pathname, target: url.pathname, resource_id, ...(resource_entry && { resource_entry }) };
        if (url.pathname.startsWith('/tutorials/')) {
          const name = resource.name === 'resource_open' ? 'Tutorial Resource Open'
            : url.pathname.endsWith('.zip') ? 'Tutorial Example Download' : 'Tutorial File Download';
          track(name, { ...intent, batch: 'programming-2026-09-16' });
          return;
        }
        if (url.pathname.startsWith('/reports/')) {
          track(resource.name === 'resource_download' ? 'Sample Report Download' : 'Sample Report Open', intent);
          return;
        }
        if (['first-vla-project', 'openvla-action-decoder', 'clamp-file-check'].includes(resource_id) || (resource_id.startsWith('lerobot-') && resource_id !== 'lerobot-guide')) {
          track('Guide Entry Open', intent);
          return;
        }
      }

      if (url.origin === window.location.origin && ['/robotics-programming', '/guides/ros2-tactile-sensing', '/guides/python-tactile-data-processing', '/guides/lerobot-dataset-format', '/guides/tactile-sensor-calibration'].includes(url.pathname) && url.pathname !== pathname) {
        track('Tutorial Open', { ...properties, batch: 'programming-2026-09-16' });
        return;
      }

      if (url.origin === window.location.origin && url.pathname === '/experiment-results.csv') {
        track('Evidence CSV Download', { ...properties, batch: evidenceBatch, source_batch: properties.batch });
        return;
      }

      if (url.origin === window.location.origin && url.pathname === '/benchmarks' && url.hash === '#experiment-evidence') {
        track('Evidence Module Open', { ...properties, batch: evidenceBatch, source_batch: properties.batch });
        return;
      }

      if (url.origin === window.location.origin && /^\/sensors\/[^/]+$/.test(url.pathname)) {
        track('Sensor Guide Open', { ...properties, batch: evidenceBatch, source_batch: properties.batch });
        return;
      }

      if (url.pathname === '/resources/tactile-dataset-selection-checklist.csv') {
        track('Dataset Checklist Download', properties);
        return;
      }

      const sensorEvaluation = sensorEvaluationResource(url.pathname);
      if (url.origin === window.location.origin && sensorEvaluation) {
        // Count resource intent using fixed IDs, never labels or filled-in data.
        track('Sensor Evaluation Template Download', {
          from: pathname, target: url.pathname, batch: properties.batch, resource_id: sensorEvaluation.id,
          interaction: sensorEvaluation.event === 'resource_download' ? 'download' : 'open',
        });
        return;
      }

      if (url.pathname === '/feed.xml') {
        track('RSS Feed Open', properties);
        return;
      }

      if (url.hostname === 'wa.me') {
        track('WhatsApp Intent', properties);
        return;
      }

      if (url.pathname === '/contact') {
        const requestType = url.searchParams.get('requestType') ?? 'general';
        track(requestType === 'research' ? 'Submit Source Intent' : 'Contact Intent', {
          ...properties,
          request_type: requestType,
        });
        return;
      }

      if (url.pathname === '/research-index.csv' || url.pathname === '/research-index.json' || url.pathname === '/downloads/univtac-release-inventory-2026-09-19.csv') {
        track('Research Data Open', { ...properties, format: url.pathname.endsWith('.csv') ? 'CSV' : 'JSON' });
        return;
      }

      if (url.pathname === '/research-services') {
        track('Research Services Open', properties);
        return;
      }

      if (url.origin !== window.location.origin && !url.protocol.startsWith('mailto')) {
        track('Source Open', { ...properties, source_domain: url.hostname });
        return;
      }

      if (/^\/research\/[^/]+$/.test(url.pathname)) {
        track('Research Brief Open', properties);
        return;
      }

      if (/^\/news\/[^/]+$/.test(url.pathname)) {
        track('News Brief Open', properties);
      }
    }

    document.addEventListener('click', trackIntent);
    return () => document.removeEventListener('click', trackIntent);
  }, [pathname]);

  return null;
}
