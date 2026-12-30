// Sastha Medistek Stock & ISO 13485 Automation + Portal API (Code.gs / vercel.gs)
// Paste into Google Sheet -> Extensions -> Apps Script -> Code.gs (replacing existing code)
// Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy

const PASSCODE = 'SET_A_STRONG_PASSCODE_HERE'; // <-- Change before deploying
const BILL_FOLDER_ID = '1ZUv0LkznSPu_M3HdgY5HUus__33ZeHbT'; // Synchronised Google Drive parent folder
const BILL_FOLDER_NAME = 'Sastha Medistek - Inward Bills (PDF & Images)';
const BILL_COL_NAME = 'Bill File (PDF / Image)';

const SHEET_CONFIG = {
  'Inward Register':            { headerKey: 'Invoice No', readOnly: false },
  'Master Inventory':           { headerKey: 'Sr.No',      readOnly: false },
  'Outward Issue Log':          { headerKey: 'Issue ID',   readOnly: false },
  'Approved Vendor List (AVL)': { headerKey: 'Vendor ID',  readOnly: false },
  'Stock Summary & ROP':        { headerKey: 'Item Code',  readOnly: true  },
  'Document Log':               { headerKey: 'Doc No.',    readOnly: false },
  'Products Catalog':           { headerKey: 'Product ID', readOnly: false },
  'Product Groups':             { headerKey: 'Group ID',   readOnly: false },
  'Service Log':                { headerKey: 'Report No.', readOnly: false },
  'Activity Log':               { headerKey: 'Event ID',   readOnly: false },
  'Users & Access':             { headerKey: 'Email',      readOnly: false }
};

const AUTO_CREATE_HEADERS = {
  'Service Log': [
    'Report No.', 'Visit Date', 'Visit Type', 'Institute Name', 'Location',
    'Contact Person', 'Contact Number', 'Equipment Model', 'Serial No.',
    'Work Date', 'Engineer Name', 'Work Done / Observations', 'Parts Replaced',
    'Status After Work', 'Customer Rep', 'Saved At'
  ],
  'Document Log': [
    'Doc No.', 'Doc Type', 'Doc Date', 'Party / Customer Name', 'Party GSTIN',
    'Party Contact', 'Ref No.', 'Purpose', 'Vehicle / Dispatch Info', 'Items Summary',
    'Total Qty', 'Taxable Value', 'GST Amount', 'Grand Total', 'Due / Return Date',
    'Status', 'Return Date', 'Remarks / Terms'
  ],
  'Products Catalog': [
    'Product ID', 'Product Name', 'Category', 'Power Rating', 'kV Range',
    'mA Range', 'Focal Spot', 'UI / Console', 'Key Features', 'Applications',
    'Full Specs', 'HSN Code', 'GST Rate', 'Unit Price', 'Status'
  ],
  'Product Groups': [
    'Group ID', 'Group Name', 'Category', 'Base Product ID', 'HSN Code',
    'GST Rate', 'Unit Price', 'Description / Specs', 'Accessories JSON',
    'Status', 'Updated At'
  ],
  'Activity Log': [
    'Event ID', 'Timestamp', 'Event Type', 'Ref / Doc No.', 'Item Code',
    'Item Name', 'Stock Code / S/N', 'Qty', 'UOM', 'From Location',
    'To Location / Site', 'Engineer / Party', 'Prev Stock', 'New Stock',
    'Performed By', 'Source', 'Remarks'
  ],
  'Users & Access': [
    'Email', 'Full Name', 'Role', 'Active',
    'Inward Register', 'Master Inventory', 'Outward Issue Log', 'AVL',
    'Stock Summary & ROP', 'ISO Alerts', 'Gate Pass & Activity',
    'GRN & Barcode', 'Documents Studio', 'Service Report', 'Users & Access',
    'Last Login', 'Updated By', 'Notes'
  ]
};

const INITIAL_ADMIN_EMAIL = 'aqasteamchat@gmail.com';

function out(o) {
  return ContentService
    .createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Sastha Medistek Automation')
    .addItem('1. Create GRNs for All Existing Inward Items', 'generateAllExistingGRNs')
    .addItem('2. Promote Approved Inward Items to Master Stock', 'promoteApprovedInwardToMaster')
    .addItem('3. Generate Traceability Barcodes & Sync Tabs', 'syncBarcodesAndTabs')
    .addItem('4. Sync Drive Folder Bills to Inward Register', 'syncDriveBillsToInwardMenu')
    .addItem('5. Run Full Automation (GRNs + Master + Barcodes + AVL + Drive)', 'runFullTraceabilityAutomation')
    .addItem('6. Process Incoming Bills (Gemini OCR → Inward)', 'processIncomingBillsMenu')
    .addSeparator()
    .addItem('Ensure "Bill File (PDF / Image)" Column', 'ensureBillFileColumnAction')
    .addItem('Ensure "Users & Access" Permission Sheet', 'ensureUsersAccessSheetAction')
    .addItem('Install / Verify Auto Trigger', 'installAutomationTrigger')
    .addItem('Install Hourly Incoming Bill OCR Trigger', 'installBillIngestionTrigger')
    .addToUi();
}

function getBillFolder_() {
  if (BILL_FOLDER_ID) {
    try {
      return DriveApp.getFolderById(BILL_FOLDER_ID);
    } catch (e) {}
  }
  const folders = DriveApp.getFoldersByName(BILL_FOLDER_NAME);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(BILL_FOLDER_NAME);
}

function findTableStart(sh, headerKey) {
  const maxR = Math.min(15, sh.getLastRow());
  const maxC = Math.min(10, sh.getLastColumn());
  if (maxR < 1 || maxC < 1) return { row: 1, col: 1 };
  const grid = sh.getRange(1, 1, maxR, maxC).getDisplayValues();
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (String(grid[r][c]).trim() === headerKey) {
        return { row: r + 1, col: c + 1 };
      }
    }
  }
  return { row: 1, col: 1 };
}

const USERS_ACCESS_ROLES = ['Admin', 'Storekeeper', 'Service Engineer', 'Sales & Docs', 'Viewer', 'Custom'];

function applyUsersAccessFormatting_(sh, headers, maxRow) {
  const hdrs = Array.isArray(headers) && headers.length > 0 ? headers : AUTO_CREATE_HEADERS['Users & Access'];
  const lastRow = Math.max(200, Number(maxRow) || sh.getLastRow() || 200);
  try {
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, hdrs.length)
      .setFontWeight('bold')
      .setBackground('#0b6e6e')
      .setFontColor('#ffffff');
  } catch (e) {}

  try {
    const numRows = lastRow - 1;
    const roleIdx = hdrs.indexOf('Role');
    if (roleIdx >= 0) {
      const roleRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(USERS_ACCESS_ROLES, true)
        .setAllowInvalid(true)
        .build();
      sh.getRange(2, roleIdx + 1, numRows, 1).setDataValidation(roleRule);
    }

    const activeIdx = hdrs.indexOf('Active');
    if (activeIdx >= 0) {
      const activeRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(['Yes', 'No'], true)
        .setAllowInvalid(false)
        .build();
      sh.getRange(2, activeIdx + 1, numRows, 1).setDataValidation(activeRule);
    }

    const roAreas = { 'Stock Summary & ROP': true };
    const areaNames = [
      'Inward Register', 'Master Inventory', 'Outward Issue Log', 'AVL',
      'Stock Summary & ROP', 'ISO Alerts', 'Gate Pass & Activity',
      'GRN & Barcode', 'Documents Studio', 'Service Report', 'Users & Access'
    ];
    const editRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Edit', 'View', 'None'], true)
      .setAllowInvalid(false)
      .build();
    const viewRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['View', 'None'], true)
      .setAllowInvalid(false)
      .build();

    areaNames.forEach(function (name) {
      const idx = hdrs.indexOf(name);
      if (idx >= 0) {
        sh.getRange(2, idx + 1, numRows, 1).setDataValidation(roAreas[name] ? viewRule : editRule);
      }
    });
  } catch (e) {}

  try {
    const widths = {
      'Email': 230, 'Full Name': 165, 'Role': 140, 'Active': 76,
      'Last Login': 155, 'Updated By': 220, 'Notes': 220
    };
    hdrs.forEach(function (h, i) {
      sh.setColumnWidth(i + 1, widths[h] || 132);
    });
  } catch (e) {}
}

function normalizeUserPerm_(raw, area) {
  const v = String(raw == null ? '' : raw).trim().toLowerCase();
  if (v === 'edit' || v === 'write' || v === 'full' || v === 'rw') {
    return area === 'Stock Summary & ROP' ? 'View' : 'Edit';
  }
  if (v === 'view' || v === 'read' || v === 'readonly' || v === 'ro') {
    return 'View';
  }
  return 'None';
}

