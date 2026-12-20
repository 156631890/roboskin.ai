'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

// Use existing article anchors, including hand-authored ones. Never mutate headings or copy a table of contents into the crawlable body.
function pageSections() {
  const sections = new Map<string, string>();
  const elements = document.querySelectorAll<HTMLElement>('main h2, main #task-selection-heading, main #research-explorer');
  elements.forEach((heading) => {
    if (heading.closest('details:not([open])')) return;
    const parent = heading.closest('section[id]');
    const id = parent?.getAttribute('aria-labelledby') === heading.id ? parent.id : heading.id || parent?.id;
    const label = heading.id === 'research-explorer' ? 'Search records' : heading.textContent?.trim();
    if (id && label && !sections.has(id)) sections.set(id, label);
  });
  return Array.from(sections);
}

export default function ReadingTools() {
  const path = usePathname();
  const panel = useRef<HTMLDialogElement>(null);
  const [sections, setSections] = useState<[string, string][]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const page = document.querySelector('main');
    if (!page || !page.querySelector('.seo-topic-article, .article-page, .research-data-explorer, .tutorial-article, .research-library-intro')) return;
    let previous = false;
    function onScroll() {
      const next = window.scrollY > Math.max(600, window.innerHeight * .85);
      if (next !== previous) setVisible(next);
      previous = next;
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);

  if (!visible) return null;
  return (
    <div className="reading-tools">
      <button type="button" aria-haspopup="dialog" aria-label="Jump to a section" title="Jump to a section"
        onClick={() => { setSections(pageSections()); panel.current?.showModal(); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h.1M4 12h.1M4 18h.1M9 6h11M9 12h11M9 18h11" />
        </svg>
      </button>
      <a href="#main-content" aria-label="Back to top" title="Back to top">
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20V4m-7 7 7-7 7 7" />
        </svg>
      </a>
      <dialog ref={panel} aria-label="Jump to a section" onClick={(event) => {
        if (event.target === event.currentTarget) panel.current?.close();
      }}>
        <div>
          <div className="reading-tools-heading">
            <strong>On this page</strong>
            <button type="button" aria-label="Close contents" onClick={() => panel.current?.close()}>×</button>
          </div>
          <div className="reading-tools-list">
            <a href="#main-content" onClick={() => panel.current?.close()}>Back to top</a>
            {sections.map(([id, title]) => (
              <a key={id} href={'#' + id} onClick={() => panel.current?.close()}>{title}</a>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
