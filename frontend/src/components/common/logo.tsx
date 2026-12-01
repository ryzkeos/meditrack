export function Logo({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg className={`logo ${className}`.trim()} viewBox="0 0 48 48" fill="none" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect className="logo_tile" x="2" y="2" width="44" height="44" rx="12" />
      <g className="logo_links" transform="rotate(-40 24 24)">
        <rect x="6" y="17" width="21" height="14" rx="7" />
        <rect x="21" y="17" width="21" height="14" rx="7" />
      </g>
      <path className="logo_cross" d="M24 6.5v5M21.5 9h5" />
    </svg>
  );
}
