"use client";
// Hand-drawn inline SVG cartoon characters used across the app.
import { motion } from "framer-motion";
import type { AvatarConfig } from "@/lib/types";

const ink = "#2a2350";

/* ------------------------- Landing: person ------------------------- */
export function PersonCharacter({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={className}>
      <ellipse cx="100" cy="208" rx="60" ry="8" fill="#000" opacity=".08" />
      {/* body */}
      <path d="M50 200 q0-62 50-62 q50 0 50 62z" fill="#7c5cff" />
      <path d="M85 140 l15 18 l15 -18" fill="#fff" opacity=".9" />
      {/* left arm (static) */}
      <path d="M58 168 q-14 14 -8 32" stroke="#f6c9a0" strokeWidth="14" strokeLinecap="round" fill="none" />
      {/* waving arm */}
      <g className="origin-[142px_160px] group-hover:animate-wave">
        <path d="M142 160 q22 -16 26 -46" stroke="#7c5cff" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="168" cy="108" r="11" fill="#f6c9a0" />
      </g>
      {/* head */}
      <circle cx="100" cy="88" r="44" fill="#f6c9a0" />
      <path d="M56 84 q2-46 46-46 q40 0 42 44 q-12-22-40-24 q-30 -2 -48 26z" fill="#3b2a20" />
      <circle cx="84" cy="92" r="5" fill={ink} />
      <circle cx="116" cy="92" r="5" fill={ink} />
      <circle cx="86" cy="90" r="1.6" fill="#fff" />
      <circle cx="118" cy="90" r="1.6" fill="#fff" />
      <circle cx="74" cy="106" r="7" fill="#ff8fab" opacity=".55" />
      <circle cx="126" cy="106" r="7" fill="#ff8fab" opacity=".55" />
      <path d="M86 108 q14 14 28 0" stroke={ink} strokeWidth="4" fill="#fff" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------- Landing: robot ------------------------- */
export function RobotCharacter({ className = "", color = "#4dabf7" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={className}>
      <ellipse cx="100" cy="208" rx="56" ry="8" fill="#000" opacity=".08" />
      {/* antenna */}
      <line x1="100" y1="34" x2="100" y2="14" stroke="#868e96" strokeWidth="4" />
      <circle cx="100" cy="12" r="8" fill="#ff6b9d">
        <animate attributeName="opacity" values="1;.35;1" dur="1.4s" repeatCount="indefinite" />
      </circle>
      {/* body */}
      <rect x="58" y="128" width="84" height="70" rx="20" fill={color} />
      <rect x="78" y="146" width="44" height="26" rx="8" fill="#fff" opacity=".85" />
      <circle cx="90" cy="159" r="5" fill="#51cf66" />
      <circle cx="110" cy="159" r="5" fill="#ffd43b" />
      <path d="M62 150 q-18 12 -14 36" stroke="#adb5bd" strokeWidth="10" strokeLinecap="round" fill="none" />
      <g className="origin-[138px_146px] group-hover:animate-wave">
        <path d="M138 146 q22 -12 24 -44" stroke="#adb5bd" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="162" cy="96" r="10" fill="#ced4da" stroke="#adb5bd" strokeWidth="3" />
      </g>
      {/* head */}
      <rect x="48" y="34" width="104" height="88" rx="30" fill="#e9ecef" stroke="#ced4da" strokeWidth="4" />
      <rect x="62" y="52" width="76" height="50" rx="20" fill="#26215c" />
      <ellipse cx="84" cy="76" rx="8" ry="10" fill="#7df9ff">
        <animate attributeName="ry" values="10;1;10" dur="4s" keyTimes="0;.05;.1" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="116" cy="76" rx="8" ry="10" fill="#7df9ff">
        <animate attributeName="ry" values="10;1;10" dur="4s" keyTimes="0;.05;.1" repeatCount="indefinite" />
      </ellipse>
      <path d="M90 92 q10 7 20 0" stroke="#7df9ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="44" cy="78" r="8" fill={color} />
      <circle cx="156" cy="78" r="8" fill={color} />
    </svg>
  );
}

/* ------------------------- Customizable user avatar ------------------------- */
function Hair({ style, color }: { style: AvatarConfig["hair"]; color: string }) {
  switch (style) {
    case "long":
      return <path d="M18 52 q-2-38 32-38 q34 0 32 38 l2 34 q-8 -6 -10 -28 q-4-20 -24-22 q-22 2 -24 22 q-2 22 -10 28z" fill={color} />;
    case "curly":
      return (
        <g fill={color}>
          {[22, 32, 44, 56, 68, 78].map((x, i) => (
            <circle key={i} cx={x} cy={i % 2 ? 22 : 28} r="11" />
          ))}
          <circle cx="20" cy="40" r="8" />
          <circle cx="80" cy="40" r="8" />
        </g>
      );
    case "bun":
      return (
        <g fill={color}>
          <circle cx="50" cy="12" r="10" />
          <path d="M20 46 q0-30 30-30 q30 0 30 30 q-10-16 -30-16 q-20 0 -30 16z" />
        </g>
      );
    case "bald":
      return <path d="M30 26 q6 -4 12 -2" stroke="#fff" strokeWidth="3" opacity=".5" fill="none" strokeLinecap="round" />;
    default:
      return <path d="M19 46 q0-32 31-32 q31 0 31 32 q-8-14 -24-16 q-6 8 -20 8 q-12 0 -18 8z" fill={color} />;
  }
}

export function UserAvatar({ avatar, size = 96, sweating = false }: { avatar: AvatarConfig; size?: number; sweating?: boolean }) {
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1}>
      <path d="M14 110 q0-34 36-34 q36 0 36 34z" fill={avatar.shirt} />
      <path d="M40 78 l10 10 l10 -10" fill="#fff" opacity=".7" />
      <circle cx="50" cy="50" r="31" fill={avatar.skin} />
      <Hair style={avatar.hair} color={avatar.hairColor} />
      <circle cx="39" cy="52" r="3.5" fill={ink} />
      <circle cx="61" cy="52" r="3.5" fill={ink} />
      <circle cx="40" cy="51" r="1" fill="#fff" />
      <circle cx="62" cy="51" r="1" fill="#fff" />
      {avatar.glasses === "round" && (
        <g stroke={ink} strokeWidth="2.2" fill="rgba(255,255,255,.25)">
          <circle cx="39" cy="52" r="8" />
          <circle cx="61" cy="52" r="8" />
          <line x1="47" y1="52" x2="53" y2="52" />
        </g>
      )}
      {avatar.glasses === "square" && (
        <g stroke={ink} strokeWidth="2.2" fill="rgba(255,255,255,.25)">
          <rect x="30" y="45" width="17" height="13" rx="3" />
          <rect x="53" y="45" width="17" height="13" rx="3" />
          <line x1="47" y1="51" x2="53" y2="51" />
        </g>
      )}
      <circle cx="31" cy="62" r="4.5" fill="#ff8fab" opacity=".5" />
      <circle cx="69" cy="62" r="4.5" fill="#ff8fab" opacity=".5" />
      {sweating ? (
        <path d="M43 68 q7 -4 14 0" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M41 64 q9 9 18 0" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      )}
      {sweating && (
        <g className="animate-drip">
          <path d="M80 30 q5 8 0 11 q-5 -3 0 -11z" fill="#74c0fc" stroke="#339af0" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

/* ------------------------- Small agent robot face ------------------------- */
export function AgentFace({ color, size = 28, grey = false, title }: { color: string; size?: number; grey?: boolean; title?: string }) {
  const c = grey ? "#adb5bd" : color;
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-label={title}>
      {title && <title>{title}</title>}
      <line x1="20" y1="6" x2="20" y2="2" stroke={c} strokeWidth="2" />
      <circle cx="20" cy="2.5" r="2.5" fill={c} />
      <rect x="4" y="6" width="32" height="28" rx="11" fill={c} />
      <rect x="9" y="12" width="22" height="14" rx="6" fill="#fff" opacity=".9" />
      <circle cx="15" cy="19" r="2.4" fill={ink} />
      <circle cx="25" cy="19" r="2.4" fill={ink} />
      <path d="M16 23 q4 3 8 0" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------- Empty-state cartoons ------------------------- */
export type CartoonKind = "lamp" | "box" | "bubbles" | "folder" | "clock" | "scroll" | "heart" | "calendar" | "mail" | "key" | "brain";

export function Cartoon({ kind, size = 84 }: { kind: CartoonKind; size?: number }) {
  const face = (cx: number, cy: number, sleepy = false) => (
    <g stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round">
      {sleepy ? (
        <>
          <path d={`M${cx - 9} ${cy} q3 3 6 0`} />
          <path d={`M${cx + 3} ${cy} q3 3 6 0`} />
        </>
      ) : (
        <>
          <circle cx={cx - 6} cy={cy} r="1.6" fill={ink} />
          <circle cx={cx + 6} cy={cy} r="1.6" fill={ink} />
        </>
      )}
      <path d={`M${cx - 4} ${cy + 7} q4 ${sleepy ? 1 : 4} 8 0`} />
    </g>
  );
  const zzz = (
    <g fill="#9775fa" fontWeight="900" fontFamily="sans-serif">
      <text x="70" y="22" fontSize="12" className="animate-bob">z</text>
      <text x="80" y="12" fontSize="9" className="animate-bob" style={{ animationDelay: ".5s" }}>z</text>
    </g>
  );
  const body: Record<CartoonKind, React.ReactElement> = {
    lamp: (
      <>
        <rect x="38" y="80" width="24" height="8" rx="3" fill="#868e96" />
        <rect x="47" y="56" width="6" height="26" fill="#adb5bd" />
        <path d="M22 58 q28-56 56 0z" fill="#ffd43b" stroke="#fab005" strokeWidth="2" />
        {face(50, 44, true)}
        {zzz}
      </>
    ),
    box: (
      <>
        <path d="M20 40 l30 -12 l30 12 v38 l-30 12 l-30 -12z" fill="#ffc078" stroke="#e8590c" strokeWidth="2" />
        <path d="M20 40 l30 12 l30 -12 M50 52 v38" stroke="#e8590c" strokeWidth="2" fill="none" />
        {face(36, 64)}
      </>
    ),
    bubbles: (
      <>
        <path d="M14 30 q0-14 14-14 h34 q14 0 14 14 v16 q0 14 -14 14 h-24 l-12 12 v-12 q-12 -2 -12 -14z" fill="#a5d8ff" stroke="#339af0" strokeWidth="2" />
        {face(45, 36)}
        <circle cx="80" cy="76" r="10" fill="#ffc9e3" stroke="#f06595" strokeWidth="2" />
      </>
    ),
    folder: (
      <>
        <path d="M14 30 h24 l8 8 h40 v46 h-72z" fill="#ffe066" stroke="#f59f00" strokeWidth="2" />
        {face(50, 60, true)}
        {zzz}
      </>
    ),
    clock: (
      <>
        <circle cx="50" cy="52" r="34" fill="#d0bfff" stroke="#7048e8" strokeWidth="2" />
        <path d="M50 30 v22 l14 8" stroke="#7048e8" strokeWidth="3" fill="none" strokeLinecap="round" />
        {face(50, 70)}
      </>
    ),
    scroll: (
      <>
        <rect x="24" y="18" width="52" height="68" rx="6" fill="#fff4e6" stroke="#e67700" strokeWidth="2" />
        <path d="M34 34 h32 M34 44 h24" stroke="#e67700" strokeWidth="2.5" strokeLinecap="round" />
        {face(50, 64)}
      </>
    ),
    heart: (
      <>
        <path d="M50 86 q-40 -26 -36 -50 q4 -20 24 -18 q10 2 12 12 q2 -10 12 -12 q20 -2 24 18 q4 24 -36 50z" fill="#ffa8a8" stroke="#f03e3e" strokeWidth="2" />
        {face(50, 46)}
      </>
    ),
    calendar: (
      <>
        <rect x="18" y="22" width="64" height="62" rx="10" fill="#fff" stroke="#4dabf7" strokeWidth="2" />
        <rect x="18" y="22" width="64" height="16" rx="8" fill="#4dabf7" />
        {face(50, 60, true)}
        {zzz}
      </>
    ),
    mail: (
      <>
        <rect x="16" y="30" width="68" height="46" rx="6" fill="#fff" stroke="#f06595" strokeWidth="2" />
        <path d="M16 34 l34 24 l34 -24" stroke="#f06595" strokeWidth="2" fill="none" />
        {face(50, 68)}
      </>
    ),
    key: (
      <>
        <circle cx="34" cy="50" r="18" fill="#ffd43b" stroke="#f59f00" strokeWidth="2" />
        <path d="M52 50 h32 v10 M74 50 v8" stroke="#f59f00" strokeWidth="6" strokeLinecap="round" fill="none" />
        {face(34, 48)}
      </>
    ),
    brain: (
      <>
        <path d="M50 20 q-30 -4 -34 22 q-12 14 2 30 q8 16 32 12 q24 4 32 -12 q14 -16 2 -30 q-4 -26 -34 -22z" fill="#ffc9e3" stroke="#e64980" strokeWidth="2" />
        {face(50, 52, true)}
        {zzz}
      </>
    ),
  };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="drop-shadow-sm">
      <ellipse cx="50" cy="94" rx="28" ry="4" fill="#000" opacity=".08" />
      {body[kind]}
    </svg>
  );
}

export function EmptyState({ kind, text, children }: { kind: CartoonKind; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }}>
        <Cartoon kind={kind} />
      </motion.div>
      <p className="muted text-sm">{text}</p>
      {children}
    </div>
  );
}

/* ------------------------- Copy celebration buddy ------------------------- */
export function CopyBuddy() {
  return (
    <motion.div
      initial={{ y: 10, opacity: 0, scale: 0.6 }}
      animate={{ y: [10, -14, 0], opacity: 1, scale: 1, rotate: [0, -10, 10, 0] }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6 }}
      className="pointer-events-none absolute -top-14 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center"
    >
      <svg viewBox="0 0 60 60" width="44" height="44">
        <rect x="12" y="8" width="36" height="46" rx="6" fill="#b2f2bb" stroke="#2f9e44" strokeWidth="2" />
        <rect x="22" y="4" width="16" height="8" rx="3" fill="#2f9e44" />
        <circle cx="24" cy="28" r="2.4" fill={ink} />
        <circle cx="36" cy="28" r="2.4" fill={ink} />
        <path d="M23 35 q7 7 14 0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M6 20 l-4 -4 M54 20 l4 -4 M8 34 h-6 M52 34 h6" stroke="#ffd43b" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="chip !bg-emerald-500 !text-white">کپی شد!</span>
    </motion.div>
  );
}
