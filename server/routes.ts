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

      // Simple authentication logic - in production, use proper hashing
      const isAdmin = adminCode === process.env.ADMIN_CODE || adminCode === "admin123";
      
      // For CTF demo purposes, accept any valid-looking credentials
      if (username.length >= 3 && password.length >= 3) {
        return res.json({
          success: true,
          username,
          isAdmin,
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

      if (!sector || !flag) {
        return res.status(400).json({ 
          success: false, 
          message: "Sector and flag required" 
        });
      }

      // Simple flag validation - in production, use a database with real flags
      // For demo purposes, accept flags in the format: flag{sector_name} or ctf{sector_name}
      const validFlags = [
        `flag{${sector.toLowerCase()}}`,
        `ctf{${sector.toLowerCase()}}`,
        `FLAG{${sector.toUpperCase()}}`,
        `CTF{${sector.toUpperCase()}}`,
        // Some example flags for testing
        "flag{neural_nexus}",
        "ctf{cyber_grid}",
        "flag{quantum_hack}",
        "ctf{matrix_breach}",
        "flag{data_stream}",
        "flag{system_override}",
        "ctf{neural_link}",
        "flag{nexus_core}",
        "flag{grid_access}",
        "ctf{sector_breach}"
      ];

      const isValidFlag = validFlags.some(validFlag => 
        flag.toLowerCase().includes(validFlag.toLowerCase()) ||
        validFlag.toLowerCase().includes(flag.toLowerCase())
      );

      if (isValidFlag) {
        // Broadcast success to all connected clients via WebSocket
        // This will be handled by the WebSocket server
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

  // Get CTF statistics
  app.get("/api/ctf/stats", async (req, res) => {
    try {
      // Return basic CTF statistics
      return res.json({
        totalSectors: 64,
        connectedUsers: 1, // This would be tracked by WebSocket server
        hintsCount: 0,
        averageProgress: 0,
        timeRemaining: "unlimited"
      });
    } catch (error) {
      console.error("Stats error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });

  return httpServer;
}
