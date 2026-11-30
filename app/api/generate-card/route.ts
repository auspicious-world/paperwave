import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { message, occasion, recipientName } = await req.json();

  const occasionPrompts: Record<string, string> = {
    birthday: "a warm and joyful birthday",
    "thank you": "a heartfelt thank you",
    congratulations: "an enthusiastic congratulations",
    "just because": "a sweet and unexpected just-because",
  };

  const occasionDesc = occasionPrompts[occasion] || "a heartfelt";

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `Write ${occasionDesc} greeting card message.
${recipientName ? `The recipient's name is ${recipientName}.` : ""}
The sender's personal note: "${message}"

Write a beautiful, warm greeting card message that:
1. Opens with a heartfelt greeting (2-3 sentences)
2. Incorporates the sender's personal note naturally
3. Closes with a warm sign-off

Keep it to 4-6 sentences total. Make it feel genuine and personal, not generic.
Return ONLY the card message text, no explanations or formatting.`,
        },
      ],
    });

    const cardText =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ cardText });
  } catch (error) {
    console.error("Card text generation error:", error);
    return NextResponse.json(
      { error: "Couldn't write the card message. Please try again." },
      { status: 500 }
    );
  }
}
