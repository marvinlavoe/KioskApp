import { useState, useEffect } from 'react';
import {
  Server,
  Wifi,
  WifiOff,
  Settings,
  Shield,
  Fingerprint,
  QrCode,
  ScanFace,
  Keyboard,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ChevronRight,
  RotateCcw,
  Globe,
  Network,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import AppLogo from '@/components/AppLogo';
import {
  type DeviceConfig,
  getDeviceConfig,
  saveDeviceConfig,
  clearDeviceConfig,
  testServerConnection,
  registerDeviceWithToken,
} from '@/lib/device-config';

interface DeviceSetupPageProps {
  onConfigured: () => void;
}

type SetupStep = 'server' | 'device' | 'features' | 'done';

export default function DeviceSetupPage({ onConfigured }: DeviceSetupPageProps) {
  const [config, setConfig] = useState<DeviceConfig>(() => {
    const initial = getDeviceConfig();
    // Auto-fill serverUrl if empty and connectionType is 'url'
    if (initial.connectionType === 'url' && !initial.serverUrl) {
      return { ...initial, serverUrl: 'https://myde-erp-bknd.leanicontechnology.org/' };
    }
    return initial;
  });
  const [step, setStep] = useState<SetupStep>('server');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const update = (partial: Partial<DeviceConfig>) => {
    setConfig(prev => {
      let next = { ...prev, ...partial };
      // Auto-fill serverUrl if switching to 'url' and it's empty
      if (
        partial.connectionType === 'url' &&
        (!partial.serverUrl && !prev.serverUrl)
      ) {
        next.serverUrl = 'https://myde-erp-bknd.leanicontechnology.org/';
      }
      return next;
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testServerConnection(config);
    setTestResult(result);
    
    // Refresh config from localStorage to get the pairingToken
    if (result.success) {
      const updatedConfig = getDeviceConfig();
      setConfig(updatedConfig);
    }
    
    setTesting(false);
  };

  const handleSave = async () => {
    setTesting(true);
    setTestResult(null);
    
    // Save current config to localStorage before registration to ensure deviceName and deviceLocation are included
    saveDeviceConfig(config);
    
    // Get fresh config from localStorage to ensure pairingToken is included
    const freshConfig = getDeviceConfig();
    setConfig(freshConfig);
    
    // Register device with server
    const result = await registerDeviceWithToken(freshConfig);
    
    if (result.success) {
      setTestResult({ success: true, message: result.message });
      setStep('done');
      setTimeout(onConfigured, 1500);
    } else {
      setTestResult({ success: false, message: result.message });
    }
    setTesting(false);
  };

  const handleReset = () => {
    clearDeviceConfig();
    setConfig(getDeviceConfig());
    setStep('server');
    setTestResult(null);
  };

  const hasServerConfig = config.connectionType === 'ip'
    ? !!config.serverIp && !!config.apiKey
    : !!config.serverUrl && !!config.apiKey;

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="text-center animate-slide-up">
          <div className="w-24 h-24 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-12 h-12 text-success" />
          </div>
          <h2 className="text-3xl font-bold">Device Configured!</h2>
          <p className="text-muted-foreground text-lg mt-3">
            {config.deviceName} is ready to use
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col safe-area-top safe-area-bottom">
      {/* Header */}
      <header className="flex items-center justify-between p-4 sm:p-5 border-b bg-card/80 backdrop-blur-sm">
        <AppLogo size="sm" showText className="" />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Device Setup</span>
        </div>
      </header>

      {/* Progress */}
      <div className="flex items-center justify-center gap-3 py-5 px-6">
        {(['server', 'device', 'features'] as SetupStep[]).map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all shadow-sm ${
                step === s
                  ? 'teams-gradient text-primary-foreground shadow-md'
                  : (['server', 'device', 'features'].indexOf(step) > i)
                    ? 'bg-success/15 text-success border border-success/30'
                    : 'bg-muted text-muted-foreground border border-border'
              }`}
            >
              {(['server', 'device', 'features'].indexOf(step) > i) ? '✓' : i + 1}
            </div>
            {i < 2 && <ChevronRight className="w-4 h-4 text-muted-foreground/50" />}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="max-w-lg mx-auto space-y-6">
          {/* Step 1: Server Connection */}
          {step === 'server' && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center">
                <div className="w-18 h-18 rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4 w-[72px] h-[72px] shadow-lg">
                  <Server className="w-9 h-9 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Connect to Server</h2>
                <p className="text-muted-foreground mt-1">
                  Connect to your admin dashboard
                </p>
              </div>

              {/* Connection type toggle */}
              <div className="flex rounded-xl border bg-muted/30 p-1 gap-1">
                <button
                  onClick={() => update({ connectionType: 'url' })}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all touch-manipulation ${
                    config.connectionType === 'url'
                      ? 'bg-card shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  Public URL
                </button>
                <button
                  onClick={() => update({ connectionType: 'ip' })}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all touch-manipulation ${
                    config.connectionType === 'ip'
                      ? 'bg-card shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Network className="w-4 h-4" />
                  Intranet / IP
                </button>
              </div>

              <div className="space-y-4">
                {config.connectionType === 'url' ? (
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">Server URL *</label>
                    <Input
                      placeholder="https://myde-erp-bknd.leanicontechnology.org/"
                      value={config.serverUrl}
                      onChange={(e) => update({ serverUrl: e.target.value })}
                      className="text-base h-12 rounded-xl"
                    />
                    <p className="text-xs text-muted-foreground mt-1.5">The URL of your MYDE admin dashboard</p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-sm font-semibold mb-1.5 block">Server IP Address *</label>
                      <Input
                        placeholder="192.168.1.100"
                        value={config.serverIp}
                        onChange={(e) => update({ serverIp: e.target.value })}
                        inputMode="decimal"
                        className="text-base h-12 rounded-xl font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1.5">IP of the admin server on your local network</p>
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-sm font-semibold mb-1.5 block">Port</label>
                        <Input
                          placeholder="8080"
                          value={config.serverPort}
                          onChange={(e) => update({ serverPort: e.target.value })}
                          inputMode="numeric"
                          className="text-base h-12 rounded-xl font-mono"
                        />
                      </div>
                      <div className="flex flex-col justify-end pb-0.5">
                        <div className="flex items-center gap-2 p-3 rounded-xl border bg-card h-12">
                          <Lock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">HTTPS</span>
                          <Switch checked={config.useHttps} onCheckedChange={(v) => update({ useHttps: v })} />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="text-sm font-semibold mb-1.5 block">API Key *</label>
                  <div className="relative">
                    <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="Enter device API key"
                      value={config.apiKey}
                      onChange={(e) => update({ apiKey: e.target.value })}
                      className="text-base h-12 pl-10 rounded-xl"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">Found in Admin Dashboard → Devices → Add Device</p>
                </div>

                <Button
                  onClick={handleTestConnection}
                  disabled={testing || !hasServerConfig}
                  variant="outline"
                  className="w-full h-12 rounded-xl text-base font-semibold touch-manipulation"
                >
                  {testing ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Testing Connection...</>
                  ) : (
                    <><Wifi className="w-4 h-4 mr-2" /> Test Connection</>
                  )}
                </Button>

                {testResult && (
                  <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                    testResult.success ? 'bg-success/10 text-success border-success/30' : 'bg-destructive/10 text-destructive border-destructive/30'
                  }`}>
                    {testResult.success ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" />
                    )}
                    <span className="text-sm font-medium">{testResult.message}</span>
                  </div>
                )}
              </div>

              <Button
                onClick={() => setStep('device')}
                disabled={!hasServerConfig}
                size="lg"
                className="w-full teams-gradient text-primary-foreground border-0 text-lg h-14 rounded-xl touch-manipulation shadow-lg font-bold"
              >
                Continue
              </Button>

              <button
                onClick={() => {
                  update({ serverUrl: 'https://myde-erp-bknd.leanicontechnology.org/', apiKey: 'demo-key-12345', connectionType: 'url' });
                  setStep('device');
                }}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors text-center py-2"
              >
                Skip for demo →
              </button>
            </div>
          )}

          {/* Step 2: Device Identity */}
          {step === 'device' && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center">
                <div className="w-[72px] h-[72px] rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Fingerprint className="w-9 h-9 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Device Identity</h2>
                <p className="text-muted-foreground mt-1">Name and locate this device</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Device Name *</label>
                  <Input
                    placeholder="e.g. Main Lobby Kiosk"
                    value={config.deviceName}
                    onChange={(e) => update({ deviceName: e.target.value })}
                    className="text-base h-12 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Location</label>
                  <Input
                    placeholder="e.g. Ground Floor, Main Entrance"
                    value={config.deviceLocation}
                    onChange={(e) => update({ deviceLocation: e.target.value })}
                    className="text-base h-12 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Welcome Message</label>
                  <Input
                    placeholder="Welcome to MYDE Ghana"
                    value={config.welcomeMessage}
                    onChange={(e) => update({ welcomeMessage: e.target.value })}
                    className="text-base h-12 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('server')} className="flex-1 h-12 rounded-xl text-base font-semibold touch-manipulation">
                  Back
                </Button>
                <Button
                  onClick={() => setStep('features')}
                  disabled={!config.deviceName}
                  className="flex-1 teams-gradient text-primary-foreground border-0 h-12 rounded-xl text-base font-semibold touch-manipulation shadow-lg"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Features */}
          {step === 'features' && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center">
                <div className="w-[72px] h-[72px] rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Settings className="w-9 h-9 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Check-In Methods</h2>
                <p className="text-muted-foreground mt-1">Choose what this device supports</p>
              </div>

              <div className="space-y-3">
                <FeatureToggle icon={ScanFace} title="Face Recognition" description="Use device camera for face ID" checked={config.enableFace} onChange={(v) => update({ enableFace: v })} />
                <FeatureToggle icon={Keyboard} title="PIN Entry" description="Employees enter numeric PIN" checked={config.enablePin} onChange={(v) => update({ enablePin: v })} />
                <FeatureToggle icon={QrCode} title="QR Code Scan" description="Scan personal or guest QR codes" checked={config.enableQr} onChange={(v) => update({ enableQr: v })} />               
                <FeatureToggle icon={Fingerprint} title="Guest Flow" description="Allow guest sign-in at this device" checked={config.enableGuestFlow} onChange={(v) => update({ enableGuestFlow: v })} />
              </div>

              {config.enablePin && (
                <div>
                  <label className="text-sm font-semibold mb-2 block">PIN Length</label>
                  <div className="flex gap-2">
                    {[4, 5, 6].map(len => (
                      <button
                        key={len}
                        onClick={() => update({ pinLength: len })}
                        className={`flex-1 h-12 rounded-xl border text-center font-bold text-base transition-all touch-manipulation ${
                          config.pinLength === len
                            ? 'border-primary bg-accent text-accent-foreground shadow-sm'
                            : 'border-border hover:bg-muted/30'
                        }`}
                      >
                        {len} digits
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-semibold mb-2 block">Auto-reset timer</label>
                <div className="flex gap-2">
                  {[3, 5, 10].map(sec => (
                    <button
                      key={sec}
                      onClick={() => update({ autoResetSeconds: sec })}
                      className={`flex-1 h-12 rounded-xl border text-center font-bold text-base transition-all touch-manipulation ${
                        config.autoResetSeconds === sec
                          ? 'border-primary bg-accent text-accent-foreground shadow-sm'
                          : 'border-border hover:bg-muted/30'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Settings PIN */}
              <div className="space-y-3 pt-2 border-t">
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Settings PIN *</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="Enter 4-6 digit PIN"
                      value={config.settingsPin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                        update({ settingsPin: val });
                      }}
                      inputMode="numeric"
                      className="text-base h-12 pl-10 rounded-xl font-mono tracking-widest"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">Required to access settings and unlock kiosk mode</p>
                </div>
                <FeatureToggle icon={Lock} title="Kiosk Lock Mode" description="Lock screen prevents exiting the app" checked={config.kioskLockEnabled} onChange={(v) => update({ kioskLockEnabled: v })} />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('device')} className="flex-1 h-12 rounded-xl text-base font-semibold touch-manipulation">
                  Back
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!config.settingsPin || config.settingsPin.length < 4 || testing}
                  size="lg"
                  className="flex-1 teams-gradient text-primary-foreground border-0 h-12 rounded-xl text-base font-bold touch-manipulation shadow-lg"
                >
                REGISTER DEVICE
                </Button>
              </div>
            </div>
          )}

          {step !== 'server' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive mx-auto transition-colors py-2"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset all settings
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FeatureToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-accent-foreground" />
        </div>
        <div>
          <p className="font-semibold text-sm">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
