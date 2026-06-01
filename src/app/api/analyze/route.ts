import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(apiKey);

// Helper for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Robust generation with automatic retries and model fallbacks
async function robustGenerate(base64Img: string, mimeType: string, prompt: string) {
  // Ordered list of models to try in case of 503 Overloaded errors
  const fallbackModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest", "gemini-1.5-pro"];
  const maxRetriesPerModel = 3;

  for (const modelName of fallbackModels) {
    const model = genAI.getGenerativeModel({ model: modelName });
    
    for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
      try {
        console.log(`[Gemini] Attempting generation with ${modelName} (Attempt ${attempt}/${maxRetriesPerModel})`);
        const result = await model.generateContent([
          {
            inlineData: {
              data: base64Img,
              mimeType: mimeType,
            },
          },
          prompt,
        ]);
        return result.response.text();
      } catch (error: any) {
        console.error(`[Gemini] Error with ${modelName} on attempt ${attempt}:`, error.message);
        
        // If it's a 503 or 500 error (high demand or internal server error), we can retry with backoff
        if (error.status === 503 || error.status === 500 || error.message?.includes("503") || error.message?.includes("high demand") || error.message?.includes("overloaded")) {
          if (attempt < maxRetriesPerModel) {
            const backoffMs = attempt * 1500; // 1.5s, 3s, 4.5s
            console.log(`[Gemini] Model overloaded. Retrying in ${backoffMs}ms...`);
            await delay(backoffMs);
            continue; // Retry this same model
          }
        } else if (error.status === 404 || error.message?.includes("not found")) {
          // Model not found for this API key, immediately skip to the next fallback model
          console.log(`[Gemini] ${modelName} not available for this API key. Falling back to next model...`);
          break; // Break inner loop to move to next model
        } else {
          // Unrecoverable error (e.g. 400 Bad Request, API key invalid)
          throw error;
        }
      }
    }
    console.log(`[Gemini] Exhausted retries for ${modelName}. Moving to fallback model.`);
  }

  throw new Error("All available Gemini models are currently overloaded. Please try again in a few minutes.");
}

export async function POST(req: Request) {
  try {
    const { imageUrl, answers } = await req.json();

    if (!imageUrl || !answers) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    // Fetch the image as a buffer
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
        throw new Error("Failed to fetch image from Cloudinary");
    }
    const imgBuffer = await imgRes.arrayBuffer();
    const base64Img = Buffer.from(imgBuffer).toString("base64");
    const mimeType = imgRes.headers.get("content-type") || "image/jpeg";

    const prompt = `
      You are an AI generating a personalized class persona card for a student based on their photo and answers to a few questions. 
      The questions and answers are: ${JSON.stringify(answers)}
      
      Based on their face in the photo and their answers (including their name and gender), generate a fun, exaggerated persona.
      
      Return ONLY a JSON object with the following exact structure (no markdown, no extra text):
      {
        "name": "Use their provided name exactly as they typed it",
        "nickname": "A funny title/nickname (e.g., The Bug Slayer)",
        "role": "Their class role based on their answers",
        "power": "A funny special power",
        "weakness": "A funny weakness",
        "reputation": "What the class thinks of them",
        "quote": "A hilarious quote they might say",
        "themeSong": "A real-world song (Artist - Title) that perfectly matches their vibe",
        "powerLevel": a number between 1 and 100
      }
    `;

    const text = await robustGenerate(base64Img, mimeType, prompt);

    // Try to parse the JSON output from the model
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from Gemini response");
    }

    const personaData = JSON.parse(jsonMatch[0]);

    return NextResponse.json(personaData);
  } catch (error: any) {
    console.error("Error analyzing with Gemini:", error);
    
    // Check for invalid API key
    if (error.message?.includes("API key not valid")) {
      return NextResponse.json(
        { error: "The provided Gemini API key is invalid. Please check your .env.local file." },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || "Failed to analyze. Please try again." },
      { status: error.status || 500 }
    );
  }
}
