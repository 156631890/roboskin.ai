'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { isLibraryCatalog, normalizeQuery, searchLibrary } from '@/lib/library-search.mjs';

type Entry = [href: string, title: string, kind: string, terms?: string];
const shortcuts: Entry[] = [
  ['/sensors#task-selector', 'Compare tactile sensors by task', 'Sensors'],
  ['/datasets#dataset-explorer', 'Find and compare datasets', 'Datasets'],
  ['/guides/gelsight-vs-digit', 'GelSight Mini vs DIGIT', 'Guide'],
  ['/research-index#research-explorer', 'Tactile research index', 'Research'],
  ['/zh', '机器人触觉选型与数据', '中文'],
];

function Lens() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.4" cy="10.4" r="6.9" /><path d="m15.6 15.6 5.1 5.1" />
  </svg>;
}

export default function LibrarySearch({ closeMenus }: { closeMenus: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [catalog, setCatalog] = useState<Entry[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [hotkey, setHotkey] = useState('Ctrl K');
  const [query, setQuery] = useState('');
  const [current, setCurrent] = useState(0);
  const searching = !!normalizeQuery(query);
  const results = useMemo(() => searching ? searchLibrary(query, catalog) : shortcuts, [searching, query, catalog]);

  async function loadCatalog() {
    if (status === 'loading' || status === 'ready') return;
    setStatus('loading');
    try {
      const response = await fetch('/library-search.json', { signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Unavailable');
      const entries: unknown = await response.json();
      if (!isLibraryCatalog(entries)) throw new Error('Invalid catalogue');
      setCatalog(entries);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }

  function openSearch() {
    closeMenus();
    setQuery('');
    setCurrent(0);
    modal.current?.showModal();
    if (list.current) list.current.scrollTop = 0;
    field.current?.focus();
    void loadCatalog();
  }

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setHotkey('⌘ K');
    function shortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches('textarea, input, select'))) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      trigger.current?.click();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  function clearQuery() {
    setQuery('');
    setCurrent(0);
    if (list.current) list.current.scrollTop = 0;
    field.current?.focus();
  }

  function moveTo(next: number) {
    setCurrent(next);
    list.current?.children[next]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  return <>
    <button type="button" ref={trigger} className="site-nav-search" aria-label="Search RoboSkin" aria-haspopup="dialog"
      aria-keyshortcuts="Control+k Meta+k" onClick={openSearch}>
      <Lens /><span>Search</span><kbd>{hotkey}</kbd>
    </button>
    <noscript><a href="/research-index#research-explorer" className="site-search-fallback" aria-label="Search research index"><Lens /></a></noscript>
    <dialog ref={modal} className="library-search" aria-label="Search RoboSkin"
      onClick={(event) => { if (event.target === event.currentTarget) modal.current?.close(); }}>
      <div>
        <div className="library-search-bar">
          <Lens />
          <input ref={field} type="text" role="searchbox" inputMode="search" maxLength={150} autoComplete="off" spellCheck={false} aria-label="Search the library"
            placeholder="Search sensors, datasets, research…" value={query}
            onChange={(event) => { setQuery(event.target.value); setCurrent(0); if (list.current) list.current.scrollTop = 0; }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') {
                event.preventDefault();
                modal.current?.close();
                return;
              }
              if (!results.length) return;
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                moveTo((current + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
              } else if (event.key === 'Enter') {
                event.preventDefault();
                list.current?.querySelectorAll('a')[current]?.click();
              }
            }} />
          {query && <button type="button" className="library-search-clear" onClick={clearQuery}>Clear</button>}
          <button type="button" aria-label="Close search" onClick={() => modal.current?.close()}>
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5" /></svg>
          </button>
        </div>
        <div className="library-search-info" role="status">
          {status === 'error' ? <>Search is unavailable. <button type="button" onClick={() => void loadCatalog()}>Try again</button> or <Link href="/research-index" onClick={() => modal.current?.close()}>browse research</Link>.</>
            : !searching ? 'Quick links' : status === 'loading' ? 'Loading the library…' :
            results.length ? results.length + (results.length === 1 ? ' match' : ' matches') :
            <>No matches. Try a sensor name, a topic, or <button type="button" onClick={clearQuery}>clear the search</button>.</>}
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {results[current] && `${current + 1} of ${results.length}. ${results[current][1]}, ${results[current][2]}`}
        </span>
        <ul ref={list}>
          {results.map(([href, title, kind], index) => (
            <li key={href}>
              <Link href={href} prefetch={false} data-highlight={current === index || undefined}
                onFocus={() => setCurrent(index)} onMouseMove={() => setCurrent(index)}
                onClick={() => modal.current?.close()}>
                <span>{title}</span><small>{kind}</small>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  </>;
}
