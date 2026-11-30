"use client";

import { useEffect, useState } from "react";

const EXIT_MS = 450;

/**
 * Full-screen loader: a cartoon rabbit in an athletic headband running in place.
 * Loops while `active`; when `active` turns false it does a quick gradient
 * fade-out, then unmounts.
 */
export function RabbitLoader({ active }: { active: boolean }) {
  const [mounted, setMounted] = useState(active);
  if (active && !mounted) setMounted(true);

  useEffect(() => {
    if (active || !mounted) return;
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [active, mounted]);

  if (!mounted) return null;

  return (
    <div
      className={`rabbit-overlay ${active ? "" : "rabbit-overlay-exit"}`}
      role="status"
      aria-live="polite"
    >
      <RunningRabbit />
      <p className="font-display text-3xl text-chocolate mt-2">Creating your card…</p>
      <p className="text-sm text-chocolate/75 mt-2">
        Our rabbit is running as fast as it can. This takes about 30 seconds.
      </p>
    </div>
  );
}

const FUR = "#fffaf0";
const FUR_SHADE = "#f1e4c8";
const INK = "#421e0e";
const COBALT = "#0f41b5";
const BUTTER = "#fdd77a";
const PINK = "#f7a8a0";

function RunningRabbit() {
  return (
    <svg
      className="rabbit-run"
      viewBox="0 0 240 200"
      width="260"
      height="217"
      aria-hidden="true"
    >
      {/* speed lines */}
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" opacity="0.35">
        <line className="rb-speed" x1="22" y1="92" x2="52" y2="92" />
        <line className="rb-speed rb-delay-1" x1="10" y1="114" x2="48" y2="114" />
        <line className="rb-speed rb-delay-2" x1="26" y1="136" x2="54" y2="136" />
      </g>

      {/* ground shadow */}
      <ellipse className="rb-shadow" cx="122" cy="182" rx="52" ry="6" fill={INK} opacity="0.15" />

      {/* dust puffs behind the back foot */}
      <circle className="rb-dust" cx="78" cy="174" r="6" fill={INK} opacity="0.2" />
      <circle className="rb-dust rb-delay-2" cx="88" cy="176" r="4" fill={INK} opacity="0.2" />

      <g className="rb-bob">
        {/* back arm */}
        <g transform="translate(128 100)">
          <g className="rb-arm-back">
            <rect x="-5" y="0" width="11" height="26" rx="5.5" fill={FUR_SHADE} stroke={INK} strokeWidth="3" />
          </g>
        </g>

        {/* back leg */}
        <g transform="translate(100 130)">
          <g className="rb-leg-back">
            <rect x="-8" y="-4" width="17" height="34" rx="8.5" fill={FUR_SHADE} stroke={INK} strokeWidth="3" />
            <ellipse cx="6" cy="31" rx="14" ry="7" fill={COBALT} stroke={INK} strokeWidth="3" />
            <line x1="-2" y1="30" x2="12" y2="30" stroke={BUTTER} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>

        {/* tail */}
        <circle cx="78" cy="104" r="11" fill={FUR} stroke={INK} strokeWidth="3" />

        {/* body, leaning into the run */}
        <ellipse cx="118" cy="112" rx="40" ry="30" fill={FUR} stroke={INK} strokeWidth="3" transform="rotate(-12 118 112)" />
        <ellipse cx="130" cy="120" rx="18" ry="13" fill="#ffffff" transform="rotate(-12 130 120)" />

        {/* front leg */}
        <g transform="translate(122 134)">
          <g className="rb-leg-front">
            <rect x="-8" y="-4" width="17" height="34" rx="8.5" fill={FUR} stroke={INK} strokeWidth="3" />
            <ellipse cx="6" cy="31" rx="14" ry="7" fill={COBALT} stroke={INK} strokeWidth="3" />
            <line x1="-2" y1="30" x2="12" y2="30" stroke={BUTTER} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>

        {/* head */}
        <g>
          {/* ears (behind head) */}
          <g transform="translate(146 56)">
            <g className="rb-ear rb-delay-1">
              <ellipse cx="-8" cy="-26" rx="9" ry="27" fill={FUR_SHADE} stroke={INK} strokeWidth="3" transform="rotate(-38 -8 -26)" />
            </g>
          </g>
          <g transform="translate(156 52)">
            <g className="rb-ear">
              <ellipse cx="-4" cy="-27" rx="10" ry="29" fill={FUR} stroke={INK} strokeWidth="3" transform="rotate(-18 -4 -27)" />
              <ellipse cx="-4" cy="-25" rx="4.5" ry="20" fill={PINK} transform="rotate(-18 -4 -25)" />
            </g>
          </g>

          <circle cx="160" cy="76" r="27" fill={FUR} stroke={INK} strokeWidth="3" />

          {/* headband tails, fluttering behind */}
          <g transform="translate(137 66)">
            <g className="rb-tails">
              <path d="M0 0 q-14 -6 -26 2" fill="none" stroke={COBALT} strokeWidth="6" strokeLinecap="round" />
              <path d="M0 0 q-12 6 -22 16" fill="none" stroke={COBALT} strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>

          {/* headband */}
          <path d="M135 68 Q160 56 186 66" fill="none" stroke={COBALT} strokeWidth="10" strokeLinecap="round" />
          <path d="M136 68 Q160 57.5 185 66" fill="none" stroke={BUTTER} strokeWidth="2.5" strokeLinecap="round" />

          {/* face */}
          <ellipse cx="170" cy="79" rx="3.6" ry="4.6" fill={INK} />
          <circle cx="171.2" cy="77.4" r="1.3" fill="#ffffff" />
          <circle cx="175" cy="90" r="5" fill={PINK} opacity="0.6" />
          <ellipse cx="185" cy="82" rx="3.2" ry="2.5" fill={PINK} stroke={INK} strokeWidth="1.5" />
          <path d="M183 88 q-3 5 -8 2.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* front arm */}
        <g transform="translate(140 104)">
          <g className="rb-arm-front">
            <rect x="-5" y="0" width="11" height="26" rx="5.5" fill={FUR} stroke={INK} strokeWidth="3" />
          </g>
        </g>
      </g>
    </svg>
  );
}
