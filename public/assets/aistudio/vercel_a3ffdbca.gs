// Sastha Medistek Stock & ISO 13485 Portal API
// Paste in Google Sheet -> Extensions -> Apps Script -> vercel.gs
// Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy

const PASSCODE = 'SET_A_STRONG_PASSCODE_HERE'; // <-- Change before deploying

const SHEET_CONFIG = {
  'Inward Register':            { headerKey: 'Invoice No', readOnly: false },
  'Master Inventory':           { headerKey: 'Sr.No',      readOnly: false },
  'Outward Issue Log':          { headerKey: 'Issue ID',   readOnly: false },
  'Approved Vendor List (AVL)': { headerKey: 'Vendor ID',  readOnly: false },
  'Stock Summary & ROP':        { headerKey: 'Item Code',  readOnly: true  },
  'Document Log':               { headerKey: 'Doc No.',    readOnly: false },
  'Products Catalog':           { headerKey: 'Product ID', readOnly: false }
};

function out(o) {
  return ContentService
    .createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function findTableStart(sh, headerKey) {
  const maxR = Math.min(12, sh.getLastRow());
  const maxC = Math.min(5, sh.getLastColumn());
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

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    const cfg = SHEET_CONFIG[q.sheet];
    if (!cfg) throw 'Unknown sheet: ' + q.sheet;

    const sh = SpreadsheetApp.getActive().getSheetByName(q.sheet);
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

    const v = q.values;
    if (q.action === 'update') {
      if (q.row <= h) throw 'Bad row';
      sh.getRange(q.row, c0, 1, v.length).setValues([v]);
    } else if (q.action === 'append') {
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
    } else {
      throw 'Unknown action';
    }

    return out({ ok: true });
  } catch (err) {
    return out({ error: String(err) });
  }
}
