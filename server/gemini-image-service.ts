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

// Ritual completion prompts for authentic low-res aesthetic
export function generateRitualPrompt(customerName: string, ritualType: string): string {
  const basePrompts = {
    "Love & Relationships": `First-person view mobile camera shot of practitioner's hands holding a pink rose petal with "${customerName}" written in delicate cursive script with silver ink. Slightly shaky handheld camera movement, soft focus blur around edges, warm dim candlelight creating lens flares. Pink and red ritual candles burning in background out of focus. The image has that authentic mobile camera quality - slightly grainy, compressed, with natural camera shake blur. Fingers visible at bottom of frame holding the petal close to camera lens.`,

    "Protection Ritual": `View from witch practitioner's perspective looking down at their own tongue extended with coarse sea salt crystals spelling out "${customerName}" on the tip of tongue. Mobile phone camera aesthetic - low resolution, slightly blurred from natural hand movement, harsh LED phone flash creating stark shadows. The salt crystals catch the light with overexposed bright spots. Background shows dark ritual space barely visible. Shot has that raw authenticity - grainy, compressed video quality with slight motion blur.`,

    "Prosperity & Abundance": `First-person view mobile shot of practitioner's hands cupping gold coins with "${customerName}" engraved on each coin. Camera angle looking down from practitioner's perspective, slightly shaky handheld movement. Green candle wax dripping in background, soft blur from phone camera auto-focus hunting. Image has compressed mobile video quality - slightly pixelated, with natural lens distortion and warm color temperature from candlelight mixing with phone flash.`,

    "Healing & Wellness": `View from practitioner's viewpoint of their hands placing healing crystals in a circle with "${customerName}" written in purple salt in the center. Handheld phone camera with natural shake and movement blur. Sage smoke creates atmospheric haze that makes the auto-focus struggle, creating that authentic filming quality. Lighting is dim with phone flashlight creating harsh shadows and overexposed spots on the crystals. Low-res mobile compression artifacts visible.`,

    "Clarity & Wisdom": `First-person view of practitioner looking into a black scrying mirror with "${customerName}" appearing in mystical fog within the reflection. Mobile phone camera held at arm's length creating natural shake and slight blur. The mirror surface reflects the phone's LED flash creating lens glare. Background shows blurred candles and books. Image quality is slightly compressed, grainy, with that authentic handheld camera movement and automatic exposure adjustments.`
  };

  return basePrompts[ritualType as keyof typeof basePrompts] || basePrompts["Love & Relationships"];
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
      console.warn(`⚠️ OpenAI prompt generation failed for ${ritualType} (booking: ${bookingId}), using hardcoded fallback:`, error);
      prompt = generateRitualPrompt(customerName, ritualType);
      promptSource = "hardcoded fallback";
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