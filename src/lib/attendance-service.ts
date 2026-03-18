import { getDeviceConfig, getEffectiveServerUrl } from "./device-config";

export interface AttendanceSummary {
    employeeId: string;
    period: string;
    attendanceRate: number;
    presentDays: number;
    expectedDays: number;
    holidaysCount: number;
    weekendsCount: number;
}

export interface EmployeeRate {
    employeeId: string;
    name: string;
    department: string;
    position: string;
    attendanceRate: number;
    presentDays: number;
    expectedDays: number;
    holidaysCount: number;
    weekendsCount: number;
}

export interface EmployeeProfile {
    id: string;
    user: {
        id: number;
        email: string;
        full_name: string;
    };
    companyName: string;
    department: string;
    position: string;
    avatar: string;
    qr_code: string;
    face_enrolled: boolean;
    is_active_for_kiosk: boolean;
    updated_at: string;
}

export interface ActivityFeedItem {
    eventId: string;
    eventType: string; // matches backend event_type like 'employee-check-in'
    personType: string;
    method: string;
    personName: string;
    occurredAt: string;
    hostEmployeeId?: string;
    hostEmployeeName?: string;
}

export interface ActivityFeedResponse {
    deviceId: string;
    day: string;
    count: number;
    items: ActivityFeedItem[];
}

export async function fetchDeviceActivityFeed(limit: number = 20): Promise<ActivityFeedResponse | null> {
    const config = getDeviceConfig();
    const baseUrl = getEffectiveServerUrl(config);

    if (!baseUrl || !config.apiKey) return null;

    try {
        const response = await fetch(`${baseUrl}/api/hr/attendance/integrations/devices/me/activity?limit=${limit}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Error fetching activity feed:', error);
        return null;
    }
}

/**
 * Fetch personal attendance summary for an employee.
 * Uses the kiosk's Device API Key for authentication.
 */
export async function fetchPersonalSummary(employeeId: string): Promise<AttendanceSummary | null> {
    const config = getDeviceConfig();
    const baseUrl = getEffectiveServerUrl(config);

    if (!baseUrl || !config.apiKey) return null;

    try {
        const response = await fetch(`${baseUrl}/api/hr/attendance/me/attendance/summary?employeeId=${employeeId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Error fetching personal summary:', error);
        return null;
    }
}

/**
 * Fetch company-wide attendance rates for all employees.
 * Uses the kiosk's Device API Key for authentication.
 */
export async function fetchCompanyDashboard(): Promise<EmployeeRate[]> {
    const config = getDeviceConfig();
    const baseUrl = getEffectiveServerUrl(config);

    if (!baseUrl || !config.apiKey) return [];

    try {
        const response = await fetch(`${baseUrl}/api/hr/attendance/dashboard/attendance-rates`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Error fetching company dashboard:', error);
        return [];
    }
}

/**
 * Fetch full employee profile.
 */
export async function fetchEmployeeProfile(employeeId: string): Promise<EmployeeProfile | null> {
    const config = getDeviceConfig();
    const baseUrl = getEffectiveServerUrl(config);

    if (!baseUrl || !config.apiKey) return null;

    try {
        const response = await fetch(`${baseUrl}/api/hr/attendance/me/profile?employeeId=${employeeId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Error fetching employee profile:', error);
        return null;
    }
}
