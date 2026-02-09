/**
 * ZKTeco Device SDK Integration
 * 
 * Provides types, utilities, and a mock SDK client for integrating
 * ZKTeco biometric terminals (e.g., ZK-F22, ZK-MB460, SpeedFace-V5L)
 * with the MYDE Ghana attendance system.
 * 
 * In production, this would communicate with a backend service
 * that bridges the ZKTeco PULL SDK / Push Protocol via REST API.
 */

// ── Device Models ──

export type ZKDeviceModel =
  | 'ZK-F22'
  | 'ZK-MB460'
  | 'SpeedFace-V5L'
  | 'SpeedFace-H5'
  | 'ProFace-X'
  | 'ZK-UA860'
  | 'inBio-160'
  | 'Custom';

export type ZKConnectionMode = 'tcp' | 'udp' | 'usb' | 'cloud';
export type ZKSyncStatus = 'idle' | 'syncing' | 'success' | 'error';
export type ZKVerifyMode = 'fingerprint' | 'face' | 'card' | 'pin' | 'multi-factor';

export interface ZKDeviceConfig {
  id: string;
  accessPointId: string; // Links to AccessPoint
  model: ZKDeviceModel;
  serialNumber: string;
  firmwareVersion: string;
  ipAddress: string;
  port: number;
  connectionMode: ZKConnectionMode;
  commKey: string; // Communication key (encrypted in prod)
  syncIntervalMinutes: number;
  verifyModes: ZKVerifyMode[];
  timezone: string;
  pushServerUrl?: string;
  lastSyncAt: string | null;
  lastSyncStatus: ZKSyncStatus;
  totalUsers: number;
  totalFingerprints: number;
  totalFaces: number;
  totalTransactions: number;
  isConnected: boolean;
  registeredAt: string;
}

// ── Attendance Record from Device ──

export interface ZKAttendanceRecord {
  id: string;
  deviceId: string;
  employeeDeviceId: string; // Employee ID on the device
  employeeId?: string; // Mapped MYDE employee ID
  employeeName?: string;
  timestamp: string;
  verifyMode: ZKVerifyMode;
  inOutStatus: 'check-in' | 'check-out' | 'break-out' | 'break-in' | 'overtime-in' | 'overtime-out';
  workCode: number;
  synced: boolean;
  syncedAt?: string;
}

// ── Sync Log ──

export interface ZKSyncLog {
  id: string;
  deviceId: string;
  deviceName: string;
  startedAt: string;
  completedAt?: string;
  status: ZKSyncStatus;
  recordsFetched: number;
  recordsProcessed: number;
  recordsFailed: number;
  errorMessage?: string;
}

// ── Employee-Device Mapping ──

export interface ZKEmployeeMapping {
  mydeEmployeeId: string;
  deviceEmployeeId: string;
  deviceId: string;
  enrolledFingerprints: number;
  enrolledFaces: number;
  hasCard: boolean;
  hasPin: boolean;
  lastVerifiedAt?: string;
}

// ── Mock Data ──

export const zkDevices: ZKDeviceConfig[] = [
  {
    id: 'zk-001',
    accessPointId: 'ap1',
    model: 'SpeedFace-V5L',
    serialNumber: 'BVSK234500012',
    firmwareVersion: 'Ver 1.2.3',
    ipAddress: '192.168.1.201',
    port: 4370,
    connectionMode: 'tcp',
    commKey: '••••••',
    syncIntervalMinutes: 5,
    verifyModes: ['face', 'fingerprint', 'pin'],
    timezone: 'Africa/Accra',
    lastSyncAt: '2026-02-08T14:50:00',
    lastSyncStatus: 'success',
    totalUsers: 45,
    totalFingerprints: 82,
    totalFaces: 40,
    totalTransactions: 1240,
    isConnected: true,
    registeredAt: '2025-12-01',
  },
  {
    id: 'zk-002',
    accessPointId: 'ap4',
    model: 'ZK-MB460',
    serialNumber: 'CQBK190800034',
    firmwareVersion: 'Ver 2.0.1',
    ipAddress: '192.168.1.205',
    port: 4370,
    connectionMode: 'tcp',
    commKey: '••••••',
    syncIntervalMinutes: 10,
    verifyModes: ['fingerprint', 'card'],
    timezone: 'Africa/Accra',
    lastSyncAt: '2026-02-08T14:30:00',
    lastSyncStatus: 'success',
    totalUsers: 28,
    totalFingerprints: 56,
    totalFaces: 0,
    totalTransactions: 890,
    isConnected: true,
    registeredAt: '2026-01-15',
  },
  {
    id: 'zk-003',
    accessPointId: '',
    model: 'ZK-F22',
    serialNumber: 'AXRK221000078',
    firmwareVersion: 'Ver 1.0.8',
    ipAddress: '192.168.1.210',
    port: 4370,
    connectionMode: 'tcp',
    commKey: '••••••',
    syncIntervalMinutes: 15,
    verifyModes: ['fingerprint'],
    timezone: 'Africa/Accra',
    lastSyncAt: '2026-02-08T10:00:00',
    lastSyncStatus: 'error',
    totalUsers: 15,
    totalFingerprints: 30,
    totalFaces: 0,
    totalTransactions: 320,
    isConnected: false,
    registeredAt: '2026-01-20',
  },
];

