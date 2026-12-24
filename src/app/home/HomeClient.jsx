// Home page, "Ink" design. A server component: no client state lives here (Contact opens from the
// navbar and the footer), so the page ships no home-specific JavaScript.
//
// Engineering is the profession, so it leads: hero, projects, then work history. Writing and film follow.
import Link from "next/link";
import Image from "next/image";
import { EXPERIENCE } from "@/lib/public/profile-faq";
import "./home.css";

const LINKEDIN = "https://www.linkedin.com/in/ajithkumar-r-a6531a232/";
const CLD = "https://res.cloudinary.com/dk5p5vrwa/image/upload";
// Book scans are front-and-back wraparounds; the front cover is the right half.
const cover = (path) => `${CLD}/c_crop,g_east,w_0.5,h_1.0/${path}`;

const PRESS = [
  {
    name: "The Hindu",
    href: "https://www.thehindu.com/news/cities/Madurai/whatsapp-based-chatbot-introduced-in-tirunelveli-to-take-welfare-schemes-to-public/article66342104.ece",
  },
  {
    name: "The New Indian Express",
    href: "https://www.newindianexpress.com/states/tamil-nadu/2022/Jul/10/coming-soon-a-virtual-assistant-makkalnalambot-for-info-ongovernment-schemes-2474843.html",
  },
];

const PROJECTS = [
  {
    slug: "claude-cert-prep",
    title: "Claude Cert Prep",
    note: "Live at claude.ajithkumarr.com",
    stack: ["Next.js", "TypeScript", "Claude API", "MongoDB"],
    body: "I passed Anthropic's architect exam on my first attempt, but found little practice material that tested judgement. So I built it: free, scenario-based mock exams that explain why each answer is right or wrong.",
  },
  {
    slug: "aham-daily-ritual-for-couples",
    title: "Aham",
    note: "On Google Play",
    stack: ["Flutter", "Node.js", "MongoDB"],
    body: "A private, end-to-end encrypted app for couples. Both partners answer one question a day, and neither sees the other's answer until both have replied.",
  },
  {
    slug: "kural-bot-tamil-literature-assistant",
    title: "Kural Bot",
    note: "Tamil literature on Telegram",
    stack: ["Node.js", "Python", "Telegram API"],
    body: "Ask for any of the Thirukkural's 1,330 couplets and get it back with an explanation, inside a chat.",
  },
];

// One line per job on what the work did. Roles, employers and dates come from EXPERIENCE.
const JOB_NOTES = {
  "Accel4 Inc":
    "Automating invoice processing for businesses with Python and SAP integration, and interviewing developer candidates.",
  OneVarsity:
    "Built search across jobs, profiles and posts, and a batch registration pipeline that cut registration errors by 60%.",
  "Canopi India Private Ltd":
    "Built a web and WhatsApp onboarding assistant in English, Hindi and Tamil that cut manual processing time by 40%.",
  "Mocero Health Solutions":
    "Built a healthcare chatbot in English and Tamil single-handedly, and a database of 19,000 users.",
  "Government of Tamil Nadu":
    "Helped turn a hackathon prototype into SEVAI, working with the Tirunelveli district administration.",
};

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

const SONGS = [
  { title: "நாளும் புதிது", href: "https://youtu.be/CC_1fzAUmUc" },
  { title: "தாலாட்டு", href: "https://youtu.be/3YlqopnlVXA" },
  { title: "அன்பின் கீர்த்தனை", href: "https://youtu.be/TWW-VgZMrYs" },
  { title: "காட்டுச் சிறுக்கி", href: "https://youtu.be/zGxt7DU9Sl4" },
];

