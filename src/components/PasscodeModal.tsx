import { FormEvent, useEffect, useRef, useState } from 'react';
import { Lock, X, AlertCircle } from 'lucide-react';

interface PasscodeModalProps {
  open: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: (passcode: string) => void;
}

export function PasscodeModal({
  open,
  errorMessage,
  onCancel,
  onConfirm,
}: PasscodeModalProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setValue('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passcode-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#0B6E6E] dark:text-teal-400 shrink-0" />
            <h2
              id="passcode-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Editing Passcode Required
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Enter your Sastha Medistek sheet editing passcode to write changes to Google Sheets. It is kept only for this browser session.
          </p>

          <div>
            <label
              htmlFor="smd-passcode-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Passcode
            </label>
            <input
              ref={inputRef}
              id="smd-passcode-input"
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter passcode"
              autoComplete="current-password"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B6E6E] dark:focus:ring-teal-500"
            />
          </div>

          {errorMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D131A]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!value.trim()}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#0B6E6E] hover:bg-[#095959] dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-50 transition-colors cursor-pointer"
          >
            Verify &amp; Save
          </button>
        </div>
      </form>
    </div>
  );
}
