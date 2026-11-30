"use client";

import { useState } from "react";

interface CardPreviewProps {
  generatedImage: { data: string; mimeType: string };
  cardText: string;
  onCardTextChange: (text: string) => void;
  occasion: string;
  recipientName?: string;
  senderName?: string;
}

const occasionThemes: Record<string, { bg: string; accent: string; label: string; emoji: string; pattern: string }> = {
  birthday: { bg: "#FFF6DF", accent: "#0F41B5", label: "Happy Birthday!", emoji: "🎂", pattern: "✦ ✦ ✦" },
  "thank you": { bg: "#FDD77A", accent: "#421E0E", label: "Thank You", emoji: "🌸", pattern: "✿ ✿ ✿" },
  congratulations: { bg: "#FFF6DF", accent: "#421E0E", label: "Congratulations!", emoji: "🎉", pattern: "★ ★ ★" },
  "just because": { bg: "#FDD77A", accent: "#0F41B5", label: "Just Because", emoji: "💌", pattern: "♡ ♡ ♡" },
};

type View = "outside" | "inside";

const VIEWS: { value: View; label: string; hint: string }[] = [
  { value: "outside", label: "Outside", hint: "front & back" },
  { value: "inside", label: "Inside", hint: "your message" },
];

export function CardPreview({
  generatedImage,
  cardText,
  onCardTextChange,
  occasion,
  recipientName,
  senderName,
}: CardPreviewProps) {
  const theme = occasionThemes[occasion] || occasionThemes["just because"];
  const imageSrc = `data:${generatedImage.mimeType};base64,${generatedImage.data}`;

  const [view, setView] = useState<View>("outside");
  const [title, setTitle] = useState(theme.label);
  const [greeting, setGreeting] = useState(recipientName ? `Dear ${recipientName},` : "Hi there,");
  const [signoff, setSignoff] = useState(senderName ? `With love, ${senderName} ${theme.emoji}` : `With love ${theme.emoji}`);
  const [note, setNote] = useState("");

  const panel = "relative overflow-hidden";
  const panelStyle = { aspectRatio: "5/7", backgroundColor: theme.bg };
  // Soft shadow along the fold (only when the two panels sit side by side)
  const leftFold = "sm:shadow-[inset_-14px_0_18px_-14px_rgba(66,30,14,0.35)]";
  const rightFold = "sm:shadow-[inset_14px_0_18px_-14px_rgba(66,30,14,0.35)]";

  return (
    <div>
      {/* Outside / Inside toggle */}
      <div className="flex gap-1 mb-3 bg-cream rounded-2xl p-1 shadow-sm border border-chocolate/10 max-w-sm mx-auto">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            onClick={() => setView(v.value)}
            aria-pressed={view === v.value}
            className={`flex-1 py-2 rounded-xl transition-all ${
              view === v.value ? "bg-cobalt text-white shadow-sm" : "text-chocolate/75 hover:text-chocolate"
            }`}
          >
            <span className="block text-sm font-semibold">{v.label}</span>
            <span className="block text-[11px] opacity-80">{v.hint}</span>
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-chocolate/70 mb-4">✏️ Click any text on the card to edit it</p>

      {/* Open card spread */}
      <div
        key={view}
        className="card-face-in grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-0 sm:rounded-2xl sm:overflow-hidden sm:shadow-2xl max-w-3xl mx-auto"
      >
        {view === "outside" ? (
          <>
            {/* BACK (left when the card is laid open, face down) */}
            <section className={`${panel} ${leftFold} order-2 sm:order-none rounded-2xl sm:rounded-none shadow-xl`} style={panelStyle} aria-label="Back of card">
              <PanelLabel>Back</PanelLabel>
              <div className="h-full flex flex-col items-center justify-end px-8 pb-10 text-center">
                <div className="text-3xl mb-3">{theme.emoji}</div>
                <p className="text-xs font-medium" style={{ color: theme.accent }}>made with paperwave 🌊</p>
                <p className="text-xs mt-1 opacity-70" style={{ color: theme.accent }}>paperwave-chi.vercel.app</p>
              </div>
            </section>

            {/* FRONT */}
            <section className={`${panel} ${rightFold} order-1 sm:order-none rounded-2xl sm:rounded-none shadow-xl`} style={panelStyle} aria-label="Front of card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageSrc} alt="Generated card art" className="absolute inset-0 w-full h-full object-cover" />
              <PanelLabel light>Front</PanelLabel>
              <div
                className="absolute bottom-0 left-0 right-0 px-5 pt-10 pb-5"
                style={{ background: `linear-gradient(to top, ${theme.accent}EE, transparent)` }}
              >
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Card title"
                  aria-label="Card title"
                  className="card-edit font-display text-white text-center text-3xl px-1"
                  style={{ textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}
                />
                <p className="text-white/80 text-center text-sm tracking-widest mt-1">{theme.pattern}</p>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* INSIDE LEFT */}
            <section className={`${panel} ${leftFold} rounded-2xl sm:rounded-none shadow-xl`} style={panelStyle} aria-label="Inside left">
              <PanelLabel>Inside left</PanelLabel>
              <div className="h-full flex flex-col items-center justify-center px-8 py-12 gap-6">
                <div className="text-6xl opacity-30">{theme.emoji}</div>
                <div className="text-center opacity-25 text-3xl tracking-widest" style={{ color: theme.accent }} aria-hidden="true">
                  {theme.pattern}
                </div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a P.S. or a little extra note (optional)"
                  aria-label="Inside left note"
                  rows={4}
                  className="card-edit resize-none text-center italic text-sm px-2 py-1"
                  style={{ color: theme.accent, fontFamily: "Georgia, serif" }}
                />
              </div>
            </section>

            {/* INSIDE RIGHT */}
            <section className={`${panel} ${rightFold} rounded-2xl sm:rounded-none shadow-xl`} style={panelStyle} aria-label="Inside right">
              <PanelLabel>Inside right</PanelLabel>
              <div className="h-full flex flex-col px-7 pt-12 pb-8">
                <input
                  value={greeting}
                  onChange={(e) => setGreeting(e.target.value)}
                  aria-label="Greeting"
                  className="card-edit font-display text-xl mb-4 px-1"
                  style={{ color: theme.accent }}
                />
                <textarea
                  value={cardText}
                  onChange={(e) => onCardTextChange(e.target.value)}
                  placeholder="Write your message here…"
                  aria-label="Card message"
                  className="card-edit flex-1 min-h-0 resize-none text-chocolate leading-relaxed text-sm px-1"
                  style={{ fontFamily: "Georgia, serif" }}
                />
                <input
                  value={signoff}
                  onChange={(e) => setSignoff(e.target.value)}
                  aria-label="Sign-off"
                  className="card-edit font-display text-right text-lg mt-4 px-1"
                  style={{ color: theme.accent }}
                />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function PanelLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`absolute top-3 left-3 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        light ? "bg-black/35 text-white" : "bg-chocolate/10 text-chocolate/70"
      }`}
    >
      {children}
    </span>
  );
}
