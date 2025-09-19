export interface User {
  id: number;
  username: string;
  password: string;
  isAdmin?: boolean;
}

export interface Hint {
  id: string;
  message: string;
  timestamp: number;
  sector?: string;
}

export interface CTFSector {
  id: string;
  name: string;
  flag: string;
  isHacked: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  description?: string;
}

export interface FlagSubmission {
  sector: string;
  flag: string;
  timestamp: number;
  username?: string;
}

export interface CTFStats {
  totalSectors: number;
  hackedSectors: string[];
  connectedUsers: number;
  hintsCount: number;
  averageProgress: number;
  timeRemaining: string;
  startTime?: number;
  endTime?: number;
}

export interface WebSocketMessage {
  type: 'hint' | 'user_count' | 'time_update' | 'stats_update' | 'system_message' | 'flag_capture' | 'auth' | 'ping' | 'pong';
  data?: any;
  timestamp?: number;
}

export interface AdminStats {
  uptime: string;
  memoryUsage: string;
  activeConnections: number;
  totalFlags: number;
  capturedFlags: number;
  hintsGiven: number;
}

export interface CTFConfig {
  name: string;
  description: string;
  timeLimit?: number; // in minutes
  maxHints: number;
  sectors: CTFSector[];
  adminCode: string;
}