export const zkSyncLogs: ZKSyncLog[] = [
  {
    id: 'sl-1',
    deviceId: 'zk-001',
    deviceName: 'SpeedFace-V5L (Main Lobby)',
    startedAt: '2026-02-08T14:50:00',
    completedAt: '2026-02-08T14:50:12',
    status: 'success',
    recordsFetched: 24,
    recordsProcessed: 24,
    recordsFailed: 0,
  },
  {
    id: 'sl-2',
    deviceId: 'zk-002',
    deviceName: 'ZK-MB460 (Executive Floor)',
    startedAt: '2026-02-08T14:30:00',
    completedAt: '2026-02-08T14:30:08',
    status: 'success',
    recordsFetched: 12,
    recordsProcessed: 12,
    recordsFailed: 0,
  },
  {
    id: 'sl-3',
    deviceId: 'zk-003',
    deviceName: 'ZK-F22 (Side Entrance)',
    startedAt: '2026-02-08T10:00:00',
    completedAt: '2026-02-08T10:00:15',
    status: 'error',
    recordsFetched: 0,
    recordsProcessed: 0,
    recordsFailed: 0,
    errorMessage: 'Connection timed out: device unreachable at 192.168.1.210:4370',
  },
  {
    id: 'sl-4',
    deviceId: 'zk-001',
    deviceName: 'SpeedFace-V5L (Main Lobby)',
    startedAt: '2026-02-08T14:45:00',
    completedAt: '2026-02-08T14:45:09',
    status: 'success',
    recordsFetched: 8,
    recordsProcessed: 7,
    recordsFailed: 1,
    errorMessage: '1 record had unmapped employee ID (DEV-099)',
  },
];

export const zkRecentRecords: ZKAttendanceRecord[] = [
  { id: 'zr-1', deviceId: 'zk-001', employeeDeviceId: '001', employeeId: 'EMP001', employeeName: 'Sarah Johnson', timestamp: '2026-02-08T08:45:00', verifyMode: 'face', inOutStatus: 'check-in', workCode: 0, synced: true, syncedAt: '2026-02-08T08:50:00' },
  { id: 'zr-2', deviceId: 'zk-001', employeeDeviceId: '003', employeeId: 'EMP003', employeeName: 'Michael Chen', timestamp: '2026-02-08T08:52:00', verifyMode: 'fingerprint', inOutStatus: 'check-in', workCode: 0, synced: true, syncedAt: '2026-02-08T08:55:00' },
  { id: 'zr-3', deviceId: 'zk-002', employeeDeviceId: '005', employeeId: 'EMP005', employeeName: 'Lisa Park', timestamp: '2026-02-08T09:10:00', verifyMode: 'fingerprint', inOutStatus: 'check-in', workCode: 0, synced: true, syncedAt: '2026-02-08T09:15:00' },
  { id: 'zr-4', deviceId: 'zk-001', employeeDeviceId: '002', employeeId: 'EMP002', employeeName: 'James Wilson', timestamp: '2026-02-08T12:00:00', verifyMode: 'face', inOutStatus: 'break-out', workCode: 1, synced: true, syncedAt: '2026-02-08T12:05:00' },
  { id: 'zr-5', deviceId: 'zk-001', employeeDeviceId: '099', employeeName: undefined, timestamp: '2026-02-08T14:30:00', verifyMode: 'fingerprint', inOutStatus: 'check-in', workCode: 0, synced: false },
];

// ── Utility Functions ──

