import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

/**
 * WebSocket configuration for the Smart Building Management System
 */

export interface WebSocketConfig {
  cors: {
    origin: string | string[];
    methods: string[];
    credentials: boolean;
  };
  transports: string[];
  pingTimeout: number;
  pingInterval: number;
}

export function createWebSocketServer(httpServer: HttpServer): Server {
  const config: WebSocketConfig = {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000
  };

  const io = new Server(httpServer, config);

  return io;
}