function upsertUserAccess_(ss, q) {
  const sh = ensureAutoSheet(ss, 'Users & Access');
  const start = findTableStart(sh, 'Email');
  const h = start.row;
  const c0 = start.col;
  const numCols = Math.max(AUTO_CREATE_HEADERS['Users & Access'].length, sh.getLastColumn() - c0 + 1);
  const headers = sh.getRange(h, c0, 1, numCols).getDisplayValues()[0]
    .map(function (x) { return String(x || '').trim(); });
  while (headers.length > 0 && !headers[headers.length - 1]) headers.pop();

  const map = colIndexMap(headers);
  const emailCol = map['Email'];
  if (emailCol === undefined || emailCol < 0) {
    throw 'Users & Access sheet is missing the "Email" header column.';
  }

  const userObj = (q && q.user && typeof q.user === 'object') ? q.user : null;
  const rawValues = Array.isArray(q && q.values) ? q.values : null;

  let email = '';
  if (userObj && userObj.email) email = userObj.email;
  else if (q && q.email) email = q.email;
  else if (rawValues && rawValues[emailCol] != null) email = rawValues[emailCol];
  email = String(email || '').trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw 'Enter a valid Google email address.';
  }

  const isOwner = email === INITIAL_ADMIN_EMAIL.toLowerCase();
  const lastR = sh.getLastRow();
  let matchedRow = 0;
  let existingRow = null;
  if (lastR > h) {
    const existingGrid = sh.getRange(h + 1, c0, lastR - h, headers.length).getDisplayValues();
    for (let i = 0; i < existingGrid.length; i++) {
      if (String(existingGrid[i][emailCol] || '').trim().toLowerCase() === email) {
        matchedRow = h + 1 + i;
        existingRow = existingGrid[i];
        break;
      }
    }
  }

  const areaSet = {
    'Inward Register': true, 'Master Inventory': true, 'Outward Issue Log': true,
    'AVL': true, 'Stock Summary & ROP': true, 'ISO Alerts': true,
    'Gate Pass & Activity': true, 'GRN & Barcode': true, 'Documents Studio': true,
    'Service Report': true, 'Users & Access': true
  };

  const outRow = headers.map(function (hdr, idx) {
    if (hdr === 'Email') return email;
    if (hdr === 'Full Name') {
      if (userObj && userObj.fullName !== undefined) return String(userObj.fullName || '').trim();
      if (rawValues && rawValues[idx] !== undefined) return String(rawValues[idx] || '').trim();
      return existingRow ? existingRow[idx] : '';
    }
    if (hdr === 'Role') {
      const r = userObj && userObj.role !== undefined
        ? String(userObj.role || '').trim()
        : (rawValues && rawValues[idx] !== undefined ? String(rawValues[idx] || '').trim() : (existingRow ? existingRow[idx] : 'Custom'));
      return r || 'Custom';
    }
    if (hdr === 'Active') {
      if (isOwner) return 'Yes';
      let aRaw = '';
      if (userObj && userObj.active !== undefined) {
        return userObj.active === true || /^yes|true|1|active$/i.test(String(userObj.active).trim()) ? 'Yes' : 'No';
      }
      if (rawValues && rawValues[idx] !== undefined) aRaw = String(rawValues[idx] || '').trim();
      else if (existingRow) aRaw = String(existingRow[idx] || 'Yes').trim();
      return /^no|false|0|blocked|inactive$/i.test(aRaw) ? 'No' : 'Yes';
    }
    if (hdr === 'Last Login') {
      if (userObj && userObj.lastLogin) return String(userObj.lastLogin);
      if (rawValues && rawValues[idx]) return String(rawValues[idx]);
      return existingRow ? existingRow[idx] : '';
    }
    if (hdr === 'Updated By') {
      if (userObj && userObj.updatedBy) return String(userObj.updatedBy).trim();
      if (rawValues && rawValues[idx] !== undefined) return String(rawValues[idx] || '').trim();
      return 'Admin (' + new Date().toISOString().slice(0, 10) + ')';
    }
    if (hdr === 'Notes') {
      if (userObj && userObj.notes !== undefined) return String(userObj.notes || '').trim();
      if (rawValues && rawValues[idx] !== undefined) return String(rawValues[idx] || '').trim();
      return existingRow ? existingRow[idx] : '';
    }
    if (areaSet[hdr]) {
      if (isOwner && hdr === 'Users & Access') return 'Edit';
      if (userObj && userObj.permissions && userObj.permissions[hdr] !== undefined) {
        return normalizeUserPerm_(userObj.permissions[hdr], hdr);
      }
      if (rawValues && rawValues[idx] !== undefined) {
        return normalizeUserPerm_(rawValues[idx], hdr);
      }
      return existingRow ? normalizeUserPerm_(existingRow[idx], hdr) : 'None';
    }
    if (rawValues && rawValues[idx] !== undefined) return rawValues[idx];
    return existingRow ? existingRow[idx] : '';
  });

  const targetRow = matchedRow || (lastR + 1);
  sh.getRange(targetRow, c0, 1, outRow.length).setValues([outRow]);
  if (targetRow > 200) {
    applyUsersAccessFormatting_(sh, headers, targetRow + 20);
  }
  return {
    ok: true,
    mode: matchedRow ? 'updated' : 'added',
    row: targetRow,
    email: email,
    sheet: 'Users & Access',
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName()
  };
}

function ensureAutoSheet(ss, sheetName) {
  const headers = AUTO_CREATE_HEADERS[sheetName];
  if (!headers) return null;
  let sh = ss.getSheetByName(sheetName);
  let isFresh = false;
  if (!sh) {
    sh = ss.insertSheet(sheetName);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    isFresh = true;
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    isFresh = true;
  }
  if (sheetName === 'Users & Access') {
    if (isFresh || sh.getLastRow() < 2) {
      const nowIso = new Date().toISOString();
      const adminRow = [
        INITIAL_ADMIN_EMAIL, 'Administrator', 'Admin', 'Yes',
        'Edit', 'Edit', 'Edit', 'Edit',
        'View', 'Edit', 'Edit',
        'Edit', 'Edit', 'Edit', 'Edit',
        '', 'System Seed', 'Initial Owner / Admin'
      ];
      sh.getRange(2, 1, 1, adminRow.length).setValues([adminRow]);
      try {
        sh.getRange(2, 16).setNote('Updated automatically on sign-in (' + nowIso + ')');
      } catch (e) {}
    }
    if (isFresh) {
      applyUsersAccessFormatting_(sh, headers, Math.max(200, sh.getLastRow() + 50));
    }
  }
  return sh;
}

function ensureUsersAccessSheetAction() {
  const ss = SpreadsheetApp.getActive();
  const sh = ensureAutoSheet(ss, 'Users & Access');
  applyUsersAccessFormatting_(sh, AUTO_CREATE_HEADERS['Users & Access'], Math.max(200, sh.getLastRow() + 50));
  SpreadsheetApp.getUi().alert('Verified "Users & Access" sheet with dropdown validations and initial Admin: ' + INITIAL_ADMIN_EMAIL);
}

function getSheetTable(ss, sheetName) {
  const cfg = SHEET_CONFIG[sheetName];
  if (!cfg) throw 'Unknown sheet: ' + sheetName;
  let sh = ss.getSheetByName(sheetName);
  if (!sh && AUTO_CREATE_HEADERS[sheetName]) {
    sh = ensureAutoSheet(ss, sheetName);
  }
  if (!sh) throw 'Sheet tab not found: ' + sheetName;
  const start = findTableStart(sh, cfg.headerKey);
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  const numCols = Math.max(1, lastCol - start.col + 1);
  const headers = sh.getRange(start.row, start.col, 1, numCols).getDisplayValues()[0]
    .map(function (h) { return String(h || '').trim(); });
  while (headers.length > 0 && !headers[headers.length - 1]) headers.pop();
  const numRows = Math.max(0, lastRow - start.row);
  const rows = numRows > 0
    ? sh.getRange(start.row + 1, start.col, numRows, headers.length).getDisplayValues()
    : [];
  return { sh: sh, cfg: cfg, headerRow: start.row, colStart: start.col, headers: headers, rows: rows };
}

function colIndexMap(headers) {
  const map = {};
  headers.forEach(function (h, i) { map[String(h || '').trim()] = i; });
  return map;
}

function isTotalRow(row, firstColVal) {
  return /^total$/i.test(String(firstColVal || row[0] || '').trim());
}

function isBlankRow(row) {
  return !row.some(function (c) { return String(c || '').trim() !== ''; });
}

function cleanText(s) {
  return String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function cleanCodeToken(s) {
  return String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, '');
}

