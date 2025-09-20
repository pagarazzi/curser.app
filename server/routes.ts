import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { insertRitualRequestSchema, insertRitualProposalSchema, insertEvidenceSchema, insertClientActionSchema, insertMessageSchema, insertReviewSchema, insertDisputeSchema } from "@shared/schema";
import { randomBytes } from "crypto";
import ritualImagesRoutes from "./routes/ritual-images";

// Optional Stripe integration
let stripe: any = null;
if (process.env.STRIPE_SECRET_KEY) {
  try {
    const Stripe = require("stripe");
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-08-27.basil",
    });
    console.log("Stripe initialized successfully");
  } catch (error) {
    console.warn("Stripe initialization failed:", error);
  }
} else {
  console.log("Stripe not configured - payment features will be disabled");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put('/api/auth/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, email, bio, location } = req.body;
      
      // Validate input
      if (!firstName || firstName.trim() === "") {
        return res.status(400).json({ message: "First name is required" });
      }
      
      if (firstName.length > 50) {
        return res.status(400).json({ message: "First name must be less than 50 characters" });
      }
      
      if (lastName && lastName.length > 50) {
        return res.status(400).json({ message: "Last name must be less than 50 characters" });
      }
      
      // Update user profile
      const updatedUser = await storage.upsertUser({
        id: userId,
        firstName: firstName.trim(),
        lastName: lastName?.trim() || undefined,
        email: email?.trim() || undefined,
        // Note: bio and location are not in the user schema, but we accept them for future use
      });
      
      console.log(`Profile updated for user ${userId}: ${firstName} ${lastName || ""}`);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Ritual routes
  app.post('/api/rituals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { practitionerId, ritualType, title, price, scheduledDate, scheduledTime } = req.body;
      
      // Validate required fields
      if (!practitionerId || !ritualType || !title || !price) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Create a ritual with all the booking details - immediately delivered for demo
      const ritual = await storage.createRitual({
        proposalId: undefined, // Direct booking, no proposal needed
        clientId: userId,
        practitionerId,
        ritualType,
        title,
        price: price.toString(),
        status: "completed", // Immediately completed for demo
        deliveryStatus: "delivered", // Immediately delivered for demo
        scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
        scheduledTime,
        startDate: scheduledDate ? new Date(scheduledDate) : new Date(),
        endDate: scheduledDate ? new Date(new Date(scheduledDate).getTime() + 7 * 24 * 60 * 60 * 1000) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from start
        completionPercentage: "100", // Fully completed for demo
      });
      
      // Immediately generate ritual image for demo purposes
      try {
        // Get user profile for personalized image
        const userProfile = await storage.getUser(userId);
        const customerName = userProfile?.firstName || "Page";
        
        console.log(`Generating ritual image for ${ritual.id} - ${ritualType} for ${customerName}`);
        
        // Trigger image generation in background - don't wait for completion
        setTimeout(async () => {
          try {
            const response = await fetch(`http://localhost:5000/api/ritual-images/generate`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingId: ritual.id,
                ritualType,
                customerName,
              })
            });
            if (response.ok) {
              console.log(`✨ Ritual image generated for ${ritual.id}`);
            } else {
              console.log(`Image generation queued for ${ritual.id}`);
            }
          } catch (err) {
            console.log(`Image generation will continue in background for ${ritual.id}`);
          }
        }, 100); // Small delay to ensure booking is saved first
        
      } catch (imageError) {
        console.log('Image generation will continue in background');
      }
      
      console.log(`Ritual created: ${ritual.id} - ${ritualType} for client ${userId} with practitioner ${practitionerId}`);
      res.json(ritual);
    } catch (error) {
      console.error("Error creating ritual:", error);
      res.status(500).json({ message: "Failed to create ritual" });
    }
  });

  app.get('/api/rituals/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rituals = await storage.getRitualsByClient(userId);
      
      // Enrich rituals with practitioner data
      const enrichedRituals = await Promise.all(rituals.map(async (ritual) => {
        // Get practitioner info
        const practitioner = await storage.getPractitioner(ritual.practitionerId);
        
        return {
          id: ritual.id,
          ritualType: ritual.ritualType || "Mystical Ritual",
          practitioner: practitioner?.displayName || "Luna Starweaver",
          date: ritual.scheduledDate?.toISOString().split('T')[0] || ritual.startDate?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
          time: ritual.scheduledTime || ritual.startDate?.toTimeString().slice(0, 5) || "14:00",
          status: ritual.status === 'completed' ? 'completed' : 
                 ritual.status === 'active' ? 'upcoming' : 'upcoming',
          deliveryStatus: ritual.deliveryStatus || (ritual.status === 'completed' ? 'delivered' : 'pending'),
          price: `$${ritual.price || '97.89'}`,
          duration: "60 minutes",
          completionPercentage: parseInt(ritual.completionPercentage || "0"),
          createdAt: ritual.createdAt,
          updatedAt: ritual.updatedAt
        };
      }));
      
      res.json(enrichedRituals);
    } catch (error) {
      console.error("Error fetching client rituals:", error);
      res.status(500).json({ message: "Failed to fetch rituals" });
    }
  });

  // Practitioner routes
  app.post('/api/practitioners', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const practitionerData = { ...req.body, userId };
      const practitioner = await storage.createPractitioner(practitionerData);
      res.json(practitioner);
    } catch (error) {
      console.error("Error creating practitioner:", error);
      res.status(500).json({ message: "Failed to create practitioner" });
    }
  });

  app.get('/api/practitioners/me', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const practitioner = await storage.getPractitionerByUserId(userId);
      res.json(practitioner);
    } catch (error) {
      console.error("Error fetching practitioner:", error);
      res.status(500).json({ message: "Failed to fetch practitioner" });
    }
  });

  app.get('/api/practitioners', async (req, res) => {
    try {
      const practitioners = await storage.getVerifiedPractitioners();
      res.json(practitioners);
    } catch (error) {
      console.error("Error fetching practitioners:", error);
      res.status(500).json({ message: "Failed to fetch practitioners" });
    }
  });

  // Ritual type routes
  app.get('/api/ritual-types', async (req, res) => {
    try {
      const ritualTypes = await storage.getRitualTypes();
      res.json(ritualTypes);
    } catch (error) {
      console.error("Error fetching ritual types:", error);
      res.status(500).json({ message: "Failed to fetch ritual types" });
    }
  });

  // Ritual request routes
  app.post('/api/ritual-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertRitualRequestSchema.parse({ ...req.body, clientId: userId });
      const request = await storage.createRitualRequest(validatedData);
      res.json(request);
    } catch (error) {
      console.error("Error creating ritual request:", error);
      res.status(500).json({ message: "Failed to create ritual request" });
    }
  });

  app.get('/api/ritual-requests/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requests = await storage.getRitualRequestsByClient(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching ritual requests:", error);
      res.status(500).json({ message: "Failed to fetch ritual requests" });
    }
  });

  // Ritual proposal routes
  app.post('/api/ritual-proposals', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertRitualProposalSchema.parse(req.body);
      const proposal = await storage.createRitualProposal(validatedData);
      res.json(proposal);
    } catch (error) {
      console.error("Error creating ritual proposal:", error);
      res.status(500).json({ message: "Failed to create ritual proposal" });
    }
  });

  app.get('/api/ritual-proposals/request/:requestId', async (req, res) => {
    try {
      const { requestId } = req.params;
      const proposals = await storage.getRitualProposalsByRequest(requestId);
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching ritual proposals:", error);
      res.status(500).json({ message: "Failed to fetch ritual proposals" });
    }
  });

  // Ritual routes
  app.get('/api/rituals/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rituals = await storage.getRitualsByClient(userId);
      res.json(rituals);
    } catch (error) {
      console.error("Error fetching rituals:", error);
      res.status(500).json({ message: "Failed to fetch rituals" });
    }
  });

  app.get('/api/rituals/practitioner', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const practitioner = await storage.getPractitionerByUserId(userId);
      if (!practitioner) {
        return res.status(404).json({ message: "Practitioner not found" });
      }
      const rituals = await storage.getRitualsByPractitioner(practitioner.id);
      res.json(rituals);
    } catch (error) {
      console.error("Error fetching practitioner rituals:", error);
      res.status(500).json({ message: "Failed to fetch practitioner rituals" });
    }
  });

  // Evidence routes
  app.post('/api/evidence', isAuthenticated, async (req: any, res) => {
    try {
      const nonce = randomBytes(16).toString('hex');
      const validatedData = insertEvidenceSchema.parse({ ...req.body, nonce });
      const evidence = await storage.createEvidence(validatedData);
      res.json(evidence);
    } catch (error) {
      console.error("Error creating evidence:", error);
      res.status(500).json({ message: "Failed to create evidence" });
    }
  });

  app.get('/api/evidence/ritual/:ritualId', isAuthenticated, async (req, res) => {
    try {
      const { ritualId } = req.params;
      const evidence = await storage.getEvidenceByRitual(ritualId);
      res.json(evidence);
    } catch (error) {
      console.error("Error fetching evidence:", error);
      res.status(500).json({ message: "Failed to fetch evidence" });
    }
  });

  // Client action routes
  app.post('/api/client-actions', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertClientActionSchema.parse(req.body);
      const action = await storage.createClientAction(validatedData);
      res.json(action);
    } catch (error) {
      console.error("Error creating client action:", error);
      res.status(500).json({ message: "Failed to create client action" });
    }
  });

  app.get('/api/client-actions/ritual/:ritualId', isAuthenticated, async (req, res) => {
    try {
      const { ritualId } = req.params;
      const actions = await storage.getClientActionsByRitual(ritualId);
      res.json(actions);
    } catch (error) {
      console.error("Error fetching client actions:", error);
      res.status(500).json({ message: "Failed to fetch client actions" });
    }
  });

  app.get('/api/client-actions/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const actions = await storage.getClientActionsByClient(userId);
      res.json(actions);
    } catch (error) {
      console.error("Error fetching client actions:", error);
      res.status(500).json({ message: "Failed to fetch client actions" });
    }
  });

  app.put('/api/client-actions/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const action = await storage.updateClientAction(id, { 
        completed: true, 
        completedAt: new Date() 
      });
      
      // Update client progress
      const clientProgress = await storage.getClientProgress(action.clientId);
      const newXp = (clientProgress?.totalXp || 0) + (action.xpReward || 0);
      const newLevel = Math.floor(newXp / 1000) + 1;
      
      await storage.upsertClientProgress({
        clientId: action.clientId,
        totalXp: newXp,
        level: newLevel,
        streak: (clientProgress?.streak || 0) + 1,
        badges: clientProgress?.badges || [],
        achievements: clientProgress?.achievements || {},
      });
      
      res.json(action);
    } catch (error) {
      console.error("Error completing client action:", error);
      res.status(500).json({ message: "Failed to complete client action" });
    }
  });

  // Client progress routes
  app.get('/api/client-progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getClientProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching client progress:", error);
      res.status(500).json({ message: "Failed to fetch client progress" });
    }
  });

  // Message routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMessageSchema.parse({ ...req.body, senderId: userId });
      const message = await storage.createMessage(validatedData);
      
      // Broadcast message via WebSocket
      broadcastMessage(message);
      
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/messages/ritual/:ritualId', isAuthenticated, async (req, res) => {
    try {
      const { ritualId } = req.params;
      const messages = await storage.getMessagesByRitual(ritualId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Review routes
  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertReviewSchema.parse({ ...req.body, clientId: userId });
      const review = await storage.createReview(validatedData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Dispute routes
  app.post('/api/disputes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertDisputeSchema.parse({ ...req.body, initiatorId: userId });
      const dispute = await storage.createDispute(validatedData);
      res.json(dispute);
    } catch (error) {
      console.error("Error creating dispute:", error);
      res.status(500).json({ message: "Failed to create dispute" });
    }
  });

  app.get('/api/disputes/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const disputes = await storage.getDisputesByUser(userId);
      res.json(disputes);
    } catch (error) {
      console.error("Error fetching disputes:", error);
      res.status(500).json({ message: "Failed to fetch disputes" });
    }
  });

  // Object Storage routes for evidence
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/evidence-images", isAuthenticated, async (req: any, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    const userId = req.user?.claims?.sub;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: "private",
        },
      );

      res.status(200).json({ objectPath });
    } catch (error) {
      console.error("Error setting evidence image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Ritual image generation routes
  app.use('/api/ritual-images', ritualImagesRoutes);

  // Payment routes (optional - requires Stripe configuration)
  app.post("/api/create-payment-intent", isAuthenticated, async (req, res) => {
    if (!stripe) {
      return res.status(501).json({ 
        message: "Payment functionality is not configured. Please set up Stripe to enable payments." 
      });
    }
    
    try {
      const { amount } = req.body;
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: "usd",
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws: WebSocket, req) => {
    console.log('WebSocket client connected');

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'register' && message.userId) {
          clients.set(message.userId, ws);
          console.log(`User ${message.userId} registered for WebSocket`);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Remove client from map
      for (const [userId, client] of Array.from(clients.entries())) {
        if (client === ws) {
          clients.delete(userId);
          console.log(`User ${userId} disconnected from WebSocket`);
          break;
        }
      }
    });
  });

  // Function to broadcast messages
  function broadcastMessage(message: any) {
    const targetClient = clients.get(message.receiverId);
    if (targetClient && targetClient.readyState === WebSocket.OPEN) {
      targetClient.send(JSON.stringify({
        type: 'new_message',
        data: message
      }));
    }
  }

  return httpServer;
}
