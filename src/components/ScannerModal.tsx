import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, AlertCircle } from 'lucide-react';

interface ScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

export function ScannerModal({ open, onClose, onScan }: ScannerModalProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onCloseRef = useRef(onClose);
  const onScanRef = useRef(onScan);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  onCloseRef.current = onClose;
  onScanRef.current = onScan;

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let started = false;
    setError(null);
    setStarting(true);

    const elementId = 'smd-qr-reader';
    const qr = new Html5Qrcode(elementId);
    scannerRef.current = qr;

    const safeStopAndClear = async (instance: Html5Qrcode) => {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {
        // Ignore stop errors if scanner already stopped or failed to start
      }
      try {
        instance.clear();
      } catch {
        // Ignore DOM clear errors
      }
    };

    const startPromise = qr
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (cancelled) return;
          cancelled = true;
          onScanRef.current(decodedText);
          scannerRef.current = null;
          safeStopAndClear(qr).finally(() => {
            onCloseRef.current();
          });
        },
        () => {}
      )
      .then(() => {
        started = true;
        if (cancelled) {
          return safeStopAndClear(qr);
        }
        setStarting(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setStarting(false);
          setError(
            typeof err === 'string'
              ? err
              : err?.message || 'Camera access was denied or unavailable on this device.'
          );
        }
      });

    return () => {
      cancelled = true;
      scannerRef.current = null;
      if (started) {
        void safeStopAndClear(qr);
      } else {
        void startPromise.finally(() => safeStopAndClear(qr));
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Camera className="w-4 h-4 text-[#0B6E6E] dark:text-teal-400 shrink-0" />
            <h2
              id="scanner-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              Scan Barcode or QR Code
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 min-h-[260px] flex items-center justify-center">
            <div id="smd-qr-reader" className="w-full" />
            {starting && !error && (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-300 bg-slate-950/80">
                Initializing camera...
              </p>
            )}
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-sm text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Point your camera at a Stock Code, Item Code, or Part Barcode to filter the active register.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D131A]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
