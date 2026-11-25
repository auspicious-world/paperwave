"use client";

interface CardPreviewProps {
  imageUrl: string;
  cardText: string;
  occasion: string;
  recipientName?: string;
  senderName?: string;
}

const occasionThemes: Record<string, { bg: string; accent: string; text: string; emoji: string; pattern: string }> = {
  birthday: { bg: "#FFFBEB", accent: "#F59E0B", text: "#92400E", emoji: "🎂", pattern: "✦ ✦ ✦" },
  "thank you": { bg: "#FFF1F2", accent: "#FB7185", text: "#881337", emoji: "🌸", pattern: "✿ ✿ ✿" },
  congratulations: { bg: "#F5F3FF", accent: "#8B5CF6", text: "#4C1D95", emoji: "🎉", pattern: "★ ★ ★" },
  "just because": { bg: "#F0FDFA", accent: "#14B8A6", text: "#134E4A", emoji: "💌", pattern: "♡ ♡ ♡" },
};

const occasionLabels: Record<string, string> = {
  birthday: "Happy Birthday!",
  "thank you": "Thank You",
  congratulations: "Congratulations!",
  "just because": "Just Because",
};

export function CardPreview({ imageUrl, cardText, occasion, recipientName, senderName }: CardPreviewProps) {
  const theme = occasionThemes[occasion] || occasionThemes["just because"];
  const label = occasionLabels[occasion] || "With Love";

  return (
    <div
      id="card-preview"
      style={{ backgroundColor: theme.bg, fontFamily: "Georgia, 'Times New Roman', serif" }}
      className="w-full max-w-lg mx-auto rounded-3xl overflow-hidden shadow-2xl"
    >
      {/* Header */}
      <div style={{ backgroundColor: theme.accent }} className="px-6 py-5 text-center">
        <div className="text-white/60 text-sm tracking-widest mb-2">{theme.pattern}</div>
        <div className="text-3xl mb-1">{theme.emoji}</div>
        <span className="text-white font-bold text-xl tracking-wide">{label}</span>
        <div className="text-white/60 text-sm tracking-widest mt-2">{theme.pattern}</div>
      </div>

      {/* Photo */}
      {imageUrl && (
        <div className="relative w-full" style={{ aspectRatio: "4/3" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="Card photo" className="w-full h-full object-cover" crossOrigin="anonymous" />
        </div>
      )}

      {/* Message area */}
      <div className="px-8 py-7">
        {recipientName && (
          <p style={{ color: theme.accent }} className="font-bold text-lg mb-4">
            Dear {recipientName},
          </p>
        )}
        <p style={{ color: "#374151", lineHeight: "1.85" }} className="text-base whitespace-pre-wrap">
          {cardText}
        </p>
        {senderName && (
          <p style={{ color: theme.accent }} className="font-bold mt-6 text-right text-base">
            With love, {senderName} {theme.emoji}
          </p>
        )}
      </div>

      {/* Footer */}
      <div
        style={{ borderTopColor: theme.accent + "30" }}
        className="px-6 pb-5 pt-3 text-center border-t"
      >
        <span className="text-xs" style={{ color: theme.accent + "99" }}>
          made with paperwave 🌊
        </span>
      </div>
    </div>
  );
}
