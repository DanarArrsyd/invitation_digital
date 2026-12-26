interface MusicDiscProps {
  playing: boolean;
  onToggle(): void;
  /** Theme class that sets position, --music-disc and --music-label. */
  className: string;
}

/**
 * Floating music control for every theme: a small record that turns while the
 * song plays. Styles live in globals.css (.theme-music). Render it outside any
 * transformed ancestor, or its fixed position breaks.
 */
export function MusicDisc({ playing, onToggle, className }: MusicDiscProps) {
  return (
    <button
      type="button"
      className={`theme-music ${className}`}
      onClick={onToggle}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      aria-pressed={playing}
    >
      <svg className="theme-music-record" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <circle cx="20" cy="20" r="19" fill="var(--music-disc)" stroke="var(--music-label)" strokeWidth="1.5" />
        {/* Light on the grooves: the uneven arcs make the turning visible. */}
        <path
          d="M20 5a15 15 0 0 1 13 7.5M20 35a15 15 0 0 1-13-7.5M20 8.5a11.5 11.5 0 0 1 9.4 4.9"
          fill="none"
          stroke="var(--music-label)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="8.5" fill="var(--music-label)" />
      </svg>
      <svg className="theme-music-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {playing ? <path d="M6 4h4.5v16H6zm7.5 0H18v16h-4.5z" /> : <path d="M7 3v18l14-9z" />}
      </svg>
    </button>
  );
}
