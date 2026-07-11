import React, { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import KioskPage from "./pages/KioskPage";
import DeviceSetupPage from "./pages/DeviceSetupPage";
import KioskLockScreen from "./components/KioskLockScreen";
import { ensureDevKioskConfig, getDeviceConfig, isSetupBypassEnabled } from "./lib/device-config";

const queryClient = new QueryClient();
const setupBypass = isSetupBypassEnabled();

const App = () => {
  const [configured, setConfigured] = useState(() => {
    // Skip device setup and go directly to guest sign-in
    return true;
  });
  const [locked, setLocked] = useState(() => {
    if (setupBypass) return false;
    const cfg = getDeviceConfig();
    return cfg.isConfigured && cfg.kioskLockEnabled && !!cfg.settingsPin;
  });

  const handleConfigured = () => {
    setConfigured(true);
    const cfg = getDeviceConfig();
    if (cfg.kioskLockEnabled && cfg.settingsPin) {
      setLocked(false); // Don't lock immediately after setup
    }
  };

  const handleOpenSettings = () => {
    setConfigured(false);
  };

  const config = getDeviceConfig();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {locked && config.settingsPin ? (
          <KioskLockScreen settingsPin={config.settingsPin} onUnlock={() => setLocked(false)} />
        ) : configured ? (
          <KioskPage directGuestSignIn={setupBypass} onOpenSettings={handleOpenSettings} />
        ) : (
          <DeviceSetupPage onConfigured={handleConfigured} />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
