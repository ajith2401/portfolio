// The site's two typefaces ("Ink" design system). Self-hosted by next/font at build time.
// Latin: Newsreader (variable, optical sizes). Tamil: Noto Serif Tamil. Every font-* utility in
// tailwind.config.js resolves to this pair, so Tamil glyphs fall through to the Tamil face.
import { Newsreader, Noto_Serif_Tamil } from "next/font/google";

export const inkSerif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-ink",
});

export const inkTamil = Noto_Serif_Tamil({
  subsets: ["tamil", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ink-tamil",
});