function parseDateSafe(raw) {
  const s = String(raw || '').trim();
  if (!s || s === '-') return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m) {
    let yr = Number(m[3]);
    if (yr < 100) yr += 2000;
    return new Date(yr, Number(m[2]) - 1, Number(m[1]));
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function formatIsoDate(d) {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function getFiscalYearCode(dateStr) {
  const d = parseDateSafe(dateStr) || new Date();
  const month = d.getMonth() + 1;
  const startYear = month >= 4 ? d.getFullYear() : d.getFullYear() - 1;
  const endYear = startYear + 1;
  return String(startYear).slice(-2) + '-' + String(endYear).slice(-2);
}

function makeVendorKey(vendorName) {
  return cleanCodeToken(vendorName).slice(0, 8) || 'VENDOR';
}

function makeLineKey(vendorKey, dateStr, amountStr, desc) {
  const d = parseDateSafe(dateStr);
  const ymd = d ? formatIsoDate(d).replace(/-/g, '') : '00000000';
  const amtNum = parseFloat(String(amountStr || '0').replace(/[^0-9.-]/g, '')) || 0;
  const cleanDesc = cleanCodeToken(desc).slice(0, 20);
  return [vendorKey, ymd, amtNum.toFixed(2), cleanDesc].join('|');
}

function purposePrefix(purpose) {
  const p = String(purpose || '').toLowerCase();
  if (p.indexOf('stock') >= 0) return 'STK';
  if (p.indexOf('tool') >= 0) return 'TLS';
  if (p.indexOf('mfg') >= 0 || p.indexOf('equipment') >= 0) return 'MFG';
  if (p.indexOf('infra') >= 0) return 'INF';
  if (p.indexOf('transport') >= 0) return 'TRN';
  if (p.indexOf('office') >= 0) return 'OFC';
  return 'MAT';
}

function isExpensePurpose(purpose) {
  const p = String(purpose || '').toLowerCase();
  return p.indexOf('transport') >= 0 || p.indexOf('office') >= 0 || p.indexOf('infra') >= 0;
}

function ensureColumn(sh, headerRow, colStart, headers, colName) {
  const idx = headers.indexOf(colName);
  if (idx >= 0) return idx;
  const newCol = colStart + headers.length;
  sh.getRange(headerRow, newCol).setValue(colName);
  headers.push(colName);
  return headers.length - 1;
}

function ensureBillFileColumnAction() {
  const ss = SpreadsheetApp.getActive();
  const tbl = getSheetTable(ss, 'Inward Register');
  ensureColumn(tbl.sh, tbl.headerRow, tbl.colStart, tbl.headers, BILL_COL_NAME);
  SpreadsheetApp.getUi().alert('Verified column "' + BILL_COL_NAME + '" on Inward Register.');
}

function generateAllExistingGRNs() {
  const ss = SpreadsheetApp.getActive();
  const inw = getSheetTable(ss, 'Inward Register');
  ensureColumn(inw.sh, inw.headerRow, inw.colStart, inw.headers, BILL_COL_NAME);
  const idx = colIndexMap(inw.headers);

  const avlByGstin = {};
  const avlByName = {};
  try {
    const avl = getSheetTable(ss, 'Approved Vendor List (AVL)');
    const aIdx = colIndexMap(avl.headers);
    avl.rows.forEach(function (r) {
      if (isBlankRow(r) || isTotalRow(r)) return;
      const status = String(r[aIdx['AVL Status']] || '').trim();
      const gstin = String(r[aIdx['Vendor GSTIN']] || '').trim().toUpperCase();
      const name = cleanText(r[aIdx['Vendor Name']]);
      if (gstin && gstin !== '-') avlByGstin[gstin] = status;
      if (name) avlByName[name] = status;
    });
  } catch (e) {}

  const masterByName = {};
  const usedItemCodes = {};
  try {
    const mst = getSheetTable(ss, 'Master Inventory');
    const mIdx = colIndexMap(mst.headers);
    mst.rows.forEach(function (r) {
      if (isBlankRow(r) || isTotalRow(r)) return;
      const code = String(r[mIdx['Item Code']] || '').trim();
      const name = cleanText(r[mIdx['Item Name']]);
      if (code && code !== '-') usedItemCodes[code] = true;
      if (name && code && code !== '-') masterByName[name] = code;
    });
  } catch (e) {}

  const fyMax = {};
  const billToGrn = {};
  const prefixMax = { STK: 0, TLS: 0, MFG: 0, INF: 0, TRN: 0, OFC: 0, MAT: 0 };

  inw.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const grn = String(r[idx['GRN No.']] || '').trim();
    const ic = String(r[idx['Item Code']] || '').trim();
    if (ic && ic !== '-') {
      usedItemCodes[ic] = true;
      const pm = ic.match(/^([A-Z]{3})-(\d+)$/);
      if (pm && prefixMax[pm[1]] !== undefined) {
        prefixMax[pm[1]] = Math.max(prefixMax[pm[1]], Number(pm[2]));
      }
    }
    if (grn && grn !== '-') {
      const m = grn.match(/^GRN\/(\d{2}-\d{2})\/(\d+)$/i);
      if (m) {
        fyMax[m[1]] = Math.max(fyMax[m[1]] || 0, Number(m[2]));
      }
      const inv = cleanText(r[idx['Invoice No']]);
      const vnd = cleanText(r[idx['Vendor Name']]);
      const dt = String(r[idx['Invoice Date']] || '').trim();
      const fy = getFiscalYearCode(dt);
      const bKey = (inv && inv !== 'memo') ? (fy + '|' + inv + '|' + vnd + '|' + dt) : (fy + '|MEMO|' + vnd + '|' + dt);
      if (!billToGrn[bKey]) billToGrn[bKey] = grn;
    }
  });

  const rowEntries = [];
  for (let i = 0; i < inw.rows.length; i++) {
    const r = inw.rows[i];
    if (isBlankRow(r) || isTotalRow(r)) continue;
    const d = parseDateSafe(r[idx['Invoice Date']]);
    rowEntries.push({
      i: i,
      sheetRow: inw.headerRow + 1 + i,
      dateMs: d ? d.getTime() : 9999999999999
    });
  }
  rowEntries.sort(function (a, b) { return a.dateMs - b.dateMs || a.i - b.i; });

  let updatedCount = 0;
  const descToCode = {};

  rowEntries.forEach(function (entry) {
    const r = inw.rows[entry.i].slice();
    while (r.length < inw.headers.length) r.push('');

    const invRaw = String(r[idx['Invoice No']] || '').trim();
    const dtRaw = String(r[idx['Invoice Date']] || '').trim();
    const vndRaw = String(r[idx['Vendor Name']] || '').trim();
    const gstinRaw = String(r[idx['Vendor GSTIN']] || '').trim().toUpperCase();
    const descRaw = String(r[idx['Item Description']] || '').trim();
    const purpose = String(r[idx['Bill purpose']] || '').trim();

    if (!invRaw && !vndRaw && !descRaw) return;

    const fy = getFiscalYearCode(dtRaw);
    const invClean = cleanText(invRaw);
    const vndClean = cleanText(vndRaw);
    const bKey = (invClean && invRaw !== '-') ? (fy + '|' + invClean + '|' + vndClean + '|' + dtRaw) : (fy + '|MEMO|' + vndClean + '|' + dtRaw);

    let changed = false;

    if (idx['GRN No.'] >= 0 && (!r[idx['GRN No.']] || r[idx['GRN No.']].trim() === '-')) {
      if (!billToGrn[bKey]) {
        fyMax[fy] = (fyMax[fy] || 0) + 1;
        billToGrn[bKey] = 'GRN/' + fy + '/' + String(fyMax[fy]).padStart(3, '0');
      }
      r[idx['GRN No.']] = billToGrn[bKey];
      changed = true;
    }

    if (idx['Receipt Date'] >= 0 && (!r[idx['Receipt Date']] || r[idx['Receipt Date']].trim() === '-')) {
      const parsed = parseDateSafe(dtRaw);
      r[idx['Receipt Date']] = parsed ? formatIsoDate(parsed) : formatIsoDate(new Date());
      changed = true;
    }

    if (idx['Item Code'] >= 0 && (!r[idx['Item Code']] || r[idx['Item Code']].trim() === '-')) {
      const normDesc = cleanText(descRaw);
      let code = masterByName[normDesc] || descToCode[normDesc];
      if (!code) {
        const pref = purposePrefix(purpose);
        do {
          prefixMax[pref] = (prefixMax[pref] || 0) + 1;
          code = pref + '-' + String(prefixMax[pref]).padStart(3, '0');
        } while (usedItemCodes[code]);
        usedItemCodes[code] = true;
        if (normDesc) descToCode[normDesc] = code;
      }
      r[idx['Item Code']] = code;
      changed = true;
    }

    if (idx['AVL Verified'] >= 0 && (!r[idx['AVL Verified']] || r[idx['AVL Verified']].trim() === '-')) {
      const avlStatus = (gstinRaw && avlByGstin[gstinRaw]) || avlByName[vndClean] || '';
      if (/^(approved|conditional)$/i.test(avlStatus)) {
        r[idx['AVL Verified']] = 'Yes';
      } else if (isExpensePurpose(purpose)) {
        r[idx['AVL Verified']] = 'N/A';
      } else {
        r[idx['AVL Verified']] = 'No';
      }
      changed = true;
    }

    if (idx['COA / MTC Verified'] >= 0 && (!r[idx['COA / MTC Verified']] || r[idx['COA / MTC Verified']].trim() === '-')) {
      if (isExpensePurpose(purpose)) {
        r[idx['COA / MTC Verified']] = 'N/A';
        changed = true;
      }
    }

    if (idx['IQC Status'] >= 0 && (!r[idx['IQC Status']] || r[idx['IQC Status']].trim() === '-')) {
      r[idx['IQC Status']] = isExpensePurpose(purpose) ? 'Approved' : 'Pending IQC';
      changed = true;
    }

    if (idx['Vendor Key'] >= 0 && !String(r[idx['Vendor Key']] || '').trim()) {
      r[idx['Vendor Key']] = makeVendorKey(vndRaw);
      changed = true;
    }

    if (idx['Line Key'] >= 0 && !String(r[idx['Line Key']] || '').trim()) {
      const vk = r[idx['Vendor Key']] || makeVendorKey(vndRaw);
      const valAmt = r[idx['Taxable Value']] || r[idx['Total Amount']] || '0';
      r[idx['Line Key']] = makeLineKey(vk, dtRaw, valAmt, descRaw);
      changed = true;
    }

    if (changed) {
      inw.rows[entry.i] = r;
      inw.sh.getRange(entry.sheetRow, inw.colStart, 1, r.length).setValues([r]);
      updatedCount++;
    }
  });

  return { ok: true, updatedRows: updatedCount, totalGrns: Object.keys(billToGrn).length };
}

