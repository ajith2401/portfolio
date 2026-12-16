// Home page, "Ink" design. A server component: no client state lives here (Contact opens from the
// navbar and the footer), so the page ships no home-specific JavaScript.
//
// Engineering is the profession, so it leads (hero and the first, largest part). Writing is where it
// started; film is where it is going. The contents list and the parts below share one order.
import Link from "next/link";
import Image from "next/image";

const LINKEDIN = "https://www.linkedin.com/in/ajithkumar-r-a6531a232/";
const CLD = "https://res.cloudinary.com/dk5p5vrwa/image/upload";
// Book scans are front-and-back wraparounds; the front cover is the right half.
const cover = (path) => `${CLD}/c_crop,g_east,w_0.5,h_1.0/${path}`;

const PROJECTS = [
  {
    slug: "sevai-bot-government-schemes-virtual-assistant",
    title: "SEVAI / MakkalNalamBot",
    note: "GovTechThon, first prize",
    stack: ["Python", "Flask", "React", "MongoDB"],
    body: "A WhatsApp assistant that helps people find the Tamil Nadu welfare schemes they qualify for. I led its development from hackathon prototype to a working service.",
  },
  {
    slug: "claude-cert-prep",
    title: "Claude Cert Prep",
    note: "Live at claude.ajithkumarr.com",
    stack: ["Next.js", "TypeScript", "Claude API", "MongoDB"],
    body: "A free learning platform for developers preparing for Anthropic's Claude certifications, built around scenario-based practice.",
  },
  {
    slug: "aham-daily-ritual-for-couples",
    title: "Aham",
    note: "Android app",
    stack: ["MongoDB Atlas", "Firebase Cloud Messaging", "Cloudinary"],
    body: "A privacy-first app for couples: one thoughtful question a day, answered privately and revealed together.",
  },
  {
    slug: "kural-bot-tamil-literature-assistant",
    title: "Kural Bot",
    note: "Tamil and AI",
    stack: ["Node.js", "Python", "Telegram API"],
    body: "A chatbot for exploring the Thirukkural's 1,330 couplets, with an explanation for each.",
  },
];

const BOOKS = [
  {
    title: "ஆண்டெனா மீதமர்ந்த காக்கை",
    year: "2021",
    slug: "ஆண்டெனா-மீதமர்ந்த-காக்கை",
    img: "v1741197446/books/syxyyt3giwcoeq5m1wds.jpg",
  },
  {
    title: "முற்றிய பிரியத்தின் வற்றாத துளி",
    year: "2020",
    slug: "முற்றிய-பிரியத்தின்-வற்றாத-துளி",
    img: "v1741197444/books/udbuiab0gb3dpxxcqcpv.jpg",
  },
  {
    title: "ஒரு பைத்தியக்காரனின் டைரிக் குறிப்புகள்",
    year: "2019",
    slug: "ஒரு-பைத்தியக்காரனின்-டைரிக்-குறிப்புகள்",
    img: "v1741197380/books/lvghl4zaseludx7zt5dk.jpg",
  },
  {
    title: "சிப்பிக்குள் சிந்தா மழை",
    year: "2018",
    slug: "சிப்பிக்குள்-சிந்தா-மழை",
    img: "v1741197363/books/qdfklipjfjayf8qmscrr.jpg",
  },
  {
    title: "அன்புடையவளுக்கும் அன்புக்குரியவளுக்கும்",
    year: "2017",
    slug: "அன்புடையவளுக்கும்-அன்புக்குரியவளுக்கும்",
    img: "v1741197427/books/aznatozjb3eaqfavh3nb.jpg",
  },
];

function PartHeading({ numeral, title, tamil, kicker, id }) {
  return (
    <div className="ink-part-h">
      <span className="ink-numeral" aria-hidden="true">
        {numeral}
      </span>
      <h2 id={id}>
        {title}
        <span lang="ta" className="ink-part-ta">
          {tamil}
        </span>
      </h2>
      <p className="ink-kicker">{kicker}</p>
    </div>
  );
}

