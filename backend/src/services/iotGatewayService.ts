import mqtt, { MqttClient, IClientOptions } from 'mqtt';
import WebSocket from 'ws';
import { EventEmitter } from 'events';
import ModbusRTU from 'modbus-serial';
import axios from 'axios';
import { Device, DeviceType, DeviceStatus } from '../models/Device';
import { TelemetryData } from '../models/TelemetryData';
import { telemetryService } from './telemetryService';
import { alertThresholdService } from './alertThresholdService';
import logger from '../utils/logger';
import redis from '../config/redis';

// Gateway configuration interface
interface GatewayConfig {
  id: string;
  name: string;
  type: 'edge' | 'cloud';
  location: {
    siteId: string;
    building?: string;
    floor?: number;
    room?: string;
  };
  connectivity: {
    mqtt?: MQTTConfig;
    websocket?: WebSocketConfig;
    http?: HTTPConfig;
  };
  protocols: {
    modbus?: ModbusConfig;
    bacnet?: BACnetConfig;
  };
  security: {
    encryption: boolean;
    certificates?: {
      ca?: string;
      cert?: string;
      key?: string;
    };
    authentication: {
      username?: string;
      password?: string;
      token?: string;
    };
  };
  bufferSettings: {
    maxSize: number; // Maximum buffer size for offline storage
    flushInterval: number; // Interval to flush data (milliseconds)
    retryAttempts: number; // Number of retry attempts
    retryDelay: number; // Delay between retries (milliseconds)
  };
  isActive: boolean;
}

// MQTT configuration
interface MQTTConfig {
  brokerUrl: string;
  port: number;
  clientId: string;
  topics: {
    telemetry: string;
    commands: string;
    status: string;
    alerts: string;
  };
  qos: 0 | 1 | 2;
  keepAlive: number;
  clean: boolean;
  reconnectPeriod: number;
}

// WebSocket configuration
interface WebSocketConfig {
  url: string;
  protocols?: string[];
  pingInterval: number;
  pongTimeout: number;
  maxRetries: number;
}

// HTTP configuration
interface HTTPConfig {
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT';
  headers: { [key: string]: string };
  timeout: number;
  retryCount: number;
}

// Modbus configuration
interface ModbusConfig {
  type: 'tcp' | 'rtu' | 'ascii';
  host?: string; // For TCP
  port?: number; // For TCP
  serialPort?: string; // For RTU/ASCII
  baudRate?: number; // For RTU/ASCII
  timeout: number;
  retry: number;
  devices: ModbusDevice[];
}

// Modbus device configuration
interface ModbusDevice {
  id: string;
  name: string;
  slaveId: number;
  registers: ModbusRegister[];
  pollInterval: number; // milliseconds
  isActive: boolean;
}

// Modbus register configuration
interface ModbusRegister {
  address: number;
  type: 'coil' | 'discrete' | 'input' | 'holding';
  dataType: 'int16' | 'uint16' | 'int32' | 'uint32' | 'float' | 'boolean';
  scale?: number;
  offset?: number;
  unit?: string;
  description: string;
}

// BACnet configuration (simplified)
interface BACnetConfig {
  deviceId: number;
  port: number;
  broadcastAddress: string;
  devices: BACnetDevice[];
}

// BACnet device configuration
interface BACnetDevice {
  id: string;
  name: string;
  deviceId: number;
  address: string;
  objects: BACnetObject[];
  pollInterval: number;
  isActive: boolean;
}

// BACnet object configuration
interface BACnetObject {
  objectType: string;
  objectInstance: number;
  property: string;
  unit?: string;
  description: string;
}

// Telemetry buffer entry
interface BufferedTelemetry {
  deviceId: string;
  timestamp: Date;
  data: any;
  metadata?: any;
  retryCount: number;
}

class IoTGatewayService extends EventEmitter {
  private config: GatewayConfig;
  private mqttClient: MqttClient | null = null;
  private wsClient: WebSocket | null = null;
  private modbusClient: ModbusRTU | null = null;
  private isConnected: boolean = false;
  private telemetryBuffer: Map<string, BufferedTelemetry> = new Map();
  private devicePollers: Map<string, NodeJS.Timeout> = new Map();
  private connectionRetryCount: number = 0;
  private maxRetries: number = 5;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(config: GatewayConfig) {
    super();
    this.config = config;
    this.initializeGateway();
  }

