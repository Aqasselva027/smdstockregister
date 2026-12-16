export const GAS_API_URL =
  'https://script.google.com/macros/s/AKfycbwjVSqDN_8e4lYSiHqc9cYpTtTtUNAQLdChUQ3MVWBqh06527VoJpvZUagDsuw-04mVrA/exec';

export type SheetKey =
  | 'Inward Register'
  | 'Master Inventory'
  | 'Outward Issue Log'
  | 'Approved Vendor List (AVL)'
  | 'Stock Summary & ROP';

export interface SheetTabConfig {
  id: SheetKey;
  short: string;
  description: string;
  headerRow: number;
  readOnly: boolean;
  keyColumns: string[];
  filterColumn?: string;
  filterOptions?: { label: string; value: string }[];
  secondaryFilterColumn?: string;
  fieldGroups: { title: string; columns: string[] }[];
}

export interface SheetRow {
  rowNumber: number;
  cells: string[];
}

export interface SheetData {
  headers: string[];
  rows: SheetRow[];
  loadedAt: number;
}

export const SHEET_TABS: SheetTabConfig[] = [
  {
    id: 'Inward Register',
    short: 'Inward',
    description: 'Purchase invoices, GST breakdown, GRN receipt & IQC verification',
    headerRow: 3,
    readOnly: false,
    keyColumns: [
      'Invoice No',
      'Invoice Date',
      'Vendor Name',
      'Item Description',
      'Bill purpose',
      'Quantity',
      'Unit',
      'GRN No.',
      'IQC Status',
    ],
    filterColumn: 'Bill purpose',
    filterOptions: [
      { label: 'All', value: '' },
      { label: 'Stock', value: 'Stock' },
      { label: 'Equipment Mfg', value: 'Expense for Equipment Mfg' },
      { label: 'Tools', value: 'Tools' },
      { label: 'Infrastructure', value: 'Expense for Infrastructure' },
      { label: 'Office', value: 'Expense for Office' },
    ],
    fieldGroups: [
      {
        title: 'Invoice & Vendor Details',
        columns: [
          'Invoice No',
          'Invoice Date',
          'Bill purpose',
          'PO / Order No',
          'Vendor Name',
          'Vendor GSTIN',
          'Vendor Contact',
          'Vendor Location',
        ],
      },
      {
        title: 'Item, Quantity & Taxation',
        columns: [
          'Item Code',
          'Item Description',
          'HSN / SAC',
          'Quantity',
          'Unit',
          'Rate',
          'Taxable Value',
          'GST Rate',
          'CGST',
          'SGST',
          'IGST',
          'Transport Charges',
          'Total Amount',
        ],
      },
      {
        title: 'ISO 13485 GRN & Incoming QC',
        columns: [
          'GRN No.',
          'Receipt Date',
          'Drawing / Spec Rev',
          'Supplier Batch / Serial No.',
          'AVL Verified',
          'COA / MTC Verified',
          'IQC Status',
          'IQC Inspector & Date',
          'Expiry / Cal Due Date',
        ],
      },
      {
        title: 'System Audit & Duplicate Keys',
        columns: [
          'Vendor Key',
          'Line Key',
          'Weak Key',
          'Duplicate Check',
          'GSTIN Check',
          'GST Math Check',
        ],
      },
    ],
  },
  {
    id: 'Master Inventory',
    short: 'Master',
    description: 'Serialized assets, rack locations, VED class & QA release status',
    headerRow: 2,
    readOnly: false,
    keyColumns: [
      'Item Code',
      'Item Name',
      'Category',
      'Stock Code',
      'Stock Location',
      'Available Stock',
      'Min Reorder Level',
      'Stock Status',
      'Working Condition',
    ],
    filterColumn: 'Stock Status',
    filterOptions: [
      { label: 'All', value: '' },
      { label: 'In Stock (IN)', value: 'IN' },
      { label: 'Issued (OUT)', value: 'OUT' },
    ],
    secondaryFilterColumn: 'Category',
    fieldGroups: [
      {
        title: 'Item Identification',
        columns: [
          'Sr.No',
          'Item Code',
          'Item Name',
          'Category',
          'HSN / SAC Code',
          'UOM',
          'Primary Vendor',
          'Product Part No',
          'Stock Code',
          'Bar Code',
        ],
      },
      {
        title: 'Stock Level & Location',
        columns: [
          'Stock Location',
          'Inward',
          'Outward',
          'Available Stock',
          'Min Reorder Level',
          'Stock Status',
          'Working Condition',
          'Gate Pass Eligibility',
        ],
      },
      {
        title: 'ISO 13485 QA & Traceability',
        columns: [
          'GRN Ref',
          'Supplier Batch / Serial No.',
          'Drawing / FW Rev',
          'QA Release Status',
          'Expiry / Cal Due Date',
          'VED Class',
          'Issued To (WO / Device S/N)',
          'Remarks',
        ],
      },
    ],
  },
  {
    id: 'Outward Issue Log',
    short: 'Outward',
    description: 'Material dispatch to work orders, device serials & QA release sign-off',
    headerRow: 2,
    readOnly: false,
    keyColumns: [
      'Issue ID',
      'Issue Date',
      'Item Code',
      'Item Name',
      'Stock Code / Internal Batch',
      'Qty Issued',
      'Work Order / Device Serial No.',
      'Issued By',
      'QA Released Verified',
    ],
    filterColumn: 'QA Released Verified',
    filterOptions: [
      { label: 'All', value: '' },
      { label: 'QA Verified', value: 'Yes' },
      { label: 'Not Verified', value: 'No' },
    ],
    fieldGroups: [
      {
        title: 'Issue & Material Reference',
        columns: [
          'Issue ID',
          'Issue Date',
          'Item Code',
          'Item Name',
          'Stock Code / Internal Batch',
          'Supplier Batch / Serial No.',
          'Qty Issued',
          'UOM',
        ],
      },
      {
        title: 'Work Order & QA Sign-Off',
        columns: [
          'Work Order / Device Serial No.',
          'Equipment Model',
          'Issued By',
          'Received By',
          'QA Released Verified',
          'Remarks',
        ],
      },
    ],
  },
  {
    id: 'Approved Vendor List (AVL)',
    short: 'AVL',
    description: 'Qualified suppliers, criticality tiers, ISO certifications & audit schedule',
    headerRow: 2,
    readOnly: false,
    keyColumns: [
      'Vendor ID',
      'Vendor Name',
      'Location',
      'Contact Details',
      'Supplied Category / Scope',
      'Supplier Criticality',
      'AVL Status',
    ],
    filterColumn: 'AVL Status',
    filterOptions: [
      { label: 'All', value: '' },
      { label: 'Approved', value: 'Approved' },
      { label: 'Pending Review', value: 'Pending Review' },
      { label: 'Conditional', value: 'Conditional' },
      { label: 'Suspended', value: 'Suspended' },
    ],
    fieldGroups: [
      {
        title: 'Vendor Identity & Contact',
        columns: [
          'Vendor ID',
          'Vendor Name',
          'Vendor GSTIN',
          'Contact Details',
          'Location',
          'Supplied Category / Scope',
        ],
      },
      {
        title: 'ISO 13485 Qualification & Audit',
        columns: [
          'Supplier Criticality',
          'Certifications (ISO 9001 / 13485)',
          'AVL Status',
          'Last Audit / Eval Date',
          'Next Re-eval Date',
          'Remarks',
        ],
      },
    ],
  },
  {
    id: 'Stock Summary & ROP',
    short: 'ROP',
    description: 'Automated stock balance, reorder point variance & replenishment alerts',
    headerRow: 8,
    readOnly: true,
    keyColumns: [
      'Item Code',
      'Item Name',
      'Category',
      'Primary Vendor',
      'Total In Stock (IN)',
      'Total Out / Issued',
      'Min Reorder Level (ROP)',
      'Variance vs ROP',
      'Reorder Status',
    ],
    filterColumn: 'Reorder Status',
    filterOptions: [
      { label: 'All', value: '' },
      { label: 'Out of Stock', value: 'OUT OF STOCK - REORDER' },
      { label: 'Low Stock', value: 'LOW STOCK - REORDER' },
      { label: 'Nominal (OK)', value: 'OK' },
    ],
    secondaryFilterColumn: 'Category',
    fieldGroups: [
      {
        title: 'SKU Overview',
        columns: ['Item Code', 'Item Name', 'Category', 'UOM', 'Primary Vendor'],
      },
      {
        title: 'Reorder Point Analysis',
        columns: [
          'Total In Stock (IN)',
          'Total Out / Issued',
          'Min Reorder Level (ROP)',
          'Variance vs ROP',
          'Lead Time (Days)',
          'Reorder Status',
        ],
      },
    ],
  },
];

