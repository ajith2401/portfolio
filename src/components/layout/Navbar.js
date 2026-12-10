'use client';

import Link from 'next/link';
import { useState, useContext, useEffect, useRef } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { ThemeContext } from '../theme/themeProvider';
import { ThemeToggleAnimated } from '../ui/button/ThemeToggleButton';
import ContactForm from '../ui/ContactForm';
import eventEmitter from '@/lib/eventEmitter';

// Grouped navigation: 5 top-level entries instead of 9 flat links.
const NAV = [
  { href: '/', label: 'Home' },
  {
    label: 'Writing',
    items: [
      { href: '/writer', label: 'Writer', hint: 'Profile & philosophy' },
      { href: '/books', label: 'Books', hint: 'Five published collections' },
      { href: '/quill', label: 'Quill', hint: 'Poems, stories & essays' },
    ],
  },
  {
    label: 'Film',
    items: [
      { href: '/screenwriter', label: 'Screenwriter', hint: 'Screenplays & treatments' },
      { href: '/filmmaker', label: 'Filmmaker', hint: 'Independent film work' },
    ],
  },
  {
    label: 'Engineering',
    items: [
      { href: '/devfolio', label: 'DevFolio', hint: 'Projects & case studies' },
      { href: '/blog', label: 'Blog', hint: 'Technical writing' },
    ],
  },
  { href: '/about', label: 'About' },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const pathname = usePathname();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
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

  const NavLink = ({ href, children }) => (
    <Link
      href={href}
      className={`relative text-primary transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-1 py-0.5 ${
        isActive(href)
          ? 'text-accent-primary font-medium'
          : 'hover:text-accent-primary'
      }`}
    >
      {children}
      <span
        className={`absolute -bottom-1 left-0 h-0.5 transition-all duration-300 bg-accent-primary
          ${isActive(href) ? 'w-full' : 'w-0 group-hover:w-full'}`}
      />
    </Link>
  );

  const openContactForm = () => {
    setIsContactFormOpen(true);
    // Close mobile menu if open
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  };

  return (
    <>
      <nav ref={navRef} className="sticky top-0 z-50 w-full backdrop-blur-md transition-all duration-300 bg-card/80 border-b border-color">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link 
            href="/" 
            style={{ color: 'var(--logo-color)' }}
            className="flex items-start p-0 w-[200px] h-[30px] font-great-vibes text-logo leading-[30px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded-sm"
          >
            Ajith Kumar
          </Link>

          {/* Mobile Menu Section */}
          <div className="lg:hidden flex items-center space-x-2">
            {/* Theme Toggle for Mobile */}
            <ThemeToggleAnimated />
            <button
              className="p-2 rounded-xl transition-colors bg-tertiary/50 hover:bg-tertiary text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>    
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <ul className="flex items-center gap-5 text-sm">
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
                      className={`inline-flex items-center gap-1 rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        groupActive(entry) ? 'font-medium text-accent-primary' : ''
                      }`}
                    >
                      {entry.label}
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${openGroup === entry.label ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openGroup === entry.label && (
                      <div id={`nav-group-${entry.label}`} className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
                        <ul className="min-w-[15rem] rounded-xl border border-color bg-[var(--bg-secondary)] p-2 shadow-lg">
                          {entry.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                aria-current={isActive(item.href) ? 'page' : undefined}
                                className={`block rounded-lg px-3 py-2 hover:bg-[var(--bg-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                                  isActive(item.href) ? 'bg-[var(--bg-tertiary)]' : ''
                                }`}
                              >
                                <span className="block text-sm font-medium">{item.label}</span>
                                <span className="block text-xs text-[var(--text-muted)]">{item.hint}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ) : (
                  <li key={entry.href}>
                    <NavLink href={entry.href}>{entry.label}</NavLink>
                  </li>
                )
              )}
              <li>
                <button 
                  onClick={openContactForm}
                  className={`
                    ml-2 px-5 py-2 rounded-full transition-all duration-300 text-sm font-medium
                    ${isDark
                      ? 'bg-primary-400 text-slate-900 hover:bg-primary-300'
                      : 'bg-primary-600 text-white hover:bg-primary-700'}
                    hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2
                  `}
                >
                  Contact Me
                </button>
              </li>
              
              {/* Add Subscribe button */}
              <li>
                <button 
                  onClick={handleSubscribe}
                  className={`
                    px-3.5 py-1.5 rounded-full transition-all duration-300 text-xs font-medium
                    border border-primary-400 text-primary-600
                    hover:bg-primary-50 dark:hover:bg-primary-900/30
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2
                  `}
                >
                  Subscribe
                </button>
              </li>
            </ul>
          </div>
          
          <div className="hidden lg:flex">
            <ThemeToggleAnimated />
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div className={`
            lg:hidden px-6 py-4 animate-slide-down
            bg-[var(--bg-secondary)] border-t border-color
            max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain
          `}>
            <ul className="flex flex-col gap-1">
              {NAV.map((entry) =>
                entry.items ? (
                  <li key={entry.label}>
                    <p className="px-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {entry.label}
                    </p>
                    <ul>
                      {entry.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            aria-current={isActive(item.href) ? 'page' : undefined}
                            className={`flex min-h-[44px] items-center rounded-lg px-3 ${isActive(item.href) ? 'bg-[var(--bg-tertiary)] font-medium' : ''}`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={entry.href}>
                    <Link
                      href={entry.href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={isActive(entry.href) ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center rounded-lg px-3 ${isActive(entry.href) ? 'bg-[var(--bg-tertiary)] font-medium' : ''}`}
                    >
                      {entry.label}
                    </Link>
                  </li>
                )
              )}
              <li>
                <button 
                  onClick={openContactForm}
                  className={`
                    w-full px-6 py-2.5 rounded-full transition-all duration-300 text-sm font-medium
                    ${isDark
                      ? 'bg-primary-400 text-slate-900 hover:bg-primary-300'
                      : 'bg-primary-600 text-white hover:bg-primary-700'}
                    hover:shadow-lg
                  `}
                >
                  Contact Me
                </button>
              </li>
              
              {/* Add Subscribe button for mobile menu */}
              <li>
                <button 
                  onClick={handleSubscribe}
                  className={`
                    w-full px-6 py-2 mt-2 rounded-full transition-all duration-300
                    border border-primary-400 text-primary-600
                    hover:bg-primary-50 dark:hover:bg-primary-900/30
                  `}
                >
                  Subscribe to Updates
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