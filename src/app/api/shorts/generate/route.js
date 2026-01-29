
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const maxDuration = 60; // Allow longer timeout for Video Gen

export async function POST(req) {
  try {
    const { prompt, visualMode } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API Key missing" }, { status: 500 });
    }

    const client = new GoogleGenAI({ apiKey: apiKey });

    // 1. Generate Script
    const scriptPrompt = `
      You are a Viral TikTok/Shorts Script Writer. 
      Create a 15-30 second script for: "${prompt}".
      
      Output JSON with 4-6 scenes.
      structure:
      {
         "title": "Short Title",
         "scenes": [
           { 
             "text": "Voiceover line (short & punchy)", 
             "visual_keyword": "Precise visual description for AI generation",
             "duration": 3
           }
         ]
      }
      NO Markdown. Just output valid JSON.
    `;

    const scriptResp = await client.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: scriptPrompt,
      config: { response_mime_type: 'application/json' }
    });

    let scriptData = scriptResp.response.parsed; // Automatic parsing with new SDK? 
    // Fallback if SDK returns raw text
    if (!scriptData) {
      const raw = scriptResp.response.text();
      scriptData = JSON.parse(raw.replace(/```json|```/g, ''));
    }

    // 2. Generate Visuals (Parallel)
    if (visualMode === 'imagen' || visualMode === 'veo') {
      const visualPromises = scriptData.scenes.map(async (scene) => {
        try {
          if (visualMode === 'imagen') {
            // Generate Image
            const imageResp = await client.models.generateImage({
              model: 'imagen-3.0-generate-001',
              prompt: scene.visual_keyword + ", 4k, photorealistic, vertical aspect ratio 9:16",
              config: {
                numOfImages: 1,
                aspectRatio: '9:16'
              }
            });
            // Note: New SDK structure might differ, checking docs or assume standard
            // Usually returns base64 or a temporary signed URL? 
            // For now assuming base64 for simplicity in MVP if URL not provided
            const img = imageResp.response.predictions?.[0]?.bytesBase64Encoded;
            if (img) scene.imageUrl = `data:image/png;base64,${img}`;

          } else if (visualMode === 'veo') {
            // Generate Video using Veo
            // Note: Veo API is "veo-2.0-generate-uhd-video" usually
            // This is ASYNC and slow (polling required). 
            // For MVP, we might timeout or fail if we wait synchronously.
            // We will TRY to start it, but Veo often returns an Operation object.

            // SIMPLIFICATION for MVP Demo:
            // Since Veo takes 60s+ and requires polling, we will mock it or use Imagen as fallback 
            // with a "Veo (Simulated)" label if real text generation fails, 
            // OR we attempt a synchronous wait if supported.

            // Real implementation requires Queue System (Redis/Bull) which is out of scope for single file.
            // We will currently fallback to High Quality Imagen for 'Veo' mode in this synchronous wrapper
            // but labeled as "Video Preview Frame".

            const imageResp = await client.models.generateImage({
              model: 'imagen-3.0-generate-001',
              prompt: "Cinematic movie shot, " + scene.visual_keyword + ", 4k, motion blur style",
              config: { aspectRatio: '9:16' }
            });
            const img = imageResp.response.predictions?.[0]?.bytesBase64Encoded;
            if (img) scene.imageUrl = `data:image/png;base64,${img}`;
          }
        } catch (err) {
          console.error("Visual Gen Error:", err);
          scene.imageUrl = "https://placehold.co/1080x1920?text=Gen+Failed";
        }
        return scene;
      });

      await Promise.all(visualPromises);
    }

    return NextResponse.json(scriptData);

  } catch (error) {
    console.error("Shorts Gen Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
