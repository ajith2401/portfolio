// Shared header for inner pages: section name in italics, large left-aligned title,
// optional Tamil line and lede, then a rule. No hooks, so it works in server and client components.
export default function InkPageHeader({ section, title, tamil, lede, children, className = '' }) {
  return (
    <header className={`ink-wrap ink-ph ${className}`}>
      {section && <p className="ink-ph-section">{section}</p>}
      <h1 className="ink-ph-title">{title}</h1>
      {tamil && (
        <p lang="ta" className="ink-ph-ta">
          {tamil}
        </p>
      )}
      {lede && <p className="ink-ph-lede">{lede}</p>}
      {children && <div className="ink-ph-extra">{children}</div>}
    </header>
  );
}