export const DROPDOWNS: Record<string, string[]> = {
  'Bill purpose': [
    'Stock',
    'Tools',
    'Expense for Infrastructure',
    'Transport Charge for Accessories',
    'Expense for Office',
    'Expense for Equipment Mfg',
    'Transport Charges Sales',
  ],
  'AVL Verified': ['Yes', 'No', 'N/A'],
  'COA / MTC Verified': ['Yes', 'No', 'N/A'],
  'IQC Status': ['Pending IQC', 'Approved', 'Quarantine', 'Rejected / NCR'],
  'QA Release Status': ['Quarantine', 'Released', 'Rejected / NCR'],
  'VED Class': ['Vital', 'Essential', 'Desirable'],
  'QA Released Verified': ['Yes', 'No'],
  'Supplier Criticality': ['Critical', 'Major', 'Minor'],
  'AVL Status': ['Pending Review', 'Approved', 'Conditional', 'Suspended'],
};

const NUMERIC_HEADERS = new Set([
  'Sr.No',
  'Quantity',
  'Rate',
  'Taxable Value',
  'GST Rate',
  'CGST',
  'SGST',
  'IGST',
  'Total Amount',
  'Transport Charges',
  'Available Stock',
  'Min Reorder Level',
  'Qty Issued',
  'Total In Stock (IN)',
  'Total Out / Issued',
  'Min Reorder Level (ROP)',
  'Variance vs ROP',
  'Lead Time (Days)',
]);

