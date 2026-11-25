"use client";

import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import { CardPreview } from "@/components/CardPreview";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const OCCASIONS = [
  { value: "birthday", label: "Birthday", emoji: "🎂", bg: "bg-amber-50", border: "border-amber-300", desc: "Another trip around the sun!" },
  { value: "thank you", label: "Thank You", emoji: "🌸", bg: "bg-rose-50", border: "border-rose-300", desc: "Show some love & gratitude" },
  { value: "congratulations", label: "Congrats!", emoji: "🎉", bg: "bg-violet-50", border: "border-violet-300", desc: "Celebrate the win!" },
  { value: "just because", label: "Just Because", emoji: "💌", bg: "bg-teal-50", border: "border-teal-300", desc: "No reason needed ✨" },
];

export default function Home() {
  const [step, setStep] = useState<"occasion" | "details" | "preview">("occasion");
  const [imageUrl, setImageUrl] = useState("");
  const [form, setForm] = useState({ message: "", occasion: "", recipientName: "", senderName: "" });
  const [cardText, setCardText] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setImageUrl(res[0].url);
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
    setLoading(true);
    try {
      const res = await fetch("/api/generate-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setCardText(data.cardText);
      setStep("preview");
    } catch {
      alert("Failed to generate card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    const el = document.getElementById("card-preview");
    if (!el) return;
    const canvas = await html2canvas(el, { scale: 2, useCORS: true, allowTaint: true, backgroundColor: null });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("paperwave-card.pdf");
  };

  const resetAll = () => {
    setStep("occasion");
    setImageUrl("");
    setCardText("");
    setForm({ message: "", occasion: "", recipientName: "", senderName: "" });
  };

  const selectedOccasion = OCCASIONS.find((o) => o.value === form.occasion);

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
            <button
              onClick={() => setStep("occasion")}
              className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1 transition-colors"
            >
              ← back
            </button>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-gray-100 mb-4">
                <span className="text-xl">{selectedOccasion?.emoji}</span>
                <span className="font-medium text-gray-700">{selectedOccasion?.label}</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Tell us about it ✨</h2>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Who&apos;s the lucky person? 🎁
                </label>
                <input
                  type="text"
                  placeholder="Their name..."
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50"
                />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">And you are...? 👋</label>
                <input
                  type="text"
                  placeholder="Your name..."
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50"
                />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Add a photo 📸</label>
                {imageUrl ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Preview" className="w-full h-40 object-cover rounded-xl" />
                    <button
                      onClick={() => { setImageUrl(""); fileInputRef.current?.click(); }}
                      className="absolute top-2 right-2 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full hover:bg-black/70 transition-colors"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-violet-300 hover:bg-violet-50 transition-colors"
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className="w-7 h-7 border-violet-500 border-t-transparent rounded-full animate-spin"
                          style={{ borderWidth: "3px", borderStyle: "solid" }}
                        />
                        <p className="text-sm text-gray-500">Uploading...</p>
                      </div>
                    ) : (
                      <>
                        <div className="text-3xl mb-2">🖼️</div>
                        <p className="text-sm font-medium text-gray-600">Drop a photo here or click to browse</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 8MB</p>
                      </>
                    )}
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(file); }}
                />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  What do you want them to feel? 💬
                </label>
                <p className="text-xs text-gray-400 mb-3">
                  Just a sentence or two — AI will turn it into something beautiful
                </p>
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
                disabled={!form.message.trim() || loading}
                className="w-full py-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold text-lg hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div
                      className="w-5 h-5 border-white border-t-transparent rounded-full animate-spin"
                      style={{ borderWidth: "2px", borderStyle: "solid" }}
                    />
                    Creating your card...
                  </>
                ) : (
                  <>✨ Make my card</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Preview */}
        {step === "preview" && (
          <div>
            <div className="text-center mb-6 mt-4">
              <h2 className="text-2xl font-bold text-gray-800">Here&apos;s your card! 🎉</h2>
              <p className="text-gray-500 text-sm mt-1">Love it? Download it. Want changes? Regenerate.</p>
            </div>

            <CardPreview
              imageUrl={imageUrl}
              cardText={cardText}
              occasion={form.occasion}
              recipientName={form.recipientName}
              senderName={form.senderName}
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleDownloadPDF}
                className="flex-1 py-3.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-2xl font-bold hover:from-violet-600 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                📄 Download PDF
              </button>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="flex-1 py-3.5 bg-white border-2 border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all disabled:opacity-50"
              >
                {loading ? "✨ Regenerating..." : "🔄 Try again"}
              </button>
            </div>
            <button
              onClick={() => setStep("details")}
              className="w-full mt-3 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              ← Edit details
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