const FILMS = [
  {
    title: "Antenna on the Wall",
    tamil: "சுவர் மீதொரு ஆண்டெனா",
    body: "An ageing electronics mechanic watches his neighbourhood change from the rooftop.",
    role: "Writer and director, short film",
    stage: "Pre-production: locations and casting",
    img: "youtube_songs/db4kyg5msvxiy4enkvjq.png",
    alt: "Frame from my lyric video: two people at a seaside railing",
  },
  {
    title: "The Burden of Silence",
    tamil: "மௌனத்தின் பாரம்",
    body: "A family drama about the grievances nobody says aloud, across several generations.",
    role: "Screenwriter, feature",
    stage: "Treatment and visual style guide ready",
    img: "youtube_songs/jilq54jvngutbkw1ps4z.png",
    alt: "Frame from my lyric video: hills behind a line of palms",
  },
];

const year = (ym) => (ym ? ym.slice(0, 4) : "now");
const span = ({ start, end }) =>
  year(start) === year(end) ? year(start) : `${year(start)} to ${year(end)}`;

function SectionHeading({ id, title, tamil, children }) {
  return (
    <div className="hm-h">
      <h2 id={id}>
        {title}
        <span lang="ta">{tamil}</span>
      </h2>
      <p>{children}</p>
    </div>
  );
}

