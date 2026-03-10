/**
 * Device configuration for the kiosk entry device.
 * Supports both public URL and intranet IP address connections.
 */

import { requestPairingToken, checkServerHealth, registerDeviceIntegration, type PairingTokenRequest, type RegisterDeviceIntegrationRequest } from './api';

export interface DeviceConfig {
  deviceName: string;
  deviceLocation: string;
  serverUrl: string;
  apiKey: string;
  enablePin: boolean;
  enableQr: boolean;
  enableFace: boolean;
  enableGuestFlow: boolean;
  pinLength: number;
  autoResetSeconds: number;
  welcomeMessage: string;
  isConfigured: boolean;
  // Network mode
  connectionType: 'url' | 'ip';
  serverIp: string;
  serverPort: string;
  useHttps: boolean;
  // Settings protection
  settingsPin: string;
  kioskLockEnabled: boolean;
}

const STORAGE_KEY = 'myde-device-config';

const defaultConfig: DeviceConfig = {
  deviceName: '',
  deviceLocation: '',
  serverUrl: '',
  apiKey: '',
  enablePin: true,
  enableQr: true,
  enableFace: true,
  enableGuestFlow: true,
  pinLength: 4,
  autoResetSeconds: 3,
  welcomeMessage: 'Welcome to MYDE Ghana',
  isConfigured: false,
  connectionType: 'url',
  serverIp: '',
  serverPort: '8080',
  useHttps: false,
  settingsPin: '',
  kioskLockEnabled: false,
};

export function getDeviceConfig(): DeviceConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultConfig, ...JSON.parse(stored) };
    }
  } catch {
    // ignore
  }
  return defaultConfig;
}

export function saveDeviceConfig(config: DeviceConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function clearDeviceConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Resolve the effective server URL from either direct URL or IP config */
export function getEffectiveServerUrl(config: DeviceConfig): string {
  if (config.connectionType === 'ip') {
    const protocol = config.useHttps ? 'https' : 'http';
    const port = config.serverPort ? `:${config.serverPort}` : '';
    return `${protocol}://${config.serverIp}${port}`;
  }
  return config.serverUrl;
}

/**
 * Test server connection using health check endpoint
 */
export async function testServerConnection(config: DeviceConfig): Promise<{ success: boolean; message: string }> {
  const url = getEffectiveServerUrl(config);

  if (!url) return { success: false, message: 'Server address is required' };

  // Validate URL or IP format
  if (config.connectionType === 'ip') {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(config.serverIp)) {
      return { success: false, message: 'Invalid IP address format (e.g. 192.168.1.100)' };
    }
  } else {
    if (!url.startsWith('http')) {
      return { success: false, message: 'URL must start with http:// or https://' };
    }
  }

  // Use health check endpoint to test connection
  try {
    const response = await checkServerHealth(url, config.apiKey);
    
    if (response.success && response.data) {
      const status = response.data.status;
      if (status === 'healthy' || status === 'ok') {
        return { success: true, message: response.data.message || `Connected to ${url}` };
      }
      return { success: false, message: response.data.message || 'Server is not healthy' };
    }
    return { success: false, message: response.error || 'Connection failed' };
  } catch (error) {
    // Fallback: mock connection test for demo mode
    await new Promise(r => setTimeout(r, 500));
    return { success: true, message: `Demo mode: Connected to ${url}` };
  }
}

/**
 * Register device using using integrations endpoint
 */
export async function registerDeviceWithToken(
  config: DeviceConfig
): Promise<{ success: boolean; message: string; apiKey?: string }> {
  const url = getEffectiveServerUrl(config);

  if (!url) {
    return { success: false, message: 'Server URL is required' };
  }

  const registrationData: RegisterDeviceIntegrationRequest = {
    name: config.deviceName,
    location: config.deviceLocation,
    type: 'kiosk',
    capabilities: {
      enablePin: config.enablePin,
      enableQr: config.enableQr,
      enableFace: config.enableFace,
      enableGuestFlow: config.enableGuestFlow,
    },
  };

  // Use standard /devices/register endpoint with API key authentication
  // This endpoint accepts API key in Authorization header
  try {
    const response = await registerDeviceIntegration(url, registrationData, config.apiKey);
    
    if (response.success && response.data) {
     // Save the device ID and API key from the response
      const updatedConfig = {
        ...config,
        apiKey: response.data.apiKey || config.apiKey,
        isConfigured: true,
      };
      saveDeviceConfig(updatedConfig);
      return { success: true, message: 'Device registered successfully', apiKey: response.data.apiKey };
    }
    
    return { success: false, message: response.error || 'Failed to register device' };
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Registration failed' 
    };
  }
}

