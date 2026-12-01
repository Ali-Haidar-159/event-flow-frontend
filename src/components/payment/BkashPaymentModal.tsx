import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, ArrowRight, Lock, Smartphone, KeyRound, AlertCircle, RefreshCw } from 'lucide-react';

interface BkashPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number | string;
  paymentId: string;
  eventTitle: string;
  onPaymentSuccess: (result: { paymentId: string; transactionId: string }) => void;
}

export const BkashPaymentModal: React.FC<BkashPaymentModalProps> = ({
  isOpen,
  onClose,
  amount,
  paymentId,
  eventTitle,
  onPaymentSuccess,
}) => {
  // Steps: 1 = Account Number, 2 = Verification Code (OTP), 3 = PIN
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [phone, setPhone] = useState('01895-661034');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setOtp('');
      setPin('');
      setError(null);
      setLoading(false);
    }
  }, [isOpen, paymentId]);

  if (!isOpen) return null;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 11 || !cleaned.startsWith('01')) {
      setError('Please enter a valid 11-digit Bangladeshi mobile number (01XXXXXXXXX).');
      return;
    }
    setLoading(true);
    // Simulate sending OTP
    setTimeout(() => {
      setLoading(false);
      setOtp('123456'); // pre-fill demo OTP
      setStep(2);
    }, 600);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 6-digit verification code sent to your bKash number.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPin('12345'); // pre-fill demo PIN
      setStep(3);
    }, 500);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!pin || pin.trim().length < 4) {
      setError('Please enter your bKash PIN to authorize the payment.');
      return;
    }
    setLoading(true);

    const generatedTrxId = `TRX${Date.now().toString(36).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`;

    setTimeout(() => {
      setLoading(false);
      onPaymentSuccess({
        paymentId,
        transactionId: generatedTrxId,
      });
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Dark blur backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* bKash Container */}
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 border border-slate-200 my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Authentic bKash Brand Header (#E2136E) */}
        <div className="bg-[#E2136E] text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            {/* bKash Origami Bird Logo SVG */}
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md p-1.5 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                <path
                  d="M10 75 L50 15 L90 55 L50 65 Z"
                  fill="#E2136E"
                />
                <path
                  d="M50 15 L70 40 L50 48 Z"
                  fill="#D00B5E"
                />
                <path
                  d="M30 60 L50 65 L40 85 Z"
                  fill="#B0094F"
                />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight">bKash</span>
                <span className="text-[10px] font-mono uppercase bg-white/20 px-2 py-0.5 rounded-full font-bold">
                  PAYMENT GATEWAY
                </span>
              </div>
              <p className="text-xs text-pink-100 font-medium">
                Merchant: <strong>EventFlow University</strong>
              </p>
            </div>
          </div>

          {/* Amount Badge Banner */}
          <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between">
            <span className="text-xs text-pink-100 font-medium truncate max-w-[200px]" title={eventTitle}>
              {eventTitle}
            </span>
            <div className="text-right">
              <span className="text-[10px] uppercase block tracking-wider text-pink-200 font-mono">
                AMOUNT TO PAY
              </span>
              <strong className="text-xl font-bold font-mono">৳ {amount}</strong>
            </div>
          </div>
        </div>

        {/* Step indicator */}
        <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-100 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-500 font-medium">
            Step {step} of 3: {step === 1 ? 'Mobile Number' : step === 2 ? 'Verification' : 'bKash PIN'}
          </span>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  s === step
                    ? 'bg-[#E2136E] scale-110'
                    : s < step
                    ? 'bg-emerald-500'
                    : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Account Number */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Your bKash Account Number
              </label>
              <div className="relative">
                <Smartphone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  maxLength={11}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 017XXXXXXXX"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 font-mono text-base focus:border-[#E2136E] focus:ring-2 focus:ring-[#E2136E]/20 outline-none transition-all tracking-wider"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-400">
                By clicking Confirm, you agree to the Terms & Conditions of bKash.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-6 rounded-xl bg-[#E2136E] hover:bg-[#c90f61] text-white text-xs font-bold shadow-md shadow-[#E2136E]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>CONFIRM</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Verification Code (OTP) */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Verification Code (OTP)
                </label>
                <span className="text-[11px] font-mono text-emerald-600 font-semibold">
                  Demo Code: 123456
                </span>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 font-mono text-base tracking-widest text-center focus:border-[#E2136E] focus:ring-2 focus:ring-[#E2136E]/20 outline-none transition-all"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Verification code sent to <strong>{phone}</strong>. Resend available in 30s.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-3 px-4 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-6 rounded-xl bg-[#E2136E] hover:bg-[#c90f61] text-white text-xs font-bold shadow-md shadow-[#E2136E]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>VERIFY OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: bKash PIN */}
        {step === 3 && (
          <form onSubmit={handleStep3Submit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Enter bKash PIN
                </label>
                <span className="text-[11px] font-mono text-emerald-600 font-semibold">
                  Demo PIN: 12345
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  maxLength={5}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 5-digit PIN"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 font-mono text-base tracking-widest text-center focus:border-[#E2136E] focus:ring-2 focus:ring-[#E2136E]/20 outline-none transition-all"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                <span>Never share your PIN with anyone. EventFlow does not store your PIN.</span>
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-3 px-4 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-6 rounded-xl bg-[#E2136E] hover:bg-[#c90f61] text-white text-xs font-bold shadow-md shadow-[#E2136E]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <span>CONFIRM PAYMENT (৳ {amount})</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Footer Guarantee */}
        <div className="bg-slate-100 px-6 py-3 text-center border-t border-slate-200">
          <span className="text-[11px] font-mono text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-Bit SSL Encrypted Mock bKash Payment Gateway</span>
          </span>
        </div>
      </div>
    </div>
  );
};
