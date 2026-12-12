'use client';

import Link from 'next/link';
import { useState, type ComponentProps } from 'react';

type IntentLinkProps = Omit<ComponentProps<typeof Link>, 'prefetch' | 'onFocus' | 'onMouseEnter'>;

// Broad navigation lists can otherwise fetch multiple entire route payloads
// as soon as they enter the viewport, even when a reader only wants this page.
export default function IntentLink(props: IntentLinkProps) {
  const [engaged, setEngaged] = useState(false);
  const enablePrefetch = () => setEngaged(true);

  return (
    <Link {...props} prefetch={engaged ? null : false}
      onMouseEnter={enablePrefetch} onFocus={enablePrefetch} />
  );
}
