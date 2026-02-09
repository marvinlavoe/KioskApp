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
} from '@/lib/device-config';

interface DeviceSetupPageProps {
  onConfigured: () => void;
}

type SetupStep = 'server' | 'device' | 'features' | 'done';

export default function DeviceSetupPage({ onConfigured }: DeviceSetupPageProps) {
  const [config, setConfig] = useState<DeviceConfig>(getDeviceConfig);
  const [step, setStep] = useState<SetupStep>('server');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const update = (partial: Partial<DeviceConfig>) => {
    setConfig(prev => ({ ...prev, ...partial }));
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testServerConnection(config.serverUrl, config.apiKey);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = () => {
    const final = { ...config, isConfigured: true };
    saveDeviceConfig(final);
    setStep('done');
    setTimeout(onConfigured, 1500);
  };

  const handleReset = () => {
    clearDeviceConfig();
    setConfig(getDeviceConfig());
    setStep('server');
    setTestResult(null);
  };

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
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <AppLogo size="sm" showText className="" />
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Device Setup</span>
        </div>
      </header>

      {/* Progress */}
      <div className="flex items-center justify-center gap-2 py-4 px-6">
        {(['server', 'device', 'features'] as SetupStep[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                step === s
                  ? 'teams-gradient text-primary-foreground'
                  : (['server', 'device', 'features'].indexOf(step) > i)
                    ? 'bg-success/10 text-success'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {(['server', 'device', 'features'].indexOf(step) > i) ? '✓' : i + 1}
            </div>
            {i < 2 && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="max-w-lg mx-auto space-y-6">
          {/* Step 1: Server Connection */}
          {step === 'server' && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4">
                  <Server className="w-8 h-8 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Connect to Server</h2>
                <p className="text-muted-foreground mt-1">
                  Enter your admin dashboard server details
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Server URL *</label>
                  <Input
                    placeholder="https://admin.mydeghana.com"
                    value={config.serverUrl}
                    onChange={(e) => update({ serverUrl: e.target.value })}
                    className="text-base py-3"
                  />
                  <p className="text-xs text-muted-foreground mt-1">The URL of your MYDE admin dashboard</p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">API Key *</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="Enter device API key"
                      value={config.apiKey}
                      onChange={(e) => update({ apiKey: e.target.value })}
                      className="text-base py-3 pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Found in Admin Dashboard → Devices → Add Device</p>
                </div>

                <Button
                  onClick={handleTestConnection}
                  disabled={testing || !config.serverUrl || !config.apiKey}
                  variant="outline"
                  className="w-full py-3 touch-manipulation"
                >
                  {testing ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Testing Connection...</>
                  ) : (
                    <><Wifi className="w-4 h-4 mr-2" /> Test Connection</>
                  )}
                </Button>

                {testResult && (
                  <div className={`flex items-center gap-3 p-3 rounded-xl ${
                    testResult.success ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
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
                disabled={!config.serverUrl || !config.apiKey}
                size="lg"
                className="w-full teams-gradient text-primary-foreground border-0 text-lg py-6 rounded-xl touch-manipulation"
              >
                Continue
              </Button>

              {/* Skip option for demo */}
              <button
                onClick={() => {
                  update({ serverUrl: 'https://demo.mydeghana.com', apiKey: 'demo-key-12345' });
                  setStep('device');
                }}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
              >
                Skip for demo →
              </button>
            </div>
          )}

          {/* Step 2: Device Identity */}
          {step === 'device' && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4">
                  <Fingerprint className="w-8 h-8 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Device Identity</h2>
                <p className="text-muted-foreground mt-1">
                  Name and locate this device
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Device Name *</label>
                  <Input
                    placeholder="e.g. Main Lobby Kiosk"
                    value={config.deviceName}
                    onChange={(e) => update({ deviceName: e.target.value })}
                    className="text-base py-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Location</label>
                  <Input
                    placeholder="e.g. Ground Floor, Main Entrance"
                    value={config.deviceLocation}
                    onChange={(e) => update({ deviceLocation: e.target.value })}
                    className="text-base py-3"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Welcome Message</label>
                  <Input
                    placeholder="Welcome to MYDE Ghana"
                    value={config.welcomeMessage}
                    onChange={(e) => update({ welcomeMessage: e.target.value })}
                    className="text-base py-3"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('server')} className="flex-1 py-3 touch-manipulation">
                  Back
                </Button>
                <Button
                  onClick={() => setStep('features')}
                  disabled={!config.deviceName}
                  className="flex-1 teams-gradient text-primary-foreground border-0 py-3 touch-manipulation"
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
                <div className="w-16 h-16 rounded-2xl teams-gradient flex items-center justify-center mx-auto mb-4">
                  <Settings className="w-8 h-8 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Check-In Methods</h2>
                <p className="text-muted-foreground mt-1">
                  Choose what this device supports
                </p>
              </div>

              <div className="space-y-3">
                <FeatureToggle
                  icon={Keyboard}
                  title="PIN Entry"
                  description="Employees enter numeric PIN"
                  checked={config.enablePin}
                  onChange={(v) => update({ enablePin: v })}
                />
                <FeatureToggle
                  icon={QrCode}
                  title="QR Code Scan"
                  description="Scan personal or guest QR codes"
                  checked={config.enableQr}
                  onChange={(v) => update({ enableQr: v })}
                />
                <FeatureToggle
                  icon={ScanFace}
                  title="Face Recognition"
                  description="Use device camera for face ID"
                  checked={config.enableFace}
                  onChange={(v) => update({ enableFace: v })}
                />
                <FeatureToggle
                  icon={Fingerprint}
                  title="Guest Flow"
                  description="Allow guest sign-in at this device"
                  checked={config.enableGuestFlow}
                  onChange={(v) => update({ enableGuestFlow: v })}
                />
              </div>

              {config.enablePin && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">PIN Length</label>
                  <div className="flex gap-2">
                    {[4, 5, 6].map(len => (
                      <button
                        key={len}
                        onClick={() => update({ pinLength: len })}
                        className={`flex-1 py-3 rounded-xl border text-center font-semibold transition-all touch-manipulation ${
                          config.pinLength === len
                            ? 'border-primary bg-accent text-accent-foreground'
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
                <label className="text-sm font-medium mb-1.5 block">Auto-reset timer (seconds)</label>
                <div className="flex gap-2">
                  {[3, 5, 10].map(sec => (
                    <button
                      key={sec}
                      onClick={() => update({ autoResetSeconds: sec })}
                      className={`flex-1 py-3 rounded-xl border text-center font-semibold transition-all touch-manipulation ${
                        config.autoResetSeconds === sec
                          ? 'border-primary bg-accent text-accent-foreground'
                          : 'border-border hover:bg-muted/30'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('device')} className="flex-1 py-3 touch-manipulation">
                  Back
                </Button>
                <Button
                  onClick={handleSave}
                  size="lg"
                  className="flex-1 teams-gradient text-primary-foreground border-0 py-3 touch-manipulation"
                >
                  Save & Start
                </Button>
              </div>
            </div>
          )}

          {/* Reset option */}
          {step !== 'server' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive mx-auto transition-colors"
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
    <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-accent-foreground" />
        </div>
        <div>
          <p className="font-medium text-sm">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