function syncBarcodesAndTabs() {
  const ss = SpreadsheetApp.getActive();
  const inw = getSheetTable(ss, 'Inward Register');
  const mst = getSheetTable(ss, 'Master Inventory');
  const outLog = getSheetTable(ss, 'Outward Issue Log');
  const avl = getSheetTable(ss, 'Approved Vendor List (AVL)');

  const iIdx = colIndexMap(inw.headers);
  const mIdx = colIndexMap(mst.headers);
  const oIdx = colIndexMap(outLog.headers);
  const aIdx = colIndexMap(avl.headers);

  // Aggregate outward issues: prefer exact Stock Code matches; fallback to Item Code only when Stock Code is omitted
  const issuedByStock = {};
  const issuedUnscopedByItem = {};
  const lastWoByStock = {};
  const lastWoByItem = {};
  let nextIssueSeq = 1;
  outLog.rows.forEach(function (r, idxRow) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const issId = String(r[oIdx['Issue ID']] || '').trim();
    if (!issId && (r[oIdx['Item Code']] || r[oIdx['Item Name']])) {
      const fy = getFiscalYearCode(r[oIdx['Issue Date']]);
      const genId = 'ISS/' + fy + '/' + String(nextIssueSeq++).padStart(3, '0');
      outLog.sh.getRange(outLog.headerRow + 1 + idxRow, outLog.colStart + oIdx['Issue ID']).setValue(genId);
    } else if (issId) {
      const m = issId.match(/(\d+)$/);
      if (m) nextIssueSeq = Math.max(nextIssueSeq, Number(m[1]) + 1);
    }
    const qty = parseFloat(String(r[oIdx['Qty Issued']] || '0').replace(/[^0-9.-]/g, '')) || 0;
    const ic = String(r[oIdx['Item Code']] || '').trim().toUpperCase();
    const sc = String(r[oIdx['Stock Code / Internal Batch']] || '').trim().toUpperCase();
    const wo = String(r[oIdx['Work Order / Device Serial No.']] || '').trim();
    if (sc && sc !== '-') {
      issuedByStock[sc] = (issuedByStock[sc] || 0) + qty;
      if (wo) lastWoByStock[sc] = wo;
    } else if (ic && ic !== '-') {
      issuedUnscopedByItem[ic] = (issuedUnscopedByItem[ic] || 0) + qty;
    }
    if (ic && ic !== '-' && wo) {
      lastWoByItem[ic] = wo;
    }
  });

  const masterCountByItem = {};
  mst.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const ic = String(r[mIdx['Item Code']] || '').trim().toUpperCase();
    if (ic && ic !== '-') masterCountByItem[ic] = (masterCountByItem[ic] || 0) + 1;
  });

  const grnByCode = {};
  const grnByDesc = {};
  inw.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const grn = String(r[iIdx['GRN No.']] || '').trim();
    const ic = String(r[iIdx['Item Code']] || '').trim().toUpperCase();
    const desc = cleanText(r[iIdx['Item Description']]);
    if (grn && grn !== '-') {
      if (ic && ic !== '-') grnByCode[ic] = grn;
      if (desc) grnByDesc[desc] = grn;
    }
  });

  const usedBarcodes = {};
  let maxSr = 0;
  mst.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const sr = parseInt(String(r[mIdx['Sr.No']] || '0').replace(/[^0-9]/g, ''), 10) || 0;
    if (sr > maxSr) maxSr = sr;
    const bc = String(r[mIdx['Bar Code']] || '').trim().toUpperCase();
    if (bc && bc !== '-') usedBarcodes[bc] = true;
  });

  let updatedBarcodes = 0;
  const allocatedUnscoped = {};
  mst.rows.forEach(function (r, idxRow) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const itemName = String(r[mIdx['Item Name']] || '').trim();
    const itemCode = String(r[mIdx['Item Code']] || '').trim();
    if (!itemName && !itemCode) return;

    const rowCopy = r.slice();
    while (rowCopy.length < mst.headers.length) rowCopy.push('');
    let changed = false;

    let sr = parseInt(String(rowCopy[mIdx['Sr.No']] || '0').replace(/[^0-9]/g, ''), 10) || 0;
    if (!sr && mIdx['Sr.No'] >= 0) {
      sr = ++maxSr;
      rowCopy[mIdx['Sr.No']] = String(sr);
      changed = true;
    }

    const srPad = String(sr || idxRow + 1).padStart(4, '0');
    const icToken = cleanCodeToken(itemCode || ('ITEM' + srPad));

    if (mIdx['Stock Code'] >= 0 && (!rowCopy[mIdx['Stock Code']] || rowCopy[mIdx['Stock Code']].trim() === '-')) {
      rowCopy[mIdx['Stock Code']] = 'SMD/' + (itemCode || icToken) + '/' + srPad;
      changed = true;
    }

    if (mIdx['Bar Code'] >= 0 && (!rowCopy[mIdx['Bar Code']] || rowCopy[mIdx['Bar Code']].trim() === '-')) {
      let candidate = 'SMD-' + icToken.slice(0, 12) + '-' + srPad;
      let bump = 1;
      while (usedBarcodes[candidate]) {
        candidate = 'SMD-' + icToken.slice(0, 10) + '-' + srPad + '-' + (bump++);
      }
      usedBarcodes[candidate] = true;
      rowCopy[mIdx['Bar Code']] = candidate;
      changed = true;
      updatedBarcodes++;
    }

    if (mIdx['GRN Ref'] >= 0 && (!rowCopy[mIdx['GRN Ref']] || rowCopy[mIdx['GRN Ref']].trim() === '-')) {
      const matchGrn = grnByCode[itemCode.toUpperCase()] || grnByDesc[cleanText(itemName)];
      if (matchGrn) {
        rowCopy[mIdx['GRN Ref']] = matchGrn;
        changed = true;
      }
    }

    const scUpper = String(rowCopy[mIdx['Stock Code']] || '').trim().toUpperCase();
    const icUpper = String(rowCopy[mIdx['Item Code']] || '').trim().toUpperCase();
    let issued = issuedByStock[scUpper] || 0;
    if (!issued && issuedUnscopedByItem[icUpper] > 0 && !allocatedUnscoped[icUpper]) {
      issued = issuedUnscopedByItem[icUpper];
      allocatedUnscoped[icUpper] = true;
    }

    if (mIdx['Outward'] >= 0 && mIdx['Inward'] >= 0) {
      const hasAnyOutwardLog = outLog.rows.some(function (or) { return !isBlankRow(or) && !isTotalRow(or); });
      const rawInward = String(rowCopy[mIdx['Inward']] || '').trim();
      const rawOutward = String(rowCopy[mIdx['Outward']] || '').trim();
      const inwardIsNumeric = /^\s*-?\d+(\.\d+)?\s*$/.test(rawInward);
      const outwardIsNumeric = /^\s*-?\d+(\.\d+)?\s*$/.test(rawOutward);
      if (inwardIsNumeric) {
        const inwardVal = parseFloat(rawInward) || 0;
        const existingOut = outwardIsNumeric ? (parseFloat(rawOutward) || 0) : 0;
        if (issued > 0 || (hasAnyOutwardLog && existingOut > 0 && !issuedByStock[scUpper] && !issuedUnscopedByItem[icUpper])) {
          const availVal = Math.max(0, inwardVal - issued);
          if (String(rowCopy[mIdx['Outward']]) !== String(issued)) {
            rowCopy[mIdx['Outward']] = String(issued);
            changed = true;
          }
          if (mIdx['Available Stock'] >= 0 && String(rowCopy[mIdx['Available Stock']]) !== String(availVal)) {
            rowCopy[mIdx['Available Stock']] = String(availVal);
            changed = true;
          }
          if (mIdx['Stock Status'] >= 0) {
            const nextSt = availVal > 0 ? 'IN' : 'OUT';
            if (rowCopy[mIdx['Stock Status']] !== nextSt) {
              rowCopy[mIdx['Stock Status']] = nextSt;
              changed = true;
            }
          }
        }
      }
      if (issued > 0) {
        const matchedWo = lastWoByStock[scUpper] || (masterCountByItem[icUpper] === 1 ? lastWoByItem[icUpper] : '');
        if (mIdx['Issued To (WO / Device S/N)'] >= 0 && matchedWo && !String(rowCopy[mIdx['Issued To (WO / Device S/N)']] || '').trim()) {
          rowCopy[mIdx['Issued To (WO / Device S/N)']] = matchedWo;
          changed = true;
        }
      }
    }

    if (changed) {
      mst.sh.getRange(mst.headerRow + 1 + idxRow, mst.colStart, 1, rowCopy.length).setValues([rowCopy]);
    }
  });

  const existingAvlNames = {};
  let maxVendorId = 0;
  let lastAvlDataIdx = -1;
  let avlTotalRow = -1;
  avl.rows.forEach(function (r, idxRow) {
    if (isBlankRow(r)) return;
    if (isTotalRow(r)) {
      if (avlTotalRow < 0) avlTotalRow = avl.headerRow + 1 + idxRow;
      return;
    }
    lastAvlDataIdx = idxRow;
    const vid = String(r[aIdx['Vendor ID']] || '').trim();
    const vm = vid.match(/(\d+)$/);
    if (vm) maxVendorId = Math.max(maxVendorId, Number(vm[1]));
    const nm = cleanText(r[aIdx['Vendor Name']]);
    if (nm) existingAvlNames[nm] = true;
  });

  let addedVendors = 0;
  const newVendorRows = [];
  inw.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const purpose = String(r[iIdx['Bill purpose']] || '').trim();
    if (isExpensePurpose(purpose)) return;
    const name = String(r[iIdx['Vendor Name']] || '').trim();
    const norm = cleanText(name);
    if (!norm || existingAvlNames[norm]) return;
    existingAvlNames[norm] = true;
    const vid = 'AVL-' + String(++maxVendorId).padStart(3, '0');
    const row = avl.headers.map(function () { return ''; });
    if (aIdx['Vendor ID'] >= 0) row[aIdx['Vendor ID']] = vid;
    if (aIdx['Vendor Name'] >= 0) row[aIdx['Vendor Name']] = name;
    if (aIdx['Vendor GSTIN'] >= 0) row[aIdx['Vendor GSTIN']] = r[iIdx['Vendor GSTIN']] || '-';
    if (aIdx['Contact Details'] >= 0) row[aIdx['Contact Details']] = r[iIdx['Vendor Contact']] || '-';
    if (aIdx['Location'] >= 0) row[aIdx['Location']] = r[iIdx['Vendor Location']] || '-';
    if (aIdx['Supplied Category / Scope'] >= 0) row[aIdx['Supplied Category / Scope']] = purpose || 'Stock';
    if (aIdx['Supplier Criticality'] >= 0) row[aIdx['Supplier Criticality']] = purpose === 'Stock' ? 'Major' : 'Minor';
    if (aIdx['AVL Status'] >= 0) row[aIdx['AVL Status']] = 'Pending Review';
    if (aIdx['Remarks'] >= 0) row[aIdx['Remarks']] = 'Auto-added from Inward Register';
    newVendorRows.push(row);
    addedVendors++;
  });

  if (newVendorRows.length > 0) {
    const startR = avlTotalRow > 0 ? avlTotalRow : (avl.headerRow + 1 + (lastAvlDataIdx + 1));
    if (avlTotalRow > 0) {
      avl.sh.insertRowsBefore(avlTotalRow, newVendorRows.length);
    }
    avl.sh.getRange(startR, avl.colStart, newVendorRows.length, avl.headers.length).setValues(newVendorRows);
  }

  return { ok: true, updatedBarcodes: updatedBarcodes, addedVendors: addedVendors };
}

