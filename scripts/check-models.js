
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

async function listModelsDirectly() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("No API KEY found in .env.local");
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

  try {
    console.log(`Fetching models from: ${url.replace(apiKey, 'HIDDEN_KEY')}`);
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ API returned Error:", JSON.stringify(data.error, null, 2));
    } else if (data.models) {
      console.log("✅ Available Models:");
      data.models.forEach(m => console.log(` - ${m.name} (${m.displayName})`));
    } else {
      console.log("⚠️ No models found in response:", data);
    }

  } catch (error) {
    console.error("Fatal Error fetching models:", error);
  }
}

listModelsDirectly();
