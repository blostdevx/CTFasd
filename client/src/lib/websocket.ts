import { useCTF } from './stores/useCTF';

let socket: WebSocket | null = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;

export const initWebSocket = () => {
  if (socket?.readyState === WebSocket.OPEN) return;

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws`;
  
  socket = new WebSocket(wsUrl);
  
  socket.onopen = () => {
    console.log('WebSocket connected');
    reconnectAttempts = 0;
    
    // Send authentication if logged in
    const state = useCTF.getState();
    if (state.isAuthenticated) {
      socket?.send(JSON.stringify({
        type: 'auth',
        username: state.username,
        isAdmin: state.isAdmin
      }));
    }
  };
  
  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      handleWebSocketMessage(message);
    } catch (error) {
      console.error('Invalid WebSocket message:', error);
    }
  };
  
  socket.onclose = (event) => {
    console.log('WebSocket disconnected:', event.code, event.reason);
    
    if (reconnectAttempts < maxReconnectAttempts) {
      setTimeout(() => {
        reconnectAttempts++;
        console.log(`Reconnecting WebSocket (${reconnectAttempts}/${maxReconnectAttempts})...`);
        initWebSocket();
      }, 1000 * Math.pow(2, reconnectAttempts)); // Exponential backoff
    }
  };
  
  socket.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
};

const handleWebSocketMessage = (message: any) => {
  const { addHint } = useCTF.getState();
  
  switch (message.type) {
    case 'hint':
      addHint({
        id: message.id || Date.now().toString(),
        message: message.message,
        timestamp: message.timestamp || Date.now(),
        sector: message.sector
      });
      break;
      
    case 'user_count':
      useCTF.setState({ connectedUsers: message.count });
      break;
      
    case 'time_update':
      useCTF.setState({ timeRemaining: message.time });
      break;
      
    case 'stats_update':
      useCTF.getState().updateStats(message.stats);
      break;
      
    case 'system_message':
      console.log('System message:', message.message);
      break;
      
    default:
      console.log('Unknown WebSocket message type:', message.type);
  }
};

export const sendWebSocketMessage = (message: any) => {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  } else {
    console.warn('WebSocket not connected');
  }
};

export const closeWebSocket = () => {
  if (socket) {
    socket.close();
    socket = null;
  }
};
