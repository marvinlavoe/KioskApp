/**
 * Device configuration for the kiosk entry device.
 * Stores server connection settings and device identity in localStorage.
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

export async function testServerConnection(url: string, apiKey: string): Promise<{ success: boolean; message: string }> {
  // Mock — in production this would ping the admin server's health endpoint
  await new Promise(r => setTimeout(r, 1500));
  if (!url || !url.startsWith('http')) {
    return { success: false, message: 'Invalid server URL' };
  }
  if (!apiKey || apiKey.length < 8) {
    return { success: false, message: 'API key must be at least 8 characters' };
  }
  return { success: true, message: `Connected to ${url}` };
}
