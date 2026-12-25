
export function QuoteSection({ quote }: { quote: string | null }) {
  if (!quote?.trim()) return null;
  return (
    <section id="rc-kutipan" className="rc-quote" aria-label="Kutipan pembuka">
      <blockquote>{quote}</blockquote>
    </section>
  );
}
