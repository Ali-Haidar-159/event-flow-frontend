import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Printer,
  CheckCircle,
  Calendar,
  Clock,
  MapPin,
  Building,
  User as UserIcon,
  Ticket,
  Sparkles,
  QrCode,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { TicketInfo } from '../../types';
import { QRCodeView } from '../common/QRCodeView';
import { createQRCodeMatrix } from '../../utils/qrCode';

interface EventTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: TicketInfo | null;
}

export const EventTicketModal: React.FC<EventTicketModalProps> = ({
  isOpen,
  onClose,
  ticket,
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const autoDownloadedRef = useRef(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  // Generate Canvas and Download PNG
  const downloadTicketAsPNG = (isAuto = false) => {
    if (!ticket) return;

    try {
      const canvas = document.createElement('canvas');
      const scale = 2; // High-res retina
      const width = 640 * scale;
      const height = 360 * scale;

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.scale(scale, scale);

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 640, 360);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 640, 360);

      // Accent border
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, 624, 344);

      // Top brand bar
      ctx.fillStyle = '#6366f1';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('EVENTFLOW UNIVERSITY', 28, 38);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('● CONFIRMED PASS', 510, 38);

      // Event Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(
        ticket.eventTitle.length > 28 ? ticket.eventTitle.slice(0, 26) + '...' : ticket.eventTitle,
        28,
        74
      );

      // Club
      ctx.fillStyle = '#a5b4fc';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Hosted by: ${ticket.clubName}`, 28, 96);

      // Perforated line
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(430, 20);
      ctx.lineTo(430, 340);
      ctx.stroke();
      ctx.setLineDash([]);

      // Attendee section
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('ATTENDEE NAME', 28, 140);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(ticket.attendeeName, 28, 158);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('STUDENT ID', 230, 140);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(ticket.studentId || 'N/A', 230, 158);

      // Date & Time
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('DATE & TIME', 28, 198);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '13px sans-serif';
      ctx.fillText(`${ticket.date} • ${ticket.time}`, 28, 216);

      // Venue
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('VENUE', 230, 198);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '13px sans-serif';
      ctx.fillText(ticket.venue.length > 18 ? ticket.venue.slice(0, 16) + '...' : ticket.venue, 230, 216);

      // Ticket ID & Trx ID bottom bar
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('TICKET ID', 28, 260);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(ticket.ticketId, 28, 278);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('TRANSACTION / FEE', 230, 260);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(ticket.transactionId || `PAID ৳${ticket.amountPaid}`, 230, 278);

      // QR Code in Stub (Right side)
      const qrMatrix = createQRCodeMatrix(ticket.qrPayload);
      const qrModuleCount = qrMatrix.length;
      const qrPixelSize = 130;
      const qrCellSize = qrPixelSize / qrModuleCount;
      const qrStartX = 465;
      const qrStartY = 75;

      // QR Background card
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(qrStartX - 10, qrStartY - 10, qrPixelSize + 20, qrPixelSize + 20);

      // Dark modules
      ctx.fillStyle = '#0f172a';
      for (let r = 0; r < qrModuleCount; r++) {
        for (let c = 0; c < qrModuleCount; c++) {
          if (qrMatrix[r][c]) {
            ctx.fillRect(
              Math.round(qrStartX + c * qrCellSize),
              Math.round(qrStartY + r * qrCellSize),
              Math.ceil(qrCellSize),
              Math.ceil(qrCellSize)
            );
          }
        }
      }

      // Ticket ID label under QR
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(ticket.ticketId, qrStartX + 12, qrStartY + qrPixelSize + 30);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px monospace';
      ctx.fillText('SCAN TO CHECK-IN', qrStartX + 10, qrStartY + qrPixelSize + 48);

      // Trigger automatic download
      const link = document.createElement('a');
      link.download = `EventFlow_Ticket_${ticket.ticketId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to export ticket image', err);
    }
  };

  // Requirement 4: Automatic ticket download on generation
  useEffect(() => {
    if (isOpen && ticket && !autoDownloadedRef.current) {
      autoDownloadedRef.current = true;
      // Slight delay for smooth visual modal transition
      const timer = setTimeout(() => {
        downloadTicketAsPNG(true);
      }, 700);
      return () => clearTimeout(timer);
    }
    if (!isOpen) {
      autoDownloadedRef.current = false;
    }
  }, [isOpen, ticket]);

  if (!isOpen || !ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-2xl bg-[#0f172a] text-slate-100 rounded-3xl shadow-2xl border border-indigo-500/30 overflow-hidden z-10 animate-in zoom-in-95 duration-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confirmed Banner Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide text-white uppercase font-mono">
                Official Event Ticket Confirmed
              </h3>
              <p className="text-[11px] text-emerald-100 font-mono">
                Your entry pass is activated & ready for scanning
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auto-download confirmation badge */}
        {downloadSuccess && (
          <div className="bg-emerald-950/80 border-b border-emerald-500/30 px-6 py-2.5 flex items-center gap-2 text-xs font-mono text-emerald-300 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Ticket PNG image downloaded automatically to your device!</span>
          </div>
        )}

        {/* Boarding-pass / Ticket Card Container */}
        <div className="p-6 sm:p-8 space-y-6" ref={ticketRef}>
          {/* Ticket visual */}
          <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 to-[#12121e] border border-indigo-500/40 p-6 sm:p-8 shadow-2xl overflow-hidden">
            {/* Cutout circular notches for boarding pass look */}
            <div className="hidden sm:block absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0f172a] border-r border-indigo-500/40" />
            <div className="hidden sm:block absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0f172a] border-l border-indigo-500/40" />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              {/* Left Details */}
              <div className="flex-1 space-y-5">
                <div>
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono font-semibold tracking-wider uppercase mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{ticket.clubName}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                    {ticket.eventTitle}
                  </h2>
                </div>

                {/* Attendee Info Grid */}
                <div className="grid grid-cols-2 gap-3.5 text-xs font-mono pt-3 border-t border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">ATTENDEE</span>
                    <strong className="text-slate-100 font-semibold">{ticket.attendeeName}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">STUDENT ID</span>
                    <strong className="text-indigo-300">{ticket.studentId || 'N/A'}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">DATE & TIME</span>
                    <span className="text-slate-200">{ticket.date} • {ticket.time}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">VENUE</span>
                    <span className="text-slate-200 truncate block" title={ticket.venue}>{ticket.venue}</span>
                  </div>
                </div>

                {/* Ticket ID & Transaction Footer */}
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 block">TICKET ID</span>
                    <strong className="text-sky-400 tracking-wider font-bold">{ticket.ticketId}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">STATUS</span>
                    <span className="text-emerald-400 font-bold uppercase">{ticket.registrationStatus}</span>
                  </div>
                </div>
              </div>

              {/* Right: QR Code Stub */}
              <div className="sm:border-l sm:border-dashed sm:border-slate-800 sm:pl-6 flex flex-col items-center justify-center shrink-0 space-y-2.5">
                <div className="p-2 bg-white rounded-2xl shadow-xl ring-2 ring-indigo-500/40">
                  <QRCodeView value={ticket.qrPayload} size={150} />
                </div>
                <div className="text-center font-mono">
                  <span className="text-[11px] font-bold text-slate-300 block tracking-wider">
                    {ticket.ticketId}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Scan for attendance check-in
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Metadata pill */}
          <div className="text-xs font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <span>Transaction ID: <strong className="text-slate-300">{ticket.transactionId || 'N/A'}</strong></span>
            <span>Fee Paid: <strong className="text-emerald-400">{Number(ticket.amountPaid) === 0 ? 'FREE' : `৳${ticket.amountPaid}`}</strong></span>
            <span>Issued: <strong>{new Date(ticket.generatedAt).toLocaleTimeString()}</strong></span>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-medium transition-colors"
          >
            Done
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={() => downloadTicketAsPNG(false)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Ticket (PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