export default function HomePage({ archiveCount = "3,700+" }) {
  return (
    <div className="ink-home">
      {/* Hero */}
      <header className="ink-wrap ink-hero">
        <div className="ink-hero-main">
          <h1>
            <span className="ink-hero-name">
              Ajithkumar R, software engineer in Bengaluru
            </span>
            <span className="ink-hero-lines">
              <span>I build software for a living.</span>
              <span>I&rsquo;ve written poems since school.</span>
              <span>I&rsquo;m learning to make films.</span>
            </span>
          </h1>
          <p className="ink-hero-intro">
            I work on applied AI and full-stack products, mostly in Next.js,
            React, Node.js and Python. I started as a Tamil
            writer, with five books of poems so far, and I&rsquo;m now writing
            and directing my first short film.
          </p>
          <div className="ink-hero-ctas">
            <Link href="/devfolio" className="ink-btn ink-btn-solid">
              See my projects
            </Link>
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-btn"
            >
              Résumé on LinkedIn
            </a>
          </div>
        </div>

        <aside
          className="ink-hero-margin"
          aria-label="Portrait and credentials"
        >
          <div className="ink-duo ink-hero-portrait">
            <Image
              src={`${CLD}/v1741809430/techblog/ujikvc0er4tebs8mps0d.jpg`}
              alt="Portrait of Ajithkumar R"
              fill
              priority
              sizes="(min-width: 1024px) 300px, (min-width: 640px) 220px, 40vw"
              className="object-cover"
              style={{ objectPosition: "52% 30%" }}
            />
          </div>
          <dl className="ink-creds">
            <div>
              <dt>Certified</dt>
              <dd>Claude Certified Architect – Foundations</dd>
            </div>
            <div>
              <dt>Awarded</dt>
              <dd>GovTechThon, first prize</dd>
            </div>
            <div>
              <dt>In print</dt>
              <dd>Five books of Tamil poetry</dd>
            </div>
          </dl>
        </aside>
      </header>

      {/* Contents */}
      <section
        className="ink-wrap ink-contents"
        aria-labelledby="contents-h"
        id="featured-portfolios"
      >
        <h2 id="contents-h" className="ink-contents-h">
          Contents
        </h2>
        <ol className="ink-toc">
          <li>
            <a href="#build">
              <span className="ink-numeral">i.</span>
              <span className="ink-toc-t">
                Build<span lang="ta">உருவாக்கம்</span>
                <small>
                  What I do now: applied AI and full-stack engineering
                </small>
              </span>
              <span className="ink-toc-c">{PROJECTS.length} featured</span>
            </a>
          </li>
          <li>
            <a href="#write">
              <span className="ink-numeral">ii.</span>
              <span className="ink-toc-t">
                Write<span lang="ta">எழுத்து</span>
                <small>Where I started: poems and stories since school</small>
              </span>
              <span className="ink-toc-c">5 books, {archiveCount} pieces</span>
            </a>
          </li>
          <li>
            <a href="#direct">
              <span className="ink-numeral">iii.</span>
              <span className="ink-toc-t">
                Direct<span lang="ta">இயக்கம்</span>
                <small>
                  Where I&rsquo;m going: a short film and a feature screenplay
                </small>
              </span>
              <span className="ink-toc-c">2 in development</span>
            </a>
          </li>
        </ol>
      </section>

      {/* i. Build */}
      <section
        id="build"
        className="ink-wrap ink-part"
        aria-labelledby="build-h"
      >
        <PartHeading
          id="build-h"
          numeral="i."
          title="Build"
          tamil="உருவாக்கம்"
          kicker="What I do now. Products I designed and shipped, and my part in each."
        />
        <ol className="ink-index">
          {PROJECTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/devfolio/${p.slug}`} className="ink-index-link">
                <h3>
                  {p.title}
                  <small>{p.note}</small>
                </h3>
                <div>
                  <p>{p.body}</p>
                  <ul className="ink-stack" aria-label="Built with">
                    {p.stack.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <div className="ink-part-foot">
          <Link href="/devfolio" className="ink-btn ink-btn-solid">
            All projects
          </Link>
          <Link href="/blog" className="ink-btn">
            Engineering notes
          </Link>
        </div>
      </section>

      {/* ii. Write */}
      <section
        id="write"
        className="ink-wrap ink-part"
        aria-labelledby="write-h"
      >
        <PartHeading
          id="write-h"
          numeral="ii."
          title="Write"
          tamil="எழுத்து"
          kicker="Where I started. Five books in print; everything else is in the Quill archive."
        />
        <p className="ink-lede">
          I&rsquo;ve written since school: poems first, then stories, essays and
          letters, almost all of it in Tamil.
        </p>
        <ul className="ink-shelf" aria-label="Published books">
          {BOOKS.map((b) => (
            <li key={b.slug}>
              <Link
                href={`/spotlight/${encodeURIComponent(b.slug)}`}
                className="ink-book"
              >
                <span className="ink-book-cover">
                  <Image
                    src={cover(b.img)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 190px, 40vw"
                    className="object-cover"
                  />
                </span>
                <span lang="ta" className="ink-book-t">
                  {b.title}
                </span>
                <span className="ink-book-y">{b.year}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="ink-part-foot">
          <Link href="/quill" className="ink-btn ink-btn-solid">
            Read the archive
          </Link>
          <Link href="/books" className="ink-btn">
            About the books
          </Link>
        </div>
      </section>

      {/* iii. Direct */}
      <section
        id="direct"
        className="ink-wrap ink-part"
        aria-labelledby="direct-h"
      >
        <PartHeading
          id="direct-h"
          numeral="iii."
          title="Direct"
          tamil="இயக்கம்"
          kicker="Where I'm going. Both projects are in development; each shows my role and its real stage."
        />
        <div className="ink-films">
          <article className="ink-film">
            <div className="ink-duo ink-film-still">
              <Image
                src={`${CLD}/youtube_songs/db4kyg5msvxiy4enkvjq.png`}
                alt="Frame from my lyric video: two people at a seaside railing"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <h3>
              Antenna on the Wall<span lang="ta">சுவர் மீதொரு ஆண்டெனா</span>
            </h3>
            <p>
              A short film about one man&rsquo;s loneliness in a small town.
            </p>
            <dl>
              <dt>Role</dt>
              <dd>Writer and director</dd>
              <dt>Stage</dt>
              <dd>Pre-production: locations and casting</dd>
            </dl>
          </article>
          <article className="ink-film">
            <div className="ink-duo ink-film-still">
              <Image
                src={`${CLD}/youtube_songs/jilq54jvngutbkw1ps4z.png`}
                alt="Frame from my lyric video: hills behind a line of palms"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <h3>
              The Burden of Silence<span lang="ta">மௌனத்தின் பாரம்</span>
            </h3>
            <p>A family drama about what goes unsaid.</p>
            <dl>
              <dt>Role</dt>
              <dd>Screenwriter</dd>
              <dt>Stage</dt>
              <dd>Treatment and visual style guide ready</dd>
            </dl>
          </article>
        </div>
        <div className="ink-part-foot">
          <Link href="/filmmaker" className="ink-btn ink-btn-solid">
            Film work
          </Link>
          <Link href="/screenwriter" className="ink-btn">
            Screenplays
          </Link>
        </div>
      </section>
    </div>
  );
}
