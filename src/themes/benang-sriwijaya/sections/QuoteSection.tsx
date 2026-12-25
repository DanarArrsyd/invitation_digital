
export function QuoteSection({ quote }: { quote: string | null }) {
  if (!quote?.trim()) return null;
  return (
    <section id="bs-kutipan" className="bs-quote" aria-label="Kutipan pembuka">
      <blockquote>{quote}</blockquote>
    </section>
  );
}
