const SIZE = 25;
const FINDERS = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]] as const;

function isFinderArea(x: number, y: number): boolean {
  return FINDERS.some(([left, top]) => x >= left - 1 && x <= left + 7 && y >= top - 1 && y <= top + 7);
}

/** A QR-like picture that carries no data, so no banking app can pay it. */
export function SampleQr({ className }: { className?: string }) {
  const cells: string[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const isLabel = y >= 10 && y <= 14 && x >= 4 && x <= 20;
      if (!isLabel && !isFinderArea(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  return (
    <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} className={className} role="img" aria-label="Gambar QR contoh, tidak bisa dibayar">
      <rect x="-2" y="-2" width={SIZE + 4} height={SIZE + 4} fill="#fff" />
      <path d={cells.join("")} fill="#17201b" />
      {FINDERS.map(([x, y]) => (
        <g key={`${x}-${y}`} fill="none" stroke="#17201b">
          <rect x={x + 0.5} y={y + 0.5} width="6" height="6" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#17201b" stroke="none" />
        </g>
      ))}
      <text x={SIZE / 2} y="13.6" textAnchor="middle" fontSize="3.4" fontWeight="700" fill="#8e1a21">CONTOH</text>
    </svg>
  );
}
