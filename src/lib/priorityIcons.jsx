// Three ascending bars; the first `level` bars are solid. Reads clearly even at 14px,
// unlike the thin strokes of a stock icon.
function makeBars(level, name) {
  function PriorityBars({ className }) {
    return (
      <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
        <rect x="1.5" y="9.5" width="3.5" height="5" rx="1" opacity={level >= 1 ? 1 : 0.28} />
        <rect x="6.25" y="6" width="3.5" height="8.5" rx="1" opacity={level >= 2 ? 1 : 0.28} />
        <rect x="11" y="1.5" width="3.5" height="13" rx="1" opacity={level >= 3 ? 1 : 0.28} />
      </svg>
    )
  }
  PriorityBars.displayName = name
  return PriorityBars
}

export const LowBars = makeBars(1, 'LowBars')
export const MediumBars = makeBars(2, 'MediumBars')
export const HighBars = makeBars(3, 'HighBars')
