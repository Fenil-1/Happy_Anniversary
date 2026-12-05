/** Stylised dhol drum (pure SVG, no assets). */
export default function Dhol({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      <defs>
        <linearGradient id="dholBody" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFD700" />
          <stop offset="1" stopColor="#8a6d1d" />
        </linearGradient>
      </defs>
      <ellipse cx="14" cy="40" rx="12" ry="34" fill="#f5e6c4" stroke="#D4AF37" strokeWidth="3" />
      <rect x="14" y="6" width="92" height="68" fill="url(#dholBody)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${18 + i * 15} 7 L${28 + i * 15} 73`} stroke="#FF2D75" strokeWidth="2.2" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={`b${i}`} d={`M${28 + i * 15} 7 L${18 + i * 15} 73`} stroke="#A855F7" strokeWidth="2.2" />
      ))}
      <ellipse cx="106" cy="40" rx="12" ry="34" fill="#f5e6c4" stroke="#D4AF37" strokeWidth="3" />
    </svg>
  );
}
