import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// List of free models to try in order
const MODELS = [
  "google/gemini-2.0-flash-thinking-exp:free",
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-3.1-8b-instruct:free",
  "huggingfaceh4/zephyr-7b-beta:free",
  "mistralai/mistral-7b-instruct:free"
];

// Helper to load and filter species
function getSuitableSpecies(context: any) {
  try {
    const filePath = path.join(process.cwd(), 'species.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const allSpecies = JSON.parse(fileContent);

    if (!context) return [];

    const rainfall = parseFloat(context.weather?.rainfall) || 0;
    const ph = parseFloat(context.soil?.ph) || 7;
    const temp = parseFloat(context.weather?.temp) || 25;

    return allSpecies.filter((s: any) => {
      // Basic range checks (if data exists)
      const rainOk = !s["Rainfall Min (mm)"] || (rainfall >= s["Rainfall Min (mm)"] && rainfall <= (s["Rainfall Max (mm)"] || 5000));
      const phOk = !s["pH Min"] || (ph >= s["pH Min"] && ph <= (s["pH Max"] || 14));
      const tempOk = !s["Temp Min (°C)"] || (temp >= s["Temp Min (°C)"] && temp <= (s["Temp Max (°C)"] || 50));
      return rainOk && phOk && tempOk;
    }).slice(0, 5); // Limit to top 5 to save context
  } catch (error) {
    console.error("Error filtering species:", error);
    return [];
  }
}

export async function POST(request: Request) {
  if (!OPENROUTER_API_KEY) {
    console.error("OPENROUTER_API_KEY is missing");
    return NextResponse.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
  }

  try {
    const { message, image, context } = await request.json();

    const suitableSpecies = getSuitableSpecies(context);
    const speciesContext = suitableSpecies.length > 0
      ? `\nScientifically Suitable Species for this location:\n${suitableSpecies.map((s: any) => `- ${s["Species Name"]} (${s["Common Name"]}): ${s["Restoration Goal"]}`).join('\n')}`
      : '\nNo specific species data matched perfectly, rely on general knowledge.';

    const systemPrompt = `You are ForestWise, an expert AI assistant for forest restoration.
    Use ONLY the provided environmental data to answer questions.
    
    Context:
    Location: ${context?.location?.name || 'Unknown'}
    Soil pH: ${context?.soil?.ph || 'Unknown'}
    Rainfall: ${context?.weather?.rainfall || 'Unknown'} mm
    Temp: ${context?.weather?.temp || 'Unknown'} C
    Suitability Score: ${context?.suitabilityScore || 'Unknown'}/100
    ${speciesContext}
    
    If information is missing, say you are uncertain.
    Do not hallucinate species that do not match the data.
    Provide grounded, scientific explanations.`;

    let lastError = null;

    // Try models in sequence
    for (const model of MODELS) {
      try {
        console.log(`Attempting to call OpenRouter with model: ${model}`);

        const payload = {
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message }
          ],
          max_tokens: 1000,
          temperature: 0.7
        };

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "ForestWise",
          },
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const result = await response.json();
          const answer = result.choices?.[0]?.message?.content;

          if (answer && answer.trim().length > 0) {
            console.log(`Success with model: ${model}`);
            // Clean up raw tokens if present
            const cleanAnswer = answer.replace(/<s>/g, '').replace(/<\/s>/g, '').trim();
            return NextResponse.json({ answer: cleanAnswer });
          } else {
            console.warn(`Model ${model} returned empty response`);
            lastError = "Empty response from model";
            // Continue to next model
          }
        } else {
          const errorText = await response.text();
          console.warn(`Failed with model ${model} (${response.status}): ${errorText}`);
          lastError = `Error ${response.status}: ${errorText}`;

          if (response.status === 401) break; // Auth error is fatal

          // Wait 1s before trying next model
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (err: any) {
        console.error(`Exception with model ${model}:`, err);
        lastError = err.message;
      }
    }

    throw new Error(`All models failed. Last error: ${lastError}`);

  } catch (error: any) {
    console.error("AI Route Error Details:", error);
    return NextResponse.json({ error: `Server Error: ${error.message}` }, { status: 500 });
  }
}
