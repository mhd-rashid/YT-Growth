
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { title, description, tags, type, language } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API Key is missing." },
        { status: 500 }
      );
    }

    const client = new GoogleGenAI({ apiKey: apiKey });

    // Model ID may need update. gemini-1.5-flash is robust or 2.0-flash
    // The new SDK uses client.models.generateContent
    const modelId = "gemini-1.5-flash";

    let systemPrompt = "";

    if (type === "tags") {
      systemPrompt = `
        You are a YouTube SEO Expert. Generate 15 NEW, high-ranking tags for this video.
        Context:
        Title: ${title}
        Description: ${description}
        Existing Tags: ${tags}

        Output MUST be valid JSON with this structure:
        {
           "tags": [
             { "tag": "new tag 1", "score": 90 },
             ... (15 tags)
           ]
        }
        
        IMPORTANT: Do NOT repeat tags from the 'Existing Tags' list. Find related, long-tail, or alternative keywords.
        Do not output markdown.
      `;
    } else if (type === "script") {
      // Note: The previous logic for script type seemed to try re-reading req.json() which is bugged.
      // Assuming simplistic handling for now or deprecated.
      // Only fixing SDK syntax here.
      systemPrompt = `Generate a script for ${title}`;
    } else {
      systemPrompt = `
        You are a YouTube Growth Expert. Optimize the following video metadata.
        
        Output MUST be valid JSON with this exact structure:
        {
          "current_title_score": 85,
          "current_description_score": 90,
          "titles": [
            { "text": "Viral Title 1", "score": 95 },
            { "text": "Searchable Title 2", "score": 88 },
            ... (5 total)
          ],
          "description": "A completely rewritten, punchy, keyword-rich description (approx 150 words).",
          "tags": [
             { "tag": "tag1", "score": 92 }, 
             { "tag": "tag2", "score": 85 },
             ... (15 high-volume tags)
           ],
          "rated_existing_tags": [
             { "tag": "existing_tag1", "score": 45 },
             { "tag": "existing_tag2", "score": 88 }
          ],
          "thumbnails": ["Visual description for thumbnail 1", "Visual description for thumbnail 2", "Visual description for thumbnail 3"]
        }
  
        Video Context:
        Title: ${title}
        Description: ${description}
        Current Tags: ${tags}
        
        Focus on High CTR and SEO. 
        IMPORTANT: Keep titles concise (aim for under 60-70 characters) so they are not truncated, but ensure they remain catchy.
        Do not output markdown code blocks, just the raw JSON string.
      `;
    }

    const result = await client.models.generateContent({
      model: modelId,
      contents: systemPrompt,
      config: { response_mime_type: 'application/json' }
    });

    // New SDK Parsing
    let jsonResponse = result.response.parsed;
    if (!jsonResponse) {
      const text = result.response.text().replace(/```json|```/g, '').trim();
      jsonResponse = JSON.parse(text);
    }

    return NextResponse.json(jsonResponse);

  } catch (error) {
    console.error("Optimization API Error:", error);
    return NextResponse.json(
      { error: "Failed to optimize video." },
      { status: 500 }
    );
  }
}
