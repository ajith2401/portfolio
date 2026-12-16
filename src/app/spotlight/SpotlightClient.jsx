"use client";
// src/app/spotlight/SpotlightClient.jsx — Ink design. Each book links to its own page (no modal),
// so every action works by keyboard and can be opened in a new tab.
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useGetBooksQuery } from "@/services/api";
import { getSafeUrl } from "@/utils/slugGenerator";
import InkPageHeader from "@/components/ink/InkPageHeader";
import { frontCover } from "@/lib/ink/book-cover";

const SpotlightClient = ({ initialBooks = [], musicVideos = [] }) => {
  // RTK Query only runs when the server sent no books.
  const {
    data: books = initialBooks,
    isLoading,
    error,
  } = useGetBooksQuery(undefined, {
    skip: initialBooks.length > 0,
  });

  const validBooks = Array.isArray(books) ? books : [];
  const validMusicVideos = Array.isArray(musicVideos) ? musicVideos : [];

  return (
    <main className="min-h-screen">
      <InkPageHeader
        section="Writing"
        title="Tamil poetry books"
        tamil="கவிதைத் தொகுப்புகள்"
        lede="Exploring themes of feminism, social justice, and love through nuanced Tamil poetry that speaks to the heart and mind."
      />

      <section className="ink-wrap" aria-labelledby="books-h">
        <h2 id="books-h" className="ink-section-h">
          Published books
        </h2>

        {isLoading ? (
          <p
            className="py-10 italic text-[var(--text-muted)]"
            aria-live="polite"
          >
            Loading books…
          </p>
        ) : error ? (
          <p className="py-10 text-[var(--error)]" role="alert">
            The books couldn&rsquo;t be loaded. Refresh the page to try again.
          </p>
        ) : validBooks.length === 0 ? (
          <p className="py-10 italic text-[var(--text-muted)]">
            No books are listed yet.
          </p>
        ) : (
          <ul className="ink-shelf !mt-0" aria-label="Published books">
            {validBooks.map((book, idx) => (
              <li key={book._id || book.slug || idx}>
                <Link href={getSafeUrl(book, "spotlight")} className="ink-book">
                  <span className="ink-book-cover">
                    <Image
                      src={frontCover(book.coverImage) || "/placeholder.jpg"}
                      alt=""
                      fill
                      priority={idx < 2}
                      sizes="(min-width: 1024px) 190px, (min-width: 768px) 28vw, 42vw"
                      className="object-cover"
                    />
                  </span>
                  <span lang="ta" className="ink-book-t">
                    {book.title || "Untitled book"}
                  </span>
                  <span className="ink-book-y">
                    {[book.publishYear, book.publisher]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {validMusicVideos.length > 0 && (
        <section className="ink-wrap mt-20" aria-labelledby="videos-h">
          <h2 id="videos-h" className="ink-section-h">
            Lyrics and direction
          </h2>
          <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {validMusicVideos.map((video, index) => (
              <li key={video.link || index}>
                <a
                  href={video.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <span className="relative block aspect-video overflow-hidden bg-black">
                    <Image
                      src={video.thumbnail || "/placeholder.jpg"}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </span>
                  <span className="mt-3 block text-[1.0625rem] font-medium leading-snug text-primary group-hover:underline group-hover:underline-offset-4">
                    {video.title || "Untitled"}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-[0.875rem] italic text-[var(--text-muted)]">
                    Watch on YouTube
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
};

export default SpotlightClient;
