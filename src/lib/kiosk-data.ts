export interface AccessPoint {
  id: string;
  name: string;
  location: string;
  type: 'kiosk' | 'turnstile' | 'gate' | 'biometric-terminal' | 'desktop-client' | 'mobile-reader';
  status: 'online' | 'offline' | 'maintenance';
  enableQr: boolean;
  enableFace: boolean;
  enablePin: boolean;
  enableGuestFlow: boolean;
  autoResetSeconds: number;
  pinLength: number;
  showClock: boolean;
  welcomeMessage: string;
  lastHeartbeat: string;
  createdAt: string;
}

export function getAccessPointTypeLabel(type: AccessPoint['type']): string {
  switch (type) {
    case 'kiosk': return 'Kiosk';
    case 'turnstile': return 'Turnstile';
    case 'gate': return 'Gate';
    case 'biometric-terminal': return 'Biometric Terminal';
    case 'desktop-client': return 'Desktop Client';
    case 'mobile-reader': return 'Mobile Reader';
  }
}

export function getStatusColor(status: AccessPoint['status']): string {
  switch (status) {
    case 'online': return 'text-success bg-success/10';
    case 'offline': return 'text-destructive bg-destructive/10';
    case 'maintenance': return 'text-warning bg-warning/10';
  }
}