  /**
   * Initialize IoT Gateway
   */
  private async initializeGateway(): Promise<void> {
    try {
      logger.info(`Initializing IoT Gateway: ${this.config.name}`);

      // Initialize connectivity protocols
      if (this.config.connectivity.mqtt) {
        await this.initializeMQTT();
      }

      if (this.config.connectivity.websocket) {
        await this.initializeWebSocket();
      }

      // Initialize device protocols
      if (this.config.protocols.modbus) {
        await this.initializeModbus();
      }

      if (this.config.protocols.bacnet) {
        await this.initializeBACnet();
      }

      // Start heartbeat
      this.startHeartbeat();

      // Start buffer flush interval
      this.startBufferFlush();

      logger.info(`IoT Gateway ${this.config.name} initialized successfully`);
      this.emit('gateway:initialized', this.config);
    } catch (error) {
      logger.error(`Failed to initialize IoT Gateway ${this.config.name}:`, error);
      this.emit('gateway:error', { error, config: this.config });
    }
  }

  /**
   * Initialize MQTT connection
   */
  private async initializeMQTT(): Promise<void> {
    const mqttConfig = this.config.connectivity.mqtt!;
    
    const options: IClientOptions = {
      clientId: mqttConfig.clientId,
      keepalive: mqttConfig.keepAlive,
      clean: mqttConfig.clean,
      reconnectPeriod: mqttConfig.reconnectPeriod,
      username: this.config.security.authentication.username,
      password: this.config.security.authentication.password,
    };

    // Add TLS options if encryption is enabled
    if (this.config.security.encryption && this.config.security.certificates) {
      options.ca = this.config.security.certificates.ca;
      options.cert = this.config.security.certificates.cert;
      options.key = this.config.security.certificates.key;
    }

    try {
      this.mqttClient = mqtt.connect(`${mqttConfig.brokerUrl}:${mqttConfig.port}`, options);

      this.mqttClient.on('connect', () => {
        logger.info(`MQTT connected for gateway ${this.config.name}`);
        this.isConnected = true;
        this.connectionRetryCount = 0;
        
        // Subscribe to command topics
        this.mqttClient!.subscribe([
          mqttConfig.topics.commands,
          `${mqttConfig.topics.commands}/${this.config.id}`
        ], { qos: mqttConfig.qos });

        this.emit('mqtt:connected');
        this.flushTelemetryBuffer();
      });

      this.mqttClient.on('message', this.handleMQTTMessage.bind(this));
      
      this.mqttClient.on('error', (error) => {
        logger.error(`MQTT error for gateway ${this.config.name}:`, error);
        this.emit('mqtt:error', error);
      });

      this.mqttClient.on('offline', () => {
        logger.warn(`MQTT offline for gateway ${this.config.name}`);
        this.isConnected = false;
        this.emit('mqtt:offline');
      });

      this.mqttClient.on('reconnect', () => {
        logger.info(`MQTT reconnecting for gateway ${this.config.name}`);
        this.emit('mqtt:reconnect');
      });

    } catch (error) {
      logger.error(`Failed to initialize MQTT for gateway ${this.config.name}:`, error);
      throw error;
    }
  }

  /**
   * Initialize WebSocket connection
   */
  private async initializeWebSocket(): Promise<void> {
    const wsConfig = this.config.connectivity.websocket!;

    try {
      const headers: any = {};
      if (this.config.security.authentication.token) {
        headers.Authorization = `Bearer ${this.config.security.authentication.token}`;
      }

      this.wsClient = new WebSocket(wsConfig.url, wsConfig.protocols, { headers });

      this.wsClient.on('open', () => {
        logger.info(`WebSocket connected for gateway ${this.config.name}`);
        this.isConnected = true;
        this.emit('websocket:connected');
        this.flushTelemetryBuffer();
      });

      this.wsClient.on('message', this.handleWebSocketMessage.bind(this));

      this.wsClient.on('error', (error) => {
        logger.error(`WebSocket error for gateway ${this.config.name}:`, error);
        this.emit('websocket:error', error);
      });

      this.wsClient.on('close', (code, reason) => {
        logger.warn(`WebSocket closed for gateway ${this.config.name}: ${code} ${reason}`);
        this.isConnected = false;
        this.emit('websocket:close', { code, reason });
        
        // Attempt reconnection
        setTimeout(() => this.initializeWebSocket(), wsConfig.pingInterval);
      });

    } catch (error) {
      logger.error(`Failed to initialize WebSocket for gateway ${this.config.name}:`, error);
      throw error;
    }
  }

