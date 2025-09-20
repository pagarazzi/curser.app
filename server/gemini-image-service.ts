// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

import { GoogleGenAI, Modality } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import { generateImagePrompt } from "./openai-service";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface RitualImageRequest {
  customerName: string;
  ritualType: string;
}

// Cyclical ritual prompts for authentic TikTok-style aesthetic
export function generateRitualPrompt(customerName: string, ritualType: string, bookingId?: string): string {
  // Get appropriate sigil and crystal based on ritual type
  const ritualElements = getRitualElements(ritualType);
  
  const cyclicalPrompts = [
    // Prompt 1: Wooden altar arrangement
    `First-person view of gloved hands arranging a simple witchcraft ritual on a wooden altar: black candle, small salt bowl, a folded paper with "${customerName}" handwritten in clean calligraphy, sprig of rosemary, ceramic dish. One hand sprinkles a pinch of salt onto the paper. Moody, volumetric candlelight, low noise, cinematic color grading, vignette, 16:9, tiktok style quality.`,
    
    // Prompt 2: Chalk circle with crystal
    `First-person, looking down at a cloth circle with a simple chalk ${ritualElements.sigil}, four tea lights at cardinal points, a central geode ${ritualElements.crystal}. Your knees and fingertips visible as you place the last candle. Floorboards, beeswax glow, moonbeam across the circle, shallow DOF, ISO grain subtle, 16:9, tiktok style quality.`,
    
    // Prompt 3: Midnight window ritual
    `POV at midnight window; sheer curtain moving slightly. A ceramic saucer with a small crystal cluster on a labubu looking vodoo-looking labubu between two candles; a folded note labeled "${customerName}" on the labubu. cool moonlight rim + warm candle key, vignette, 16:9, tiktok style`
  ];

  // Use booking ID or customer name to determine which prompt to use cyclically
  const seed = bookingId || customerName;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  const promptIndex = Math.abs(hash) % cyclicalPrompts.length;
  return cyclicalPrompts[promptIndex];
}

// Helper function to get ritual-specific elements
function getRitualElements(ritualType: string): { sigil: string, crystal: string } {
  const elements = {
    "Love & Relationships": { sigil: "heart sigil", crystal: "rose quartz" },
    "Protection Ritual": { sigil: "protection sigil", crystal: "black tourmaline" },
    "Prosperity & Abundance": { sigil: "abundance sigil", crystal: "citrine" },
    "Healing & Wellness": { sigil: "healing sigil", crystal: "amethyst" },
    "Clarity & Wisdom": { sigil: "wisdom sigil", crystal: "clear quartz" }
  };

  return elements[ritualType as keyof typeof elements] || elements["Love & Relationships"];
}

export async function generateRitualImage(
  customerName: string,
  ritualType: string,
  bookingId: string
): Promise<string> {
  try {
    // Use OpenAI to generate enhanced prompt, fallback to hardcoded ritual prompts if fails
    let prompt: string;
    let promptSource: string;
    try {
      prompt = await generateImagePrompt(customerName, ritualType);
      promptSource = "OpenAI-enhanced";
    } catch (error) {
      console.warn(`⚠️ OpenAI prompt generation failed for ${ritualType} (booking: ${bookingId}), using cyclical fallback:`, error);
      prompt = generateRitualPrompt(customerName, ritualType, bookingId);
      promptSource = "cyclical fallback";
    }
    console.log(`🎨 Using ${promptSource} prompt for ${customerName} - ${ritualType} (${bookingId})`);
    
    // IMPORTANT: only this gemini model supports image generation
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview-image-generation",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No image generated");
    }

    const content = candidates[0].content;
    if (!content || !content.parts) {
      throw new Error("No content in response");
    }

    for (const part of content.parts) {
      if (part.inlineData && part.inlineData.data) {
        // Generate unique filename with booking ID
        const timestamp = Date.now();
        const sanitizedName = customerName.replace(/[^a-zA-Z0-9]/g, "");
        const sanitizedRitual = ritualType.replace(/[^a-zA-Z0-9]/g, "");
        const sanitizedBookingId = bookingId.replace(/[^a-zA-Z0-9]/g, "");
        const filename = `ritual_${sanitizedBookingId}_${sanitizedRitual}_${sanitizedName}_${timestamp}.jpg`;
        
        // Save to generated_images directory
        const imagePath = path.join(process.cwd(), "attached_assets", "generated_images", filename);
        
        // Ensure directory exists
        const dir = path.dirname(imagePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        const imageData = Buffer.from(part.inlineData.data, "base64");
        fs.writeFileSync(imagePath, imageData);
        
        console.log(`✨ Ritual image generated: ${filename}`);
        
        // Return path relative to attached_assets for frontend import
        return `generated_images/${filename}`;
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Failed to generate ritual image:", error);
    throw new Error(`Failed to generate ritual image: ${error}`);
  }
}