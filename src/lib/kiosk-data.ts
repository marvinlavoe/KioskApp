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

export const accessPoints: AccessPoint[] = [
  {
    id: 'ap1',
    name: 'Main Lobby Kiosk',
    location: 'Ground Floor, Main Entrance',
    type: 'kiosk',
    status: 'online',
    enableQr: true,
    enableFace: true,
    enablePin: true,
    enableGuestFlow: true,
    autoResetSeconds: 3,
    pinLength: 4,
    showClock: true,
    welcomeMessage: 'Welcome to MYDE Ghana',
    lastHeartbeat: '2026-02-08T14:55:00',
    createdAt: '2025-12-01',
  },
  {
    id: 'ap2',
    name: 'Parking Gate A',
    location: 'Basement Level 1',
    type: 'gate',
    status: 'online',
    enableQr: true,
    enableFace: false,
    enablePin: true,
    enableGuestFlow: false,
    autoResetSeconds: 5,
    pinLength: 4,
    showClock: false,
    welcomeMessage: 'MYDE Ghana — Parking Access',
    lastHeartbeat: '2026-02-08T14:54:00',
    createdAt: '2025-12-15',
  },
  {
    id: 'ap3',
    name: 'Side Entrance Turnstile',
    location: 'East Wing, Side Door',
    type: 'turnstile',
    status: 'maintenance',
    enableQr: true,
    enableFace: true,
    enablePin: false,
    enableGuestFlow: false,
    autoResetSeconds: 3,
    pinLength: 4,
    showClock: true,
    welcomeMessage: 'Welcome to MYDE Ghana',
    lastHeartbeat: '2026-02-08T10:00:00',
    createdAt: '2026-01-10',
  },
  {
    id: 'ap4',
    name: 'Executive Floor Kiosk',
    location: '5th Floor, Executive Suite',
    type: 'kiosk',
    status: 'online',
    enableQr: true,
    enableFace: true,
    enablePin: true,
    enableGuestFlow: true,
    autoResetSeconds: 3,
    pinLength: 6,
    showClock: true,
    welcomeMessage: 'Welcome, Executive Floor',
    lastHeartbeat: '2026-02-08T14:56:00',
    createdAt: '2026-01-20',
  },
];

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
