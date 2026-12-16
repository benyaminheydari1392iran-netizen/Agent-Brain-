// Animated colorful blurred blobs (day) + twinkling stars and a moon (night).
function seeded(n: number) {
  let s = 1234567;
  return Array.from({ length: n }, () => {
    s = (s * 16807) % 2147483647;
    const a = s / 2147483647;
    s = (s * 16807) % 2147483647;
    const b = s / 2147483647;
    s = (s * 16807) % 2147483647;
    return { x: a * 100, y: b * 100, r: 0.6 + (s / 2147483647) * 1.8, d: (a * 5).toFixed(2) };
  });
}
const STARS = seeded(90);

const BLOBS = [
  { c: "bg-fuchsia-400/50 dark:bg-fuchsia-600/25", pos: "-top-24 -right-24 h-96 w-96", delay: "0s" },
  { c: "bg-sky-400/50 dark:bg-indigo-600/30", pos: "top-1/3 -left-32 h-[28rem] w-[28rem]", delay: "-6s" },
  { c: "bg-amber-300/50 dark:bg-violet-700/25", pos: "bottom-0 right-1/4 h-80 w-80", delay: "-12s" },
  { c: "bg-emerald-300/40 dark:bg-cyan-700/20", pos: "-bottom-24 -left-10 h-72 w-72", delay: "-3s" },
];

export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {BLOBS.map((b, i) => (
        <div key={i} className={`absolute rounded-full blur-3xl animate-floaty ${b.c} ${b.pos}`} style={{ animationDelay: b.delay }} />
      ))}
      {/* sun */}
      <svg className="absolute bottom-8 left-8 h-20 w-20 animate-bob dark:hidden" viewBox="0 0 100 100">
        <g stroke="#ffb703" strokeWidth="6" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="50" y1="8" x2="50" y2="18" transform={`rotate(${i * 45} 50 50)`} />
          ))}
        </g>
        <circle cx="50" cy="50" r="24" fill="#ffd166" />
        <circle cx="42" cy="47" r="3" fill="#5a3e00" />
        <circle cx="58" cy="47" r="3" fill="#5a3e00" />
        <path d="M41 56 q9 8 18 0" stroke="#5a3e00" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="55" r="3.5" fill="#ff8fab" opacity=".7" />
        <circle cx="64" cy="55" r="3.5" fill="#ff8fab" opacity=".7" />
      </svg>
      {/* night sky */}
      <div className="absolute inset-0 hidden dark:block">
        <svg className="h-full w-full" preserveAspectRatio="none">
          {STARS.map((s, i) => (
            <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="white" className="animate-twinkle" style={{ animationDelay: `${s.d}s` }} />
          ))}
        </svg>
        <svg className="absolute bottom-10 left-10 h-20 w-20 animate-bob" viewBox="0 0 100 100">
          <path d="M62 14a38 38 0 1 0 24 62A32 32 0 0 1 62 14z" fill="#fff3b0" />
          <path d="M44 58 q6 5 12 0" stroke="#8a7a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M40 48 q3 -3 6 0 M54 48 q3 -3 6 0" stroke="#8a7a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
