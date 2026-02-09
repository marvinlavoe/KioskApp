import { useState } from 'react';
import {
  Wifi,
  MapPin,
  Monitor,
  CheckCircle2,
  Clock,
  LogOut,
  Coffee,
  Laptop,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

type RemoteStatus = 'not-checked-in' | 'working' | 'on-break' | 'checked-out';

export default function EmployeeRemoteCheckIn() {
  const [status, setStatus] = useState<RemoteStatus>('not-checked-in');
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [workLocation, setWorkLocation] = useState('home');
  const [notes, setNotes] = useState('');
  const [breakStart, setBreakStart] = useState<string | null>(null);

  const now = () =>
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const handleCheckIn = () => {
    setStatus('working');
    setCheckInTime(now());
    toast.success('Remote check-in successful!');
  };

  const handleBreak = () => {
    if (status === 'working') {
      setStatus('on-break');
      setBreakStart(now());
      toast.info('Break started');
    } else {
      setStatus('working');
      setBreakStart(null);
      toast.info('Break ended, back to work!');
    }
  };

  const handleCheckOut = () => {
    setStatus('checked-out');
    toast.success('Remote check-out complete!');
  };

  const locations = [
    { value: 'home', label: 'Home', icon: MapPin },
    { value: 'coworking', label: 'Co-working Space', icon: Monitor },
    { value: 'travel', label: 'Traveling', icon: Wifi },
    { value: 'other', label: 'Other', icon: Laptop },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Remote Check-In</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Log your remote work attendance and track your day
          </p>
        </div>

        {/* Status Card */}
        <div className="teams-card p-6">
          <div className="flex items-center gap-4 mb-5">
            <div
              className={`p-3 rounded-xl ${
                status === 'working'
                  ? 'bg-success/10 text-success'
                  : status === 'on-break'
                  ? 'bg-warning/10 text-warning'
                  : status === 'checked-out'
                  ? 'bg-muted text-muted-foreground'
                  : 'bg-accent text-accent-foreground'
              }`}
            >
              {status === 'working' ? (
                <Wifi className="w-6 h-6" />
              ) : status === 'on-break' ? (
                <Coffee className="w-6 h-6" />
              ) : status === 'checked-out' ? (
                <LogOut className="w-6 h-6" />
              ) : (
                <Laptop className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {status === 'not-checked-in' && 'Ready to Start'}
                {status === 'working' && 'Currently Working'}
                {status === 'on-break' && 'On Break'}
                {status === 'checked-out' && 'Day Complete'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {checkInTime ? `Checked in at ${checkInTime}` : 'Not checked in yet'}
                {breakStart && status === 'on-break' ? ` · Break since ${breakStart}` : ''}
              </p>
            </div>
          </div>

          {status === 'not-checked-in' && (
            <div className="space-y-4 animate-slide-up">
              {/* Location selector */}
              <div>
                <label className="text-sm font-medium mb-2 block">Work Location</label>
                <div className="grid grid-cols-2 gap-2">
                  {locations.map((loc) => (
                    <button
                      key={loc.value}
                      onClick={() => setWorkLocation(loc.value)}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-sm transition-all ${
                        workLocation === loc.value
                          ? 'border-primary bg-accent text-accent-foreground'
                          : 'border-border hover:bg-muted/30'
                      }`}
                    >
                      <loc.icon className="w-4 h-4" />
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Notes (optional)</label>
                <Textarea
                  placeholder="What are you working on today?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />
              </div>

              <Button
                onClick={handleCheckIn}
                size="lg"
                className="w-full teams-gradient text-primary-foreground border-0 text-base py-6"
              >
                <CheckCircle2 className="w-5 h-5 mr-2" /> Check In Remotely
              </Button>
            </div>
          )}

          {(status === 'working' || status === 'on-break') && (
            <div className="space-y-4 animate-slide-up">
              {/* Session info */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-success/10 p-3 text-center">
                  <Clock className="w-4 h-4 mx-auto text-success mb-1" />
                  <p className="text-sm font-semibold">{checkInTime}</p>
                  <p className="text-xs text-muted-foreground">Check In</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-3 text-center">
                  <MapPin className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                  <p className="text-sm font-semibold capitalize">{workLocation}</p>
                  <p className="text-xs text-muted-foreground">Location</p>
                </div>
                <div className={`rounded-lg p-3 text-center ${status === 'on-break' ? 'bg-warning/10' : 'bg-accent'}`}>
                  <Coffee className={`w-4 h-4 mx-auto mb-1 ${status === 'on-break' ? 'text-warning' : 'text-muted-foreground'}`} />
                  <p className="text-sm font-semibold">{status === 'on-break' ? 'On Break' : 'Active'}</p>
                  <p className="text-xs text-muted-foreground">Status</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleBreak}
                  variant={status === 'on-break' ? 'default' : 'outline'}
                  className="flex-1"
                >
                  <Coffee className="w-4 h-4 mr-1.5" />
                  {status === 'on-break' ? 'End Break' : 'Take Break'}
                </Button>
                <Button
                  onClick={handleCheckOut}
                  variant="destructive"
                  className="flex-1"
                >
                  <LogOut className="w-4 h-4 mr-1.5" /> Check Out
                </Button>
              </div>
            </div>
          )}

          {status === 'checked-out' && (
            <div className="text-center py-4 animate-slide-up">
              <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
              <p className="font-semibold">Remote day logged successfully</p>
              <p className="text-sm text-muted-foreground mt-1">
                {checkInTime} · {locations.find((l) => l.value === workLocation)?.label}
              </p>
            </div>
          )}
        </div>

        {/* Today's remote summary */}
        <div className="teams-card p-5">
          <h3 className="font-semibold mb-3">Today's Remote Team</h3>
          <div className="space-y-2">
            {[
              { name: 'Sarah Johnson', location: 'Home', time: '08:45 AM', status: 'working' },
              { name: 'Anna Martinez', location: 'Co-working', time: '09:15 AM', status: 'on-break' },
            ].map((member) => (
              <div key={member.name} className="flex items-center gap-3 p-2 rounded-md bg-muted/20">
                <div className="w-8 h-8 rounded-full teams-gradient flex items-center justify-center text-xs font-semibold text-primary-foreground">
                  {member.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.location} · Since {member.time}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  member.status === 'working' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                }`}>
                  {member.status === 'working' ? 'Working' : 'Break'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
