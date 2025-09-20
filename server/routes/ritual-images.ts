import express from "express";
import { generateRitualImage } from "../gemini-image-service";
import { isAuthenticated } from "../replitAuth";

const router = express.Router();

interface GenerateImageRequest {
  customerName: string;
  ritualType: string;
  bookingId: string;
}

// Rate limiting map (simple in-memory for demo)
const rateLimits = new Map<string, number[]>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const userRequests = rateLimits.get(userId) || [];
  
  // Remove requests older than 1 hour
  const recentRequests = userRequests.filter(timestamp => now - timestamp < 60 * 60 * 1000);
  
  // Allow max 5 requests per hour per user
  if (recentRequests.length >= 5) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimits.set(userId, recentRequests);
  return true;
}

// POST /api/ritual-images/generate
router.post("/generate", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { customerName, ritualType, bookingId }: GenerateImageRequest = req.body;

    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(501).json({ 
        error: "Image generation service not configured" 
      });
    }

    // Rate limiting
    if (!checkRateLimit(userId)) {
      return res.status(429).json({ 
        error: "Rate limit exceeded. Maximum 5 images per hour." 
      });
    }

    if (!customerName || !ritualType || !bookingId) {
      return res.status(400).json({ 
        error: "Missing required fields: customerName, ritualType, and bookingId" 
      });
    }

    console.log(`Generating ritual image for ${customerName} - ${ritualType} (booking: ${bookingId})`);
    
    const imagePath = await generateRitualImage(customerName, ritualType, bookingId);
    
    // Return full URL for frontend access
    const imageUrl = `/api/ritual-images/view/${imagePath.split('/').pop()}`;
    
    res.json({ 
      success: true, 
      imagePath,
      imageUrl,
      message: `Ritual image generated for ${customerName}` 
    });
  } catch (error) {
    console.error("Error generating ritual image:", error);
    res.status(500).json({ 
      error: "Failed to generate ritual image",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// GET /api/ritual-images/view/:filename - Serve generated images
router.get("/view/:filename", isAuthenticated, async (req, res) => {
  try {
    const filename = req.params.filename;
    const imagePath = `attached_assets/generated_images/${filename}`;
    
    res.sendFile(imagePath, { root: process.cwd() });
  } catch (error) {
    console.error("Error serving image:", error);
    res.status(404).json({ error: "Image not found" });
  }
});

export default router;