import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Printer,
  RotateCcw,
  ExternalLink,
  Check,
  AlertTriangle,
  Eraser,
} from 'lucide-react';
import { SheetData } from '../lib/sheets';

interface ServiceDocumentViewProps {
  masterInventory?: SheetData;
}

type VisitType = 'Installation' | 'Service' | 'Preventive Maintenance';
type WorkStatus = 'Working' | 'Requires Follow-up';

interface SignaturePadProps {
  label: string;
  nameValue: string;
  namePlaceholder: string;
  onNameChange: (val: string) => void;
  resetSignal: number;
}

function SignaturePad({
  label,
  nameValue,
  namePlaceholder,
  onNameChange,
  resetSignal,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Save current drawing if resizing
    let snapshot: ImageData | null = null;
    if (canvas.width > 0 && canvas.height > 0) {
      try {
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        snapshot = null;
      }
    }

    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1f3550';

    if (snapshot) {
      try {
        ctx.putImageData(snapshot, 0, 0);
      } catch {
        // ignore dimension mismatch on resize
      }
    }
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  const clearPad = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    if (resetSignal > 0) {
      clearPad();
    }
  }, [resetSignal, clearPad]);

  const getPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPosRef.current = getPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const nextPos = getPoint(e.clientX, e.clientY);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(nextPos.x, nextPos.y);
    ctx.stroke();
    lastPosRef.current = nextPos;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-200 print:text-[#1f3550]">
        {label}
      </label>
      <input
        type="text"
        value={nameValue}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder={namePlaceholder}
        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550] dark:focus:ring-teal-500"
      />
      <div className="relative rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-[#fcfcfb] print:border-solid print:border-slate-300 print:bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[110px] block touch-none cursor-crosshair"
        />
        <button
          type="button"
          onClick={clearPad}
          className="print:hidden absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 bg-white/95 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Eraser className="w-3 h-3" />
          Clear
        </button>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-500">
        Sign above
      </p>
    </div>
  );
}