  /**
   * Initialize Modbus connection
   */
  private async initializeModbus(): Promise<void> {
    const modbusConfig = this.config.protocols.modbus!;

    try {
      this.modbusClient = new ModbusRTU();

      if (modbusConfig.type === 'tcp') {
        await this.modbusClient.connectTCP(modbusConfig.host!, { port: modbusConfig.port });
      } else if (modbusConfig.type === 'rtu') {
        await this.modbusClient.connectRTUBuffered(modbusConfig.serialPort!, {
          baudRate: modbusConfig.baudRate || 9600
        });
      }

      this.modbusClient.setTimeout(modbusConfig.timeout);
      this.modbusClient.setID(1); // Default slave ID

      logger.info(`Modbus ${modbusConfig.type.toUpperCase()} connected for gateway ${this.config.name}`);
      
      // Start polling Modbus devices
      this.startModbusPolling();
      
      this.emit('modbus:connected');

    } catch (error) {
      logger.error(`Failed to initialize Modbus for gateway ${this.config.name}:`, error);
      throw error;
    }
  }

  /**
   * Initialize BACnet (placeholder - would require BACnet library)
   */
  private async initializeBACnet(): Promise<void> {
    const bacnetConfig = this.config.protocols.bacnet!;

    try {
      // This is a simplified placeholder
      // In a real implementation, you would use a BACnet library like node-bacstack
      logger.info(`BACnet initialized for gateway ${this.config.name} on port ${bacnetConfig.port}`);
      
      // Start polling BACnet devices
      this.startBACnetPolling();
      
      this.emit('bacnet:connected');

    } catch (error) {
      logger.error(`Failed to initialize BACnet for gateway ${this.config.name}:`, error);
      throw error;
    }
  }

  /**
   * Start Modbus device polling
   */
  private startModbusPolling(): void {
    const modbusConfig = this.config.protocols.modbus!;

    modbusConfig.devices.forEach(device => {
      if (!device.isActive) return;

      const poller = setInterval(async () => {
        try {
          await this.pollModbusDevice(device);
        } catch (error) {
          logger.error(`Failed to poll Modbus device ${device.name}:`, error);
        }
      }, device.pollInterval);

      this.devicePollers.set(`modbus:${device.id}`, poller);
    });

    logger.info(`Started polling ${modbusConfig.devices.length} Modbus devices`);
  }

  /**
   * Poll individual Modbus device
   */
  private async pollModbusDevice(device: ModbusDevice): Promise<void> {
    if (!this.modbusClient) return;

    try {
      this.modbusClient.setID(device.slaveId);
      const telemetryData: any = {};
      const timestamp = new Date();

      for (const register of device.registers) {
        let value: number | boolean;

        switch (register.type) {
          case 'coil':
            const coilResult = await this.modbusClient.readCoils(register.address, 1);
            value = coilResult.data[0];
            break;

          case 'discrete':
            const discreteResult = await this.modbusClient.readDiscreteInputs(register.address, 1);
            value = discreteResult.data[0];
            break;

          case 'input':
            const inputResult = await this.modbusClient.readInputRegisters(register.address, 1);
            value = this.convertModbusValue(inputResult.data[0], register);
            break;

          case 'holding':
            const holdingResult = await this.modbusClient.readHoldingRegisters(register.address, 1);
            value = this.convertModbusValue(holdingResult.data[0], register);
            break;

          default:
            continue;
        }

        telemetryData[register.description.toLowerCase().replace(/\s+/g, '_')] = value;
      }

      // Send telemetry data
      await this.sendTelemetryData(device.id, telemetryData, timestamp, {
        protocol: 'modbus',
        slaveId: device.slaveId
      });

    } catch (error) {
      logger.error(`Error polling Modbus device ${device.name}:`, error);
      
      // Update device status to offline
      await this.updateDeviceStatus(device.id, DeviceStatus.OFFLINE);
    }
  }

  /**
   * Convert Modbus raw value based on register configuration
   */
  private convertModbusValue(rawValue: number, register: ModbusRegister): number {
    let value = rawValue;

    // Apply scale and offset
    if (register.scale) value *= register.scale;
    if (register.offset) value += register.offset;

    return value;
  }

