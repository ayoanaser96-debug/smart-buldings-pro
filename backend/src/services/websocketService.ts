import { Server, Socket } from 'socket.io';
import { DefaultEventsMap } from 'socket.io/dist/typed-events';
import logger from '../utils/logger';

/**
 * WebSocket service for real-time communication
 * Handles device telemetry, alerts, and system notifications
 */

export interface SocketWithAuth extends Socket {
  userId?: string;
  organizationId?: string;
  sites?: string[];
}

export function setupWebSocketHandlers(io: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>): void {
  logger.info('Setting up WebSocket handlers');

  io.on('connection', (socket: SocketWithAuth) => {
    logger.info(`Client connected: ${socket.id}`);

    // Join user to their organization and site rooms
    socket.on('authenticate', (data: { token: string }) => {
      try {
        // TODO: Verify JWT token and extract user info
        // For now, this is a placeholder
        socket.userId = 'user-id';
        socket.organizationId = 'org-id';
        socket.sites = ['site-1', 'site-2'];

        // Join relevant rooms
        if (socket.organizationId) {
          socket.join(`org:${socket.organizationId}`);
        }

        if (socket.sites) {
          socket.sites.forEach(siteId => {
            socket.join(`site:${siteId}`);
          });
        }

        socket.emit('authenticated', { success: true });
        logger.info(`Client ${socket.id} authenticated for org: ${socket.organizationId}`);
      } catch (error) {
        socket.emit('authentication_error', { message: 'Invalid token' });
        logger.error(`Authentication failed for client ${socket.id}:`, error);
      }
    });

    // Handle device telemetry subscription
    socket.on('subscribe_telemetry', (data: { deviceIds: string[] }) => {
      if (data.deviceIds && Array.isArray(data.deviceIds)) {
        data.deviceIds.forEach(deviceId => {
          socket.join(`device:${deviceId}`);
        });
        socket.emit('telemetry_subscribed', { deviceIds: data.deviceIds });
        logger.info(`Client ${socket.id} subscribed to telemetry for devices: ${data.deviceIds.join(', ')}`);
      }
    });

    // Handle alert subscription
    socket.on('subscribe_alerts', (data: { siteIds: string[] }) => {
      if (data.siteIds && Array.isArray(data.siteIds)) {
        data.siteIds.forEach(siteId => {
          socket.join(`alerts:${siteId}`);
        });
        socket.emit('alerts_subscribed', { siteIds: data.siteIds });
        logger.info(`Client ${socket.id} subscribed to alerts for sites: ${data.siteIds.join(', ')}`);
      }
    });

    // Handle device control commands
    socket.on('device_command', (data: { deviceId: string; command: string; value: any }) => {
      // TODO: Implement device command validation and forwarding
      logger.info(`Device command from ${socket.id}:`, data);
      
      // Emit to device gateway
      io.to(`gateway:${data.deviceId}`).emit('command', {
        deviceId: data.deviceId,
        command: data.command,
        value: data.value,
        timestamp: new Date().toISOString()
      });
    });

    // Handle disconnection
    socket.on('disconnect', (reason: string) => {
      logger.info(`Client ${socket.id} disconnected: ${reason}`);
    });

    // Handle errors
    socket.on('error', (error: Error) => {
      logger.error(`Socket error for client ${socket.id}:`, error);
    });
  });

  // Helper methods for emitting data to specific rooms
  setupBroadcastMethods(io);
}

function setupBroadcastMethods(io: Server): void {
  // Broadcast telemetry data to subscribed clients
  (io as any).broadcastTelemetry = (deviceId: string, data: any) => {
    io.to(`device:${deviceId}`).emit('telemetry_data', {
      deviceId,
      data,
      timestamp: new Date().toISOString()
    });
  };

  // Broadcast alerts to organization/site
  (io as any).broadcastAlert = (alert: any) => {
    // Send to organization room
    if (alert.organizationId) {
      io.to(`org:${alert.organizationId}`).emit('new_alert', alert);
    }

    // Send to site room
    if (alert.siteId) {
      io.to(`site:${alert.siteId}`).emit('new_alert', alert);
      io.to(`alerts:${alert.siteId}`).emit('alert_notification', alert);
    }
  };

  // Broadcast device status changes
  (io as any).broadcastDeviceStatus = (deviceId: string, status: string, siteId: string) => {
    io.to(`site:${siteId}`).emit('device_status_change', {
      deviceId,
      status,
      timestamp: new Date().toISOString()
    });

    io.to(`device:${deviceId}`).emit('status_change', {
      status,
      timestamp: new Date().toISOString()
    });
  };

  // Broadcast system notifications
  (io as any).broadcastNotification = (organizationId: string, notification: any) => {
    io.to(`org:${organizationId}`).emit('system_notification', {
      ...notification,
      timestamp: new Date().toISOString()
    });
  };

  logger.info('WebSocket broadcast methods initialized');
}

export default setupWebSocketHandlers;



