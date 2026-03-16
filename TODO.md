# Guest Checkin API Integration TODO

## Progress
- [ ] 1. Add GuestRegistrationCheckInRequest type and registerAndCheckInGuest function to src/lib/api.ts
- [ ] 2. Update src/lib/guest-registration.ts: Export types, add findGuestRegistration (API + mock fallback)
- [ ] 3. Update src/pages/KioskPage.tsx: Integrate API calls in handleQrScanned, handleGuestQrScan, handleGuestCheckIn
- [ ] 4. Add guest check-out API if needed (postIntegrationCheckIn already handles)
- [ ] 5. Test QR scan, manual form, offline fallback, badge display
- [ ] 6. Complete - attempt_completion

