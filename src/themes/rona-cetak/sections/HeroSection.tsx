import { EditorialImage } from "../components/EditorialImage";
import { Section } from "../components/Section";

/** Magazine front page: headline strips first, then the edge-to-edge 3:4 portrait they overlap (DESIGN.md §9). */
export function HeroSection({ displayName, imageUrl, message }: {
  displayName: string;
  imageUrl: string | null;
  message: string | null;
}) {
  const copy = (
    <div className="rc-hero-copy">
      <h2 id="rc-hero-heading" className="rc-script"><span className="rc-strip">{displayName}</span></h2>
    </div>
  );
  return (
    <Section id="rc-beranda" labelledBy="rc-hero-heading" tone="white" className={`rc-hero${imageUrl ? "" : " rc-hero-text-only"}`}>
      {imageUrl ? (
        <>
          {copy}
          <EditorialImage src={imageUrl} alt={`Potret ${displayName}`} sizes="(min-width: 768px) 50vw, 100vw" aspectRatio="3 / 4" eager className="rc-hero-image" />
          {message?.trim() ? <p className="rc-hero-message">{message}</p> : null}
        </>
      ) : (
        <>
          {copy}
          {message?.trim() ? <p className="rc-hero-message">{message}</p> : null}
        </>
      )}
    </Section>
  );
}