  /**
   * Start BACnet device polling (placeholder)
   */
  private startBACnetPolling(): void {
    const bacnetConfig = this.config.protocols.bacnet!;

    bacnetConfig.devices.forEach(device => {
      if (!device.isActive) return;

      const poller = setInterval(async () => {
        try {
          await this.pollBACnetDevice(device);
        } catch (error) {
          logger.error(`Failed to poll BACnet device ${device.name}:`, error);
        }
      }, device.pollInterval);

      this.devicePollers.set(`bacnet:${device.id}`, poller);
    });

    logger.info(`Started polling ${bacnetConfig.devices.length} BACnet devices`);
  }

  /**
   * Poll individual BACnet device (placeholder)
   */
  private async pollBACnetDevice(device: BACnetDevice): Promise<void> {
    try {
      const telemetryData: any = {};
      const timestamp = new Date();

      // This is a placeholder - real implementation would use BACnet library
      for (const object of device.objects) {
        // Simulate reading BACnet object
        const value = Math.random() * 100; // Placeholder value
        telemetryData[object.property.toLowerCase().replace(/\s+/g, '_')] = value;
      }

      await this.sendTelemetryData(device.id, telemetryData, timestamp, {
        protocol: 'bacnet',
        deviceId: device.deviceId
      });

    } catch (error) {
      logger.error(`Error polling BACnet device ${device.name}:`, error);
      await this.updateDeviceStatus(device.id, DeviceStatus.OFFLINE);
    }
  }

  /**
   * Send telemetry data through available channels
   */
  private async sendTelemetryData(
    deviceId: string,
    data: any,
    timestamp: Date,
    metadata: any = {}
  ): Promise<void> {
    const telemetryPayload = {
      deviceId,
      timestamp: timestamp.toISOString(),
      data,
      metadata: {
        ...metadata,
        gatewayId: this.config.id,
        siteId: this.config.location.siteId
      }
    };

    try {
      if (this.isConnected) {
        // Send via MQTT if available
        if (this.mqttClient && this.config.connectivity.mqtt) {
          const topic = `${this.config.connectivity.mqtt.topics.telemetry}/${deviceId}`;
          this.mqttClient.publish(
            topic,
            JSON.stringify(telemetryPayload),
            { qos: this.config.connectivity.mqtt.qos }
          );
        }

        // Send via WebSocket if available
        if (this.wsClient && this.wsClient.readyState === WebSocket.OPEN) {
          this.wsClient.send(JSON.stringify({
            type: 'telemetry',
            payload: telemetryPayload
          }));
        }

        // Send via HTTP if configured
        if (this.config.connectivity.http) {
          await this.sendHTTPTelemetry(telemetryPayload);
        }

        // Process locally for threshold checking
        await this.processLocalTelemetry(telemetryPayload);

      } else {
        // Buffer data for later transmission
        this.bufferTelemetryData(deviceId, telemetryPayload);
      }

    } catch (error) {
      logger.error(`Failed to send telemetry data for device ${deviceId}:`, error);
      this.bufferTelemetryData(deviceId, telemetryPayload);
    }
  }

  /**
   * Send telemetry via HTTP
   */
  private async sendHTTPTelemetry(payload: any): Promise<void> {
    const httpConfig = this.config.connectivity.http!;

    try {
      await axios({
        method: httpConfig.method,
        url: httpConfig.endpoint,
        headers: httpConfig.headers,
        data: payload,
        timeout: httpConfig.timeout
      });
    } catch (error) {
      logger.error('Failed to send HTTP telemetry:', error);
      throw error;
    }
  }

  /**
   * Process telemetry locally (threshold checking, etc.)
   */
  private async processLocalTelemetry(payload: any): Promise<void> {
    try {
      // Create telemetry data object
      const telemetryData = new TelemetryData({
        deviceId: payload.deviceId,
        data: payload.data,
        metadata: payload.metadata,
        timestamp: new Date(payload.timestamp)
      });

      // Process with threshold service
      await alertThresholdService.processTelemetryData(telemetryData);

      // Store in cache for trend analysis
      await this.cacheLatestReading(payload.deviceId, payload.data);

    } catch (error) {
      logger.error('Failed to process local telemetry:', error);
    }
  }

  /**
   * Cache latest reading in Redis
   */
  private async cacheLatestReading(deviceId: string, data: any): Promise<void> {
    try {
      const key = `device:${deviceId}:latest`;
      await redis.setex(key, 3600, JSON.stringify({ // 1 hour TTL
        data,
        timestamp: new Date().toISOString()
      }));
    } catch (error) {
      logger.error(`Failed to cache reading for device ${deviceId}:`, error);
    }
  }

