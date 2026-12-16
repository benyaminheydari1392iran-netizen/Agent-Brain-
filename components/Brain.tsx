"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { Agent, Brain as BrainData } from "@/lib/types";
import { agentActivity, conflicts, sharedCore, DAY } from "@/lib/derive";
import { faNum } from "@/lib/utils";

const W = 400;
const H = 340;
const CX = 200;
const CY = 172;

/** Cloud-like bumpy outline: arcs between points sampled on an ellipse. */
function brainOutline(): string {
  const n = 22;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const wob = 1 + 0.035 * Math.sin(i * 2.3);
    // flatter bottom like a real brain
    const ry = Math.sin(t) > 0 ? 128 : 140;
    return [CX + 172 * wob * Math.cos(t), CY + ry * wob * Math.sin(t)];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const [x, y] = pts[i % n];
    d += ` A26 24 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + "Z";
}
const OUTLINE = brainOutline();

const GYRI = [
  "M70 120 q30 -30 60 0 t60 0",
  "M210 90 q30 -28 60 0 t50 10",
  "M60 190 q25 -25 50 0 t50 0 t40 -10",
  "M220 180 q25 25 50 0 t50 0",
  "M110 250 q30 20 60 0 t60 0 t50 0",
  "M150 60 q20 20 40 0",
  "M290 240 q20 -20 40 0",
  "M90 160 q10 -20 30 -10",
];

function wedge(a0: number, a1: number) {
  const r = 400;
  const p = (a: number) => `${CX + r * Math.cos(a)} ${CY + r * Math.sin(a)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${CX} ${CY} L${p(a0)} A${r} ${r} 0 ${large} 1 ${p(a1)} Z`;
}

interface Lobe {
  agent: Agent;
  a0: number;
  a1: number;
  cx: number;
  cy: number;
}

export default function Brain({
  brain,
  highlightId,
  onLobeClick,
  onCoreClick,
}: {
  brain: BrainData;
  highlightId?: string | null;
  onLobeClick: (id: string) => void;
  onCoreClick: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const joined = useMemo(() => brain.agents.filter((a) => a.joinedAt), [brain.agents]);
  const lobes: Lobe[] = useMemo(() => {
    const n = joined.length;
    return joined.map((agent, i) => {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(n, 1);
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / Math.max(n, 1);
      const mid = (a0 + a1) / 2;
      const cx = n === 1 ? CX : CX + 112 * Math.cos(mid);
      const cy = n === 1 ? CY - 88 : CY + 88 * Math.sin(mid);
      return { agent, a0, a1, cx, cy };
    });
  }, [joined]);

  // New lobes (never seen on this device) grow in with an animation.
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      const seen: string[] = JSON.parse(localStorage.getItem("ab-seen-lobes") || "[]");
      const ids = joined.map((a) => a.id);
      const newOnes = ids.filter((id) => !seen.includes(id));
      if (newOnes.length) {
        setFresh(new Set(newOnes));
        localStorage.setItem("ab-seen-lobes", JSON.stringify(Array.from(new Set([...seen, ...ids]))));
        setTimeout(() => setFresh(new Set()), 4000);
      }
    } catch {}
  }, [joined]);

  const core = sharedCore(brain.memories);
  const conf = conflicts(brain.memories);
  const lobeOf = (id: string) => lobes.find((l) => l.agent.id === id);
  const sparks = conf.flatMap((c) => {
    const ls = c.agentIds.map(lobeOf).filter(Boolean) as Lobe[];
    return ls.slice(1).map((l, i) => ({ a: ls[0], b: l, key: c.key + i }));
  });
  const recentMail = brain.mails.find((m) => m.from !== "user" && m.to !== "user" && m.to !== "all" && now - m.createdAt < DAY);
  const mailFrom = recentMail && lobeOf(recentMail.from);
  const mailTo = recentMail && lobeOf(recentMail.to);
  const fadeIn = lobes.length === 0;

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <motion.svg viewBox={`0 0 ${W} ${H}`} className="w-full drop-shadow-[0_20px_30px_rgba(124,92,255,0.25)]" animate={{ scale: [1, 1.025, 1] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}>
        <defs>
          <clipPath id="brain-clip">
            <path d={OUTLINE} />
          </clipPath>
          <radialGradient id="gold" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#fff6bf" />
            <stop offset="55%" stopColor="#ffd43b" />
            <stop offset="100%" stopColor="#f08c00" />
          </radialGradient>
          <radialGradient id="shine" cx="35%" cy="25%">
            <stop offset="0%" stopColor="#fff" stopOpacity=".55" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* stem */}
        <path d="M182 300 q4 30 -6 36 h48 q-10 -6 -6 -36z" fill="#ffb3c6" stroke="#e64980" strokeWidth="3" />

        <g clipPath="url(#brain-clip)">
          <rect width={W} height={H} fill={fadeIn ? "#ffc9e3" : "#e9ecef"} />
          {lobes.map((l) => {
            const act = agentActivity(l.agent, now);
            const color = act === "revoked" ? "#adb5bd" : l.agent.color;
            const hl = highlightId === l.agent.id;
            const d = lobes.length === 1 ? `M0 0 H${W} V${H} H0Z` : wedge(l.a0, l.a1);
            return (
              <motion.path
                key={l.agent.id}
                d={d}
                fill={color}
                style={{ transformOrigin: `${CX}px ${CY}px`, cursor: "pointer" }}
                initial={fresh.has(l.agent.id) ? { scale: 0, opacity: 0 } : false}
                animate={{
                  scale: 1,
                  opacity: act === "sleeping" ? 0.4 : act === "revoked" ? 0.6 : act === "active" ? [1, 0.78, 1] : 0.92,
                  filter: hl ? "brightness(1.25) saturate(1.2)" : "brightness(1) saturate(1)",
                }}
                transition={{ scale: { type: "spring", damping: 9, stiffness: 90 }, opacity: act === "active" ? { duration: 1.6, repeat: Infinity } : { duration: 0.4 } }}
                onClick={() => onLobeClick(l.agent.id)}
              />
            );
          })}
          {/* gyri squiggles */}
          <g stroke="#fff" strokeOpacity=".38" strokeWidth="6" fill="none" strokeLinecap="round" pointerEvents="none">
            {GYRI.map((g, i) => <path key={i} d={g} />)}
          </g>
          {/* lobe separators */}
          {lobes.length > 1 &&
            lobes.map((l) => (
              <line key={"s" + l.agent.id} x1={CX} y1={CY} x2={CX + 400 * Math.cos(l.a0)} y2={CY + 400 * Math.sin(l.a0)} stroke="#fff" strokeWidth="5" strokeOpacity=".85" pointerEvents="none" />
            ))}
          <ellipse cx="140" cy="90" rx="120" ry="60" fill="url(#shine)" pointerEvents="none" />
        </g>
        <path d={OUTLINE} fill="none" stroke="#5f3dc4" strokeOpacity=".55" strokeWidth="5" pointerEvents="none" />

        {/* active glow rings */}
        {lobes.map((l) =>
          agentActivity(l.agent, now) === "active" ? (
            <motion.circle key={"g" + l.agent.id} cx={l.cx} cy={l.cy} r="20" fill="none" stroke={l.agent.color} strokeWidth="3" animate={{ r: [16, 34], opacity: [0.9, 0] }} transition={{ duration: 1.8, repeat: Infinity }} pointerEvents="none" />
          ) : null,
        )}

        {/* lobe labels */}
        {lobes.map((l) => (
          <g key={"t" + l.agent.id} onClick={() => onLobeClick(l.agent.id)} style={{ cursor: "pointer" }}>
            <rect x={l.cx - 44} y={l.cy - 13} width="88" height="26" rx="13" fill="#fff" fillOpacity=".88" stroke={l.agent.revoked ? "#adb5bd" : l.agent.color} strokeWidth="2.5" />
            <text x={l.cx} y={l.cy + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#2a2350">
              {l.agent.name.length > 10 ? l.agent.name.slice(0, 9) + "…" : l.agent.name}
              {l.agent.revoked ? " 🔒" : ""}
            </text>
          </g>
        ))}

        {/* conflict sparks */}
        {sparks.map((s) => {
          const mx = (s.a.cx + s.b.cx) / 2;
          const my = (s.a.cy + s.b.cy) / 2;
          return (
            <g key={s.key} onClick={onCoreClick} style={{ cursor: "pointer" }}>
              <motion.path
                d={`M${s.a.cx} ${s.a.cy} L${mx - 8} ${my - 10} L${mx + 8} ${my + 4} L${s.b.cx} ${s.b.cy}`}
                stroke="#fa5252"
                strokeWidth="4"
                fill="none"
                strokeLinejoin="round"
                strokeDasharray="10 6"
                animate={{ strokeDashoffset: [0, -32], opacity: [1, 0.4, 1] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              />
              <motion.text x={mx} y={my + 6} textAnchor="middle" fontSize="22" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>⚡</motion.text>
            </g>
          );
        })}

        {/* agent-to-agent mail */}
        {mailFrom && mailTo && (
          <motion.g initial={{ x: mailFrom.cx, y: mailFrom.cy - 30 }} animate={{ x: [mailFrom.cx, mailTo.cx], y: [mailFrom.cy - 30, (mailFrom.cy + mailTo.cy) / 2 - 60, mailTo.cy - 30] }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }} pointerEvents="none">
            <rect x="-13" y="-9" width="26" height="18" rx="3" fill="#fff" stroke="#f06595" strokeWidth="2" />
            <path d="M-13 -8 L0 2 L13 -8" stroke="#f06595" strokeWidth="2" fill="none" />
            <circle cx="0" cy="3" r="3" fill="#f06595" />
          </motion.g>
        )}

        {/* golden shared core */}
        {lobes.length > 0 && (
          <g onClick={onCoreClick} style={{ cursor: "pointer" }}>
            <motion.circle cx={CX} cy={CY} r="42" fill="#ffd43b" opacity=".35" animate={{ r: [40, 52, 40] }} transition={{ duration: 3, repeat: Infinity }} />
            <circle cx={CX} cy={CY} r="38" fill="url(#gold)" stroke="#f59f00" strokeWidth="3" />
            <circle cx={CX - 11} cy={CY - 6} r="3.5" fill="#5c3c00" />
            <circle cx={CX + 11} cy={CY - 6} r="3.5" fill="#5c3c00" />
            <path d={`M${CX - 9} ${CY + 6} q9 9 18 0`} stroke="#5c3c00" strokeWidth="3" fill="none" strokeLinecap="round" />
            <text x={CX} y={CY + 30} textAnchor="middle" fontSize="11" fontWeight="900" fill="#5c3c00">{faNum(core.length)} مشترک</text>
            {conf.length > 0 && <circle cx={CX + 30} cy={CY - 28} r="10" fill="#fa5252" stroke="#fff" strokeWidth="2" />}
            {conf.length > 0 && <text x={CX + 30} y={CY - 24} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{faNum(conf.length)}</text>}
          </g>
        )}

        {/* sleepy face when empty */}
        {lobes.length === 0 && (
          <g>
            <path d="M160 170 q10 8 20 0 M220 170 q10 8 20 0" stroke="#a61e4d" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M188 205 q12 6 24 0" stroke="#a61e4d" strokeWidth="5" fill="none" strokeLinecap="round" />
            <motion.text x="270" y="120" fontSize="28" fontWeight="900" fill="#9775fa" animate={{ y: [120, 100, 120], opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.5, repeat: Infinity }}>z</motion.text>
            <motion.text x="295" y="95" fontSize="20" fontWeight="900" fill="#9775fa" animate={{ y: [95, 75, 95], opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.6 }}>z</motion.text>
          </g>
        )}
      </motion.svg>

      <AnimatePresence>
        {fresh.size > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chip absolute left-1/2 top-2 -translate-x-1/2 !bg-emerald-500 !px-3 !py-1 !text-white shadow-lg">
            ✨ یک لوب تازه رشد کرد!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
