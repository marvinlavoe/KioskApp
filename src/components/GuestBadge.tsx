import { useEffect, useMemo, useRef, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/myde_ghana_logo.png';
import { getDeviceConfig } from '@/lib/device-config';
import QRCode from 'qrcode';

interface GuestBadgeData {
  guestName: string;
  company?: string;
  phone?: string;
  purpose?: string;
  hostName?: string;
  checkInTime: string;
  date: string;
  badgeCode?: string; // unique code for QR-based check-out
}

interface GuestBadgeProps {
  data: GuestBadgeData;
  onClose: () => void;
}

function generateBadgeCode(): string {
  return `MYDE-B${Date.now().toString(36).toUpperCase()}`;
}

export default function GuestBadge({ data, onClose }: GuestBadgeProps) {
  const badgeRef = useRef<HTMLDivElement>(null);
  const config = getDeviceConfig();
  const badgeCode = useMemo(() => data.badgeCode || generateBadgeCode(), [data.badgeCode]);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  // Fallback QR code image URL (requires network)
  const qrImageUrl = useMemo(() => (
    `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(badgeCode)}&margin=4`
  ), [badgeCode]);

  // Generate QR code locally so it works even when the kiosk is offline or external URLs are blocked.
  useEffect(() => {
    let cancelled = false;
    setQrDataUrl(null);
    setQrError(null);

    QRCode.toDataURL(badgeCode, {
      width: 160,
      margin: 1,
      errorCorrectionLevel: 'M',
    }).then((url) => {
      if (cancelled) return;
      setQrDataUrl(url);
    }).catch((err: any) => {
      if (cancelled) return;
      setQrError(err?.message || 'Failed to generate QR code');
    });

    return () => {
      cancelled = true;
    };
  }, [badgeCode]);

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
            padding: 14px;
            text-align: center;
          }
          .header img.logo { width: 40px; height: 40px; margin-bottom: 6px; }
          .header h1 { font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
          .header h2 { font-size: 16px; font-weight: 300; margin-top: 2px; }
          .badge-type {
            background: #f0f0ff;
            color: #4a50a5;
            text-align: center;
            padding: 6px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            border-bottom: 1px solid #e0e0e0;
          }
          .content { padding: 12px 16px; flex: 1; }
          .guest-name {
            font-size: 20px;
            font-weight: 800;
            text-align: center;
            margin-bottom: 10px;
            color: #1a1a2e;
          }
          .field { margin-bottom: 8px; }
          .field-label { font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #888; font-weight: 600; }
          .field-value { font-size: 12px; font-weight: 500; color: #333; margin-top: 1px; }
          .qr-section {
            text-align: center;
            padding: 8px 0;
            border-top: 1px dashed #ddd;
            margin-top: 6px;
          }
          .qr-section img { width: 100px; height: 100px; }
          .qr-section .qr-label { font-size: 8px; color: #888; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
          .qr-section .qr-code-text { font-size: 10px; font-family: monospace; font-weight: 700; letter-spacing: 1px; margin-top: 2px; }
          .footer {
            border-top: 1px solid #e0e0e0;
            padding: 8px 16px;
            display: flex;
            justify-content: space-between;
            font-size: 9px;
            color: #888;
          }
          .footer strong { color: #333; }
        </style>
      </head>
      <body>
        <div class="header">
          <img class="logo" src="${logo}" alt="Logo" />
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
          <div class="field"><div class="field-label">Check-In</div><div class="field-value">${data.checkInTime}</div></div>
          <div class="qr-section">
            <img src="${qrDataUrl || qrImageUrl}" alt="QR Code" />
            <div class="qr-label">Scan to check out</div>
            <div class="qr-code-text">${badgeCode}</div>
          </div>
        </div>
        <div class="footer">
          <span>Badge# ${badgeCode}</span>
          <span><strong>Return badge on departure</strong></span>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  const purposeLabel = data.purpose
    ? data.purpose.charAt(0).toUpperCase() + data.purpose.slice(1)
    : 'Visit';

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-50" onClick={onClose} />
      <div className="fixed inset-x-4 top-[6%] bottom-[6%] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[22rem] z-50 flex flex-col animate-slide-up">
        {/* Badge preview */}
        <div ref={badgeRef} className="flex-1 bg-card rounded-2xl border-2 border-primary/30 shadow-2xl overflow-hidden flex flex-col">
          {/* Badge header */}
          <div className="teams-gradient text-primary-foreground p-4 text-center">
            <img src={logo} alt="Logo" className="w-10 h-10 mx-auto mb-1.5 object-contain" />
            <p className="text-[10px] font-bold tracking-wider uppercase opacity-90">
              {config.deviceLocation || 'MYDE Ghana'}
            </p>
            <h2 className="text-base font-light mt-0.5">Visitor Badge</h2>
          </div>

          {/* Badge type */}
          <div className="bg-accent text-accent-foreground text-center py-1.5 text-xs font-bold tracking-widest uppercase border-b">
            {purposeLabel}
          </div>

          {/* Badge content */}
          <div className="flex-1 p-4 space-y-3">
            <h3 className="text-xl font-extrabold text-center">{data.guestName}</h3>

            <div className="space-y-2">
              {data.company && <BadgeField label="Company" value={data.company} />}
              {data.hostName && <BadgeField label="Visiting" value={data.hostName} />}
              {data.phone && <BadgeField label="Phone" value={data.phone} />}
              <BadgeField label="Date" value={data.date} />
              <BadgeField label="Check-In" value={data.checkInTime} />
            </div>

            {/* QR code for check-out */}
            <div className="border-t border-dashed pt-3 text-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Check-out QR Code"
                  className="w-20 h-20 mx-auto rounded-lg"
                />
              ) : (
                <div className="w-20 h-20 mx-auto rounded-lg bg-muted/40 border flex items-center justify-center">
                  <span className="text-[9px] text-muted-foreground font-semibold">
                    {qrError ? 'QR error' : 'Generating…'}
                  </span>
                </div>
              )}
              <p className="text-[9px] text-muted-foreground mt-1.5 uppercase tracking-wide">Scan to check out</p>
              <p className="text-xs font-mono font-bold tracking-wider mt-0.5">{badgeCode}</p>
            </div>
          </div>

          {/* Badge footer */}
          <div className="border-t px-4 py-2.5 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Badge# {badgeCode}</span>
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
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