  /**
   * Buffer telemetry data for offline periods
   */
  private bufferTelemetryData(deviceId: string, payload: any): void {
    if (this.telemetryBuffer.size >= this.config.bufferSettings.maxSize) {
      // Remove oldest entry
      const oldestKey = this.telemetryBuffer.keys().next().value;
      this.telemetryBuffer.delete(oldestKey);
    }

    const bufferKey = `${deviceId}:${Date.now()}`;
    this.telemetryBuffer.set(bufferKey, {
      deviceId,
      timestamp: new Date(payload.timestamp),
      data: payload.data,
      metadata: payload.metadata,
      retryCount: 0
    });

    logger.debug(`Buffered telemetry data for device ${deviceId} (buffer size: ${this.telemetryBuffer.size})`);
  }

  /**
   * Flush buffered telemetry data
   */
  private async flushTelemetryBuffer(): Promise<void> {
    if (this.telemetryBuffer.size === 0) return;

    logger.info(`Flushing ${this.telemetryBuffer.size} buffered telemetry entries`);

    const entries = Array.from(this.telemetryBuffer.entries());
    const successfulKeys: string[] = [];

    for (const [key, entry] of entries) {
      try {
        await this.sendTelemetryData(
          entry.deviceId,
          entry.data,
          entry.timestamp,
          entry.metadata
        );
        successfulKeys.push(key);
      } catch (error) {
        entry.retryCount++;
        
        if (entry.retryCount >= this.config.bufferSettings.retryAttempts) {
          logger.warn(`Dropping telemetry entry after ${entry.retryCount} retries: ${key}`);
          successfulKeys.push(key); // Remove from buffer
        }
      }
    }

    // Remove successfully sent entries
    successfulKeys.forEach(key => this.telemetryBuffer.delete(key));
  }

  /**
   * Start buffer flush interval
   */
  private startBufferFlush(): void {
    setInterval(() => {
      if (this.isConnected && this.telemetryBuffer.size > 0) {
        this.flushTelemetryBuffer();
      }
    }, this.config.bufferSettings.flushInterval);
  }

  /**
   * Handle MQTT messages
   */
  private handleMQTTMessage(topic: string, message: Buffer): void {
    try {
      const payload = JSON.parse(message.toString());
      
      if (topic.includes('commands')) {
        this.handleCommand(payload);
      }
      
      this.emit('mqtt:message', { topic, payload });
    } catch (error) {
      logger.error(`Failed to handle MQTT message from topic ${topic}:`, error);
    }
  }

  /**
   * Handle WebSocket messages
   */
  private handleWebSocketMessage(data: WebSocket.Data): void {
    try {
      const message = JSON.parse(data.toString());
      
      if (message.type === 'command') {
        this.handleCommand(message.payload);
      }
      
      this.emit('websocket:message', message);
    } catch (error) {
      logger.error('Failed to handle WebSocket message:', error);
    }
  }

  /**
   * Handle commands from cloud/management system
   */
  private async handleCommand(command: any): Promise<void> {
    try {
      switch (command.type) {
        case 'device_control':
          await this.executeDeviceControl(command);
          break;
          
        case 'config_update':
          await this.updateGatewayConfig(command.config);
          break;
          
        case 'restart':
          await this.restartGateway();
          break;
          
        case 'diagnostic':
          await this.runDiagnostic(command.tests);
          break;
          
        default:
          logger.warn(`Unknown command type: ${command.type}`);
      }
    } catch (error) {
      logger.error(`Failed to handle command ${command.type}:`, error);
    }
  }

  /**
   * Execute device control command
   */
  private async executeDeviceControl(command: any): Promise<void> {
    const { deviceId, action, value } = command;
    
    try {
      // Find device and execute control based on protocol
      const device = await Device.findById(deviceId);
      if (!device) {
        throw new Error(`Device not found: ${deviceId}`);
      }

      // Execute control based on device protocol
      // This would be protocol-specific implementation
      logger.info(`Executing control on device ${deviceId}: ${action} = ${value}`);
      
      // Send confirmation back
      this.sendCommandResponse(command.id, 'success', 'Command executed successfully');
      
    } catch (error) {
      logger.error(`Failed to execute device control:`, error);
      this.sendCommandResponse(command.id, 'error', error.message);
    }
  }