function promoteApprovedInwardToMaster() {
  const ss = SpreadsheetApp.getActive();
  const inw = getSheetTable(ss, 'Inward Register');
  const mst = getSheetTable(ss, 'Master Inventory');
  const iIdx = colIndexMap(inw.headers);
  const mIdx = colIndexMap(mst.headers);

  const existingKeys = {};
  const usedBarcodes = {};
  let maxSr = 0;
  let lastDataIdx = -1;

  mst.rows.forEach(function (r, idxRow) {
    if (isBlankRow(r)) return;
    if (isTotalRow(r)) return;
    lastDataIdx = idxRow;
    const sr = parseInt(String(r[mIdx['Sr.No']] || '0').replace(/[^0-9]/g, ''), 10) || 0;
    if (sr > maxSr) maxSr = sr;
    const grn = String(r[mIdx['GRN Ref']] || '').trim().toUpperCase();
    const ic = String(r[mIdx['Item Code']] || '').trim().toUpperCase();
    const bc = String(r[mIdx['Bar Code']] || '').trim().toUpperCase();
    if (grn && grn !== '-' && ic && ic !== '-') {
      existingKeys[grn + '|' + ic] = true;
    }
    if (bc && bc !== '-') usedBarcodes[bc] = true;
  });

  const rowsToAdd = [];
  inw.rows.forEach(function (r) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const purpose = String(r[iIdx['Bill purpose']] || '').trim();
    if (isExpensePurpose(purpose)) return;
    const iqc = String(r[iIdx['IQC Status']] || '').trim();
    if (!/^approved$/i.test(iqc)) return;

    const grn = String(r[iIdx['GRN No.']] || '').trim();
    const ic = String(r[iIdx['Item Code']] || '').trim();
    const desc = String(r[iIdx['Item Description']] || '').trim();
    if (!grn || grn === '-' || !ic || ic === '-' || !desc) return;

    const key = grn.toUpperCase() + '|' + ic.toUpperCase();
    if (existingKeys[key]) return;
    existingKeys[key] = true;

    const sr = ++maxSr;
    const srPad = String(sr).padStart(4, '0');
    const icToken = cleanCodeToken(ic);
    const stockCode = 'SMD/' + ic + '/' + srPad;
    let barCode = 'SMD-' + icToken.slice(0, 12) + '-' + srPad;
    let bump = 1;
    while (usedBarcodes[barCode]) {
      barCode = 'SMD-' + icToken.slice(0, 10) + '-' + srPad + '-' + (bump++);
    }
    usedBarcodes[barCode] = true;

    const qtyNum = parseFloat(String(r[iIdx['Quantity']] || '1').replace(/[^0-9.-]/g, '')) || 1;
    const newRow = mst.headers.map(function () { return ''; });
    if (mIdx['Sr.No'] >= 0) newRow[mIdx['Sr.No']] = String(sr);
    if (mIdx['Item Code'] >= 0) newRow[mIdx['Item Code']] = ic;
    if (mIdx['Item Name'] >= 0) newRow[mIdx['Item Name']] = desc;
    if (mIdx['Category'] >= 0) newRow[mIdx['Category']] = purpose === 'Tools' ? 'Tools' : 'Components';
    if (mIdx['HSN / SAC Code'] >= 0) newRow[mIdx['HSN / SAC Code']] = r[iIdx['HSN / SAC']] || '-';
    if (mIdx['UOM'] >= 0) newRow[mIdx['UOM']] = r[iIdx['Unit']] || 'Nos';
    if (mIdx['Primary Vendor'] >= 0) newRow[mIdx['Primary Vendor']] = r[iIdx['Vendor Name']] || '-';
    if (mIdx['Stock Code'] >= 0) newRow[mIdx['Stock Code']] = stockCode;
    if (mIdx['Bar Code'] >= 0) newRow[mIdx['Bar Code']] = barCode;
    if (mIdx['Stock Location'] >= 0) newRow[mIdx['Stock Location']] = 'Main Store';
    if (mIdx['Inward'] >= 0) newRow[mIdx['Inward']] = String(qtyNum);
    if (mIdx['Outward'] >= 0) newRow[mIdx['Outward']] = '0';
    if (mIdx['Available Stock'] >= 0) newRow[mIdx['Available Stock']] = String(qtyNum);
    if (mIdx['Stock Status'] >= 0) newRow[mIdx['Stock Status']] = qtyNum > 0 ? 'IN' : 'OUT';
    if (mIdx['Working Condition'] >= 0) newRow[mIdx['Working Condition']] = 'Working';
    if (mIdx['GRN Ref'] >= 0) newRow[mIdx['GRN Ref']] = grn;
    if (mIdx['Supplier Batch / Serial No.'] >= 0) newRow[mIdx['Supplier Batch / Serial No.']] = r[iIdx['Supplier Batch / Serial No.']] || '-';
    if (mIdx['Drawing / FW Rev'] >= 0) newRow[mIdx['Drawing / FW Rev']] = r[iIdx['Drawing / Spec Rev']] || '-';
    if (mIdx['QA Release Status'] >= 0) newRow[mIdx['QA Release Status']] = 'Released';
    if (mIdx['Expiry / Cal Due Date'] >= 0) newRow[mIdx['Expiry / Cal Due Date']] = r[iIdx['Expiry / Cal Due Date']] || '';
    if (mIdx['Remarks'] >= 0) newRow[mIdx['Remarks']] = 'Auto-promoted from Inward ' + grn;
    rowsToAdd.push(newRow);
  });

  if (rowsToAdd.length > 0) {
    let totalSheetRow = -1;
    for (let k = 0; k < mst.rows.length; k++) {
      if (isTotalRow(mst.rows[k])) {
        totalSheetRow = mst.headerRow + 1 + k;
        break;
      }
    }
    const startR = totalSheetRow > 0 ? totalSheetRow : (mst.headerRow + 1 + (lastDataIdx + 1));
    if (totalSheetRow > 0) {
      mst.sh.insertRowsBefore(totalSheetRow, rowsToAdd.length);
    }
    mst.sh.getRange(startR, mst.colStart, rowsToAdd.length, mst.headers.length).setValues(rowsToAdd);
  }

  return { ok: true, promotedCount: rowsToAdd.length };
}

function collectDriveBillFiles_(folder, depth, visited, list) {
  const fId = folder.getId();
  if (visited[fId] || depth > 2) return;
  visited[fId] = true;

  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    const mime = String(f.getMimeType() || '').toLowerCase();
    const name = String(f.getName() || '');
    // Skip app-exported PDFs so they are never mistakenly linked as vendor inward bills
    if (/^export_/i.test(name)) continue;
    if (/pdf|^image\//.test(mime) || /\.(pdf|png|jpe?g|webp)$/i.test(name)) {
      list.push({
        id: f.getId(),
        name: name,
        cleanName: cleanCodeToken(name),
        url: 'https://drive.google.com/file/d/' + f.getId() + '/view'
      });
    }
  }

  const subs = folder.getFolders();
  while (subs.hasNext()) {
    collectDriveBillFiles_(subs.next(), depth + 1, visited, list);
  }
}

