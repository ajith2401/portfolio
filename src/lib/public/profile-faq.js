// Short, answer-first facts about Ajithkumar R, used for the visible "Quick answers" on /about, its FAQPage
// JSON-LD and /llms.txt, so search engines and AI answer engines all read the same wording.
// Only add facts that are already published elsewhere on the site.
export const SITE = 'https://www.ajithkumarr.com';

// Work history as published on LinkedIn (linkedin.com/in/ajithkumar-r-a6531a232), newest first.
export const EXPERIENCE = [
  { role: 'Software Engineer', org: 'Accel4 Inc', type: 'Full-time', start: '2025-06', end: null, place: 'Remote',
    summary: 'Building software with JavaScript and React.js.' },
  { role: 'Full-stack Developer', org: 'OneVarsity', type: 'Full-time', start: '2024-01', end: '2025-06', place: 'Remote',
    summary: 'Full-stack development with MongoDB and Node.js.' },
  { role: 'Software Engineer', org: 'Canopi India Private Ltd', type: 'Full-time', start: '2023-04', end: '2023-08', place: 'Bengaluru, Karnataka, India' },
  { role: 'Back End Developer', org: 'Mocero Health Solutions', type: 'Full-time', start: '2022-09', end: '2023-04', place: 'Chennai, Tamil Nadu, India',
    summary: 'Single-handedly built a web and WhatsApp chatbot that automates healthcare services in English and Tamil, and built a database of 19,000 users with Python web scraping and data processing.' },
  { role: 'Tech Intern', org: 'Government of Tamil Nadu', type: 'Internship', start: '2022-03', end: '2022-08', place: 'Tirunelveli, Tamil Nadu, India',
    summary: "Part of the team that built India's first WhatsApp bot giving the public information on government schemes; turned the hackathon Telegram proof of concept into a production WhatsApp bot, working with the Tirunelveli district administration." },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatMonth = (ym) => (ym ? `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}` : 'Present');

/** Whole years of full-time work (internships excluded); start and end months both count, overlaps once (as LinkedIn). */
export function fullTimeYears(now = new Date()) {
  const months = new Set();
  for (const e of EXPERIENCE.filter((x) => x.type === 'Full-time')) {
    const [sy, sm] = e.start.split('-').map(Number);
    const [ey, em] = e.end ? e.end.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
    for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? (y++, (m = 1)) : m++) months.add(`${y}-${m}`);
  }
  return Math.floor(months.size / 12);
}

export const PROFILE_SUMMARY =
  'Ajithkumar R is a full-stack and applied AI engineer based in Bengaluru, Karnataka, India, and an Anthropic ' +
  'Claude Certified Architect (CCA-F). He builds web applications, APIs, mobile apps and AI-powered tools with ' +
  'TypeScript, Next.js, React, Node.js, MongoDB and Claude. He is also a published Tamil poet with five books, ' +
  'a screenwriter and an independent filmmaker.';

export const PROFILE_FAQ = [
  {
    q: 'Who is Ajithkumar R?',
    a: PROFILE_SUMMARY,
  },
  {
    q: 'Where does Ajithkumar R work?',
    a: `He is a Software Engineer at Accel4 Inc (remote, since June 2025), with ${fullTimeYears()}+ years of full-time ` +
      'experience. Before that he was a Full-stack Developer at OneVarsity, a Software Engineer at Canopi India, and a ' +
      'Back End Developer at Mocero Health Solutions, after a tech internship with the Government of Tamil Nadu.',
  },
  {
    q: 'What does Ajithkumar R work on as an engineer?',
    a: 'Full-stack web and mobile products and applied AI: Next.js and React front ends, Node.js APIs, MongoDB data ' +
      'models, conversational chatbots, and LLM features and agent workflows built with Anthropic Claude.',
  },
  {
    q: 'Is Ajithkumar R a Claude Certified Architect?',
    a: 'Yes. He holds the Claude Certified Architect – Foundations (CCA-F) certification from Anthropic, passed on ' +
      'his first attempt, and built Claude Cert Prep (claude.ajithkumarr.com), a free scenario-based practice ' +
      'platform for engineers preparing for Claude certifications.',
  },
  {
    q: 'What has Ajithkumar R built?',
    a: 'Projects include SEVAI / MakkalNalamBot, India\'s first WhatsApp bot for government welfare schemes, which he ' +
      'helped build and take from a GovTechThon-winning prototype to production; a bilingual English and Tamil ' +
      'healthcare chatbot; Aham, a privacy-first couples app on Google Play; Claude Cert Prep; ' +
      'Kural Bot, a Tamil literature assistant; and this website with its own content-management system. ' +
      'Details are on the DevFolio page: ' + SITE + '/devfolio',
  },
  {
    q: 'What has Ajithkumar R published as a writer?',
    a: 'Five Tamil poetry books exploring social justice, feminism and human relationships, plus poems, stories and ' +
      'essays on the Quill page. He also writes original screenplays and develops independent films.',
  },
  {
    q: 'Is Ajithkumar R the actor Ajith Kumar?',
    a: 'No. Ajithkumar R is a software engineer and Tamil writer in Bengaluru. He is not Tamil cinema actor Ajith ' +
      'Kumar, Malayalam film editor B. Ajithkumar, or Malayalam author P. Ajith Kumar.',
  },
  {
    q: 'How can I contact or hire Ajithkumar R?',
    a: 'Use the contact form on ' + SITE + ' or message him on LinkedIn ' +
      '(linkedin.com/in/ajithkumar-r-a6531a232). He is open to engineering roles and collaborations.',
  },
];

export function faqPageJsonLd(url = `${SITE}/about`) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    about: { '@id': `${SITE}/#ajithkumar` },
    mainEntity: PROFILE_FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