export function getDeviceModelLabel(model: ZKDeviceModel): string {
  const labels: Record<ZKDeviceModel, string> = {
    'ZK-F22': 'ZKTeco F22 (Fingerprint)',
    'ZK-MB460': 'ZKTeco MB460 (Multi-Bio)',
    'SpeedFace-V5L': 'SpeedFace V5L (Face + FP)',
    'SpeedFace-H5': 'SpeedFace H5 (Visible Light)',
    'ProFace-X': 'ProFace X (TDB Multi-Bio)',
    'ZK-UA860': 'ZKTeco UA860 (Palm)',
    'inBio-160': 'inBio 160 (Access Controller)',
    'Custom': 'Custom / Other ZKTeco',
  };
  return labels[model];
}

export function getVerifyModeLabel(mode: ZKVerifyMode): string {
  const labels: Record<ZKVerifyMode, string> = {
    fingerprint: 'Fingerprint',
    face: 'Facial Recognition',
    card: 'RFID Card',
    pin: 'PIN Code',
    'multi-factor': 'Multi-Factor',
  };
  return labels[mode];
}

export function getInOutLabel(status: ZKAttendanceRecord['inOutStatus']): string {
  const labels: Record<typeof status, string> = {
    'check-in': 'Check In',
    'check-out': 'Check Out',
    'break-out': 'Break Out',
    'break-in': 'Break In',
    'overtime-in': 'OT In',
    'overtime-out': 'OT Out',
  };
  return labels[status];
}

export function getConnectionModeLabel(mode: ZKConnectionMode): string {
  const labels: Record<ZKConnectionMode, string> = {
    tcp: 'TCP/IP',
    udp: 'UDP',
    usb: 'USB',
    cloud: 'Cloud (Push)',
  };
  return labels[mode];
}

// ── Mock Employee Mappings ──

export const zkEmployeeMappings: ZKEmployeeMapping[] = [
  { mydeEmployeeId: 'EMP001', deviceEmployeeId: '001', deviceId: 'zk-001', enrolledFingerprints: 2, enrolledFaces: 1, hasCard: false, hasPin: true, lastVerifiedAt: '2026-02-08T08:45:00' },
  { mydeEmployeeId: 'EMP002', deviceEmployeeId: '002', deviceId: 'zk-001', enrolledFingerprints: 2, enrolledFaces: 1, hasCard: false, hasPin: true, lastVerifiedAt: '2026-02-08T12:00:00' },
  { mydeEmployeeId: 'EMP003', deviceEmployeeId: '003', deviceId: 'zk-001', enrolledFingerprints: 2, enrolledFaces: 1, hasCard: true, hasPin: false, lastVerifiedAt: '2026-02-08T08:52:00' },
  { mydeEmployeeId: 'EMP004', deviceEmployeeId: '004', deviceId: 'zk-001', enrolledFingerprints: 1, enrolledFaces: 0, hasCard: false, hasPin: true },
  { mydeEmployeeId: 'EMP005', deviceEmployeeId: '005', deviceId: 'zk-002', enrolledFingerprints: 2, enrolledFaces: 0, hasCard: true, hasPin: false, lastVerifiedAt: '2026-02-08T09:10:00' },
  { mydeEmployeeId: 'EMP006', deviceEmployeeId: '006', deviceId: 'zk-002', enrolledFingerprints: 2, enrolledFaces: 0, hasCard: false, hasPin: true },
];

/**
 * Mock SDK client – simulates calling the ZKTeco PULL SDK via backend API.
 * In production, these would be Supabase Edge Functions or a Node.js service.
 */
export const zktecoClient = {
  async testConnection(ipAddress: string, port: number): Promise<{ success: boolean; message: string }> {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 1500));
    if (ipAddress === '192.168.1.210') {
      return { success: false, message: 'Connection timed out' };
    }
    return { success: true, message: `Connected to device at ${ipAddress}:${port}` };
  },

  async syncAttendance(deviceId: string): Promise<{ records: number; errors: number }> {
    await new Promise(r => setTimeout(r, 2000));
    const device = zkDevices.find(d => d.id === deviceId);
    if (!device?.isConnected) {
      throw new Error('Device is not connected');
    }
    return { records: Math.floor(Math.random() * 20) + 5, errors: 0 };
  },

  async getDeviceInfo(deviceId: string): Promise<{ users: number; fingerprints: number; faces: number; transactions: number }> {
    await new Promise(r => setTimeout(r, 800));
    const device = zkDevices.find(d => d.id === deviceId);
    if (!device) throw new Error('Device not found');
    return {
      users: device.totalUsers,
      fingerprints: device.totalFingerprints,
      faces: device.totalFaces,
      transactions: device.totalTransactions,
    };
  },
};
