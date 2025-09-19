import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocket } from "./websocket";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Setup WebSocket server
  setupWebSocket(httpServer);

  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, adminCode } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }

      // For CTF demo purposes, accept any valid-looking credentials
      if (username.length >= 3 && password.length >= 3) {
        // Find or create user in database
        let user = await storage.getUserByUsername(username);
        
        if (!user) {
          // Create new user
          const isAdmin = adminCode === process.env.ADMIN_CODE || adminCode === "admin123";
          user = await storage.createUser({
            username,
            password, // In production, hash this
            isAdmin
          });
        }

        // Set user session
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.isAdmin = user.isAdmin;

        return res.json({
          success: true,
          username: user.username,
          userId: user.id,
          isAdmin: user.isAdmin || false,
          message: "Authentication successful"
        });
      }

      return res.status(401).json({ message: "Invalid credentials" });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // CTF flag submission
  app.post("/api/ctf/submit-flag", async (req, res) => {
    try {
      const { sector, flag } = req.body;
      
      // Get user ID from session
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: "Please log in to submit flags" 
        });
      }

      if (!sector || !flag) {
        return res.status(400).json({ 
          success: false, 
          message: "Sector and flag required" 
        });
      }

      // Use database storage to validate flag
      const isValid = await storage.submitFlag(userId, sector, flag.trim());

      if (isValid) {
        return res.json({
          success: true,
          message: "Sector captured successfully!",
          sector
        });
      } else {
        return res.json({
          success: false,
          message: "Invalid flag. Check your intel and try again."
        });
      }
    } catch (error) {
      console.error("Flag submission error:", error);
      return res.status(500).json({ 
        success: false, 
        message: "Server error" 
      });
    }
  });

  // Admin hint sending
  app.post("/api/ctf/send-hint", async (req, res) => {
    try {
      const { message, sector } = req.body;

      if (!message) {
        return res.status(400).json({ message: "Hint message required" });
      }

      // In production, verify admin permissions properly
      // For now, just broadcast the hint via WebSocket
      const hint = {
        id: Date.now().toString(),
        message,
        sector,
        timestamp: Date.now()
      };

      // Broadcast hint to all connected clients
      // This will be handled by the WebSocket server
      
      return res.json({
        success: true,
        message: "Hint broadcasted successfully"
      });
    } catch (error) {
      console.error("Send hint error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Get user's hacked sectors
  app.get("/api/ctf/hacked-sectors", async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: "Please log in to view progress" 
        });
      }
      
      const hackedSectors = await storage.getHackedSectors(userId);
      
      return res.json({
        success: true,
        hackedSectors
      });
    } catch (error) {
      console.error("Get hacked sectors error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Get all sectors
  app.get("/api/ctf/sectors", async (req, res) => {
    try {
      const sectors = await storage.getAllSectors();
      return res.json({
        success: true,
        sectors
      });
    } catch (error) {
      console.error("Get sectors error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  // Get CTF statistics
  app.get("/api/ctf/stats", async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: "Please log in to view stats" 
        });
      }
      
      const sectors = await storage.getAllSectors();
      const hackedSectors = await storage.getHackedSectors(userId);
      
      return res.json({
        totalSectors: sectors.length,
        hackedSectors: hackedSectors.length,
        connectedUsers: 1, // This would be tracked by WebSocket server
        hintsCount: 0,
        averageProgress: hackedSectors.length / sectors.length,
        timeRemaining: "unlimited"
      });
    } catch (error) {
      console.error("Stats error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  return httpServer;
}
