'use client';

import IntentLink from '@/components/IntentLink';
import ReadingTools from '@/components/ReadingTools';
import LibrarySearch from '@/components/LibrarySearch';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { primaryNavigation } from '@/content/site';

const desktopNavigation = primaryNavigation.filter(({ href }) => href !== '/' && href !== '/about');
const directories = [{ href: '/sensors', label: 'Sensors' }, { href: '/datasets', label: 'Datasets' }];
const mainLinks = [...directories, ...desktopNavigation.filter(({ href }) => ['/research', '/resources'].includes(href))];
const topics = [
  ...desktopNavigation.filter(({ href }) => !mainLinks.some((link) => link.href === href)),
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/glossary', label: 'Glossary' },
];
const more = [{ href: '/research-index#research-explorer', label: 'Research index' }, { href: '/zh', label: '中文指南' }];

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.65">
      <path d="M3 19a15 15 0 0 1 30 0v2M5 26c2.3-1.7 2.7-4.2 2.7-7a10.3 10.3 0 1 1 20.6 0c0 3.7-.4 7.2-2.2 10.6M8.7 29.2c2.7-2.8 3.7-6.1 3.7-10.2a5.6 5.6 0 0 1 11.2 0c0 4.6-.8 9.1-3.3 13M13.4 31.8c3-3.7 4.6-7.7 4.6-12.8" />
    </svg>
  );
}

function Arrow() {
  return <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 12.5 12 4M4 4h8v8" />
  </svg>;
}

export default function Navigation() {
  const pathname = usePathname();
  const [menu, setMenu] = useState<'topics' | 'mobile' | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const topicsButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const closeMenus = () => setMenu(null);
  const activePath = (href: string) => pathname === href.split('#')[0] || (href !== '/' && pathname.startsWith(`${href}/`));

  useEffect(() => {
    if (!menu) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setMenu(null);
      (menu === 'topics' ? topicsButtonRef : menuButtonRef).current?.focus();
    }
    function onResize() {
      if (window.innerWidth > 1100 ? menu === 'mobile' : menu === 'topics') setMenu(null);
    }
    function closeOutside(event: Event) {
      const target = event.target as Node;
      if (!navigationRef.current?.contains(target) ||
        (menu === 'topics' && !topicsButtonRef.current?.parentElement?.contains(target))) setMenu(null);
    }
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [menu]);

  function linkTo(link: { href: string; label: string }, className: string) {
    const active = activePath(link.href);
    return (
      <IntentLink key={link.href} href={link.href} className={className} onClick={closeMenus}
        data-active={active ? 'true' : undefined} aria-current={active ? 'page' : undefined}
        lang={link.href === '/zh' ? 'zh-Hans' : undefined}>
        {link.label}
      </IntentLink>
    );
  }

  return (
    <nav ref={navigationRef} className="site-nav" aria-label="Primary navigation">
      <div className="container-shell">
        <div className="site-nav-inner">
          <IntentLink href="/" className="site-logo" aria-label="RoboSkin.ai home" onClick={closeMenus}>
            <BrandMark />
            <span className="site-wordmark">RoboSkin<span>.ai</span></span>
          </IntentLink>
          <div className="site-nav-links">
            {mainLinks.map((link) => linkTo(link, 'site-nav-link'))}
            <div className="site-topics">
              <button type="button" ref={topicsButtonRef} className="site-nav-link" aria-controls="topic-navigation"
                aria-expanded={menu === 'topics'} onClick={() => setMenu(menu === 'topics' ? null : 'topics')}
                data-active={topics.some(({ href }) => activePath(href)) || undefined}>
                Topics
                <svg width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
              </button>
              <div id="topic-navigation" hidden={menu !== 'topics'}>
                {[...topics, ...more].map((link) => linkTo(link, 'site-topic-link'))}
              </div>
            </div>
          </div>
          <div className="site-nav-actions">
            <ReadingTools key={pathname} />
            <LibrarySearch closeMenus={closeMenus} />
            <IntentLink href="/weekly-reports" className="site-nav-cta"
              aria-current={pathname === '/weekly-reports' ? 'page' : undefined} onClick={closeMenus}>
              Paid reports <Arrow />
            </IntentLink>
            <noscript><a className="site-menu-fallback" href="#site-sections">Menu</a></noscript>
            <button ref={menuButtonRef} type="button" onClick={() => setMenu(menu === 'mobile' ? null : 'mobile')}
              aria-expanded={menu === 'mobile'} aria-controls="mobile-navigation"
              aria-label={menu === 'mobile' ? 'Close navigation menu' : 'Open navigation menu'} className="site-menu-button">
              <span aria-hidden="true" className="site-menu-icon" data-open={menu === 'mobile' ? 'true' : undefined}>
                <span /><span />
              </span>
            </button>
          </div>
        </div>
      </div>
      <div id="mobile-navigation" hidden={menu !== 'mobile'} className="site-mobile-menu">
        <div className="container-shell">
          <div className="site-mobile-main">
            {mainLinks.map((link) => linkTo(link, 'site-mobile-link'))}
          </div>
          <div className="site-mobile-links">
            {[...topics, ...more, ...primaryNavigation.filter(({ href }) => href === '/' || href === '/about')].map((link) => linkTo(link, 'site-mobile-link'))}
          </div>
          <IntentLink href="/weekly-reports" onClick={closeMenus} className="site-mobile-cta"
            aria-current={pathname === '/weekly-reports' ? 'page' : undefined}>
            Paid research reports · US$9.90/month <Arrow />
          </IntentLink>
          <IntentLink href="/contact?requestType=research" onClick={closeMenus} className="site-mobile-source">
            Contribute a research source <Arrow />
          </IntentLink>
        </div>
      </div>
    </nav>
  );
}
