/**
 * Device configuration for the kiosk entry device.
 * Supports both public URL and intranet IP address connections.
 */



import { checkServerHealth, registerDeviceIntegration, type RegisterDeviceIntegrationRequest } from './api';



export interface DeviceConfig {
  deviceId: string;
  deviceName: string;
  deviceLocation: string;
  serverUrl: string;
  apiKey: string;
  pairingToken: string;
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

/** When true, skip device setup and open guest sign-in directly (local dev). */
export function isSetupBypassEnabled(): boolean {
  return import.meta.env.VITE_SKIP_DEVICE_SETUP === 'true';
}

/**
 * Apply minimal kiosk config so the app can run without completing device setup.
 */
export function ensureDevKioskConfig(): DeviceConfig {
  const config = getDeviceConfig();
  if (config.isConfigured) return config;

  const devConfig: DeviceConfig = {
    ...config,
    deviceName: config.deviceName || 'Dev Kiosk',
    deviceLocation: config.deviceLocation || 'Development',
    serverUrl:
      config.serverUrl ||
      import.meta.env.VITE_API_BASE_URL ||
      'https://myde-erp-bknd.leanicontechnology.org/',
    isConfigured: true,
    enableGuestFlow: true,
    kioskLockEnabled: false,
  };
  saveDeviceConfig(devConfig);
  return devConfig;
}

/**
 * Generate a unique device ID
 */
function generateDeviceId(): string {
  return `kiosk-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get or create device ID from storage
 */
function getOrCreateDeviceId(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const config = JSON.parse(stored);
      if (config.deviceId) {
        return config.deviceId;
      }
    }
  } catch {
    // ignore
  }
  return generateDeviceId();
}

const defaultConfig: DeviceConfig = {
  deviceId: getOrCreateDeviceId(),
  deviceName: '',
  deviceLocation: '',
  serverUrl: '',
  apiKey: '',
  pairingToken: '',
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
        // Use API key as pairing token for registration
        const pairingToken = config.apiKey;
        const updatedConfig = {
          ...config,
          pairingToken: pairingToken,
        };
        saveDeviceConfig(updatedConfig);
        return { success: true, message: response.data.message || `Connected to ${url}` };
      }
      return { success: false, message: response.data.message || 'Server is not healthy' };
    }
    return { success: false, message: response.error || 'Connection failed' };
  } catch (error) {
    return { success: false, message: 'Cannot connect to server' };
  }
}

/**
 * Register device using integrations endpoint
 * POST directly to /api/hr/attendance/integrations/devices/register
 * Uses the pairing token that was fetched during test connection
 */
export async function registerDeviceWithToken(
  config: DeviceConfig
): Promise<{ success: boolean; message: string; apiKey?: string }> {
  const url = getEffectiveServerUrl(config);

  if (!url) {
    return { success: false, message: 'Server URL is required' };
  }

  // Use the pairing token from config (fetched during test connection)
  const pairingToken = config.pairingToken;
  
  if (!pairingToken) {
    return { success: false, message: 'Pairing token not found. Please test connection first.' };
  }

  // Register directly with all required fields
  const registrationData: RegisterDeviceIntegrationRequest = {
    pairingToken: pairingToken,
    clientDeviceType: 'web-kiosk',
    deviceId: config.deviceId,
    deviceName: config.deviceName,
    deviceLocation: config.deviceLocation,
    capabilities: {
      enablePin: config.enablePin,
      enableQr: config.enableQr,
      enableFace: config.enableFace,
      enableGuestFlow: config.enableGuestFlow,
    },
  };

  try {
    const response = await registerDeviceIntegration(url, registrationData, config.apiKey);
    
	    if (response.success && response.data) {
	       // Save the device ID and API key from the response
	      // Backend uses a kiosk token for authenticated integrations calls (sent as Bearer token).
	      // Prefer `deviceKey` when present; fall back to `apiKey`.
	      const issuedToken = response.data.deviceKey || response.data.apiKey;
	      const updatedConfig = {
	        ...config,
	        apiKey: issuedToken || config.apiKey,
	        isConfigured: true,
	      };
	      saveDeviceConfig(updatedConfig);
	      return { success: true, message: 'Device registered successfully', apiKey: issuedToken };
	    }
    
    return { success: false, message: response.error || 'Failed to register device' };
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Registration failed' 
    };
  }
}
