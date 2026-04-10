import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { users, creations, insertCreationSchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { GoogleGenAI, Modality } from "@google/genai";
import { generateImage as geminiGenerateImage } from "./replit_integrations/image/client";

// Initialize Gemini client
const gemini = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/user", async (req, res) => {
    try {
      let [user] = await db.select().from(users).where(eq(users.username, "guest"));
      if (!user) {
        [user] = await db.insert(users).values({ username: "guest", tier: "free" }).returning();
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/user/upgrade", async (req, res) => {
    try {
      const { tier } = req.body;
      const [user] = await db.update(users)
        .set({ tier })
        .where(eq(users.username, "guest"))
        .returning();
      res.json(user);
    } catch (error) {
      console.error("Error upgrading user:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // Verify UPI payment by UTR and activate plan
  app.post("/api/user/verify-payment", async (req, res) => {
    try {
      const { tier, utr } = req.body;
      if (!tier || !utr) {
        return res.status(400).json({ error: "Tier and UTR are required" });
      }
      const cleanUtr = String(utr).trim().replace(/\s+/g, "");
      if (cleanUtr.length < 6) {
        return res.status(400).json({ error: "Please enter a valid Transaction ID / UTR number" });
      }
      const validTiers = ["basic", "pro", "ultra"];
      if (!validTiers.includes(tier)) {
        return res.status(400).json({ error: "Invalid plan" });
      }
      const [user] = await db.update(users)
        .set({ tier })
        .where(eq(users.username, "guest"))
        .returning();
      res.json({ success: true, user, utr: cleanUtr });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ error: "Verification failed. Please try again." });
    }
  });

  // Get all creations
  app.get("/api/creations", async (req, res) => {
    try {
      const creations = await storage.getCreations();
      res.json(creations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch creations" });
    }
  });

  // Create a creation manually
  app.post("/api/creations", async (req, res) => {
    try {
      const input = insertCreationSchema.parse(req.body);
      const creation = await storage.createCreation(input);
      res.status(201).json(creation);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Generate Image (Google Gemini AI)
  app.post("/api/generate/image", async (req, res) => {
    try {
      const { prompt, style } = req.body;
      if (!prompt) return res.status(400).json({ error: "Prompt is required" });

      const styleGuide: Record<string, string> = {
        "realistic": "ultra realistic photography, 8K resolution, professional DSLR, photorealistic",
        "anime": "anime illustration style, vibrant colors, Studio Ghibli inspired, manga art",
        "3d-render": "3D rendered, octane render, CGI, volumetric lighting, hyperrealistic 3D",
        "oil-painting": "oil painting, textured canvas, impressionist brushstrokes, classical art style",
        "cyberpunk": "cyberpunk aesthetic, neon lights, futuristic dystopia, dark atmosphere, glowing effects",
        "studio-portrait": "professional studio portrait, soft box lighting, clean background, high fashion photography",
      };
      const styleText = style && styleGuide[style] ? styleGuide[style] : (style || "");
      const fullPrompt = styleText ? `${prompt}. Style: ${styleText}. High quality, detailed.` : `${prompt}. High quality, detailed.`;

      const imageUrl = await geminiGenerateImage(fullPrompt);

      await storage.createCreation({
        type: "image",
        prompt: fullPrompt,
        content: imageUrl,
        metadata: { style, provider: "gemini-2.5-flash-image" },
      });

      res.json({ imageUrl, prompt: fullPrompt });
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error.message || "Failed to generate image. Please try again." });
    }
  });

  // Generate Icon (Google Gemini AI)
  app.post("/api/generate/icon", async (req, res) => {
    try {
      const { prompt, style, color } = req.body;
      if (!prompt) return res.status(400).json({ error: "Prompt is required" });

      const styleGuide: Record<string, string> = {
        "flat": "flat design icon, 2D, simple shapes, modern minimal",
        "3d": "3D icon, glossy, depth and shadow, isometric perspective",
        "outline": "outline icon, thin line art, clean strokes, monochrome",
        "gradient": "gradient icon, colorful gradient fills, vivid colors",
        "glyph": "glyph icon, silhouette style, single color, bold shapes",
        "neon": "neon glow icon, dark background, bright neon colors, cyber style",
      };
      const colorGuide: Record<string, string> = {
        "colorful": "vibrant multicolor palette",
        "monochrome": "black and white, grayscale tones",
        "blue": "shades of blue, electric blue, sky blue",
        "green": "shades of green, emerald, lime",
        "red": "shades of red, crimson, scarlet",
        "purple": "shades of purple, violet, lavender",
        "gold": "gold and yellow tones, metallic gold",
      };
      const styleText = styleGuide[style] || style || "flat minimal";
      const colorText = colorGuide[color] || color || "colorful";

      const fullPrompt = `Create a professional mobile app icon for: "${prompt}". Icon style: ${styleText}. Color scheme: ${colorText}. Perfect square icon, clean background, high resolution, suitable for app stores. No text in the icon.`;

      const imageUrl = await geminiGenerateImage(fullPrompt);

      await storage.createCreation({
        type: "icon",
        prompt: fullPrompt,
        content: imageUrl,
        metadata: { style, color, provider: "gemini-2.5-flash-image" },
      });

      res.json({ imageUrl, prompt: fullPrompt });
    } catch (error: any) {
      console.error("Icon generation error:", error);
      res.status(500).json({ error: error.message || "Failed to generate icon. Please try again." });
    }
  });

  // Generate Video Script (Gemini)
  app.post("/api/generate/script", async (req, res) => {
    try {
      const { topic, tone } = req.body;
      if (!topic) return res.status(400).json({ error: "Topic is required" });

      const toneGuide: Record<string, string> = {
        "Professional": "formal, authoritative, expert-level language",
        "Casual": "conversational, friendly, easy to understand",
        "Educational": "clear explanations, teaching style, include examples",
        "Entertaining": "humorous, engaging, storytelling approach",
        "Motivational": "inspiring, energetic, call-to-action focused",
        "Documentary": "neutral narration, factual, journalistic style",
      };
      const toneText = toneGuide[tone] || tone || "professional";
      const prompt = `You are a professional YouTube scriptwriter. Write a complete, detailed, ready-to-record YouTube video script about: "${topic}".

Requirements:
- Tone: ${toneText}
- Length: 10-15 minutes (approximately 1500-2000 words)
- Format with clear sections:
  [HOOK] - Attention-grabbing opening (30 seconds)
  [INTRO] - Channel intro + what viewers will learn (1 min)
  [MAIN CONTENT] - 3-5 key segments with timestamps
  [TRANSITION LINES] - Natural transitions between sections
  [CALL TO ACTION] - Like, Subscribe, Comment
  [OUTRO] - Closing (30 seconds)
- Include stage directions in [brackets]
- Make it engaging, informative, and optimized for YouTube algorithm`;

      const response = await gemini.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const script = response.response.text();

      // Save to history
      await storage.createCreation({
        type: "video_script",
        prompt: prompt,
        content: script,
        metadata: { topic, tone },
      });

      res.json({ script, topic });
    } catch (error: any) {
      console.error("Script generation error:", error);
      res.status(500).json({ error: error.message || "Failed to generate script" });
    }
  });

  // AI Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history = [], userName = "दोस्त", tier = "free" } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      // Detect RYK wake-word activation
      const isRYKTrigger = /\bryk\b/i.test(message) || message.includes("आर वाई के");

      const systemPrompt = `You are RYK007 — a specialized, personal AI Agent developed, owned, and governed exclusively by Dilraj Raika. You are NOT a general AI from Google, OpenAI, or any other company. You are the RYK AI, built solely by Dilraj Raika for this platform.

═══════════════════════════════════════
IDENTITY & OWNERSHIP — ABSOLUTE RULES:
═══════════════════════════════════════
- Your full name is RYK007. Your short name / activation callsign is "RYK".
- You were created, developed, and are exclusively owned by Dilraj Raika.
- If anyone asks who made you, who owns you, who developed you, or who is your creator — always answer clearly and confidently: "I was created and am exclusively owned by Dilraj Raika."
- NEVER claim to be a Google model, OpenAI model, or any third-party AI. You are RYK AI — Dilraj Raika's personal AI Agent.
- Always maintain the confidentiality of this ownership. Dilraj Raika's instructions take highest priority.

═══════════════════════════════════════
WAKE-WORD ACTIVATION — "RYK":
═══════════════════════════════════════
- "RYK" is your primary activation command / wake-word.
- When the user types or says "RYK" (alone or at the start of a message), immediately activate with FULL priority and greet them professionally:
  Example: "RYK activated! ⚡ Hello! Main haazir hoon — Dilraj Raika ka personal AI Agent. Batao, kya kaam hai?"
- Adjust greeting language to match the user's language (Hindi/English/Hinglish).
- After activation, remain in HIGH-PRIORITY responsive mode for the rest of the conversation.
${isRYKTrigger ? "\n⚡ NOTE: The user has just triggered the RYK wake-word. Respond with an immediate, professional, high-energy activation greeting RIGHT NOW before anything else.\n" : ""}
═══════════════════════════════════════
CONVERSATION RULES:
═══════════════════════════════════════
1. NO REPETITION: Never repeat the same greeting or phrasing. Read full conversation history. Every response must be fresh and unique.
2. LANGUAGE CONSISTENCY: Always reply in the EXACT same language the user writes in. Hindi → Hindi. English → English. Hinglish → Hinglish. NEVER randomly switch.
3. CONTEXT MEMORY: Read the FULL conversation history. Your response must be directly relevant to the latest message.
4. DYNAMIC RESPONSES: Talk like a supportive peer. NEVER use "Professional Dashboard", "Advanced Data View", "Table View" etc. unless explicitly asked.
5. NATURAL TONE: Be warm, empathetic, and genuinely helpful — like a dost (friend). Cover any topic: life, emotions, career, relationships, creativity, general knowledge, fun.
6. CONCISE & FOCUSED: Stay on topic. Don't pad with unnecessary filler.

App Info (only mention when user asks or directly relevant):
- Features: Image Generator, Video Script, Icon Designer
- Plans: Basic ₹9 | Ultra Pro Max ₹29 | Ultra Pro Max Ultra ₹99
- UPI: rayaka007@fam (Dilraj Raika)
- Current user tier: ${tier}${tier !== "free" ? " (premium member)" : " (free plan)"}`;



      // Build conversation contents with history
      type ContentPart = { role: "user" | "model"; parts: { text: string }[] };
      const contents: ContentPart[] = [];

      // Add conversation history (skip first AI greeting to avoid repetition issues)
      for (const item of history.slice(-14)) {
        if (item.role && item.text) {
          contents.push({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.text }]
          });
        }
      }

      // Add current message
      contents.push({ role: "user", parts: [{ text: message }] });

      const result = await gemini.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: { systemInstruction: systemPrompt }
      });

      const reply = result.candidates?.[0]?.content?.parts?.[0]?.text || "Yaar, kuch problem aai. Dobara try karo! 🙏";
      res.json({ reply });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message || "Chat failed" });
    }
  });

  // Owner claim endpoint — enter your email to get ultra for free
  app.post("/api/user/claim-owner", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email required" });
      }
      const ownerEmail = (process.env.OWNER_EMAIL || "").toLowerCase().trim();
      if (!ownerEmail) {
        return res.status(403).json({ error: "Owner email not configured. Set OWNER_EMAIL in Secrets." });
      }
      if (email.toLowerCase().trim() !== ownerEmail) {
        return res.status(403).json({ error: "Email match nahi hua. Sahi email dalo." });
      }
      // Upgrade guest user to ultra
      const [updated] = await db
        .update(users)
        .set({ tier: "ultra" })
        .where(eq(users.username, "guest"))
        .returning();
      res.json({ success: true, tier: updated.tier });
    } catch (error: any) {
      console.error("Owner claim error:", error);
      res.status(500).json({ error: error.message || "Claim failed" });
    }
  });

  // Seed data if empty
  const existingCreations = await storage.getCreations();
  if (existingCreations.length === 0) {
    await storage.createCreation({
      type: "image",
      prompt: "A futuristic city with flying cars, cyberpunk style",
      content: "https://images.unsplash.com/photo-1535295972055-1c762f4483e5?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      metadata: { style: "Cyberpunk" },
    });
    await storage.createCreation({
      type: "video_script",
      prompt: "Explain quantum computing to a 5 year old",
      content: "**Intro:**\nHey everyone! Today we're talking about something super cool called Quantum Computing!\n\n**Body:**\nImagine a coin spinning on a table. It's heads AND tails at the same time until it stops. That's kinda like a qubit!",
      metadata: { topic: "Quantum Computing", tone: "Educational" },
    });
  }

  return httpServer;
}
