"use client";

import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import { CardPreview } from "@/components/CardPreview";
import { RabbitLoader } from "@/components/RabbitLoader";

const OCCASIONS = [
  { value: "birthday", label: "Birthday", emoji: "🎂", bg: "bg-cream text-chocolate", border: "border-chocolate", desc: "Another trip around the sun!" },
  { value: "thank you", label: "Thank You", emoji: "🌸", bg: "bg-chocolate text-butter", border: "border-chocolate", desc: "Show some love & gratitude" },
  { value: "congratulations", label: "Congrats!", emoji: "🎉", bg: "bg-cobalt text-white", border: "border-cobalt", desc: "Celebrate the win!" },
  { value: "just because", label: "Just Because", emoji: "💌", bg: "bg-white text-cobalt", border: "border-cobalt", desc: "No reason needed ✨" },
];

const STYLES = [
  { value: "anime", label: "Anime", emoji: "🎌" },
  { value: "pixar", label: "Pixar", emoji: "🎬" },
  { value: "watercolor", label: "Watercolor", emoji: "🎨" },
  { value: "comic", label: "Comic Book", emoji: "💥" },
  { value: "oil-painting", label: "Oil Painting", emoji: "🖼️" },
  { value: "sticker", label: "Sticker", emoji: "✨" },
];

const POSES = [
  { value: "hugging", label: "Hugging", emoji: "🤗" },
  { value: "jumping", label: "Jumping together", emoji: "🎉" },
  { value: "back-to-back", label: "Back to back", emoji: "😎" },
  { value: "walking", label: "Walking together", emoji: "🚶" },
  { value: "laughing", label: "Laughing together", emoji: "😂" },
  { value: "high-five", label: "High five", emoji: "🙌" },
  { value: "solo", label: "Solo portrait", emoji: "🌟" },
];

type Step = "occasion" | "details" | "preview";

