"use client";

import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import { CardPreview } from "@/components/CardPreview";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const OCCASIONS = [
  { value: "birthday", label: "🎂 Birthday", desc: "Celebrate another trip around the sun" },
  { value: "thank you", label: "🙏 Thank You", desc: "Show your gratitude" },
  { value: "congratulations", label: "🎉 Congratulations", desc: "Celebrate an achievement" },
  { value: "just because", label: "💜 Just Because", desc: "No reason needed" },
];

export default function Home() {
  const [step, setStep] = useState<"upload" | "form" | "preview">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [form, setForm] = useState({
    message: "",
    occasion: "birthday",
    recipientName: "",
    senderName: "",
  });
  const [cardText, setCardText] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setImageUrl(res[0].url);
        setUploading(false);
        setStep("form");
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
    if (file && file.type.startsWith("image/")) {
      handleFileSelect(file);
    }
  };

  const handleGenerate = async () => {
    if (!form.message.trim()) return;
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

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a5",
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("paperwave-card.pdf");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Paperwave
            </h1>
            <p className="text-sm text-gray-500">AI-powered greeting cards</p>
          </div>
          {step !== "upload" && (
            <button
              onClick={() => {
                setStep("upload");
                setImageUrl("");
                setCardText("");
              }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {["Upload Photo", "Personalize", "Your Card"].map((label, i) => {
            const stepIndex = ["upload", "form", "preview"].indexOf(step);
            const isActive = i === stepIndex;
            const isDone = i < stepIndex;
            return (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center gap-1.5 ${i < 2 ? "flex-1" : ""}`}>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isDone
                        ? "bg-green-500 text-white"
                        : isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-sm font-medium ${isActive ? "text-indigo-600" : "text-gray-400"}`}
                  >
                    {label}
                  </span>
                </div>
                {i < 2 && (
                  <div className={`flex-1 h-px ${isDone ? "bg-green-300" : "bg-gray-200"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* STEP 1: Upload */}
        {step === "upload" && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Upload a photo</h2>
            <p className="text-gray-500 mb-6">Choose a photo to feature on your greeting card</p>

            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="w-8 h-8 border-indigo-600 border-t-transparent rounded-full animate-spin"
                    style={{ borderWidth: "3px", borderStyle: "solid" }}
                  />
                  <p className="text-gray-500">Uploading photo...</p>
                </div>
              ) : (
                <>
                  <div className="text-5xl mb-4">📸</div>
                  <p className="text-lg font-medium text-gray-700 mb-1">Drop your photo here</p>
                  <p className="text-sm text-gray-400">
                    or click to browse · JPG, PNG, GIF up to 8MB
                  </p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
          </div>
        )}

        {/* STEP 2: Form */}
        {step === "form" && (
          <div>
            <div className="flex items-center gap-4 mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Preview" className="w-16 h-16 rounded-lg object-cover" />
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Personalize your card</h2>
                <p className="text-gray-500 text-sm">Tell us what you'd like to say</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Occasion */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Occasion</label>
                <div className="grid grid-cols-2 gap-3">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ.value}
                      onClick={() => setForm({ ...form, occasion: occ.value })}
                      className={`text-left p-3 rounded-lg border-2 transition-all ${
                        form.occasion === occ.value
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="font-medium text-gray-800 text-sm">{occ.label}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{occ.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recipient&apos;s name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah"
                    value={form.recipientName}
                    onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
                  <input
                    type="text"
                    placeholder="e.g. Alex"
                    value={form.senderName}
                    onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your message <span className="text-red-400">*</span>
                </label>
                <textarea
                  placeholder="Write a few words — what do you want to express? e.g. 'You're the most generous person I know and I'm so grateful for your support.'"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                />
                <p className="text-xs text-gray-400 mt-1">
                  AI will expand this into a beautiful card message
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!form.message.trim() || loading}
                className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div
                      className="w-4 h-4 border-white border-t-transparent rounded-full animate-spin"
                      style={{ borderWidth: "2px", borderStyle: "solid" }}
                    />
                    Generating your card...
                  </>
                ) : (
                  <>✨ Generate Card</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Preview */}
        {step === "preview" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Your card is ready!</h2>
                <p className="text-gray-500 text-sm">Download it to print or share</p>
              </div>
              <button
                onClick={() => setStep("form")}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                ← Edit
              </button>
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
                className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
              >
                📄 Download PDF
              </button>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {loading ? "Regenerating..." : "🔄 Regenerate"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
