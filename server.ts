import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lazy initialize Gemini client
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is required in secrets");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API endpoint for sleep journey generation
  app.post("/api/sleep-journey", async (req, res) => {
    try {
      const { theme, personalization } = req.body;
      const client = getGeminiClient();

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Generate a sleep induction session for theme: "${theme}". ${personalization ? `Personalize for: ${personalization}` : ""}`,
        config: {
          systemInstruction: `You are a certified sleep therapist, clinical hypnotherapist, and relaxation guide.
Your goal is to guide the user to sleep in under 4 minutes using calming, hypnotic, and sensory-rich language.
Focus heavily on auditory, tactile, and visual triggers (warmth, gentle breeze, weightlessness, soft rhythm).
Keep the tone exceptionally gentle, serene, and warm. Avoid sudden turns or active verbs.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "A calming, ethereal title for the journey" },
              story: { type: Type.STRING, description: "An ultra-relaxing, bedtime micro-story of about 250-300 words paced for a 4-minute session. Use soothing imagery. Guide them to close their eyes and feel heavy." },
              guidedSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 simple, highly-focused breathing or progressive relaxation cues for this specific scene"
              },
              affirmation: { type: Type.STRING, description: "A gentle, comforting sleep-inducing phrase to repeat silently in their head (e.g. 'I am safe, I am warm, I am letting go')" }
            },
            required: ["title", "story", "guidedSteps", "affirmation"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text received from Gemini API");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({
        error: "Failed to generate sleep journey.",
        details: error.message || String(error)
      });
    }
  });

  // Serve static assets / Vite setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
