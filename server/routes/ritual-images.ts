import express from "express";
import { generateRitualImage } from "../gemini-image-service";
import { isAuthenticated } from "../replitAuth";
import * as fs from 'fs';
import * as path from 'path';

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

// GET /api/ritual-images/list/:bookingId - List images for a booking (public endpoint)
router.get("/list/:bookingId", async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    
    // Sanitize booking ID to remove punctuation (booking-1 → booking1)
    const sanitizedBookingId = bookingId.replace(/[^a-zA-Z0-9]/g, '');
    
    const imagesDir = path.join(process.cwd(), 'attached_assets/generated_images');
    
    // Check if images directory exists
    if (!fs.existsSync(imagesDir)) {
      return res.json({ imageUrl: null });
    }
    
    // Look for files that match the booking pattern with sanitized ID
    const files = fs.readdirSync(imagesDir);
    const matchingFile = files.find((file: string) => 
      file.startsWith(`ritual_${sanitizedBookingId}_`) && file.endsWith('.jpg')
    );
    
    if (matchingFile) {
      const imageUrl = `/api/ritual-images/view/${matchingFile}`;
      res.json({ imageUrl });
    } else {
      res.json({ imageUrl: null });
    }
  } catch (error) {
    console.error('Error listing ritual images:', error);
    res.status(500).json({ message: 'Failed to list images' });
  }
});

// GET /api/ritual-images/view/:filename - Serve generated images (public endpoint)
router.get("/view/:filename", async (req, res) => {
  try {
    const filename = req.params.filename;
    
    // Security: Validate filename to prevent path traversal
    const safeFilename = /^ritual_[a-zA-Z0-9_]+\.jpg$/.test(filename);
    if (!safeFilename || filename.includes('..') || filename.includes('/')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    
    const imagesDir = path.join(process.cwd(), 'attached_assets/generated_images');
    const imagePath = path.join(imagesDir, filename);
    
    // Ensure the resolved path is within the images directory
    if (!imagePath.startsWith(imagesDir)) {
      return res.status(400).json({ error: 'Invalid path' });
    }
    
    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: 'Image not found' });
    }
    
    // Set appropriate headers for image serving
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    
    res.sendFile(imagePath);
  } catch (error) {
    console.error("Error serving image:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;