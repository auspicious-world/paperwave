"use client";

interface CardPreviewProps {
  imageUrl: string;
  cardText: string;
  occasion: string;
  recipientName?: string;
  senderName?: string;
}

const occasionColors: Record<string, { bg: string; accent: string; text: string }> = {
  birthday: { bg: "#FFF8E7", accent: "#F59E0B", text: "#92400E" },
  "thank you": { bg: "#F0FDF4", accent: "#22C55E", text: "#14532D" },
  congratulations: { bg: "#EEF2FF", accent: "#6366F1", text: "#312E81" },
  "just because": { bg: "#FDF4FF", accent: "#C084FC", text: "#581C87" },
};

const occasionLabels: Record<string, string> = {
  birthday: "Happy Birthday",
  "thank you": "Thank You",
  congratulations: "Congratulations!",
  "just because": "Just Because",
};

export function CardPreview({
  imageUrl,
  cardText,
  occasion,
  recipientName,
  senderName,
}: CardPreviewProps) {
  const colors = occasionColors[occasion] || occasionColors["just because"];
  const label = occasionLabels[occasion] || "With Love";

  return (
    <div
      id="card-preview"
      style={{ backgroundColor: colors.bg, fontFamily: "Georgia, serif" }}
      className="w-full max-w-lg mx-auto rounded-2xl overflow-hidden shadow-2xl"
    >
      {/* Header strip */}
      <div style={{ backgroundColor: colors.accent }} className="px-6 py-3 text-center">
        <span className="text-white font-bold text-lg tracking-wide">{label}</span>
      </div>

      {/* Photo */}
      <div className="relative w-full" style={{ aspectRatio: "4/3" }}>
        <img
          src={imageUrl}
          alt="Card photo"
          className="w-full h-full object-cover"
          crossOrigin="anonymous"
        />
      </div>

      {/* Message area */}
      <div className="px-8 py-6">
        {recipientName && (
          <p style={{ color: colors.text }} className="font-semibold text-lg mb-3">
            Dear {recipientName},
          </p>
        )}
        <p className="text-gray-700 leading-relaxed text-base whitespace-pre-wrap">{cardText}</p>
        {senderName && (
          <p style={{ color: colors.text }} className="font-semibold mt-4 text-right">
            — {senderName}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 pb-4 text-center">
        <span className="text-xs text-gray-400">Made with Paperwave</span>
      </div>
    </div>
  );
}
