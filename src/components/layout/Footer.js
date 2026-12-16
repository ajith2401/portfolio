"use client";

import React from "react";
import Link from "next/link";
import eventEmitter from "@/lib/eventEmitter";

const LINKEDIN = "https://www.linkedin.com/in/ajithkumar-r-a6531a232/";

const COLUMNS = [
  {
    title: "Work",
    links: [
      { name: "Projects", href: "/devfolio" },
      { name: "Engineering notes", href: "/blog" },
      { name: "About", href: "/about" },
    ],
  },
  {
    title: "Writing",
    links: [
      { name: "Writer", href: "/writer" },
      { name: "Books", href: "/books" },
      { name: "Quill archive", href: "/quill" },
    ],
  },
  {
    title: "Film",
    links: [
      { name: "Filmmaker", href: "/filmmaker" },
      { name: "Screenwriter", href: "/screenwriter" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { name: "GitHub", href: "https://github.com/ajith2401" },
      { name: "LinkedIn", href: LINKEDIN },
      { name: "Instagram", href: "https://www.instagram.com/artiphilon" },
      { name: "X", href: "https://x.com/naadodi_08" },
    ],
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const handleContact = () => eventEmitter?.emit("showContactModal");
  const handleSubscribe = () => eventEmitter?.emit("showSubscriptionModal");

  return (
    <footer className="ink-colophon w-full">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-20 sm:px-8 md:pt-24">
        <p className="max-w-[18ch] text-[2.25rem] font-normal leading-[1.08] tracking-[-0.01em] text-white sm:text-[3rem] md:text-[3.5rem]">
          Write to me about a role, a script, or a reading.
        </p>
        <p className="mt-4 max-w-[46ch] text-[1.0625rem] text-[var(--colophon-muted)]">
          I answer every message myself, usually within a few days.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleContact}
            className="ink-btn ink-btn-paper"
          >
            Send a message
          </button>
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-btn ink-btn-on-ink"
          >
            Résumé on LinkedIn
          </a>
        </div>

        <nav
          aria-label="Footer"
          className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/15 pt-10 md:grid-cols-4"
        >
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="text-[0.9375rem] italic text-[var(--colophon-muted)]">
                {col.title}
              </h2>
              <ul className="mt-2">
                {col.links.map((l) => {
                  const external = l.href.startsWith("http");
                  return (
                    <li key={l.name}>
                      {external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ink-colophon-link"
                        >
                          {l.name}
                        </a>
                      ) : (
                        <Link href={l.href} className="ink-colophon-link">
                          {l.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-[0.875rem] text-[var(--colophon-muted)] md:flex-row md:items-center md:justify-between">
          <p>
            © {currentYear} Ajithkumar R, Bengaluru.{" "}
            <span className="italic">
              Set in Newsreader and Noto Serif Tamil.
            </span>
          </p>
          <ul className="flex flex-wrap items-center gap-x-5">
            <li>
              <Link
                href="/privacy-policy"
                className="ink-colophon-link !text-[0.875rem]"
              >
                Privacy
              </Link>
            </li>
            <li>
              <Link
                href="/terms-conditions"
                className="ink-colophon-link !text-[0.875rem]"
              >
                Terms
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={handleSubscribe}
                className="ink-colophon-link !text-[0.875rem]"
              >
                Subscribe to new writing
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
