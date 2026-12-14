"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

const NAV_ITEMS: ReadonlyArray<{ href: string; label: string; badge?: number }> = [
  { href: "/", label: "Overview" },
  { href: "/sources", label: "Sources" },
  { href: "/collections", label: "Collection" },
  { href: "/runs/run-demo-complete", label: "Inbox", badge: 3 },
  { href: "/runs/run-demo-complete/export", label: "Export" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { resetDemo } = useWorkspace();
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header" role="banner">
        <div className="header-inner">
          <Link className="wordmark" href="/" onClick={() => setMenuOpen(false)}>
            <span className="wordmark-mark"><Icon name="trail" size={20} /></span>
            <span>VerityTrail</span>
          </Link>
          <nav aria-label="Primary" className="primary-nav desktop-nav">
            {NAV_ITEMS.map((item) => (
              <Link aria-current={isActive(item.href) ? "page" : undefined} className={`nav-link ${isActive(item.href) ? "nav-link-active" : ""}`} href={item.href} key={item.href}>
                <span>{item.label}</span>
                {item.badge ? <span aria-label={`${item.badge} unreviewed alerts`} className="count-badge">{item.badge}</span> : null}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} className="icon-button menu-trigger" onClick={() => setMenuOpen((open) => !open)} type="button"><Icon name={menuOpen ? "close" : "menu"} size={20} /></button>
            <div className="user-menu-wrap">
              <button aria-expanded={userMenuOpen} aria-haspopup="menu" className="user-trigger" onClick={() => setUserMenuOpen((open) => !open)} type="button">
                <span className="user-avatar">AO</span><span className="user-trigger-copy"><strong>Ada Okafor</strong><span>Curator</span></span><Icon name="chevron-down" size={16} />
              </button>
              {userMenuOpen ? <div className="user-menu" role="menu"><div className="user-menu-details"><strong>Ada Okafor</strong><span>ada@demo.veritytrail.test</span></div><div className="user-menu-divider" /><button role="menuitem" type="button">Account settings</button><button role="menuitem" onClick={() => { resetDemo(); setUserMenuOpen(false); }} type="button">Reset demo data</button><Link className="user-menu-action" href="/login" role="menuitem" onClick={() => setUserMenuOpen(false)}>Sign out</Link></div> : null}
            </div>
          </div>
        </div>
        <div className="demo-banner" role="status"><div className="page-container demo-banner-inner"><Icon name="flask" size={18} /><span><strong>Demo data:</strong> these documents are examples, not official notices.</span></div></div>
      </header>

      {menuOpen ? <><button aria-label="Close menu" className="mobile-menu-scrim" onClick={() => setMenuOpen(false)} type="button" /><aside aria-label="Mobile navigation" className="mobile-nav-sheet"><div className="mobile-nav-heading"><span>Workspace</span><span className="mobile-role">Curator</span></div><nav aria-label="Mobile primary">{NAV_ITEMS.map((item) => <Link aria-current={isActive(item.href) ? "page" : undefined} className={`mobile-nav-link ${isActive(item.href) ? "mobile-nav-link-active" : ""}`} href={item.href} key={item.href} onClick={() => setMenuOpen(false)}><span>{item.label}</span>{item.badge ? <span className="count-badge">{item.badge}</span> : null}</Link>)}</nav><div className="mobile-nav-footer"><strong>Ada Okafor</strong><span>ada@demo.veritytrail.test</span></div></aside></> : null}

      <main id="main-content">{children}</main>
      <footer className="site-footer"><div className="page-container footer-inner"><a href="#not-claimed">What this tool does not claim</a><span>Coverage is limited to the versions and materials you selected</span><span className="app-version">VerityTrail v0.1</span></div></footer>
    </div>
  );
}

