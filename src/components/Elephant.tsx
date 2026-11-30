// Friendly flat elephant mascot — a nod to Lan Xang, the land of a million
// elephants. Pure inline SVG (no external asset, no deps); raises its trunk
// and sparkles on a perfect lesson. Decorative, so aria-hidden.
export function Elephant({ perfect = false }: { perfect?: boolean }) {
  return (
    <svg
      className={`elephant${perfect ? ' celebrate' : ''}`}
      viewBox="0 0 128 104"
      width="128"
      height="104"
      aria-hidden="true"
      focusable="false"
    >
      {/* tail */}
      <path d="M 22 44 q -9 9 -2 18" fill="none" stroke="#7388c2" strokeWidth="5" strokeLinecap="round" />
      {/* far legs */}
      <rect x="34" y="62" width="13" height="28" rx="6.5" fill="#6d80b5" />
      <rect x="62" y="62" width="13" height="28" rx="6.5" fill="#6d80b5" />
      {/* body + near legs */}
      <ellipse cx="58" cy="52" rx="34" ry="28" fill="#8ea2d8" />
      <rect x="42" y="70" width="14" height="26" rx="7" fill="#8ea2d8" />
      <rect x="70" y="70" width="14" height="26" rx="7" fill="#8ea2d8" />
      {/* toenails */}
      <circle cx="46" cy="92.5" r="2.4" fill="#f6f2e7" />
      <circle cx="53" cy="93.5" r="2.4" fill="#f6f2e7" />
      <circle cx="74" cy="92.5" r="2.4" fill="#f6f2e7" />
      <circle cx="81" cy="93.5" r="2.4" fill="#f6f2e7" />
      {/* ear, head, face */}
      <circle cx="76" cy="30" r="16" fill="#7388c2" />
      <circle cx="76" cy="30" r="9.5" fill="#5f74aa" />
      <circle cx="94" cy="42" r="22" fill="#8ea2d8" />
      <circle cx="104" cy="49" r="3.6" fill="#ff9d9d" opacity=".65" />
      <circle cx="102" cy="37" r="5" fill="#fff" />
      <circle cx="103.2" cy="37.6" r="2.4" fill="#1c2a4a" />
      <circle cx="102" cy="36.6" r=".9" fill="#fff" />
      {/* trunk: hangs by default, raised on a perfect lesson */}
      <path className="trunk trunk-down" d="M 111 50 q 9 10 3 24" fill="none" stroke="#8ea2d8" strokeWidth="10" strokeLinecap="round" />
      <path className="trunk trunk-up" d="M 111 50 q 11 1 11 -16" fill="none" stroke="#8ea2d8" strokeWidth="10" strokeLinecap="round" />
      {perfect ? (
        <g>
          <circle className="spark" cx="107" cy="20" r="3" fill="#ffd84d" />
          <circle className="spark" cx="124" cy="26" r="2.4" fill="#ffd84d" />
          <circle className="spark" cx="116" cy="8" r="2" fill="#ffd84d" />
        </g>
      ) : null}
    </svg>
  );
}
