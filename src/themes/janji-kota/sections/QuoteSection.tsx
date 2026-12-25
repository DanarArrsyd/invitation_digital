
export function QuoteSection({ quote }: { quote: string | null }) {
  if (!quote?.trim()) return null;
  return (
    <section id="jk-kutipan" className="jk-quote" aria-label="Kutipan pembuka">
      <blockquote>{quote}</blockquote>
    </section>
  );
}