function syncDriveBillsToInward() {
  const ss = SpreadsheetApp.getActive();
  const inw = getSheetTable(ss, 'Inward Register');
  const billColIdx = ensureColumn(inw.sh, inw.headerRow, inw.colStart, inw.headers, BILL_COL_NAME);
  const idx = colIndexMap(inw.headers);

  const root = getBillFolder_();
  const driveFiles = [];
  collectDriveBillFiles_(root, 0, {}, driveFiles);
  if (driveFiles.length === 0) {
    return { ok: true, scannedFiles: 0, linkedRows: 0, folderId: root.getId() };
  }

  let linkedRows = 0;
  inw.rows.forEach(function (r, rowIdx) {
    if (isBlankRow(r) || isTotalRow(r)) return;
    const existing = String(r[billColIdx] || '').trim();
    if (existing && existing !== '-') return;

    const grnTok = cleanCodeToken(r[idx['GRN No.']] || '');
    const invRaw = String(r[idx['Invoice No']] || '').trim();
    const invTok = cleanCodeToken(invRaw);

    let match = null;
    if (grnTok.length >= 6) {
      match = driveFiles.find(function (f) { return f.cleanName.indexOf(grnTok) >= 0; }) || null;
    }
    if (!match && invTok.length >= 4 && !/^(memo|bill|est\d*)$/i.test(invTok)) {
      match = driveFiles.find(function (f) { return f.cleanName.indexOf(invTok) >= 0; }) || null;
    }

    if (match) {
      inw.sh.getRange(inw.headerRow + 1 + rowIdx, inw.colStart + billColIdx).setValue(match.url);
      linkedRows++;
    }
  });

  return { ok: true, scannedFiles: driveFiles.length, linkedRows: linkedRows, folderId: root.getId() };
}

function syncDriveBillsToInwardMenu() {
  const res = syncDriveBillsToInward();
  SpreadsheetApp.getUi().alert(
    'Drive Bill Sync Complete:\n' +
    '• Folder ID: ' + res.folderId + '\n' +
    '• PDF / Image files scanned: ' + res.scannedFiles + '\n' +
    '• Inward rows linked: ' + res.linkedRows
  );
}

function runFullTraceabilityAutomation() {
  const ss = SpreadsheetApp.getActive();
  try { ensureAutoSheet(ss, 'Activity Log'); } catch (e) {}
  try { ensureAutoSheet(ss, 'Product Groups'); } catch (e) {}
  try { ensureAutoSheet(ss, 'Users & Access'); } catch (e) {}
  const grnRes = generateAllExistingGRNs();
  const promRes = promoteApprovedInwardToMaster();
  const barRes = syncBarcodesAndTabs();
  let driveRes = { scannedFiles: 0, linkedRows: 0 };
  try { driveRes = syncDriveBillsToInward(); } catch (e) {}
  try {
    SpreadsheetApp.getUi().alert(
      'Automation Complete:\n' +
      '• GRNs updated on ' + grnRes.updatedRows + ' inward rows (' + grnRes.totalGrns + ' unique bills)\n' +
      '• Promoted to Master Inventory: ' + promRes.promotedCount + ' approved items\n' +
      '• Barcodes generated on ' + barRes.updatedBarcodes + ' master items\n' +
      '• Vendors added to AVL: ' + barRes.addedVendors + '\n' +
      '• Drive bills linked: ' + driveRes.linkedRows + ' rows'
    );
  } catch (e) {}
  return { ok: true, grn: grnRes, promoted: promRes, barcode: barRes, drive: driveRes };
}

function installAutomationTrigger() {
  const ss = SpreadsheetApp.getActive();
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'onSheetEditTrigger') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('onSheetEditTrigger').forSpreadsheet(ss).onEdit().create();
  SpreadsheetApp.getUi().alert('Automatic cross-tab GRN & Barcode traceability trigger installed!');
}

function onSheetEditTrigger(e) {
  if (!e || !e.range) return;
  const sh = e.range.getSheet();
  const name = sh.getName();
  if (!SHEET_CONFIG[name] || SHEET_CONFIG[name].readOnly) return;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    if (name === 'Inward Register') {
      generateAllExistingGRNs();
      promoteApprovedInwardToMaster();
    } else if (name === 'Master Inventory' || name === 'Outward Issue Log') {
      syncBarcodesAndTabs();
    } else if (name === 'Approved Vendor List (AVL)') {
      const tbl = getSheetTable(e.source || SpreadsheetApp.getActive(), 'Approved Vendor List (AVL)');
      const aIdx = colIndexMap(tbl.headers);
      let maxId = 0;
      tbl.rows.forEach(function (r) {
        const m = String(r[aIdx['Vendor ID']] || '').match(/(\d+)$/);
        if (m) maxId = Math.max(maxId, Number(m[1]));
      });
      tbl.rows.forEach(function (r, i) {
        if (!isBlankRow(r) && !isTotalRow(r) && String(r[aIdx['Vendor Name']] || '').trim() && !String(r[aIdx['Vendor ID']] || '').trim()) {
          tbl.sh.getRange(tbl.headerRow + 1 + i, tbl.colStart + aIdx['Vendor ID']).setValue('AVL-' + String(++maxId).padStart(3, '0'));
        }
      });
    }
  } finally {
    lock.releaseLock();
  }
}

function saveBillToDrive(ss, q) {
  const tbl = getSheetTable(ss, 'Inward Register');
  const billColIdx = ensureColumn(tbl.sh, tbl.headerRow, tbl.colStart, tbl.headers, BILL_COL_NAME);
  const idx = colIndexMap(tbl.headers);

  const folder = getBillFolder_();

  const safeName = String(q.fileName || 'bill.pdf').replace(/[^a-zA-Z0-9._-]+/g, '_');
  const prefix = String(q.grnNo || q.invoiceNo || (q.row ? ('ROW-' + q.row) : 'BILL')).replace(/[^a-zA-Z0-9._-]+/g, '_');
  const bytes = Utilities.base64Decode(String(q.base64 || ''));
  const blob = Utilities.newBlob(bytes, q.mimeType || 'application/pdf', prefix + '_' + safeName);
  const file = folder.createFile(blob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {}

  const fileId = file.getId();
  const viewUrl = 'https://drive.google.com/file/d/' + fileId + '/view';
  let linkedRows = 0;

  if (q.row && Number(q.row) > tbl.headerRow) {
    tbl.sh.getRange(Number(q.row), tbl.colStart + billColIdx).setValue(viewUrl);
    linkedRows++;
  }

  // Propagate uploaded bill URL to sibling line items sharing the same GRN No. or Invoice No
  if (q.linkSiblingRows !== false) {
    const targetGrn = cleanCodeToken(q.grnNo || '');
    const targetInv = cleanCodeToken(q.invoiceNo || '');
    const targetVnd = cleanText(q.vendorName || '');
    tbl.rows.forEach(function (r, rIdx) {
      if (isBlankRow(r) || isTotalRow(r)) return;
      const sheetRow = tbl.headerRow + 1 + rIdx;
      if (q.row && sheetRow === Number(q.row)) return;
      const existingBill = String(r[billColIdx] || '').trim();
      if (existingBill && existingBill !== '-') return;

      const rowGrn = cleanCodeToken(r[idx['GRN No.']] || '');
      const rowInv = cleanCodeToken(r[idx['Invoice No']] || '');
      const rowVnd = cleanText(r[idx['Vendor Name']] || '');
      const matchesGrn = targetGrn && rowGrn && targetGrn === rowGrn;
      const matchesInv = targetInv && !/^(memo|)$/.test(targetInv) && rowInv === targetInv && (!targetVnd || targetVnd === rowVnd);

      if (matchesGrn || matchesInv) {
        tbl.sh.getRange(sheetRow, tbl.colStart + billColIdx).setValue(viewUrl);
        linkedRows++;
      }
    });
  }

  return {
    ok: true,
    url: viewUrl,
    fileId: fileId,
    fileName: file.getName(),
    folderId: folder.getId(),
    folderName: folder.getName(),
    colName: BILL_COL_NAME,
    linkedRows: linkedRows
  };
}

function saveExportPdfToDrive_(ss, q) {
  const MAX_BYTES = 15 * 1024 * 1024;
  const folder = getBillFolder_();

  const rawType = String(q.docType || 'DOC').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toUpperCase().slice(0, 24) || 'DOC';
  const rawRef = String(q.refNo || 'RECORD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/\.{2,}/g, '-').replace(/^[-_.]+|[-_.]+$/g, '').slice(0, 48) || 'RECORD';
  const ymd = formatIsoDate(new Date());

  let baseName = String(q.fileName || ('EXPORT_' + rawType + '_' + rawRef + '_' + ymd + '.pdf'))
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/\.{2,}/g, '_')
    .replace(/^[_.-]+/, '');
  if (!/^EXPORT_/i.test(baseName)) baseName = 'EXPORT_' + baseName;
  if (!/\.pdf$/i.test(baseName)) baseName = baseName.replace(/\.[a-zA-Z0-9]+$/, '') + '.pdf';
  baseName = baseName.slice(0, 120);

  let pdfBlob = null;
  if (q.base64) {
    const mime = String(q.mimeType || 'application/pdf').toLowerCase();
    if (mime !== 'application/pdf') throw 'Only application/pdf uploads are permitted.';
    const b64 = String(q.base64);
    if (b64.length > Math.ceil(MAX_BYTES * 4 / 3) + 1024) throw 'Exported PDF exceeds 15 MB limit.';
    const bytes = Utilities.base64Decode(b64);
    if (!bytes || bytes.length === 0) throw 'Empty PDF payload.';
    if (bytes.length > MAX_BYTES) throw 'Exported PDF exceeds 15 MB limit.';
    pdfBlob = Utilities.newBlob(bytes, 'application/pdf', baseName);
  } else if (q.htmlContent) {
    const htmlStr = String(q.htmlContent);
    if (htmlStr.length > 5 * 1024 * 1024) throw 'HTML payload too large.';
    pdfBlob = Utilities.newBlob(htmlStr, 'text/html', baseName.replace(/\.pdf$/i, '.html'))
      .getAs('application/pdf')
      .setName(baseName);
  } else {
    throw 'Missing PDF data.';
  }

  const file = folder.createFile(pdfBlob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {}

  const fileId = file.getId();
  return {
    ok: true,
    url: 'https://drive.google.com/file/d/' + fileId + '/view',
    fileId: fileId,
    fileName: file.getName(),
    folderId: folder.getId(),
    folderName: folder.getName()
  };
}

function csvCell_(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\t\r@]/.test(s) || (/^-/.test(s) && !/^-?\d+(\.\d+)?$/.test(s.trim()))) {
    s = "'" + s;
  }
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function exportSheetCsv_(ss, sheetName) {
  const tbl = getSheetTable(ss, sheetName);
  const lines = [tbl.headers.map(csvCell_).join(',')];
  tbl.rows.forEach(function (r) {
    if (isBlankRow(r)) return;
    lines.push(r.slice(0, tbl.headers.length).map(csvCell_).join(','));
  });
  const slug = String(sheetName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return {
    ok: true,
    sheet: sheetName,
    fileName: 'sastha-medistek-' + slug + '-' + formatIsoDate(new Date()) + '.csv',
    mimeType: 'text/csv;charset=utf-8',
    rowCount: lines.length - 1,
    csv: lines.join('\r\n')
  };
}

/**
 * Automated Bill Ingestion for Sastha Medistek Devices – Inward Register (ISO 13485)
 * Powered by Gemini Flash Vision OCR with Backoff & Fallback
 */
const SPREADSHEET_ID = '1WVATA7eO0AvvEqr5P_-SXI9NkQEGJ3jG-5OZ3W9AodY';
const INCOMING_FOLDER_ID = '1ZUv0LkznSPu_M3HdgY5HUus__33ZeHbT';
const PROCESSED_FOLDER_NAME = 'Processed Bills';

// Set GEMINI_API_KEY in Apps Script: Project Settings > Script Properties
function getGeminiApiKey() {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!key) throw new Error('Missing GEMINI_API_KEY in Script Properties.');
  return key;
}

function processIncomingBills() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName('Inward Register');
  if (!sheet) throw new Error('Tab "Inward Register" not found.');

  const incomingFolder = DriveApp.getFolderById(INCOMING_FOLDER_ID);
  const subFolders = incomingFolder.getFoldersByName(PROCESSED_FOLDER_NAME);
  const processedFolder = subFolders.hasNext()
    ? subFolders.next()
    : incomingFolder.createFolder(PROCESSED_FOLDER_NAME);

  const summary = { ok: true, processedFiles: 0, appendedItems: 0, failedFiles: 0, errors: [] };
  const files = incomingFolder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const mimeType = file.getMimeType();

    if (mimeType === MimeType.PDF || mimeType.startsWith('image/')) {
      Logger.log('Processing bill: ' + file.getName());
      try {
        const extractedData = parseInvoiceWithGeminiWithRetry(file);
        const fileUrl = file.getUrl();
        let itemCount = 0;
        if (extractedData && extractedData.invoices) {
          extractedData.invoices.forEach(function (inv) {
            if (inv.items && inv.items.length > 0) {
              inv.items.forEach(function (item) {
                appendInvoiceItem(sheet, inv, item, fileUrl);
                itemCount++;
              });
            }
          });
        }
        file.moveTo(processedFolder);
        summary.processedFiles++;
        summary.appendedItems += itemCount;
        Logger.log('Processed & moved: ' + file.getName() + ' (' + itemCount + ' items)');
      } catch (err) {
        summary.failedFiles++;
        summary.errors.push(file.getName() + ': ' + err.message);
        Logger.log('Error processing ' + file.getName() + ': ' + err.message);
      }
    }
  }
  return summary;
}

