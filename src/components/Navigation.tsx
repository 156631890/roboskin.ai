'use client';

import IntentLink from '@/components/IntentLink';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { primaryNavigation } from '@/content/site';

const desktopNavigation = primaryNavigation.filter(({ href }) => href !== '/' && href !== '/about');

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      {Array.from({ length: 9 }).map((_, index) => (
        <span key={index} data-active={[1, 4, 7].includes(index) ? 'true' : undefined} />
      ))}
    </span>
  );
}

export default function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeAboveMobileBreakpoint = () => {
      if (window.innerWidth > 1100) setMobileMenuOpen(false);
    };
    const closeOutsideNavigation = (event: PointerEvent) => {
      if (!navigationRef.current?.contains(event.target as Node)) setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeAboveMobileBreakpoint);
    document.addEventListener('pointerdown', closeOutsideNavigation);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeAboveMobileBreakpoint);
      document.removeEventListener('pointerdown', closeOutsideNavigation);
    };
  }, [mobileMenuOpen]);

  return (
    <nav ref={navigationRef} className="site-nav" aria-label="Primary navigation">
      <div className="container-shell">
        <div className="site-nav-inner">
          <IntentLink href="/" className="site-logo" aria-label="RoboSkin.ai home" onClick={() => setMobileMenuOpen(false)}>
            <BrandMark />
            <span className="site-wordmark">
              RoboSkin<span>.ai</span>
            </span>
          </IntentLink>

          <div className="site-nav-links">
            {desktopNavigation.map((link) => {
              const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(`${link.href}/`));
              return (
                <IntentLink
                  key={link.href}
                  href={link.href}
                  className="site-nav-link"
                  data-active={active ? 'true' : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </IntentLink>
              );
            })}
          </div>

          <div className="site-nav-actions">
            <IntentLink
              href="/research-index#research-explorer"
              className="site-nav-search"
              aria-label="Search research index"
              onClick={() => setMobileMenuOpen(false)}
              aria-current={pathname === '/research-index' ? 'page' : undefined}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <span>Research index</span>
            </IntentLink>
            <IntentLink
              href="/weekly-reports"
              className="site-nav-cta"
              aria-current={pathname === '/weekly-reports' ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Paid research reports <span aria-hidden="true">↗</span>
            </IntentLink>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="site-menu-button"
            >
              <span aria-hidden="true" className="site-menu-icon" data-open={mobileMenuOpen ? 'true' : undefined}>
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div id="mobile-navigation" className="site-mobile-menu">
          <div className="container-shell">
            <IntentLink
              href="/weekly-reports"
              onClick={() => setMobileMenuOpen(false)}
              className="site-mobile-cta"
              aria-current={pathname === '/weekly-reports' ? 'page' : undefined}
            >
              Paid research reports · US$9.90/month <span aria-hidden="true">↗</span>
            </IntentLink>
            <p className="site-mobile-label">Explore RoboSkin.ai</p>
            <div className="site-mobile-links">
              {primaryNavigation.map((link, index) => {
                const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(`${link.href}/`));
                return (
                  <IntentLink
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="site-mobile-link"
                    data-active={active ? 'true' : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {link.label}
                  </IntentLink>
                );
              })}
            </div>
            <IntentLink
              href="/contact?requestType=research"
              onClick={() => setMobileMenuOpen(false)}
              className="site-mobile-cta"
            >
              Contribute a research source <span aria-hidden="true">↗</span>
            </IntentLink>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