export function ServiceDocumentView({ masterInventory }: ServiceDocumentViewProps) {
  const today = new Date().toISOString().split('T')[0];

  const [visitDate, setVisitDate] = useState(today);
  const [reportNo, setReportNo] = useState('');
  const [visitType, setVisitType] = useState<VisitType>('Installation');

  const [instName, setInstName] = useState('');
  const [instLocation, setInstLocation] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactNumber, setContactNumber] = useState('');

  const [equipModel, setEquipModel] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [workDate, setWorkDate] = useState('');
  const [engineerName, setEngineerName] = useState('');

  const [workDone, setWorkDone] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [status, setStatus] = useState<WorkStatus>('Working');

  const [custName, setCustName] = useState('');
  const [engName2, setEngName2] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const equipmentPresets = useMemo(() => {
    if (!masterInventory) return [];
    const nameIdx = masterInventory.headers.indexOf('Item Name');
    const stockCodeIdx = masterInventory.headers.indexOf('Stock Code');
    const serialIdx = masterInventory.headers.indexOf('Supplier Batch / Serial No.');
    const catIdx = masterInventory.headers.indexOf('Category');

    if (nameIdx < 0) return [];

    return masterInventory.rows
      .filter((r) => {
        const cat = catIdx >= 0 ? r.cells[catIdx] : '';
        return /x-ray|system|mechanical/i.test(cat) || Boolean(r.cells[stockCodeIdx]?.trim());
      })
      .slice(0, 60)
      .map((r) => {
        const name = r.cells[nameIdx] || '';
        const stockCode = stockCodeIdx >= 0 ? r.cells[stockCodeIdx] : '';
        const sn = serialIdx >= 0 ? r.cells[serialIdx] : '';
        return {
          key: String(r.rowNumber),
          label: stockCode && stockCode !== '-' ? `${stockCode} · ${name}` : name,
          model: name,
          serial: sn && sn !== '-' ? sn : stockCode !== '-' ? stockCode : '',
        };
      });
  }, [masterInventory]);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setVisitDate(new Date().toISOString().split('T')[0]);
    setReportNo('');
    setVisitType('Installation');
    setInstName('');
    setInstLocation('');
    setContactPerson('');
    setContactNumber('');
    setEquipModel('');
    setSerialNo('');
    setWorkDate('');
    setEngineerName('');
    setWorkDone('');
    setPartsReplaced('');
    setStatus('Working');
    setCustName('');
    setEngName2('');
    setResetSignal((n) => n + 1);
    setConfirmReset(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-[780px] mx-auto space-y-4 print:max-w-none print:space-y-2.5">
      {/* Top Action Bar (Hidden on Print) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] px-4 py-3">
        <div className="text-xs text-slate-600 dark:text-slate-400">
          Fill on site, capture customer &amp; engineer signatures, then print or save as PDF.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/service-register.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18222D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Standalone HTML
          </a>
          <button
            type="button"
            onClick={handleReset}
            onBlur={() => setConfirmReset(false)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              confirmReset
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18222D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {confirmReset ? 'Click again to clear' : 'Reset Form'}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0B6E6E] hover:bg-[#095959] dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Save as PDF / Print
          </button>
        </div>
      </div>

      {/* Official Letterhead */}
      <div className="print-letterhead rounded-xl print:rounded-none bg-gradient-to-br from-[#1f3550] to-[#2c4a6b] text-white px-5 py-4 border border-[#1f3550]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/smd-logo.png"
              alt="Sastha Medistek logo"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full bg-white p-1 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-[15px] font-bold tracking-wide leading-snug text-white">
                SASTHA MEDISTEK DEVICES PRIVATE LIMITED
              </h2>
              <p className="text-[11px] text-[#c9d6e2] leading-snug mt-0.5">
                Medical Imaging &amp; X-Ray Equipment
                <br />
                No.37, Pl.No.135/1, Siyoon Nagar, Theeyambakkam, Madhavaram, Chennai – 600 060
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <img
              src="/assets/arramex-logo.png"
              alt="ArrameX logo"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
            <div className="leading-none">
              <span className="block text-base font-extrabold tracking-tight text-white">
                ArrameX
              </span>
              <span className="block text-[9px] font-medium tracking-wider text-[#c9d6e2] uppercase mt-0.5">
                HF Digital X-Rays
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Document Title */}
      <div className="text-center pt-1 pb-0.5">
        <h3 className="font-display text-lg font-bold text-[#1f3550] dark:text-slate-100 print:text-[#1f3550]">
          Service &amp; Installation Register
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-500">
          Field Installation, Preventive Maintenance &amp; Service Record
        </p>
      </div>

      {/* Visit Details */}
      <section className="print-avoid-break rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] print:bg-white print:border-slate-300 p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold tracking-wider uppercase text-[#c4811c] dark:text-amber-400 print:text-[#b77414]">
          Visit Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Report No. (optional)
            </label>
            <input
              type="text"
              value={reportNo}
              onChange={(e) => setReportNo(e.target.value)}
              placeholder="e.g. SR-0142"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-2">
            Type of Visit
          </span>
          <div className="flex flex-wrap gap-2">
            {(['Installation', 'Service', 'Preventive Maintenance'] as VisitType[]).map(
              (type) => {
                const selected = visitType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setVisitType(type)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1f3550] border-[#1f3550] text-white print:bg-[#1f3550] print:text-white'
                        : 'bg-slate-50 dark:bg-[#0B1117] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 print:bg-white print:text-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* Institute / Customer Details */}
      <section className="print-avoid-break rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] print:bg-white print:border-slate-300 p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold tracking-wider uppercase text-[#c4811c] dark:text-amber-400 print:text-[#b77414]">
          Institute / Customer Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Institute Name
            </label>
            <input
              type="text"
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              placeholder="Hospital / clinic name"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={instLocation}
              onChange={(e) => setInstLocation(e.target.value)}
              placeholder="City / area"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Contact Person
            </label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Contact Number
            </label>
            <input
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
        </div>
      </section>

      {/* Equipment Details */}
      <section className="print-avoid-break rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] print:bg-white print:border-slate-300 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold tracking-wider uppercase text-[#c4811c] dark:text-amber-400 print:text-[#b77414]">
            Equipment Details
          </h4>
          {equipmentPresets.length > 0 && (
            <select
              value=""
              onChange={(e) => {
                const chosen = equipmentPresets.find((p) => p.key === e.target.value);
                if (chosen) {
                  setEquipModel(chosen.model);
                  if (chosen.serial) setSerialNo(chosen.serial);
                }
              }}
              aria-label="Fill from Master Inventory"
              className="print:hidden px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1117] text-slate-700 dark:text-slate-200 max-w-[260px]"
            >
              <option value="">Auto-fill from Master Inventory...</option>
              {equipmentPresets.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Equipment Name / Model
            </label>
            <input
              type="text"
              value={equipModel}
              onChange={(e) => setEquipModel(e.target.value)}
              placeholder="e.g. Mobile DR X-Ray"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Serial Number
            </label>
            <input
              type="text"
              value={serialNo}
              onChange={(e) => setSerialNo(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Date of Installation / Service
            </label>
            <input
              type="date"
              value={workDate}
              onChange={(e) => setWorkDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
              Engineer Name
            </label>
            <input
              type="text"
              value={engineerName}
              onChange={(e) => setEngineerName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
            />
          </div>
        </div>
      </section>

      {/* Service / Installation Report */}
      <section className="print-avoid-break rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] print:bg-white print:border-slate-300 p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold tracking-wider uppercase text-[#c4811c] dark:text-amber-400 print:text-[#b77414]">
          Service / Installation Report
        </h4>
        <div>
          <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
            Work Done / Observations
          </label>
          <textarea
            rows={3}
            value={workDone}
            onChange={(e) => setWorkDone(e.target.value)}
            placeholder="Describe the work carried out and any observations"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-1.5">
            Parts Replaced (if any)
          </label>
          <textarea
            rows={2}
            value={partsReplaced}
            onChange={(e) => setPartsReplaced(e.target.value)}
            placeholder="List part name, stock code, and quantity"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:bg-white print:text-slate-900 print:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1f3550]"
          />
        </div>
        <div>
          <span className="block text-xs font-semibold text-[#1f3550] dark:text-slate-300 print:text-[#1f3550] mb-2">
            Status After Work
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatus('Working')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                status === 'Working'
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-slate-50 dark:bg-[#0B1117] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 print:bg-white'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              Working
            </button>
            <button
              type="button"
              onClick={() => setStatus('Requires Follow-up')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                status === 'Requires Follow-up'
                  ? 'bg-amber-700 border-amber-700 text-white'
                  : 'bg-slate-50 dark:bg-[#0B1117] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 print:bg-white'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Requires Follow-up
            </button>
          </div>
        </div>
      </section>

      {/* Acknowledgement & Signatures */}
      <section className="print-avoid-break rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] print:bg-white print:border-slate-300 p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold tracking-wider uppercase text-[#c4811c] dark:text-amber-400 print:text-[#b77414]">
          Acknowledgement
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SignaturePad
            label="Customer Representative"
            nameValue={custName}
            namePlaceholder="Representative name"
            onNameChange={setCustName}
            resetSignal={resetSignal}
          />
          <SignaturePad
            label="Service Engineer"
            nameValue={engName2}
            namePlaceholder="Engineer name"
            onNameChange={setEngName2}
            resetSignal={resetSignal}
          />
        </div>

        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1117] print:bg-white print:border-slate-300 h-[68px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          Institute Seal
        </div>
      </section>

      {/* Official Footer */}
      <footer className="text-center pt-3 pb-2 border-t border-slate-200 dark:border-slate-800 print:border-slate-300 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600 leading-relaxed">
        For <strong className="text-[#1f3550] dark:text-slate-200 print:text-[#1f3550]">Sastha Medistek Devices Private Limited</strong>
        <br />
        Authorized Signatory — M. Vel Murugan, Managing Director — +91 98843 59829
      </footer>
    </div>
  );
}