export default function Home() {
  const [step, setStep] = useState<Step>("occasion");
  const [form, setForm] = useState({
    occasion: "",
    recipientName: "",
    senderName: "",
    message: "",
    style: "",
    pose: "",
  });
  const [photos, setPhotos] = useState<{ url: string; name: string }[]>([]);
  const [generatedImage, setGeneratedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [cardText, setCardText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setPhotos((prev) => [...prev, { url: res[0].url, name: "" }]);
        setUploading(false);
      }
    },
    onUploadError: (error) => {
      alert("Upload failed: " + error.message);
      setUploading(false);
    },
  });

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    await startUpload([file]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFileSelect(file);
  };

  const handleGenerate = async () => {
    if (photos.length === 0 || !form.style || !form.pose) return;
    setGenerating(true);
    setError(null);
    try {
      const [imageRes, textRes] = await Promise.all([
        fetch("/api/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrls: photos.map((p) => p.url),
            names: photos.map((p) => p.name),
            style: form.style,
            pose: form.pose,
            occasion: form.occasion,
          }),
        }),
        fetch("/api/generate-card", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }),
      ]);

      const imageData = await imageRes.json().catch(() => ({}));
      const textData = await textRes.json().catch(() => ({}));

      if (!imageRes.ok || !imageData.imageData) {
        throw new Error(imageData.error || "Couldn't create the card picture. Please try again.");
      }

      setGeneratedImage({ data: imageData.imageData, mimeType: imageData.mimeType });
      // If the message failed, still show the card; the message box stays editable.
      setCardText(textRes.ok && textData.cardText ? textData.cardText : "");
      setStep("preview");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const resetAll = () => {
    setStep("occasion");
    setPhotos([]);
    setGeneratedImage(null);
    setCardText("");
    setError(null);
    setForm({ occasion: "", recipientName: "", senderName: "", message: "", style: "", pose: "" });
  };

  const selectedOccasion = OCCASIONS.find((o) => o.value === form.occasion);
  const canGenerate = photos.length > 0 && form.style && form.pose && form.message.trim();

  return (
    <main className="min-h-screen bg-butter">
      <header className="px-6 py-5">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={resetAll}>
            <h1 className="font-display text-3xl text-chocolate">
              paper<span className="text-cobalt">wave</span> 🌊
            </h1>
          </button>
          {step !== "occasion" && (
            <button onClick={resetAll} className="text-sm text-chocolate/70 hover:text-chocolate transition-colors">
              start over
            </button>
          )}
        </div>
      </header>

      <div className={`${step === "preview" ? "max-w-4xl" : "max-w-2xl"} mx-auto px-6 pb-16`}>
        {error && (
          <div role="alert" className="mb-6 rounded-2xl border-2 border-chocolate bg-cream px-5 py-4 flex items-start gap-3">
            <span className="text-xl" aria-hidden="true">⚠️</span>
            <div className="flex-1 text-sm text-chocolate">
              <p className="font-semibold">We couldn&apos;t make your card</p>
              <p className="mt-0.5">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-chocolate/70 hover:text-chocolate text-lg" aria-label="Dismiss">×</button>
          </div>
        )}

        {/* STEP 1: Occasion */}
        {step === "occasion" && (
          <div>
            <div className="text-center mb-10 mt-4">
              <h2 className="font-display text-4xl text-chocolate mb-2">What&apos;s the occasion? 🎊</h2>
              <p className="text-chocolate/75">Pick one and let&apos;s make something beautiful</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ.value}
                  onClick={() => { setForm({ ...form, occasion: occ.value }); setStep("details"); }}
                  className={`p-6 rounded-2xl border-2 ${occ.bg} ${occ.border} hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 text-left shadow-sm hover:shadow-md`}
                >
                  <div className="text-4xl mb-3">{occ.emoji}</div>
                  <div className="font-display text-2xl mb-1">{occ.label}</div>
                  <div className="text-sm opacity-80">{occ.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Details */}
        {step === "details" && (
          <div>
            <button onClick={() => setStep("occasion")} className="text-sm text-chocolate/70 hover:text-chocolate mb-6 flex items-center gap-1 transition-colors">
              ← back
            </button>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream shadow-sm border border-chocolate/10 mb-4">
                <span className="text-xl">{selectedOccasion?.emoji}</span>
                <span className="font-medium text-chocolate">{selectedOccasion?.label}</span>
              </div>
              <h2 className="font-display text-3xl text-chocolate">Make it yours ✨</h2>
            </div>

            <div className="space-y-4">
              {/* Names */}
              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-3">Who&apos;s the lucky person? 🎁</label>
                <input type="text" placeholder="Their name..." value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-chocolate/20 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt/40 bg-white" />
              </div>

              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-3">And you are...? 👋</label>
                <input type="text" placeholder="Your name..." value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-chocolate/20 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt/40 bg-white" />
              </div>

              {/* Photos */}
              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-1">Add photo(s) 📸</label>
                <p className="text-xs text-chocolate/70 mb-3">Upload a photo of the people to feature on the card. Tag who&apos;s who so the AI knows.</p>

                {photos.length > 0 && (
                  <div className="space-y-3 mb-3">
                    {photos.map((photo, i) => (
                      <div key={i} className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.url} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                        <input
                          type="text"
                          placeholder="Who's in this photo? (e.g. Me, Harry)"
                          value={photo.name}
                          onChange={(e) => {
                            const updated = [...photos];
                            updated[i] = { ...updated[i], name: e.target.value };
                            setPhotos(updated);
                          }}
                          className="flex-1 px-3 py-2 rounded-xl border border-chocolate/20 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt/40 bg-white"
                        />
                        <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                          className="text-chocolate/70 hover:text-cobalt transition-colors text-lg">×</button>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-chocolate/20 rounded-xl p-6 text-center cursor-pointer hover:border-cobalt/50 hover:bg-cobalt/5 transition-colors"
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-6 h-6 border-cobalt border-t-transparent rounded-full animate-spin" style={{ borderWidth: "3px", borderStyle: "solid" }} />
                      <p className="text-sm text-chocolate/75">Uploading...</p>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl mb-1">🖼️</div>
                      <p className="text-sm font-medium text-chocolate">{photos.length > 0 ? "Add another photo" : "Drop a photo here or click to browse"}</p>
                      <p className="text-xs text-chocolate/70 mt-0.5">JPG, PNG up to 8MB</p>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(file); }} />
              </div>

              {/* Art Style */}
              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-3">Pick an art style 🎨</label>
                <div className="grid grid-cols-3 gap-2">
                  {STYLES.map((s) => (
                    <button key={s.value}
                      onClick={() => setForm({ ...form, style: s.value })}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${form.style === s.value ? "border-cobalt bg-cobalt/10" : "border-chocolate/20 hover:border-chocolate/40"}`}
                    >
                      <div className="text-2xl mb-1">{s.emoji}</div>
                      <div className="text-xs font-medium text-chocolate">{s.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pose */}
              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-3">Pick a pose 🕺</label>
                <div className="grid grid-cols-2 gap-2">
                  {POSES.map((p) => (
                    <button key={p.value}
                      onClick={() => setForm({ ...form, pose: p.value })}
                      className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all flex items-center gap-2 ${form.pose === p.value ? "border-cobalt bg-cobalt/10" : "border-chocolate/20 hover:border-chocolate/40"}`}
                    >
                      <span className="text-lg">{p.emoji}</span>
                      <span className="text-sm font-medium text-chocolate">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="bg-cream rounded-2xl p-5 shadow-sm border border-chocolate/10">
                <label className="block text-sm font-semibold text-chocolate mb-1">What do you want them to feel? 💬</label>
                <p className="text-xs text-chocolate/70 mb-3">A sentence or two — AI writes the full card message from this</p>
                <textarea
                  placeholder={`e.g. "You've always been there for me and I want you to know how much that means..."`}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-chocolate/20 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt/40 resize-none bg-white"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={!canGenerate || generating}
                className="w-full py-4 bg-cobalt text-white rounded-2xl font-bold text-lg hover:bg-cobalt-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {generating ? "Creating your card…" : "✨ Make my card"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Preview */}
        {step === "preview" && generatedImage && (
          <div>
            <div className="text-center mb-6 mt-4">
              <h2 className="font-display text-3xl text-chocolate">Here&apos;s your card! 🎉</h2>
              <p className="text-chocolate/75 text-sm mt-1">Flip between the outside and inside, and edit any text you like</p>
            </div>

            <CardPreview
              generatedImage={generatedImage}
              cardText={cardText}
              onCardTextChange={setCardText}
              occasion={form.occasion}
              recipientName={form.recipientName}
              senderName={form.senderName}
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex-1 py-3.5 bg-cobalt text-white rounded-2xl font-bold hover:bg-cobalt-dark transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generating ? "✨ Regenerating..." : "🔄 Regenerate"}
              </button>
              <button
                onClick={() => setStep("details")}
                className="flex-1 py-3.5 bg-cream border-2 border-chocolate text-chocolate rounded-2xl font-bold hover:bg-cream transition-all"
              >
                ← Edit details
              </button>
            </div>
          </div>
        )}
      </div>

      <RabbitLoader active={generating} />
    </main>
  );
}