function processIncomingBillsMenu() {
  const res = processIncomingBills();
  const msg =
    'Incoming Bill OCR Complete:\n' +
    '• Processed files: ' + res.processedFiles + '\n' +
    '• Inward line items added: ' + res.appendedItems + '\n' +
    '• Failed files: ' + res.failedFiles +
    (res.errors.length ? '\n\nErrors:\n' + res.errors.slice(0, 5).join('\n') : '');
  SpreadsheetApp.getUi().alert(msg);
}

function installBillIngestionTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'processIncomingBills') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('processIncomingBills').timeBased().everyHours(1).create();
  SpreadsheetApp.getUi().alert('Hourly automated bill ingestion trigger installed for processIncomingBills()!');
}

function parseInvoiceWithGeminiWithRetry(file) {
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  const maxRetries = 3;
  let lastError = null;

  for (let m = 0; m < models.length; m++) {
    const modelName = models[m];
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        Logger.log('Calling ' + modelName + ' (Attempt ' + attempt + '/' + maxRetries + ')...');
        return callGeminiAPI(file, modelName);
      } catch (err) {
        lastError = err;
        const errMsg = err.message || '';
        if (errMsg.includes('503') || errMsg.includes('429')) {
          Utilities.sleep(attempt * 8000);
        } else {
          break;
        }
      }
    }
  }
  throw lastError || new Error('Failed to process bill after retries.');
}

function callGeminiAPI(file, modelName) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    modelName + ':generateContent?key=' + getGeminiApiKey();
  const base64Data = Utilities.base64Encode(file.getBlob().getBytes());
  const mimeType = file.getMimeType() || 'application/pdf';

  const systemPrompt = `You are an invoice data extractor for an Indian medical devices manufacturer (Sastha Medistek Devices, GSTIN: 33ABMCS1572P1ZR).
Analyze all pages of this document and extract all invoice details and item lines.
For "billPurpose", choose ONLY ONE of:
"Stock", "Tools", "Expense for Infrastructure", "Transport Charge for Accessories", "Expense for Office", "Expense for Equipment Mfg", "Transport Charges Sales".
Return ONLY valid JSON matching this exact structure:
{
  "invoices": [
    {
      "invoiceNo": "Invoice or Bill Number",
      "billPurpose": "Stock",
      "invoiceDate": "YYYY-MM-DD",
      "vendorName": "Full Vendor Name",
      "vendorGstin": "15-character GSTIN or -",
      "poNumber": "PO or Order reference, or -",
      "vendorContact": "Phone/Mobile number, or -",
      "vendorLocation": "City, State (State Code)",
      "items": [
        {
          "description": "Item description with serial number / specs if present",
          "hsn": "HSN or SAC code or -",
          "quantity": 1,
          "unit": "Nos / pcs / KGS / set / LS",
          "rate": 100.00,
          "taxableValue": 100.00,
          "gstRate": "18%",
          "transportCharges": 0.00
        }
      ]
    }
  ]
}`;

  const payload = {
    contents: [{
      parts: [
        { text: systemPrompt },
        { inline_data: { mime_type: mimeType, data: base64Data } }
      ]
    }],
    generationConfig: {
      temperature: 0.1,
      response_mime_type: 'application/json'
    }
  };

  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const parsedResponse = JSON.parse(response.getContentText());
  if (parsedResponse.error) {
    throw new Error('Gemini API Error (' + parsedResponse.error.code + '): ' + parsedResponse.error.message);
  }

  const parts = (parsedResponse.candidates && parsedResponse.candidates[0] &&
    parsedResponse.candidates[0].content && parsedResponse.candidates[0].content.parts) || [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.text) {
      const cleanText = part.text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      return JSON.parse(cleanText);
    }
  }
  throw new Error('Could not parse AI response.');
}

function appendInvoiceItem(sheet, invoice, item, fileUrl) {
  const start = findTableStart(sheet, 'Invoice No');
  const firstDataRow = start.row + 1;
  const lastRow = sheet.getLastRow();
  let row = lastRow + 1;

  // Insert above TOTAL row if one exists
  if (lastRow >= firstDataRow) {
    const colA = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, 1).getValues();
    for (let i = 0; i < colA.length; i++) {
      if (/^total$/i.test(String(colA[i][0]).trim())) {
        row = firstDataRow + i;
        sheet.insertRowBefore(row);
        break;
      }
    }
  }

  const qty = Number(item.quantity) || 1;
  const rate = Number(item.rate) || 0;
  const taxableVal = Number(item.taxableValue) || (qty * rate);
  const isTN = (invoice.vendorGstin || '').trim().startsWith('33');
  const gstRateNum = (parseFloat(item.gstRate) || 0) / 100;

  const cgst = isTN ? taxableVal * (gstRateNum / 2) : 0;
  const sgst = isTN ? taxableVal * (gstRateNum / 2) : 0;
  const igst = !isTN ? taxableVal * gstRateNum : 0;
  const transport = Number(item.transportCharges) || 0;
  const totalAmount = taxableVal + cgst + sgst + igst + transport;

  // Columns A (1) to T (20): Commercial & Tax fields
  const commercialData = [
    invoice.invoiceNo || '-',
    invoice.billPurpose || 'Stock',
    invoice.invoiceDate || '-',
    invoice.vendorName || '-',
    invoice.vendorGstin || '-',
    item.description || '-',
    item.hsn || '-',
    qty,
    item.unit || 'Nos',
    rate,
    taxableVal,
    gstRateNum,
    cgst,
    sgst,
    igst,
    totalAmount,
    invoice.poNumber || '-',
    invoice.vendorContact || '-',
    invoice.vendorLocation || '-',
    transport
  ];
  sheet.getRange(row, 1, 1, 20).setValues([commercialData]);

  // Copy key & audit check formulas in Columns U (21) to Z (26) from row above
  if (row > firstDataRow) {
    sheet.getRange(row - 1, 21, 1, 6).copyTo(
      sheet.getRange(row, 21, 1, 6),
      SpreadsheetApp.CopyPasteType.PASTE_FORMULA,
      false
    );
  }

  // Columns AA (27) to AJ (36): ISO 13485 & IQC defaults
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const isoData = [
    '',            // AA: GRN No. (assigned by storekeeper)
    today,         // AB: Receipt Date
    '',            // AC: Item Code
    '',            // AD: Drawing / Spec Rev
    '',            // AE: Supplier Batch / Serial No.
    'No',          // AF: AVL Verified
    'No',          // AG: COA / MTC Verified
    'Pending IQC', // AH: IQC Status
    '',            // AI: IQC Inspector & Date
    ''             // AJ: Expiry / Cal Due Date
  ];
  sheet.getRange(row, 27, 1, 10).setValues([isoData]);

  // Column AK (37): Link source Drive bill file URL when available
  if (fileUrl && sheet.getLastColumn() >= 37) {
    const billHeader = String(sheet.getRange(start.row, 37).getDisplayValue() || '').trim();
    if (billHeader === BILL_COL_NAME) {
      sheet.getRange(row, 37).setValue(fileUrl);
    }
  }

  // Number & currency formatting
  sheet.getRange(row, 10, 1, 2).setNumberFormat('₹#,##0.00'); // J:K Rate, Taxable
  sheet.getRange(row, 12).setNumberFormat('0%');              // L: GST Rate
  sheet.getRange(row, 13, 1, 4).setNumberFormat('₹#,##0.00'); // M:P CGST..Total
  sheet.getRange(row, 20).setNumberFormat('₹#,##0.00');       // T: Transport
}