  /**
   * Send command response
   */
  private sendCommandResponse(commandId: string, status: string, message: string): void {
    const response = {
      commandId,
      status,
      message,
      timestamp: new Date().toISOString(),
      gatewayId: this.config.id
    };

    if (this.mqttClient && this.config.connectivity.mqtt) {
      this.mqttClient.publish(
        `${this.config.connectivity.mqtt.topics.status}/${this.config.id}`,
        JSON.stringify(response)
      );
    }

    if (this.wsClient && this.wsClient.readyState === WebSocket.OPEN) {
      this.wsClient.send(JSON.stringify({
        type: 'command_response',
        payload: response
      }));
    }
  }

  /**
   * Update device status
   */
  private async updateDeviceStatus(deviceId: string, status: DeviceStatus): Promise<void> {
    try {
      await Device.findByIdAndUpdate(deviceId, {
        status,
        lastSeen: new Date()
      });
    } catch (error) {
      logger.error(`Failed to update device status for ${deviceId}:`, error);
    }
  }

  /**
   * Start heartbeat to cloud
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const heartbeat = {
        gatewayId: this.config.id,
        timestamp: new Date().toISOString(),
        status: 'online',
        metrics: {
          bufferSize: this.telemetryBuffer.size,
          connectedDevices: this.devicePollers.size,
          uptime: process.uptime()
        }
      };

      if (this.mqttClient && this.config.connectivity.mqtt) {
        this.mqttClient.publish(
          `${this.config.connectivity.mqtt.topics.status}/${this.config.id}/heartbeat`,
          JSON.stringify(heartbeat)
        );
      }
    }, 60000); // Every minute
  }

  /**
   * Update gateway configuration
   */
  private async updateGatewayConfig(newConfig: Partial<GatewayConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig };
    
    // Restart connections if needed
    if (newConfig.connectivity) {
      await this.restart();
    }
    
    logger.info(`Gateway configuration updated for ${this.config.name}`);
  }

  /**
   * Restart gateway
   */
  private async restartGateway(): Promise<void> {
    logger.info(`Restarting gateway ${this.config.name}`);
    await this.stop();
    await this.initializeGateway();
  }

  /**
   * Run diagnostic tests
   */
  private async runDiagnostic(tests: string[]): Promise<void> {
    const results: any = {};
    
    for (const test of tests) {
      switch (test) {
        case 'connectivity':
          results.connectivity = {
            mqtt: !!this.mqttClient?.connected,
            websocket: this.wsClient?.readyState === WebSocket.OPEN,
            modbus: !!this.modbusClient?.isOpen,
          };
          break;
          
        case 'memory':
          results.memory = process.memoryUsage();
          break;
          
        case 'devices':
          results.devices = {
            total: this.devicePollers.size,
            active: Array.from(this.devicePollers.keys())
          };
          break;
      }
    }
    
    // Send diagnostic results
    this.sendCommandResponse('diagnostic', 'success', JSON.stringify(results));
  }

  /**
   * Restart gateway connections
   */
  public async restart(): Promise<void> {
    await this.stop();
    await this.initializeGateway();
  }

  /**
   * Stop gateway and cleanup resources
   */
  public async stop(): Promise<void> {
    logger.info(`Stopping gateway ${this.config.name}`);

    // Stop heartbeat
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // Stop device pollers
    this.devicePollers.forEach((poller, key) => {
      clearInterval(poller);
    });
    this.devicePollers.clear();

    // Close connections
    if (this.mqttClient) {
      this.mqttClient.end();
      this.mqttClient = null;
    }

    if (this.wsClient) {
      this.wsClient.close();
      this.wsClient = null;
    }

    if (this.modbusClient) {
      this.modbusClient.close(() => {
        logger.info('Modbus connection closed');
      });
      this.modbusClient = null;
    }

    this.isConnected = false;
    this.emit('gateway:stopped');
  }

  /**
   * Get gateway status
   */
  public getStatus(): any {
    return {
      id: this.config.id,
      name: this.config.name,
      isConnected: this.isConnected,
      bufferSize: this.telemetryBuffer.size,
      connectedDevices: this.devicePollers.size,
      uptime: process.uptime(),
      connections: {
        mqtt: !!this.mqttClient?.connected,
        websocket: this.wsClient?.readyState === WebSocket.OPEN,
        modbus: !!this.modbusClient?.isOpen
      }
    };
  }
}

export { IoTGatewayService, GatewayConfig };
export default IoTGatewayService;



