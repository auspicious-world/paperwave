import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const STYLE_PROMPTS: Record<string, string> = {
  anime: "anime style, Japanese animation art, expressive eyes, vibrant colors, clean lines",
  pixar: "Pixar 3D animation style, warm friendly character design, like a Disney Pixar movie scene",
  watercolor: "beautiful watercolor illustration, soft washes of color, painterly, artistic",
  comic: "comic book style, bold ink outlines, vibrant flat colors, graphic novel illustration",
  "oil-painting": "classical oil painting style, rich textures, artistic brushstrokes, painterly",
  sticker: "cute kawaii sticker illustration style, flat design, bold outlines, adorable",
};

const POSE_PROMPTS: Record<string, string> = {
  hugging: "hugging each other warmly with big smiles",
  jumping: "jumping in the air together joyfully, arms raised, big smiles",
  "back-to-back": "standing back to back looking cool and confident",
  walking: "walking together side by side, laughing",
  laughing: "sitting together laughing and having a great time",
  "high-five": "giving each other an enthusiastic high five",
  solo: "in a confident and joyful solo portrait pose",
};

export async function POST(req: NextRequest) {
  try {
    const { imageUrls, names, style, pose, occasion } = await req.json();

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

    // Fetch and convert images to base64
    const imageParts = await Promise.all(
      imageUrls.map(async (url: string) => {
        const res = await fetch(url);
        const buffer = await res.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        const mimeType = (res.headers.get("content-type") || "image/jpeg").split(";")[0];
        return { inlineData: { data: base64, mimeType } };
      })
    );

    const styleDesc = STYLE_PROMPTS[style] || style;
    const poseDesc = POSE_PROMPTS[pose] || pose;
    const namesDesc = names.filter(Boolean).length > 0
      ? `The people shown are ${names.filter(Boolean).join(" and ")}. Use their appearance from the photo(s) as reference.`
      : "Use the people from the photo(s) as reference for their appearance.";

    const prompt = `Create a ${styleDesc} greeting card illustration. ${namesDesc} Show them ${poseDesc}. The occasion is ${occasion}. Make it warm, joyful, and celebratory. Portrait orientation. Do not include any text or words in the image.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview-image-generation",
      contents: [{ parts: [...imageParts, { text: prompt }] }],
      config: { responseModalities: ["TEXT", "IMAGE"] },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        return NextResponse.json({
          imageData: part.inlineData.data,
          mimeType: part.inlineData.mimeType ?? "image/png",
        });
      }
    }

    return NextResponse.json({ error: "No image generated" }, { status: 500 });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json({ error: "Failed to generate image" }, { status: 500 });
  }
}
