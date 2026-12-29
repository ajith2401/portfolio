'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { ThemeToggleAnimated } from '../ui/button/ThemeToggleButton';
import ContactForm from '../ui/ContactForm';
import eventEmitter from '@/lib/eventEmitter';

// Ordered by priority: engineering is the profession, writing the origin, film the next step.
// The name in the corner links home, so there is no separate Home entry.
const NAV = [
  {
    label: 'Work',
    items: [
      { href: '/devfolio', label: 'Projects', hint: 'What I built and my role' },
      { href: '/blog', label: 'Engineering notes', hint: 'Technical writing' },
    ],
  },
  {
    label: 'Writing',
    items: [
      { href: '/writer', label: 'Writer', hint: 'Where I started' },
      { href: '/books', label: 'Books', hint: 'Five published collections' },
      { href: '/quill', label: 'Quill', hint: 'Poems, stories and essays' },
    ],
  },
  {
    label: 'Film',
    items: [
      { href: '/filmmaker', label: 'Filmmaker', hint: 'Films in development' },
      { href: '/screenwriter', label: 'Screenwriter', hint: 'Screenplays and treatments' },
    ],
  },
  { href: '/about', label: 'About' },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const pathname = usePathname();
  const navRef = useRef(null);

  // Close menu on Escape key or click outside
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!openGroup) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenGroup(null);
        navRef.current?.querySelector(`[data-group-trigger="${openGroup}"]`)?.focus();
      }
    };
    const onDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenGroup(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [openGroup]);

  useEffect(() => {
    setOpenGroup(null);
    setIsMenuOpen(false);
  }, [pathname]);

  // Listen for showContactModal event to trigger dialog from anywhere (e.g. footer)
  useEffect(() => {
    const handleOpenContact = () => setIsContactFormOpen(true);
    if (eventEmitter) {
      eventEmitter.on('showContactModal', handleOpenContact);
    }
    return () => {
      if (eventEmitter) {
        eventEmitter.off('showContactModal', handleOpenContact);
      }
    };
  }, []);

  // Add handleSubscribe function
  const handleSubscribe = () => {
    if (eventEmitter) {
      eventEmitter.emit('showSubscriptionModal');
    }
  };

  const isActive = (path) => (path === '/' ? pathname === '/' : pathname === path || pathname?.startsWith(`${path}/`));
  const groupActive = (group) => group.items.some((item) => isActive(item.href));

  const openContactForm = () => {
    setIsContactFormOpen(true);
    // Close mobile menu if open
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  };

  return (
    <>
      <nav ref={navRef} className="ink-nav sticky top-0 z-50 w-full border-b border-border-color">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            aria-label="Ajithkumar R, home"
            className="group flex items-baseline gap-2.5 rounded-sm text-[1.0625rem] font-semibold tracking-[-0.005em] text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
          >
            Ajithkumar R
            <span lang="ta" className="hidden font-tamil text-[0.8125rem] font-normal !leading-none text-[var(--text-muted)] sm:inline">
              அஜித்குமார்
            </span>
          </Link>

          {/* Mobile */}
          <div className="flex items-center gap-1 lg:hidden">
            <ThemeToggleAnimated />
            <button
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-color px-4 text-[0.9375rem] text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
              <span>{isMenuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>

          {/* Desktop */}
          <div className="hidden items-center gap-2 lg:flex">
            <ul className="flex items-center gap-1 text-[0.9375rem]">
              {NAV.map((entry) =>
                entry.items ? (
                  <li
                    key={entry.label}
                    className="relative"
                    onMouseEnter={() => setOpenGroup(entry.label)}
                    onMouseLeave={() => setOpenGroup((g) => (g === entry.label ? null : g))}
                  >
                    <button
                      type="button"
                      data-group-trigger={entry.label}
                      aria-expanded={openGroup === entry.label}
                      aria-controls={`nav-group-${entry.label}`}
                      onClick={(e) => {
                        // Keyboard (detail 0) toggles. Mouse/touch only opens: hover already opened it, so a
                        // toggle would close it under the pointer. They close via mouse-leave, Escape or outside click.
                        if (e.detail === 0) setOpenGroup((g) => (g === entry.label ? null : entry.label));
                        else setOpenGroup(entry.label);
                      }}
                      className={`ink-navlink inline-flex items-center gap-1 ${groupActive(entry) ? 'is-active' : ''}`}
                    >
                      {entry.label}
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 opacity-70 transition-transform duration-200 ${openGroup === entry.label ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openGroup === entry.label && (
                      <div id={`nav-group-${entry.label}`} className="absolute left-0 top-full z-50 pt-2">
                        <ul className="min-w-[16rem] border border-border-color bg-[var(--bg-secondary)] py-1.5 shadow-[0_18px_40px_-18px_var(--shadow-strong)]">
                          {entry.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                aria-current={isActive(item.href) ? 'page' : undefined}
                                className={`block px-4 py-2.5 hover:bg-[var(--bg-tertiary)] focus-visible:bg-[var(--bg-tertiary)] focus-visible:outline-none ${
                                  isActive(item.href) ? 'bg-[var(--bg-tertiary)]' : ''
                                }`}
                              >
                                <span className="block font-medium text-primary">{item.label}</span>
                                <span className="block text-[0.8125rem] italic text-[var(--text-muted)]">{item.hint}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ) : (
                  <li key={entry.href}>
                    <Link
                      href={entry.href}
                      aria-current={isActive(entry.href) ? 'page' : undefined}
                      className={`ink-navlink ${isActive(entry.href) ? 'is-active' : ''}`}
                    >
                      {entry.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
            <button onClick={openContactForm} className="ink-btn ml-2 !min-h-[40px] !px-4 !text-[0.9375rem]">
              Contact
            </button>
            <ThemeToggleAnimated />
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-border-color bg-[var(--bg-primary)] px-5 pb-6 pt-2 lg:hidden">
            <ul className="flex flex-col">
              {NAV.map((entry) =>
                entry.items ? (
                  <li key={entry.label} className="border-b border-border-color py-3">
                    <p className="pb-1 text-[0.875rem] italic text-[var(--text-muted)]">{entry.label}</p>
                    <ul>
                      {entry.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            aria-current={isActive(item.href) ? 'page' : undefined}
                            className={`flex min-h-[44px] items-center justify-between text-[1.375rem] leading-tight text-primary ${isActive(item.href) ? 'underline decoration-1 underline-offset-4' : ''}`}
                          >
                            {item.label}
                            <span className="text-[0.8125rem] italic text-[var(--text-muted)]">{item.hint}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={entry.href} className="border-b border-border-color py-3">
                    <Link
                      href={entry.href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={isActive(entry.href) ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center text-[1.375rem] leading-tight text-primary ${isActive(entry.href) ? 'underline decoration-1 underline-offset-4' : ''}`}
                    >
                      {entry.label}
                    </Link>
                  </li>
                )
              )}
              <li className="pt-5">
                <button onClick={openContactForm} className="ink-btn ink-btn-solid w-full">
                  Contact me
                </button>
              </li>
            </ul>
          </div>
        )}
      </nav>

      {/* Contact Form Modal */}
      <ContactForm 
        isOpen={isContactFormOpen} 
        onClose={() => setIsContactFormOpen(false)} 
      />
    </>
  );
};

export default Navbar;