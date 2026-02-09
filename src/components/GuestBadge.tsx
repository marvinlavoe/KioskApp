import { useRef } from 'react';
import { Printer, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/myde_ghana_logo.png';
import { getDeviceConfig } from '@/lib/device-config';

interface GuestBadgeData {
  guestName: string;
  company?: string;
  phone?: string;
  purpose?: string;
  hostName?: string;
  checkInTime: string;
  date: string;
}

interface GuestBadgeProps {
  data: GuestBadgeData;
  onClose: () => void;
}

export default function GuestBadge({ data, onClose }: GuestBadgeProps) {
  const badgeRef = useRef<HTMLDivElement>(null);
  const config = getDeviceConfig();

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    const purposeLabel = data.purpose
      ? data.purpose.charAt(0).toUpperCase() + data.purpose.slice(1)
      : 'Visit';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Visitor Badge</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          @page { size: 3.5in 5in; margin: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            width: 3.5in;
            height: 5in;
            display: flex;
            flex-direction: column;
            border: 2px solid #4a50a5;
            border-radius: 12px;
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #4a50a5, #7b8cde);
            color: white;
            padding: 16px;
            text-align: center;
          }
          .header img { width: 48px; height: 48px; margin-bottom: 8px; }
          .header h1 { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
          .header h2 { font-size: 18px; font-weight: 300; margin-top: 2px; }
          .badge-type {
            background: #f0f0ff;
            color: #4a50a5;
            text-align: center;
            padding: 8px;
            font-size: 14px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            border-bottom: 1px solid #e0e0e0;
          }
          .content { padding: 16px; flex: 1; }
          .guest-name {
            font-size: 22px;
            font-weight: 800;
            text-align: center;
            margin-bottom: 16px;
            color: #1a1a2e;
          }
          .field { margin-bottom: 10px; }
          .field-label { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: #888; font-weight: 600; }
          .field-value { font-size: 13px; font-weight: 500; color: #333; margin-top: 2px; }
          .footer {
            border-top: 1px solid #e0e0e0;
            padding: 10px 16px;
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #888;
          }
          .footer strong { color: #333; }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${logo}" alt="Logo" />
          <h1>${config.deviceLocation || 'MYDE Ghana'}</h1>
          <h2>Visitor Badge</h2>
        </div>
        <div class="badge-type">${purposeLabel}</div>
        <div class="content">
          <div class="guest-name">${data.guestName}</div>
          ${data.company ? `<div class="field"><div class="field-label">Company</div><div class="field-value">${data.company}</div></div>` : ''}
          ${data.hostName ? `<div class="field"><div class="field-label">Visiting</div><div class="field-value">${data.hostName}</div></div>` : ''}
          ${data.phone ? `<div class="field"><div class="field-label">Phone</div><div class="field-value">${data.phone}</div></div>` : ''}
          <div class="field"><div class="field-label">Date</div><div class="field-value">${data.date}</div></div>
          <div class="field"><div class="field-label">Check-In Time</div><div class="field-value">${data.checkInTime}</div></div>
        </div>
        <div class="footer">
          <span>Badge# ${Date.now().toString(36).toUpperCase()}</span>
          <span><strong>Please return badge on departure</strong></span>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  const purposeLabel = data.purpose
    ? data.purpose.charAt(0).toUpperCase() + data.purpose.slice(1)
    : 'Visit';

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-50" onClick={onClose} />
      <div className="fixed inset-x-4 top-[8%] bottom-[8%] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[22rem] z-50 flex flex-col animate-slide-up">
        {/* Badge preview */}
        <div ref={badgeRef} className="flex-1 bg-card rounded-2xl border-2 border-primary/30 shadow-2xl overflow-hidden flex flex-col">
          {/* Badge header */}
          <div className="teams-gradient text-primary-foreground p-5 text-center">
            <img src={logo} alt="Logo" className="w-12 h-12 mx-auto mb-2 object-contain" />
            <p className="text-xs font-bold tracking-wider uppercase opacity-90">
              {config.deviceLocation || 'MYDE Ghana'}
            </p>
            <h2 className="text-lg font-light mt-0.5">Visitor Badge</h2>
          </div>

          {/* Badge type */}
          <div className="bg-accent text-accent-foreground text-center py-2 text-sm font-bold tracking-widest uppercase border-b">
            {purposeLabel}
          </div>

          {/* Badge content */}
          <div className="flex-1 p-5 space-y-4">
            <h3 className="text-2xl font-extrabold text-center">{data.guestName}</h3>

            <div className="space-y-3">
              {data.company && (
                <BadgeField label="Company" value={data.company} />
              )}
              {data.hostName && (
                <BadgeField label="Visiting" value={data.hostName} />
              )}
              {data.phone && (
                <BadgeField label="Phone" value={data.phone} />
              )}
              <BadgeField label="Date" value={data.date} />
              <BadgeField label="Check-In" value={data.checkInTime} />
            </div>
          </div>

          {/* Badge footer */}
          <div className="border-t px-4 py-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>Badge# {Date.now().toString(36).toUpperCase()}</span>
            <span className="font-semibold text-foreground">Return on departure</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl text-base font-semibold touch-manipulation"
          >
            <X className="w-4 h-4 mr-2" /> Close
          </Button>
          <Button
            onClick={handlePrint}
            className="flex-1 h-12 rounded-xl text-base font-bold touch-manipulation teams-gradient text-primary-foreground border-0 shadow-lg"
          >
            <Printer className="w-4 h-4 mr-2" /> Print Badge
          </Button>
        </div>
      </div>
    </>
  );
}

function BadgeField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
