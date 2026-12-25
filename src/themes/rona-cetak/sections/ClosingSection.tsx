import { EditorialImage } from "../components/EditorialImage";
import { Section } from "../components/Section";

export function ClosingSection({ displayName, message, fallbackMessage, imageUrl, imageAlt }: {
  displayName: string;
  message: string | null;
  fallbackMessage: string;
  imageUrl: string | null;
  imageAlt: string | null;
}) {
  return (
    <Section id="rc-penutup" labelledBy="rc-closing-heading" tone="ink" className={`rc-closing${imageUrl ? "" : " rc-closing-text-only"}`}>
      <div className="rc-closing-copy">
        <h2 id="rc-closing-heading" className="rc-script"><span className="rc-strip">{displayName}</span></h2>
        <p>{message?.trim() || fallbackMessage}</p>
      </div>
      {imageUrl ? <EditorialImage src={imageUrl} alt={imageAlt?.trim() || `Potret ${displayName}`} sizes="(min-width: 768px) 50vw, 100vw" aspectRatio="3 / 4" className="rc-closing-image" /> : null}
    </Section>
  );
}
