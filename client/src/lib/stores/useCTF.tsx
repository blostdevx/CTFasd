import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type CTFPhase = "login" | "loading" | "intro_video" | "main_game" | "outro_video" | "credits";

interface Hint {
  id: string;
  message: string;
  timestamp: number;
  sector?: string;
}

interface FlagSubmissionResult {
  success: boolean;
  message?: string;
}

interface FinalStats {
  timeElapsed: string;
  totalAttempts: number;
  hintsReceived: number;
  difficulty: string;
  speedBonus: boolean;
  perfectScore: boolean;
  rating: number;
}

interface AdminStats {
  uptime: string;
  memoryUsage: string;
  activeConnections: number;
}

interface CTFState {
  // Authentication
  isAuthenticated: boolean;
  isAdmin: boolean;
  username: string;
  loginError: string;
  
  // Game state
  phase: CTFPhase;
  ipAddress: string;
  cityData: any;
  
  // Sectors and flags
  totalSectors: number;
  hackedSectors: string[];
  selectedSector: string | null;
  showFlagSubmission: boolean;
  
  // Hints and communication
  hints: Hint[];
  connectedUsers: number;
  timeRemaining: string;
  
  // Statistics
  finalStats: FinalStats | null;
  adminStats: AdminStats | null;
  
  // Actions
  login: (username: string, password: string, adminCode?: string) => Promise<void>;
  logout: () => void;
  setPhase: (phase: CTFPhase) => void;
  setSelectedSector: (sector: string | null) => void;
  setShowFlagSubmission: (show: boolean) => void;
  submitFlag: (sector: string, flag: string) => Promise<FlagSubmissionResult>;
  sendHint: (message: string, sector?: string) => Promise<void>;
  initializeAudio: () => void;
  addHint: (hint: Hint) => void;
  updateStats: (stats: Partial<FinalStats>) => void;
  refreshHackedSectors: () => Promise<void>;
}

export const useCTF = create<CTFState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    isAuthenticated: false,
    isAdmin: false,
    username: "",
    loginError: "",
    
    phase: "login",
    ipAddress: "192.168.1.1",
    cityData: null,
    
    totalSectors: 64, // 8x8 grid
    hackedSectors: [],
    selectedSector: null,
    showFlagSubmission: false,
    
    hints: [],
    connectedUsers: 1,
    timeRemaining: "--:--",
    
    finalStats: null,
    adminStats: {
      uptime: "00:00:00",
      memoryUsage: "45.2 MB",
      activeConnections: 1
    },
    
    // Actions
    login: async (username: string, password: string, adminCode?: string) => {
      set({ loginError: "" });
      
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username, password, adminCode })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          set({ 
            isAuthenticated: true,
            isAdmin: data.isAdmin || false,
            username: data.username,
            phase: "loading"
          });
          
          // Generate random IP for this session
          const ip = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
          set({ ipAddress: ip });
          
          // Immediately fetch user's progress after successful login
          get().refreshHackedSectors();
          
        } else {
          set({ loginError: data.message || "Authentication failed" });
        }
      } catch (error) {
        console.error("Login error:", error);
        set({ loginError: "Network error. Please try again." });
      }
    },
    
    logout: () => {
      set({
        isAuthenticated: false,
        isAdmin: false,
        username: "",
        phase: "login",
        hackedSectors: [],
        selectedSector: null,
        showFlagSubmission: false,
        hints: [],
        finalStats: null
      });
    },
    
    setPhase: (phase: CTFPhase) => set({ phase }),
    
    setSelectedSector: (sector: string | null) => set({ selectedSector: sector }),
    
    setShowFlagSubmission: (show: boolean) => set({ showFlagSubmission: show }),
    
    submitFlag: async (sector: string, flag: string): Promise<FlagSubmissionResult> => {
      try {
        const response = await fetch('/api/ctf/submit-flag', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ sector, flag })
        });
        
        const data = await response.json();
        
        if (data.success) {
          // Refresh hacked sectors from database
          await get().refreshHackedSectors();
          
          // Check if all sectors are hacked
          const { hackedSectors, totalSectors } = get();
          if (hackedSectors.length >= totalSectors) {
            setTimeout(() => set({ phase: "outro_video" }), 2000);
          }
        }
        
        return data;
      } catch (error) {
        console.error("Flag submission error:", error);
        return { success: false, message: "Network error" };
      }
    },
    
    sendHint: async (message: string, sector?: string) => {
      if (!get().isAdmin) return;
      
      try {
        const response = await fetch('/api/ctf/send-hint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, sector })
        });
        
        if (!response.ok) {
          throw new Error('Failed to send hint');
        }
      } catch (error) {
        console.error("Send hint error:", error);
      }
    },
    
    initializeAudio: () => {
      // Initialize background music and sound effects
      console.log("Audio initialized");
    },
    
    addHint: (hint: Hint) => {
      set(state => ({
        hints: [hint, ...state.hints].slice(0, 20) // Keep last 20 hints
      }));
    },
    
    updateStats: (stats: Partial<FinalStats>) => {
      set(state => ({
        finalStats: state.finalStats 
          ? { ...state.finalStats, ...stats }
          : {
              timeElapsed: "00:00:00",
              totalAttempts: 0,
              hintsReceived: 0,
              difficulty: "NORMAL",
              speedBonus: false,
              perfectScore: false,
              rating: 3,
              ...stats
            }
      }));
    },
    
    refreshHackedSectors: async () => {
      try {
        const response = await fetch('/api/ctf/hacked-sectors', {
          credentials: 'include'
        });
        const data = await response.json();
        
        if (data.success) {
          set({ hackedSectors: data.hackedSectors });
        }
      } catch (error) {
        console.error("Failed to refresh hacked sectors:", error);
      }
    }
  }))
);

// Auto-update time remaining
setInterval(() => {
  useCTF.getState(); // Trigger update
}, 1000);
