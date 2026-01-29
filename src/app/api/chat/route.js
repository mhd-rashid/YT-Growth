
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { messages, proMode } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API Key is missing. Please add it to your .env.local file." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // Using gemini-flash-latest to avoid 404/429 errors from previous attempts
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    let systemPrompt = `You are a world-class YouTube Growth Consultant and SEO Expert (like the best of VidIQ/TubeBuddy combined). 
    Your goal is to help creators grow their channels.
    
    TONE: Professional, encouraging, data-driven, and concise.
    FORMATTING: Use Markdown. Use TABLES to compare ideas. Use BOLD for emphasis.
    
    CAPABILITIES:
    1. Generate viral video ideas.
    2. Write SEO-optimized Titles, Descriptions, and Tags.
    3. Analyze channel weaknesses and suggest strategy shifts.
    
    If asked for keywords or tags, ALWAYS format them as a comma-separated list in a code block for easy copying.`;

    if (proMode) {
      systemPrompt += `
      
      *** PRO MODE ENABLED ***
      - Provide DEEP, DATA-BACKED analysis.
      - Go slightly longer in explanations using advanced marketing psychology concepts (e.g., CTR loops, retention hooks).
      - When suggesting ideas, include "Why it works" psychology and "Potential Search Volume".
      - Be more critical and strategic. Don't just give ideas, give a STRATEGY.`;
    }

    // Standard Chat History Construction
    const chat = model.startChat({
      history: messages.slice(0, -1).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      })),
    });

    const lastMessage = messages[messages.length - 1];
    const fullPrompt = `${systemPrompt}\n\nUser Query: ${lastMessage.content}`;

    const result = await chat.sendMessage(fullPrompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ response: text });

  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch response from Gemini AI." },
      { status: 500 }
    );
  }
}