const MONO_HEADERS = new Set([
  ...NUMERIC_HEADERS,
  'Invoice No',
  'Invoice Date',
  'Vendor GSTIN',
  'HSN / SAC',
  'HSN / SAC Code',
  'PO / Order No',
  'GRN No.',
  'GRN Ref',
  'Receipt Date',
  'Item Code',
  'Stock Code',
  'Stock Code / Internal Batch',
  'Product Part No',
  'Bar Code',
  'Supplier Batch / Serial No.',
  'Issue ID',
  'Issue Date',
  'Work Order / Device Serial No.',
  'Vendor ID',
  'Vendor Contact',
  'Contact Details',
  'Last Audit / Eval Date',
  'Next Re-eval Date',
  'Expiry / Cal Due Date',
]);

export function isNumericColumn(header: string): boolean {
  return NUMERIC_HEADERS.has(header);
}

export function isMonoColumn(header: string): boolean {
  return MONO_HEADERS.has(header);
}

export function isDateColumn(header: string): boolean {
  return /date/i.test(header);
}

export function parseCurrencyNumber(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

async function postGas<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch(GAS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from Google Sheets endpoint`);
  }
  const json = await response.json();
  if (json && typeof json.error === 'string' && json.error) {
    throw new Error(json.error);
  }
  return json as T;
}

export async function fetchSheetData(tab: SheetTabConfig): Promise<SheetData> {
  const data = await postGas<{ values?: unknown[][] }>({
    action: 'list',
    sheet: tab.id,
  });
  const values = Array.isArray(data.values) ? data.values : [];
  const rawHead = (values[0] || []).map((v) => String(v ?? '').trim());
  while (rawHead.length > 0 && !rawHead[rawHead.length - 1]) {
    rawHead.pop();
  }

  const rows: SheetRow[] = values
    .slice(1)
    .map((cells, idx) => ({
      rowNumber: tab.headerRow + 1 + idx,
      cells: rawHead.map((_, colIdx) =>
        cells[colIdx] == null ? '' : String(cells[colIdx])
      ),
    }))
    .filter(
      (row) =>
        row.cells.some((val) => val.trim() !== '') &&
        !/^total$/i.test(row.cells[0]?.trim() || '')
    );

  return {
    headers: rawHead,
    rows,
    loadedAt: Date.now(),
  };
}

export async function saveSheetRecord(params: {
  sheet: SheetKey;
  rowNumber: number | null;
  values: string[];
  passcode: string;
}): Promise<void> {
  const { sheet, rowNumber, values, passcode } = params;
  if (rowNumber !== null) {
    await postGas({
      action: 'update',
      sheet,
      row: rowNumber,
      values,
      passcode,
    });
  } else {
    await postGas({
      action: 'append',
      sheet,
      values,
      passcode,
    });
  }
}

export interface KpiMetric {
  label: string;
  value: string;
  subtext: string;
  tone?: 'neutral' | 'positive' | 'warning' | 'danger';
}

export function computeSheetKpis(
  tab: SheetTabConfig,
  data: SheetData | undefined,
  filteredRows: SheetRow[]
): KpiMetric[] {
  if (!data) {
    return [
      { label: 'Total Records', value: '—', subtext: 'Syncing sheet' },
      { label: 'Visible', value: '—', subtext: 'Filtered view' },
      { label: 'Fields', value: '—', subtext: 'Columns' },
      { label: 'Status', value: '—', subtext: 'Loading' },
    ];
  }

  const colIndex = (name: string) => data.headers.indexOf(name);
  const rows = data.rows;

  if (tab.id === 'Inward Register') {
    const grnIdx = colIndex('GRN No.');
    const purposeIdx = colIndex('Bill purpose');
    const grnCount = filteredRows.filter(
      (r) => grnIdx >= 0 && r.cells[grnIdx]?.trim() && r.cells[grnIdx]?.trim() !== '-'
    ).length;
    const stockCount = rows.filter(
      (r) => purposeIdx >= 0 && r.cells[purposeIdx] === 'Stock'
    ).length;
    const vendorIdx = colIndex('Vendor Name');
    const uniqueVendors = new Set(
      filteredRows.map((r) => (vendorIdx >= 0 ? r.cells[vendorIdx]?.trim() : '')).filter(Boolean)
    ).size;

    return [
      {
        label: 'Inward Entries',
        value: String(rows.length),
        subtext: `${filteredRows.length} shown`,
      },
      {
        label: 'Stock Purchases',
        value: String(stockCount),
        subtext: 'Bill purpose: Stock',
      },
      {
        label: 'GRN Recorded',
        value: String(grnCount),
        subtext: 'With GRN reference',
        tone: grnCount > 0 ? 'positive' : 'neutral',
      },
      {
        label: 'Active Vendors',
        value: String(uniqueVendors),
        subtext: 'In current view',
      },
    ];
  }

  if (tab.id === 'Master Inventory') {
    const statusIdx = colIndex('Stock Status');
    const locIdx = colIndex('Stock Location');
    const inCount = rows.filter(
      (r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'IN'
    ).length;
    const outCount = rows.filter(
      (r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'OUT'
    ).length;
    const locations = new Set(
      rows
        .map((r) => (locIdx >= 0 ? r.cells[locIdx]?.trim() : ''))
        .filter((v) => v && v !== '-')
    ).size;

    return [
      {
        label: 'Serialized Assets',
        value: String(rows.length),
        subtext: `${filteredRows.length} shown`,
      },
      {
        label: 'In Stock (IN)',
        value: String(inCount),
        subtext: 'Available on floor',
        tone: 'positive',
      },
      {
        label: 'Issued (OUT)',
        value: String(outCount),
        subtext: 'Dispatched / allocated',
        tone: outCount > 0 ? 'warning' : 'neutral',
      },
      {
        label: 'Storage Locations',
        value: String(locations),
        subtext: 'Distinct racks & rooms',
      },
    ];
  }

  if (tab.id === 'Outward Issue Log') {
    const qtyIdx = colIndex('Qty Issued');
    const qaIdx = colIndex('QA Released Verified');
    const totalQty = filteredRows.reduce(
      (sum, r) => sum + parseCurrencyNumber(qtyIdx >= 0 ? r.cells[qtyIdx] : ''),
      0
    );
    const verifiedCount = rows.filter(
      (r) => qaIdx >= 0 && r.cells[qaIdx].toLowerCase() === 'yes'
    ).length;

    return [
      {
        label: 'Total Issues',
        value: String(rows.length),
        subtext: `${filteredRows.length} shown`,
      },
      {
        label: 'Total Qty Issued',
        value: String(totalQty),
        subtext: 'Units in current view',
      },
      {
        label: 'QA Verified',
        value: String(verifiedCount),
        subtext: 'ISO 13485 sign-off',
        tone: verifiedCount > 0 ? 'positive' : 'neutral',
      },
      {
        label: 'Tracked Fields',
        value: String(data.headers.length),
        subtext: 'Traceability columns',
      },
    ];
  }

  if (tab.id === 'Approved Vendor List (AVL)') {
    const statusIdx = colIndex('AVL Status');
    const locIdx = colIndex('Location');
    const approved = rows.filter(
      (r) => statusIdx >= 0 && r.cells[statusIdx] === 'Approved'
    ).length;
    const pending = rows.filter(
      (r) => statusIdx >= 0 && r.cells[statusIdx] === 'Pending Review'
    ).length;
    const regions = new Set(
      rows
        .map((r) => (locIdx >= 0 ? r.cells[locIdx]?.trim() : ''))
        .filter((v) => v && v !== '-')
    ).size;

    return [
      {
        label: 'Registered Vendors',
        value: String(rows.length),
        subtext: `${filteredRows.length} shown`,
      },
      {
        label: 'AVL Approved',
        value: String(approved),
        subtext: 'Audit qualified',
        tone: approved > 0 ? 'positive' : 'neutral',
      },
      {
        label: 'Pending Review',
        value: String(pending),
        subtext: 'Awaiting evaluation',
        tone: pending > 0 ? 'warning' : 'neutral',
      },
      {
        label: 'Supplier Locations',
        value: String(regions),
        subtext: 'Cities & GST states',
      },
    ];
  }

  // Stock Summary & ROP
  const statusIdx = colIndex('Reorder Status');
  const okCount = rows.filter(
    (r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'OK'
  ).length;
  const lowCount = rows.filter(
    (r) => statusIdx >= 0 && /low stock/i.test(r.cells[statusIdx])
  ).length;
  const outCount = rows.filter(
    (r) => statusIdx >= 0 && /out of stock/i.test(r.cells[statusIdx])
  ).length;

  return [
    {
      label: 'Tracked SKUs',
      value: String(rows.length),
      subtext: `${filteredRows.length} shown`,
    },
    {
      label: 'Nominal (OK)',
      value: String(okCount),
      subtext: 'Above reorder point',
      tone: 'positive',
    },
    {
      label: 'Low Stock Reorder',
      value: String(lowCount),
      subtext: 'At or below ROP',
      tone: lowCount > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Out of Stock',
      value: String(outCount),
      subtext: 'Immediate procurement',
      tone: outCount > 0 ? 'danger' : 'neutral',
    },
  ];
}

export function exportRowsToCsv(
  sheetName: string,
  headers: string[],
  rows: SheetRow[]
): void {
  const escapeCell = (val: string) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.cells.map(escapeCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = sheetName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `sastha-medistek-${slug}-${dateStr}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
