"use client";

import { useState } from "react";

interface CardPreviewProps {
  generatedImage: { data: string; mimeType: string };
  cardText: string;
  occasion: string;
  recipientName?: string;
  senderName?: string;
}

const occasionThemes: Record<string, { bg: string; accent: string; label: string; emoji: string; pattern: string }> = {
  birthday: { bg: "#FFFBEB", accent: "#F59E0B", label: "Happy Birthday!", emoji: "🎂", pattern: "✦ ✦ ✦" },
  "thank you": { bg: "#FFF1F2", accent: "#FB7185", label: "Thank You", emoji: "🌸", pattern: "✿ ✿ ✿" },
  congratulations: { bg: "#F5F3FF", accent: "#8B5CF6", label: "Congratulations!", emoji: "🎉", pattern: "★ ★ ★" },
  "just because": { bg: "#F0FDFA", accent: "#14B8A6", label: "Just Because", emoji: "💌", pattern: "♡ ♡ ♡" },
};

const FACES = ["Front", "Inside Left", "Inside Right", "Back"] as const;
type Face = typeof FACES[number];

export function CardPreview({ generatedImage, cardText, occasion, recipientName, senderName }: CardPreviewProps) {
  const [activeFace, setActiveFace] = useState<Face>("Front");
  const theme = occasionThemes[occasion] || occasionThemes["just because"];
  const imageSrc = `data:${generatedImage.mimeType};base64,${generatedImage.data}`;

  return (
    <div>
      {/* Face tabs */}
      <div className="flex gap-1 mb-4 bg-white rounded-2xl p-1 shadow-sm border border-gray-100">
        {FACES.map((face) => (
          <button
            key={face}
            onClick={() => setActiveFace(face)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeFace === face
                ? "bg-violet-500 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {face}
          </button>
        ))}
      </div>

      {/* Card face */}
      <div className="w-full max-w-lg mx-auto rounded-3xl overflow-hidden shadow-2xl" style={{ backgroundColor: theme.bg }}>

        {/* FRONT */}
        {activeFace === "Front" && (
          <div className="relative" style={{ aspectRatio: "5/7" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc} alt="Generated card art" className="w-full h-full object-cover" />
            {/* Occasion overlay */}
            <div className="absolute bottom-0 left-0 right-0 px-6 py-5"
              style={{ background: `linear-gradient(to top, ${theme.accent}EE, transparent)` }}>
              <p className="text-white text-center font-bold text-2xl" style={{ fontFamily: "Georgia, serif", textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}>
                {theme.label}
              </p>
              <p className="text-white/80 text-center text-sm tracking-widest mt-1">{theme.pattern}</p>
            </div>
          </div>
        )}

        {/* INSIDE LEFT */}
        {activeFace === "Inside Left" && (
          <div className="flex flex-col items-center justify-center px-8 py-16" style={{ aspectRatio: "5/7" }}>
            <div className="text-6xl mb-6 opacity-30">{theme.emoji}</div>
            <div className="text-center opacity-20" style={{ color: theme.accent }}>
              <div className="text-4xl tracking-widest">{theme.pattern}</div>
              <div className="text-4xl tracking-widest mt-3">{theme.pattern}</div>
              <div className="text-4xl tracking-widest mt-3">{theme.pattern}</div>
            </div>
          </div>
        )}

        {/* INSIDE RIGHT */}
        {activeFace === "Inside Right" && (
          <div className="px-8 py-10 flex flex-col justify-center" style={{ aspectRatio: "5/7", fontFamily: "Georgia, serif" }}>
            {recipientName && (
              <p className="font-bold text-lg mb-5" style={{ color: theme.accent }}>
                Dear {recipientName},
              </p>
            )}
            <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap flex-1">{cardText}</p>
            {senderName && (
              <p className="font-bold mt-6 text-right text-base" style={{ color: theme.accent }}>
                With love, {senderName} {theme.emoji}
              </p>
            )}
          </div>
        )}

        {/* BACK */}
        {activeFace === "Back" && (
          <div className="flex flex-col items-center justify-end px-8 pb-10" style={{ aspectRatio: "5/7" }}>
            <div className="text-center">
              <div className="text-3xl mb-3">{theme.emoji}</div>
              <p className="text-xs font-medium" style={{ color: theme.accent + "99" }}>
                made with paperwave 🌊
              </p>
              <p className="text-xs mt-1" style={{ color: theme.accent + "60" }}>
                paperwave-chi.vercel.app
              </p>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        {activeFace === "Front" && "The front of your card — AI-generated artwork"}
        {activeFace === "Inside Left" && "Inside left — decorative panel"}
        {activeFace === "Inside Right" && "Inside right — your personal message"}
        {activeFace === "Back" && "The back of your card"}
      </p>
    </div>
  );
}
