import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { preferences, favorites, platform } = await req.json();

    if (!preferences || !favorites) {
      return NextResponse.json(
        { error: "Preferences and favorites are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert video game critic and recommendation engine. Generate personalized game recommendations based on the user's gaming profile. For each recommended game include: Game Title, Genre Tags, Platform availability, Review Summary (what makes it great), Comparison to user's favorites, Why it matches their preferences, and a Rating. Provide 5-8 recommendations. Use markdown with bold headings and structured lists.";

    const userPrompt =
      `Gaming Preferences:\n${preferences}\n\n` +
      `Recent Favorites / Games You Loved:\n${favorites}\n\n` +
      `Preferred Platform: ${platform || "Any platform"}\n\n` +
      `Generate personalized game recommendations with reviews and comparisons.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.8,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
