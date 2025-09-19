import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

interface ClientData {
  id: string;
  username?: string;
  isAdmin: boolean;
  lastSeen: number;
}

let wss: WebSocketServer;
const clients = new Map<WebSocket, ClientData>();

export function setupWebSocket(server: Server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = generateClientId();
    
    clients.set(ws, {
      id: clientId,
      isAdmin: false,
      lastSeen: Date.now()
    });

    console.log(`WebSocket client connected: ${clientId}`);
    broadcastUserCount();

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        handleWebSocketMessage(ws, message);
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log(`WebSocket client disconnected: ${clientId}`);
      clients.delete(ws);
      broadcastUserCount();
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send initial connection message
    sendToClient(ws, {
      type: 'system_message',
      message: 'Connected to Nexus Grid'
    });
  });

  // Cleanup inactive connections
  setInterval(() => {
    const now = Date.now();
    const timeout = 5 * 60 * 1000; // 5 minutes

    clients.forEach((clientData, ws) => {
      if (now - clientData.lastSeen > timeout) {
        ws.terminate();
        clients.delete(ws);
      }
    });
  }, 60000); // Check every minute
}

function handleWebSocketMessage(ws: WebSocket, message: any) {
  const clientData = clients.get(ws);
  if (!clientData) return;

  // Update last seen
  clientData.lastSeen = Date.now();

  switch (message.type) {
    case 'auth':
      clientData.username = message.username;
      clientData.isAdmin = message.isAdmin || false;
      console.log(`Client authenticated: ${message.username} (Admin: ${clientData.isAdmin})`);
      break;

    case 'send_hint':
      if (clientData.isAdmin) {
        const hint = {
          id: Date.now().toString(),
          message: message.message,
          sector: message.sector,
          timestamp: Date.now()
        };
        broadcastHint(hint);
      }
      break;

    case 'ping':
      sendToClient(ws, { type: 'pong' });
      break;

    case 'flag_submission':
      // Handle flag submission (already handled by HTTP API)
      // Could add real-time validation here
      break;

    default:
      console.log('Unknown WebSocket message type:', message.type);
  }
}

function sendToClient(ws: WebSocket, message: any) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function broadcastToAll(message: any) {
  clients.forEach((clientData, ws) => {
    sendToClient(ws, message);
  });
}

function broadcastToAdmins(message: any) {
  clients.forEach((clientData, ws) => {
    if (clientData.isAdmin) {
      sendToClient(ws, message);
    }
  });
}

function broadcastHint(hint: any) {
  broadcastToAll({
    type: 'hint',
    ...hint
  });
  console.log(`Broadcasted hint: ${hint.message}${hint.sector ? ` (${hint.sector})` : ''}`);
}

function broadcastUserCount() {
  const count = clients.size;
  broadcastToAll({
    type: 'user_count',
    count
  });
}

function broadcastSystemMessage(message: string) {
  broadcastToAll({
    type: 'system_message',
    message,
    timestamp: Date.now()
  });
}

function broadcastFlagCapture(sector: string, username?: string) {
  broadcastToAll({
    type: 'flag_capture',
    sector,
    username,
    timestamp: Date.now()
  });
}

function generateClientId(): string {
  return Math.random().toString(36).substr(2, 9);
}

// Export functions for use by other modules
export {
  broadcastHint,
  broadcastUserCount,
  broadcastSystemMessage,
  broadcastFlagCapture,
  clients
};
