// src/app/not-found.jsx — Ink design: a short note and the four places most people are looking for.
import Link from "next/link";

export const metadata = {
  title: "404 - Page Not Found",
  description:
    "The page you are looking for does not exist. Explore our blog, poetry, projects, or return to homepage.",
  robots: { index: false, follow: false },
};

const PLACES = [
  { href: "/", label: "Back to home", hint: "Start from the contents page" },
  { href: "/devfolio", label: "Projects", hint: "What I built and my role" },
  {
    href: "/quill",
    label: "Quill archive",
    hint: "Tamil poems, stories and essays",
  },
  {
    href: "/blog",
    label: "Engineering notes",
    hint: "React, Next.js and Node.js articles",
  },
];

export default function NotFound() {
  return (
    <div className="ink-wrap ink-ph !mb-0 !border-b-0">
      <p className="ink-ph-section">Error 404</p>
      <h1 className="ink-ph-title">This page isn&rsquo;t here.</h1>
      <p lang="ta" className="ink-ph-ta">
        இந்தப் பக்கம் இங்கு இல்லை.
      </p>
      <p className="ink-ph-lede">
        The link may be old, or the page may have moved. Try one of these
        instead.
      </p>
      <ul className="ink-index !mt-10 border-t border-border-color">
        {PLACES.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="ink-index-link">
              <h2 className="!text-[1.5rem]">{p.label}</h2>
              <p>{p.hint}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
