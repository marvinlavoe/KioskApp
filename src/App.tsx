import React, { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import KioskPage from "./pages/KioskPage";
import DeviceSetupPage from "./pages/DeviceSetupPage";
import { getDeviceConfig } from "./lib/device-config";

const queryClient = new QueryClient();

const App = () => {
  const [configured, setConfigured] = useState(() => getDeviceConfig().isConfigured);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {configured ? (
          <KioskPage onOpenSettings={() => setConfigured(false)} />
        ) : (
          <DeviceSetupPage onConfigured={() => setConfigured(true)} />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