function doGet(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const ss = SpreadsheetApp.getActive();
    if (p.action === 'list' && p.sheet) {
      if (String(p.sheet).trim() === 'Users & Access') {
        return out({ error: 'Use authenticated portal POST to read Users & Access.' });
      }
      const tbl = getSheetTable(ss, p.sheet);
      const n = tbl.sh.getLastRow() - tbl.headerRow + 1;
      const numCols = Math.max(1, tbl.sh.getLastColumn() - tbl.colStart + 1);
      const values = n > 0 ? tbl.sh.getRange(tbl.headerRow, tbl.colStart, n, numCols).getDisplayValues() : [];
      return out({ headerRow: tbl.headerRow, values: values });
    }
    return out({
      ok: true,
      service: 'Sastha Medistek Stock & ISO 13485 API',
      spreadsheetId: ss.getId(),
      spreadsheetName: ss.getName(),
      billFolderId: BILL_FOLDER_ID,
      usersAccessReady: Boolean(ss.getSheetByName('Users & Access')),
      sheets: Object.keys(SHEET_CONFIG)
    });
  } catch (err) {
    return out({ error: String(err) });
  }
}

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActive();

    if (q.action === 'status') {
      return out({
        ok: true,
        spreadsheetId: ss.getId(),
        spreadsheetName: ss.getName(),
        billFolderId: BILL_FOLDER_ID,
        usersAccessReady: Boolean(ss.getSheetByName('Users & Access')),
        sheets: Object.keys(SHEET_CONFIG)
      });
    }
    if (q.action === 'ensureUsersAccessSheet') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      const uLock = LockService.getScriptLock();
      if (!uLock.tryLock(10000)) throw 'Sheet is busy with another update. Please retry.';
      try {
        const uSh = ensureAutoSheet(ss, 'Users & Access');
        applyUsersAccessFormatting_(uSh, AUTO_CREATE_HEADERS['Users & Access'], Math.max(200, uSh.getLastRow() + 50));
        return out({
          ok: true,
          sheet: 'Users & Access',
          spreadsheetId: ss.getId(),
          spreadsheetName: ss.getName(),
          rows: Math.max(0, uSh.getLastRow() - 1)
        });
      } finally {
        uLock.releaseLock();
      }
    }
    if (q.action === 'upsertUserAccess') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      const uLock = LockService.getScriptLock();
      if (!uLock.tryLock(10000)) throw 'Sheet is busy with another update. Please retry.';
      try {
        return out(upsertUserAccess_(ss, q));
      } finally {
        uLock.releaseLock();
      }
    }
    if (q.action === 'autoGrn') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(generateAllExistingGRNs());
    }
    if (q.action === 'promoteInward') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(promoteApprovedInwardToMaster());
    }
    if (q.action === 'autoBarcode') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(syncBarcodesAndTabs());
    }
    if (q.action === 'syncDriveBills') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(syncDriveBillsToInward());
    }
    if (q.action === 'processIncomingBills') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(processIncomingBills());
    }
    if (q.action === 'uploadBill') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(saveBillToDrive(ss, q));
    }
    if (q.action === 'uploadExportPdf') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(saveExportPdfToDrive_(ss, q));
    }
    if (q.action === 'exportCsv') {
      if (q.passcode !== PASSCODE) throw 'Wrong passcode';
      return out(exportSheetCsv_(ss, q.sheet));
    }

    const cfg = SHEET_CONFIG[q.sheet];
    if (!cfg) throw 'Unknown sheet: ' + q.sheet;

    let sh = ss.getSheetByName(q.sheet);
    if (!sh && AUTO_CREATE_HEADERS[q.sheet]) {
      const autoLock = LockService.getScriptLock();
      if (!autoLock.tryLock(10000)) throw 'Sheet is busy initializing. Please retry.';
      try {
        sh = ensureAutoSheet(ss, q.sheet);
      } finally {
        autoLock.releaseLock();
      }
    }
    if (!sh) throw 'Sheet tab not found: ' + q.sheet;

    const start = findTableStart(sh, cfg.headerKey);
    const h = start.row;
    const c0 = start.col;
    const numCols = sh.getLastColumn() - c0 + 1;

    if (q.action === 'list') {
      const n = sh.getLastRow() - h + 1;
      const values = n > 0 ? sh.getRange(h, c0, n, numCols).getDisplayValues() : [];
      return out({ headerRow: h, values: values });
    }

    if (cfg.readOnly) throw 'This tab is formula-driven (read-only).';
    if (q.passcode !== PASSCODE) throw 'Wrong passcode';

    const lock = LockService.getScriptLock();
    const gotLock = lock.tryLock(10000);
    if (!gotLock) throw 'Sheet is busy with another update. Please retry.';
    try {
      if (q.action === 'update') {
        const v = q.values;
        const rowNum = Number(q.row);
        if (!rowNum || rowNum <= h) throw 'Bad row';
        if (!Array.isArray(v) || v.length === 0) throw 'Invalid values';
        if (q.sheet === 'Users & Access') {
          const uaHdrs = sh.getRange(h, c0, 1, numCols).getDisplayValues()[0].map(function (x) { return String(x || '').trim(); });
          const uaMap = colIndexMap(uaHdrs);
          const rowEmail = String((uaMap['Email'] >= 0 ? v[uaMap['Email']] : '') || '').trim().toLowerCase();
          if (rowEmail === INITIAL_ADMIN_EMAIL.toLowerCase()) {
            if (uaMap['Active'] >= 0) v[uaMap['Active']] = 'Yes';
            if (uaMap['Users & Access'] >= 0) v[uaMap['Users & Access']] = 'Edit';
          }
        }
        sh.getRange(rowNum, c0, 1, v.length).setValues([v]);
        return out({ ok: true, row: rowNum });
      }

      if (q.action === 'batchUpdate') {
        const updates = Array.isArray(q.updates) ? q.updates : [];
        let applied = 0;
        updates.forEach(function (u) {
          if (u && u.row > h && Array.isArray(u.values) && u.values.length > 0) {
            sh.getRange(u.row, c0, 1, u.values.length).setValues([u.values]);
            applied++;
          }
        });
        return out({ ok: true, applied: applied });
      }

      if (q.action === 'append') {
        const v = q.values;
        const lastR = sh.getLastRow();
        let targetRow = lastR + 1;
        if (lastR > h) {
          const col = sh.getRange(h + 1, c0, lastR - h, 1).getValues();
          for (let i = 0; i < col.length; i++) {
            if (/^total$/i.test(String(col[i][0]).trim())) {
              targetRow = h + 1 + i;
              sh.insertRowBefore(targetRow);
              break;
            }
          }
        }
        sh.getRange(targetRow, c0, 1, v.length).setValues([v]);
        return out({ ok: true, row: targetRow });
      }

      if (q.action === 'batchAppend') {
        const rows = Array.isArray(q.rows) ? q.rows : [];
        const valid = rows.filter(function (r) { return Array.isArray(r) && r.length > 0; });
        if (valid.length === 0) return out({ ok: true, appended: 0 });
        const width = valid.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
        const norm = valid.map(function (r) {
          const copy = r.slice();
          while (copy.length < width) copy.push('');
          return copy;
        });
        const lastR = sh.getLastRow();
        let targetRow = lastR + 1;
        if (lastR > h) {
          const col = sh.getRange(h + 1, c0, lastR - h, 1).getValues();
          for (let i = 0; i < col.length; i++) {
            if (/^total$/i.test(String(col[i][0]).trim())) {
              targetRow = h + 1 + i;
              sh.insertRowsBefore(targetRow, norm.length);
              break;
            }
          }
        }
        sh.getRange(targetRow, c0, norm.length, width).setValues(norm);
        return out({ ok: true, startRow: targetRow, appended: norm.length });
      }
    } finally {
      lock.releaseLock();
    }

    throw 'Unknown action: ' + q.action;
  } catch (err) {
    return out({ error: String(err) });
  }
}