const Stack = ({ items }) => (
  <ul className="ink-stack" aria-label="Built with">
    {items.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

export default function HomePage({ archiveCount = "3,700+" }) {
  return (
    <div className="hm">
      {/* Hero: one ink band; the duotone portrait prints straight onto it */}
      <header className="hm-hero">
        <div className="hm-wrap hm-hero-grid">
          <div className="hm-hero-main">
            <h1>
              <span className="hm-hero-name">
                Ajithkumar R, full-stack and applied AI engineer
              </span>
              <span className="hm-hero-line">
                I build software that speaks people&rsquo;s language.
              </span>
            </h1>
            <p className="hm-hero-intro">
              A WhatsApp bot that helps people in Tamil Nadu find welfare
              schemes. A health assistant in English and Tamil. Free practice
              exams for Claude architects. I&rsquo;m an engineer in Bengaluru
              and the author of five books of Tamil poetry, so I care about the
              words as much as the code.
            </p>
            <div className="hm-ctas">
              <a href="#build" className="ink-btn ink-btn-paper">
                See my work
              </a>
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-btn ink-btn-on-ink"
              >
                Résumé on LinkedIn
              </a>
            </div>
          </div>
          <div className="ink-duo hm-portrait">
            <Image
              src={`${CLD}/v1741809430/techblog/ujikvc0er4tebs8mps0d.jpg`}
              alt="Portrait of Ajithkumar R"
              fill
              priority
              sizes="(min-width: 1024px) 420px, (min-width: 768px) 300px, 100vw"
              className="object-cover"
              style={{ objectPosition: "52% 30%" }}
            />
          </div>
        </div>
      </header>

      <section className="hm-wrap" aria-label="Credentials">
        <dl className="hm-creds">
          <div>
            <dt>Now</dt>
            <dd>Software Engineer at Accel4</dd>
          </div>
          <div>
            <dt>Certified by Anthropic</dt>
            <dd>Claude Certified Architect, Foundations</dd>
          </div>
          <div>
            <dt>First prize</dt>
            <dd>GovTechThon 2022</dd>
          </div>
          <div>
            <dt>In print</dt>
            <dd>Five books of Tamil poetry</dd>
          </div>
        </dl>
      </section>

      {/* Build */}
      <section id="build" className="hm-wrap hm-part" aria-labelledby="build-h">
        <SectionHeading id="build-h" title="Build" tamil="உருவாக்கம்">
          Products I&rsquo;ve built and shipped, and why each one exists.
        </SectionHeading>

        <article className="hm-lead">
          <div className="hm-lead-text">
            <h3>
              <Link href="/devfolio/sevai-bot-government-schemes-virtual-assistant">
                SEVAI, also known as MakkalNalamBot
              </Link>
            </h3>
            <p>
              Most people never hear about the welfare schemes they qualify for.
              SEVAI asks a few simple questions on WhatsApp and shows the ones
              that fit.
            </p>
            <p>
              It won first prize at GovTechThon. I built it with Siva
              Subramanian and Venkadesh, then helped take it from a Telegram
              prototype to a public WhatsApp service in Tirunelveli.
            </p>
            <Stack items={["Python", "Flask", "React", "MongoDB"]} />
            <p className="hm-press">
              Covered by{" "}
              {PRESS.map((p, i) => (
                <span key={p.name}>
                  {i > 0 && " and "}
                  <a href={p.href} target="_blank" rel="noopener noreferrer">
                    {p.name}
                  </a>
                </span>
              ))}
            </p>
          </div>
          <figure className="hm-chat">
            <ol>
              <li>How old are you?</li>
              <li className="is-reply">62</li>
              <li>What is your yearly family income?</li>
              <li className="is-reply">Below ₹1 lakh</li>
              <li>Here are the schemes you may qualify for.</li>
            </ol>
            <figcaption>How a conversation goes (illustration)</figcaption>
          </figure>
        </article>

        <ul className="hm-projects">
          {PROJECTS.map((p) => (
            <li key={p.slug}>
              <h3>
                <Link href={`/devfolio/${p.slug}`}>{p.title}</Link>
              </h3>
              <p className="hm-note">{p.note}</p>
              <p>{p.body}</p>
              <Stack items={p.stack} />
            </li>
          ))}
        </ul>
        <div className="hm-ctas">
          <Link href="/devfolio" className="ink-btn ink-btn-solid">
            All projects
          </Link>
          <Link href="/blog" className="ink-btn">
            Engineering notes
          </Link>
        </div>
      </section>

      {/* Work history */}
      <section id="work" className="hm-wrap hm-part" aria-labelledby="work-h">
        <SectionHeading id="work-h" title="Work" tamil="பணி">
          From a government internship to enterprise automation.
        </SectionHeading>
        <ol className="hm-jobs">
          {EXPERIENCE.map((job) => (
            <li key={job.org}>
              <p className="hm-years">{span(job)}</p>
              <h3>
                {job.org}
                <small>{job.role}</small>
              </h3>
              <p>{JOB_NOTES[job.org] || job.summary}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Write */}
      <section id="write" className="hm-wash" aria-labelledby="write-h">
        <div className="hm-wrap">
          <SectionHeading id="write-h" title="Write" tamil="எழுத்து">
            I&rsquo;ve written since school, almost all of it in Tamil: poems
            first, then stories, essays, letters and songs.
          </SectionHeading>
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
          <div className="hm-songs">
            <h3>Songs I wrote the lyrics for</h3>
            <ul>
              {SONGS.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    lang="ta"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="hm-ctas">
            <Link href="/quill" className="ink-btn ink-btn-solid">
              Read {archiveCount} pieces
            </Link>
            <Link href="/books" className="ink-btn">
              About the books
            </Link>
          </div>
        </div>
      </section>

      {/* Direct */}
      <section
        id="direct"
        className="hm-wrap hm-part"
        aria-labelledby="direct-h"
      >
        <SectionHeading id="direct-h" title="Direct" tamil="இயக்கம்">
          Film is what I&rsquo;m learning now. Two projects are in development.
        </SectionHeading>
        <div className="hm-films">
          {FILMS.map((f) => (
            <article key={f.title}>
              <div className="ink-duo hm-still">
                <Image
                  src={`${CLD}/${f.img}`}
                  alt={f.alt}
                  fill
                  sizes="(min-width: 768px) 530px, 100vw"
                  className="object-cover"
                />
              </div>
              <h3>
                {f.title}
                <span lang="ta">{f.tamil}</span>
              </h3>
              <p>{f.body}</p>
              <p className="hm-note">
                {f.role}
                <br />
                {f.stage}
              </p>
            </article>
          ))}
        </div>
        <div className="hm-ctas">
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
