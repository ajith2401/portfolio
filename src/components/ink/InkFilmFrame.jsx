import Image from 'next/image';

// A letterboxed 2.39:1 frame with our own subtitle: Tamil line in subtitle cream, English beneath.
// Stills are cropped from the top so any burned-in subtitles fall outside the frame.
export default function InkFilmFrame({ src, alt, tamil, english, credit, priority = false, position = '50% 50%' }) {
  return (
    <figure className="ink-frame">
      <div className="ink-frame-pic">
        <Image src={src} alt={alt} fill priority={priority} sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" style={{ objectPosition: position }} />
      </div>
      {(tamil || english) && (
        <figcaption className="ink-frame-subs">
          {tamil && <span lang="ta">{tamil}</span>}
          {english && <span>{english}</span>}
        </figcaption>
      )}
      {credit && <p className="ink-frame-credit">{credit}</p>}
    </figure>
  );
}
