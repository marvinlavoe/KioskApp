/**
 * Device configuration for the kiosk entry device.
 * Supports both public URL and intranet IP address connections.
 */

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

export async function testServerConnection(config: DeviceConfig): Promise<{ success: boolean; message: string }> {
  const url = getEffectiveServerUrl(config);
  const apiKey = config.apiKey;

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

  if (!apiKey || apiKey.length < 8) {
    return { success: false, message: 'API key must be at least 8 characters' };
  }

  // Mock connection test — in production, ping the server health endpoint
  await new Promise(r => setTimeout(r, 1500));
  return { success: true, message: `Connected to ${url}` };
}
