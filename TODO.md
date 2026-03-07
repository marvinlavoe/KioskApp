# Task: Clear Static Data and Let APIs Take Over

## Status: COMPLETED ✓

### Summary

Successfully cleared static data from various files and integrated APIs in components.

---

### Changes Made

#### 1. Static Data Removed
- `src/lib/kiosk-data.ts` - Removed hardcoded `accessPoints` array
- `src/lib/mock-data.ts` - Removed `employees`, `attendanceRecords`, `leaveRequests`, `employeeRequests`, `dashboardStats`
- `src/lib/activity-data.ts` - Removed `activityLog` and `employeeNotifications` arrays

#### 2. API Integration (api.ts)
Added new function:
- `requestPairingToken()` - POST to `/api/hr/attendance/devices/pairing-token`

#### 3. device-config.ts
Updated to use centralized API:
- Imports `apiGet`, `requestPairingToken` from `./api`
- `testServerConnection()` - Uses actual API call to `/health` endpoint
- Added `registerDeviceWithToken()` - Registers device with server via pairing token API

#### 4. DeviceSetupPage.tsx
Updated to use pairing token API:
- Imports `registerDeviceWithToken` from device-config
- `handleSave()` now async - calls `registerDeviceWithToken()` to register device
- Receives API key (token) from server response
- Shows loading state during registration
- Saves the received token as the API key in localStorage

---

### Data Flow
- Employee data: Synced from API → localStorage → components
- Device config: Server URL + Pairing Token API → localStorage
- Activity data: Captured via kiosk → offline-store → displayed in UI

---

### Build Status
✓ Build successful

