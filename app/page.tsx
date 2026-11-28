"use client";

import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import { CardPreview } from "@/components/CardPreview";

const OCCASIONS = [
  { value: "birthday", label: "Birthday", emoji: "🎂", bg: "bg-amber-50", border: "border-amber-300", desc: "Another trip around the sun!" },
  { value: "thank you", label: "Thank You", emoji: "🌸", bg: "bg-rose-50", border: "border-rose-300", desc: "Show some love & gratitude" },
  { value: "congratulations", label: "Congrats!", emoji: "🎉", bg: "bg-violet-50", border: "border-violet-300", desc: "Celebrate the win!" },
  { value: "just because", label: "Just Because", emoji: "💌", bg: "bg-teal-50", border: "border-teal-300", desc: "No reason needed ✨" },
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

      const imageData = await imageRes.json();
      const textData = await textRes.json();

      if (imageData.imageData) {
        setGeneratedImage({ data: imageData.imageData, mimeType: imageData.mimeType });
      }
      if (textData.cardText) setCardText(textData.cardText);
      setStep("preview");
    } catch {
      alert("Failed to generate card. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const resetAll = () => {
    setStep("occasion");
    setPhotos([]);
    setGeneratedImage(null);
    setCardText("");
    setForm({ occasion: "", recipientName: "", senderName: "", message: "", style: "", pose: "" });
  };

  const selectedOccasion = OCCASIONS.find((o) => o.value === form.occasion);
  const canGenerate = photos.length > 0 && form.style && form.pose && form.message.trim();

  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50 to-violet-50">
      <header className="px-6 py-5">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={resetAll}>
            <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: "Georgia, serif" }}>
              paper<span className="text-violet-500">wave</span> 🌊
            </h1>
          </button>
          {step !== "occasion" && (
            <button onClick={resetAll} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
              start over
            </button>
          )}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 pb-16">

        {/* STEP 1: Occasion */}
        {step === "occasion" && (
          <div>
            <div className="text-center mb-10 mt-4">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">What&apos;s the occasion? 🎊</h2>
              <p className="text-gray-500">Pick one and let&apos;s make something beautiful</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ.value}
                  onClick={() => { setForm({ ...form, occasion: occ.value }); setStep("details"); }}
                  className={`p-6 rounded-2xl border-2 ${occ.bg} ${occ.border} hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 text-left shadow-sm hover:shadow-md`}
                >
                  <div className="text-4xl mb-3">{occ.emoji}</div>
                  <div className="font-bold text-gray-800 text-lg mb-1">{occ.label}</div>
                  <div className="text-sm text-gray-500">{occ.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Details */}
        {step === "details" && (
          <div>
            <button onClick={() => setStep("occasion")} className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1 transition-colors">
              ← back
            </button>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-gray-100 mb-4">
                <span className="text-xl">{selectedOccasion?.emoji}</span>
                <span className="font-medium text-gray-700">{selectedOccasion?.label}</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Make it yours ✨</h2>
            </div>

            <div className="space-y-4">
              {/* Names */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Who&apos;s the lucky person? 🎁</label>
                <input type="text" placeholder="Their name..." value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50" />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">And you are...? 👋</label>
                <input type="text" placeholder="Your name..." value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50" />
              </div>

              {/* Photos */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Add photo(s) 📸</label>
                <p className="text-xs text-gray-400 mb-3">Upload a photo of the people to feature on the card. Tag who&apos;s who so the AI knows.</p>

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
                          className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50"
                        />
                        <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                          className="text-gray-400 hover:text-red-400 transition-colors text-lg">×</button>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-violet-300 hover:bg-violet-50 transition-colors"
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-6 h-6 border-violet-500 border-t-transparent rounded-full animate-spin" style={{ borderWidth: "3px", borderStyle: "solid" }} />
                      <p className="text-sm text-gray-500">Uploading...</p>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl mb-1">🖼️</div>
                      <p className="text-sm font-medium text-gray-600">{photos.length > 0 ? "Add another photo" : "Drop a photo here or click to browse"}</p>
                      <p className="text-xs text-gray-400 mt-0.5">JPG, PNG up to 8MB</p>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(file); }} />
              </div>

              {/* Art Style */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Pick an art style 🎨</label>
                <div className="grid grid-cols-3 gap-2">
                  {STYLES.map((s) => (
                    <button key={s.value}
                      onClick={() => setForm({ ...form, style: s.value })}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${form.style === s.value ? "border-violet-500 bg-violet-50" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      <div className="text-2xl mb-1">{s.emoji}</div>
                      <div className="text-xs font-medium text-gray-700">{s.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pose */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Pick a pose 🕺</label>
                <div className="grid grid-cols-2 gap-2">
                  {POSES.map((p) => (
                    <button key={p.value}
                      onClick={() => setForm({ ...form, pose: p.value })}
                      className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all flex items-center gap-2 ${form.pose === p.value ? "border-violet-500 bg-violet-50" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      <span className="text-lg">{p.emoji}</span>
                      <span className="text-sm font-medium text-gray-700">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-1">What do you want them to feel? 💬</label>
                <p className="text-xs text-gray-400 mb-3">A sentence or two — AI writes the full card message from this</p>
                <textarea
                  placeholder={`e.g. "You've always been there for me and I want you to know how much that means..."`}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 resize-none bg-gray-50"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={!canGenerate || generating}
                className="w-full py-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <div className="w-5 h-5 border-white border-t-transparent rounded-full animate-spin" style={{ borderWidth: "2px", borderStyle: "solid" }} />
                    Creating your card... this takes ~30s
                  </>
                ) : (
                  <>✨ Make my card</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Preview */}
        {step === "preview" && generatedImage && (
          <div>
            <div className="text-center mb-6 mt-4">
              <h2 className="text-2xl font-bold text-gray-800">Here&apos;s your card! 🎉</h2>
              <p className="text-gray-500 text-sm mt-1">Swipe through all four faces of your card</p>
            </div>

            <CardPreview
              generatedImage={generatedImage}
              cardText={cardText}
              occasion={form.occasion}
              recipientName={form.recipientName}
              senderName={form.senderName}
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex-1 py-3.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold hover:from-violet-600 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generating ? "✨ Regenerating..." : "🔄 Regenerate"}
              </button>
              <button
                onClick={() => setStep("details")}
                className="flex-1 py-3.5 bg-white border-2 border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all"
              >
                ← Edit
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
