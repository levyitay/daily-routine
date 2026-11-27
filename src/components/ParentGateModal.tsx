import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, Unlock, Delete, KeyRound } from 'lucide-react';

interface ParentGateModalProps {
  isOpen: boolean;
  savedPin: string | null;
  onSetPin: (newPin: string) => void;
  onClose: () => void;
  onUnlocked: () => void;
}

export const ParentGateModal: React.FC<ParentGateModalProps> = ({
  isOpen,
  savedPin,
  onSetPin,
  onClose,
  onUnlocked,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const isSetupMode = !savedPin;

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePinChange = (nextPin: string) => {
    const digitsOnly = nextPin.replace(/\D/g, '').slice(0, 6);
    setError(false);
    setPin(digitsOnly);

    if (!isSetupMode && digitsOnly.length === 6) {
      if (digitsOnly === savedPin) {
        onUnlocked();
      } else {
        setError(true);
        window.setTimeout(() => setPin(''), 350);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '');
    if (isSetupMode) {
      if (cleaned.length === 6) {
        onSetPin(cleaned);
        onUnlocked();
      } else {
        setError(true);
      }
      return;
    }

    if (cleaned === savedPin) {
      onUnlocked();
    } else {
      setError(true);
      setPin('');
    }
  };

  const handleDigitPress = (digit: string) => {
    if (pin.length < 6) {
      handlePinChange(pin + digit);
    }
  };

  const handleBackspace = () => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
    >
      <div className="bg-white rounded-[2rem] max-w-sm w-full p-5 sm:p-6 shadow-2xl border-4 border-amber-200 animate-pop-check">
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-2 text-amber-700 font-bold text-xs sm:text-sm bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            {isSetupMode ? (
              <KeyRound className="w-4 h-4" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>{isSetupMode ? 'First-Time Setup' : 'Grown-Ups Only'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3
          id="parent-gate-title"
          className="text-xl font-bold font-display text-slate-900 mb-1"
        >
          {isSetupMode ? 'Create Parent PIN' : 'Enter Parent PIN'}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 mb-4">
          {isSetupMode
            ? 'Choose a 6-digit PIN code to protect Parent Edit Mode on this device:'
            : 'Enter your 6-digit PIN code to edit kid profiles and routines:'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-3.5 text-center mb-4">
            <input
              type={isSetupMode ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              autoFocus
              value={pin}
              onChange={(e) => handlePinChange(e.target.value)}
              placeholder="••••••"
              aria-label="6-digit Parent PIN"
              className="w-44 text-center text-2xl tracking-[0.35em] font-bold py-1.5 px-3 rounded-xl border-2 border-amber-300 bg-white text-slate-900 focus:outline-none focus:ring-3 focus:ring-amber-300"
            />

            {error && (
              <p className="text-xs font-bold text-rose-600 mt-2">
                {isSetupMode
                  ? 'Please enter a 6-digit PIN code.'
                  : 'Incorrect PIN code. Please try again.'}
              </p>
            )}

            {/* Touch-Friendly Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2 mt-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigitPress(digit)}
                  className="py-2.5 rounded-xl bg-white hover:bg-amber-50 active:bg-amber-100 border border-slate-200 font-display font-bold text-lg text-slate-800 shadow-2xs cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin('')}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigitPress('0')}
                className="py-2.5 rounded-xl bg-white hover:bg-amber-50 active:bg-amber-100 border border-slate-200 font-display font-bold text-lg text-slate-800 shadow-2xs cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Backspace"
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSetupMode && pin.length !== 6}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold text-sm shadow-sm cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{isSetupMode ? 'Save PIN & Unlock' : 'Unlock'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
