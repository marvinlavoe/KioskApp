/**
 * API Service Component for Attendance Kiosk
 * 
 * Provides centralized API integration with:
 * - Environment variable based base URL configuration
 * - Typed fetch methods (GET, POST, PUT, DELETE)
 * - Authentication header handling
 * - Common endpoints for employees, attendance, devices, and guests
 */

import { SyncedEmployee } from './employee-store';
import { AccessPoint } from './kiosk-data';
import { createAuthHeaders } from './auth';

// Get API base URL from environment variables
// Fallback to empty string if not set (will need to be provided by device config)
const getBaseUrl = (): string => {
  return import.meta.env.VITE_API_BASE_URL || '';
};

// Default request options
interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ── Generic Fetch Helper ──

/**
 * Generic fetch wrapper with error handling and authentication
 */
async function fetchApi<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { params, ...fetchOptions } = options;
  
  // Build URL with query params
  let url = `${getBaseUrl()}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });

    // Try to parse JSON response
    let data: T | undefined;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data,
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

// ── HTTP Method Helpers ──

/**
 * GET request
 */
export async function apiGet<T = unknown>(
  endpoint: string,
  params?: Record<string, string>,
  headers?: Record<string, string>
): Promise<ApiResponse<T>> {
  return fetchApi<T>(endpoint, { method: 'GET', params, headers });
}

/**
 * POST request
 */
export async function apiPost<T = unknown>(
  endpoint: string,
  body?: unknown,
  headers?: Record<string, string>
): Promise<ApiResponse<T>> {
  return fetchApi<T>(endpoint, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
    headers,
  });
}

/**
 * PUT request
 */
export async function apiPut<T = unknown>(
  endpoint: string,
  body?: unknown,
  headers?: Record<string, string>
): Promise<ApiResponse<T>> {
  return fetchApi<T>(endpoint, {
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
    headers,
  });
}

/**
 * DELETE request
 */
export async function apiDelete<T = unknown>(
  endpoint: string,
  headers?: Record<string, string>
): Promise<ApiResponse<T>> {
  return fetchApi<T>(endpoint, { method: 'DELETE', headers });
}

export { createAuthHeaders } from './auth';

// ── Employee Endpoints ──

export interface EmployeeSyncResponse {
  employees: SyncedEmployee[];
  total: number;
  syncedAt: string;
}

/**
 * Sync employees from server
 */
export async function syncEmployees(
  apiKey: string,
  params?: { since?: string; department?: string }
): Promise<ApiResponse<EmployeeSyncResponse>> {
  return apiGet<EmployeeSyncResponse>(
    '/api/hr/attendance/integrations/devices/employees',
    params,
    createAuthHeaders(apiKey)
  );
}

/**
 * Validate employee by PIN
 */
export interface ValidatePinRequest {
  pin: string;
  deviceId: string;
}

export interface ValidatePinResponse {
  employee: SyncedEmployee;
  valid: boolean;
}

export async function validateEmployeePin(
  apiKey: string,
  data: ValidatePinRequest
): Promise<ApiResponse<ValidatePinResponse>> {
  return apiPost<ValidatePinResponse>('/api/hr/attendance/integrations/devices/validate-pin', data, createAuthHeaders(apiKey));
}

/**
 * Validate employee by QR code
 */
export interface ValidateQrRequest {
  qrCode: string;
  deviceId: string;
}

export interface ValidateQrResponse {
  employee: SyncedEmployee;
  valid: boolean;
}

export async function validateEmployeeQr(
  apiKey: string,
  data: ValidateQrRequest
): Promise<ApiResponse<ValidateQrResponse>> {
  return apiPost<ValidateQrResponse>('/api/hr/attendance/integrations/devices/validate-qr', data, createAuthHeaders(apiKey));
}

/**
 * Get employee by ID
 */
export async function getEmployee(
  apiKey: string,
  employeeId: string
): Promise<ApiResponse<SyncedEmployee>> {
  return apiGet<SyncedEmployee>(
    `/api/hr/attendance/integrations/employees/${employeeId}`,
    undefined,
    createAuthHeaders(apiKey)
  );
}

// ── Attendance Endpoints ──

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  duration?: string;
  status: 'present' | 'late' | 'half-day' | 'absent' | 'on-leave';
  deviceId: string;
  method: 'pin' | 'qr' | 'face' | 'guest';
  createdAt: string;
}

export interface CheckInRequest {
  employeeId: string;
  deviceId: string;
  method: 'pin' | 'qr' | 'face';
  location?: string;
}

export interface CheckOutRequest {
  attendanceId: string;
  deviceId: string;
  method: 'pin' | 'qr' | 'face';
}

export interface IntegrationCheckInRequest {
  id: string;
  type: 'employee-check-in' | 'employee-check-out' | 'guest-check-in' | 'guest-check-out';
  personName: string;
  personType: 'employee' | 'guest';
  method: 'qr' | 'face' | 'pin' | 'form';
  timestamp: string;
  // Device identifier for backend attribution
  deviceId?: string;
  // Employee fields
  employeeId?: string;
  pin?: string;
  // Guest fields
  guestRegistrationId?: string;
  guestCompany?: string;
  guestPhone?: string;
  guestPurpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  notes?: string;
  // Photo data for face recognition
  faceImageData?: string;
}

export async function postIntegrationCheckIn(
  serverUrl: string,
  apiKey: string,
  data: IntegrationCheckInRequest
): Promise<ApiResponse<unknown>> {
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url;
  if (data.personType === 'employee') {
    url = `${baseUrl}/api/hr/attendance/integrations/checkins/employees`;
  } else if (data.personType === 'guest') {
    url = `${baseUrl}/api/hr/attendance/integrations/checkins/guests`;
  } else {
    throw new Error(`Unknown personType: ${data.personType}`);
  }

  // Use proxy in development to avoid CORS issues
  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...createAuthHeaders(apiKey),
      },
      body: JSON.stringify(data),
    });

    const contentType = response.headers.get('content-type');
    let responseData: unknown = undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // ignore parse errors
      }
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return { success: true, data: responseData };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Check in employee
 */
export async function checkInEmployee(
  apiKey: string,
  data: CheckInRequest
): Promise<ApiResponse<AttendanceRecord>> {
  return apiPost<AttendanceRecord>('/api/hr/attendance/integrations/attendance/check-in', data, createAuthHeaders(apiKey));
}

/**
 * Check out employee
 */
export async function checkOutEmployee(
  apiKey: string,
  data: CheckOutRequest
): Promise<ApiResponse<AttendanceRecord>> {
  return apiPost<AttendanceRecord>('/api/hr/attendance/integrations/attendance/check-out', data, createAuthHeaders(apiKey));
}

/**
 * Get attendance records for an employee
 */
export async function getAttendanceHistory(
  apiKey: string,
  employeeId: string,
  params?: { startDate?: string; endDate?: string; page?: number; pageSize?: number }
): Promise<ApiResponse<PaginatedResponse<AttendanceRecord>>> {
  return apiGet<PaginatedResponse<AttendanceRecord>>(
    `/api/hr/attendance/integrations/attendance/employee/${employeeId}`,
    params as Record<string, string>,
    createAuthHeaders(apiKey)
  );
}

/**
 * Get today's attendance records
 */
export async function getTodayAttendance(
  apiKey: string,
  params?: { department?: string; status?: string }
): Promise<ApiResponse<AttendanceRecord[]>> {
  return apiGet<AttendanceRecord[]>('/api/hr/attendance/integrations/attendance/today', params as Record<string, string>, createAuthHeaders(apiKey));
}

// ── Device Endpoints ──

export interface DeviceHeartbeat {
  deviceId: string;
  status: 'online' | 'offline';
  timestamp: string;
  version: string;
  ipAddress?: string;
}

/**
 * Check server health status
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy' | 'ok';
  message?: string;
  timestamp?: string;
}

export async function checkServerHealth(
  serverUrl: string,
  apiKey?: string
): Promise<ApiResponse<HealthCheckResponse>> {
  // Ensure no double slashes in the path by removing trailing slash from serverUrl
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url = `${baseUrl}/api/hr/attendance/integrations/health`;
  
  // Use proxy in development to avoid CORS issues
  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }
  
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Add API key if provided
    if (apiKey) {
      Object.assign(headers, createAuthHeaders(apiKey));
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    const contentType = response.headers.get('content-type');
    let responseData: HealthCheckResponse | undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // JSON parse error, continue with undefined
      }
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return {
      success: true,
      data: responseData,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Request pairing token for device registration
 */
export interface PairingTokenRequest {
  deviceName: string;
  deviceLocation: string;
  type: AccessPoint['type'];
  capabilities: {
    enablePin: boolean;
    enableQr: boolean;
    enableFace: boolean;
    enableGuestFlow: boolean;
  };
}

export interface PairingTokenResponse {
  token: string;
}

export async function requestPairingToken(
  serverUrl: string,
  data: PairingTokenRequest,
  apiKey?: string
): Promise<ApiResponse<PairingTokenResponse>> {
  // Use serverUrl directly since it already contains the full URL
  // Don't use apiPost here as it would prepend the base URL again
  // Ensure no double slashes in the path by removing trailing slash from serverUrl
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url = `${baseUrl}/api/hr/attendance/devices/pairing-token`;
  
  // Add API key as query parameter if provided
  // if (apiKey) {
  //   url += `?api_key=${encodeURIComponent(apiKey)}`;
  // }
  
  // Use proxy in development to avoid CORS issues
  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }
  
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Add API key if provided
    if (apiKey) {
     Object.assign(headers, createAuthHeaders(apiKey));
    }
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const contentType = response.headers.get('content-type');
    let responseData: PairingTokenResponse | undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // JSON parse error, continue with undefined
      }
    }

    // Even if response.ok is false, if we got a response with data, consider it successful
    // Some servers return the token even with error status codes
    if (responseData && responseData.token) {
      return {
        success: true,
        data: responseData,
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return {
      success: true,
      data: responseData,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Send device heartbeat
 */
export async function sendHeartbeat(
  apiKey: string,
  data: DeviceHeartbeat
): Promise<ApiResponse<{ acknowledged: boolean }>> {
  return apiPost<{ acknowledged: boolean }>('/api/hr/attendance/integrations/devices/heartbeat', data, createAuthHeaders(apiKey));
}

/**
 * Register a new device using integrations endpoint
 */
export interface RegisterDeviceIntegrationRequest {
  pairingToken: string;
  clientDeviceType: string;
  deviceId: string;
  deviceName: string;
  deviceLocation: string;
  capabilities: {
    enablePin: boolean;
    enableQr: boolean;
    enableFace: boolean;
    enableGuestFlow: boolean;
  };
}

export interface RegisterDeviceIntegrationResponse {
  deviceId: string;
  apiKey: string;
  deviceKey: string;
  name: string;
  location: string;
  deviceName: string;
  deviceLocation: string;
  deviceType: string;
  provisioningMode: string;
}

export async function registerDeviceIntegration(
  serverUrl: string,
  data: RegisterDeviceIntegrationRequest,
  apiKey?: string
): Promise<ApiResponse<RegisterDeviceIntegrationResponse>> {
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url = `${baseUrl}/api/hr/attendance/integrations/devices/register`;
  
  // Use proxy in development to avoid CORS issues
  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }
  
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // For device registration, do NOT send the API key in Authorization header
    // The pairing token in the request body is used for authentication
    // Sending the API key as Bearer token causes "token_not_valid" error
    // because DRF tries to validate it as an access token
    
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const contentType = response.headers.get('content-type');
    let responseData: RegisterDeviceIntegrationResponse | undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // JSON parse error, continue with undefined
      }
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return {
      success: true,
      data: responseData,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Register a new device
 */
export interface RegisterDeviceRequest {
  name: string;
  location: string;
  type: AccessPoint['type'];
  capabilities: {
    enablePin: boolean;
    enableQr: boolean;
    enableFace: boolean;
    enableGuestFlow: boolean;
  };
}

export async function registerDevice(
  apiKey: string,
  data: RegisterDeviceRequest
): Promise<ApiResponse<{ deviceId: string }>> {
  return apiPost<{ deviceId: string }>('/api/hr/attendance/integrations/devices/register', data, createAuthHeaders(apiKey));
}

/**
 * Update device configuration
 */
export async function updateDeviceConfig(
  apiKey: string,
  deviceId: string,
  data: Partial<RegisterDeviceRequest>
): Promise<ApiResponse<{ success: boolean }>> {
  return apiPut<{ success: boolean }>(`/api/hr/attendance/integrations/devices/${deviceId}`, data, createAuthHeaders(apiKey));
}

// ── Guest Endpoints ──

export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  hostEmployeeId: string;
  hostEmployeeName: string;
  purpose: string;
  expectedCheckIn?: string;
  actualCheckIn?: string;
  checkOut?: string;
  badgeNumber?: string;
  status: 'expected' | 'checked-in' | 'checked-out' | 'cancelled';
  createdAt: string;
}

export interface RegisterGuestRequest {
  name: string;
  email?: string;
  phone?: string;
  hostEmployeeId: string;
  purpose: string;
  expectedCheckIn?: string;
}

/**
 * Register a new guest
 */
export async function registerGuest(
  apiKey: string,
  data: RegisterGuestRequest
): Promise<ApiResponse<Guest>> {
  return apiPost<Guest>('/api/hr/attendance/integrations/guests', data, createAuthHeaders(apiKey));
}

/**
 * Check in guest
 */
export async function checkInGuest(
  apiKey: string,
  guestId: string,
  deviceId: string
): Promise<ApiResponse<Guest>> {
  return apiPost<Guest>(`/api/hr/attendance/integrations/guests/${guestId}/check-in`, { deviceId }, createAuthHeaders(apiKey));
}

/**
 * Check out guest
 */
export async function checkOutGuest(
  apiKey: string,
  guestId: string,
  deviceId: string
): Promise<ApiResponse<Guest>> {
  return apiPost<Guest>(`/api/hr/attendance/integrations/guests/${guestId}/check-out`, { deviceId }, createAuthHeaders(apiKey));
}

/**
 * Register new guest and check them in using dedicated endpoint
 */
export interface GuestRegistrationCheckInRequest {
  id?: string;
  type: 'guest-check-in';
  personName: string;
  personType: 'guest';
  method: 'qr' | 'form' | 'manual';
  timestamp: string;
  deviceId?: string;
  guestCompany?: string;
  guestPhone?: string;
  guestPurpose?: string;
  hostEmployeeId?: string;
  hostEmployeeName?: string;
  guestRegistrationId?: string;
  notes?: string;
}

export async function registerAndCheckInGuest(
  serverUrl: string,
  apiKey: string,
  data: GuestRegistrationCheckInRequest
): Promise<ApiResponse<{ registrationId: string; guestId?: string }>> {
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url = `${baseUrl}/api/hr/attendance/integrations/checkins/guests`;
  
  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...createAuthHeaders(apiKey),
      },
      body: JSON.stringify(data),
    });

    const contentType = response.headers.get('content-type');
    let responseData: { registrationId: string; guestId?: string } | undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // ignore parse errors
      }
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return { success: true, data: responseData };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}


/**
 * Get guest by badge number
 */
export async function getGuestByBadge(
  apiKey: string,
  badgeNumber: string
): Promise<ApiResponse<Guest>> {
  return apiGet<Guest>(`/api/hr/attendance/integrations/guests/badge/${badgeNumber}`, undefined, createAuthHeaders(apiKey));
}

/**
 * Get guest by badge number (explicit serverUrl; works with device-config base URLs)
 */
export async function getGuestByBadgeFromServer(
  serverUrl: string,
  apiKey: string,
  badgeNumber: string
): Promise<ApiResponse<Guest>> {
  const baseUrl = serverUrl.replace(/\/$/, '');
  let url = `${baseUrl}/api/hr/attendance/integrations/guests/badge/${encodeURIComponent(badgeNumber)}`;

  if (import.meta.env.DEV && !url.startsWith('/api-proxy')) {
    url = `/api-proxy/${url}`;
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...createAuthHeaders(apiKey),
      },
    });

    const contentType = response.headers.get('content-type');
    let responseData: Guest | undefined;
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch {
        // ignore parse errors
      }
    }

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        data: responseData,
      };
    }

    return { success: true, data: responseData };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Get expected guests for today
 */
export async function getExpectedGuests(
  apiKey: string,
  hostEmployeeId?: string
): Promise<ApiResponse<Guest[]>> {
  const params = hostEmployeeId ? { hostEmployeeId } : undefined;
  return apiGet<Guest[]>('/api/hr/attendance/integrations/guests/expected', params as Record<string, string>, createAuthHeaders(apiKey));
}

// ── Utility Functions ──

/**
 * Check if API is configured (base URL is set)
 */
export function isApiConfigured(): boolean {
  return !!getBaseUrl();
}

/**
 * Get the current base URL
 */
export function getApiBaseUrl(): string {
  return getBaseUrl();
}
