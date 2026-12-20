'use client';

import { useEffect } from 'react';

// A direct link can point to a record excluded by the current filters.
// Clear filters only for a real missing record, keeping the comparison intact.
export default function useRecordLinks(prefix: string, entries: { id: string }[], restore: () => void) {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      const link = event.target instanceof Element && event.target.closest('a');
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash.startsWith('#' + prefix)) return;
      const id = link.hash.slice(1);
      if (document.getElementById(id) || !entries.some((entry) => prefix + entry.id === id)) return;
      restore();
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [entries, prefix, restore]);
}
