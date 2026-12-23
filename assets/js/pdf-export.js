(() => {
  'use strict';

  const HTML2CANVAS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  const JSPDF_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  const MAX_PDF_BASE64_LEN = 20 * 1024 * 1024; // ~15 MB decoded binary ceiling

  let libsPromise = null;

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-smd-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') {
          resolve();
          return;
        }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load ' + src)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.dataset.smdSrc = src;
      s.addEventListener('load', () => {
        s.dataset.loaded = '1';
        resolve();
      }, { once: true });
      s.addEventListener('error', () => reject(new Error('Could not load PDF library. Check internet connection.')), { once: true });
      document.head.appendChild(s);
    });
  }

  function ensurePdfLibs() {
    if (window.html2canvas && window.jspdf && window.jspdf.jsPDF) {
      return Promise.resolve();
    }
    if (!libsPromise) {
      libsPromise = Promise.all([
        loadScriptOnce(HTML2CANVAS_SRC),
        loadScriptOnce(JSPDF_SRC)
      ]).catch((err) => {
        libsPromise = null;
        throw err;
      });
    }
    return libsPromise;
  }

  function sanitizeToken(raw, fallback) {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/\.{2,}/g, '-')
      .replace(/^[-_.]+|[-_.]+$/g, '');
    return (cleaned || fallback || 'DOC').slice(0, 64);
  }

  function buildExportFileName(docType, refNo) {
    const dt = sanitizeToken(docType, 'DOC').toUpperCase();
    const ref = sanitizeToken(refNo, 'RECORD');
    const ymd = new Date().toISOString().slice(0, 10);
    return `EXPORT_${dt}_${ref}_${ymd}.pdf`;
  }

  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function waitForImages(root) {
    const imgs = Array.from(root.querySelectorAll('img'));
    return Promise.all(imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((res) => {
        const done = () => res();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 2500);
      });
    }));
  }

  async function renderElementToPdf(element, opts = {}) {
    if (!element) throw new Error('Printable content element not found.');
    await ensurePdfLibs();
    await waitForImages(element);

    const orientation = opts.orientation === 'landscape' ? 'landscape' : 'portrait';
    const scale = typeof opts.scale === 'number' ? opts.scale : 2;
    const ignoreSelector = opts.ignoreSelector || '';
    const fileName = opts.fileName || buildExportFileName(opts.docType, opts.refNo);

    const canvas = await window.html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      removeContainer: true,
      scrollX: 0,
      scrollY: -window.scrollY,
      windowWidth: Math.max(element.scrollWidth, 900),
      onclone: (clonedDoc, clonedEl) => {
        if (clonedDoc && clonedDoc.documentElement) {
          clonedDoc.documentElement.style.colorScheme = 'light';
        }
        if (clonedDoc && clonedDoc.body) {
          clonedDoc.body.style.backgroundColor = '#ffffff';
        }
        if (clonedEl) {
          clonedEl.style.boxShadow = 'none';
          clonedEl.style.filter = 'none';
          clonedEl.style.backdropFilter = 'none';
          clonedEl.style.margin = '0';
          clonedEl.style.transform = 'none';
          clonedEl.style.backgroundColor = '#ffffff';
          clonedEl.style.printColorAdjust = 'exact';
          clonedEl.style.webkitPrintColorAdjust = 'exact';
          clonedEl.querySelectorAll('*').forEach((node) => {
            if (!node.style) return;
            node.style.printColorAdjust = 'exact';
            node.style.webkitPrintColorAdjust = 'exact';
          });
        }
      },
      ignoreElements: (el) => {
        if (!ignoreSelector || !el || el.nodeType !== 1) return false;
        try { return el.matches(ignoreSelector); } catch { return false; }
      }
    });

    if (!canvas || canvas.width === 0 || canvas.height === 0) {
      throw new Error('Could not capture printable layout for PDF.');
    }

    const { jsPDF } = window.jspdf;

    function buildPdf(format) {
      const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4', compress: true });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = typeof opts.marginMm === 'number' ? opts.marginMm : 8;
      const usableW = pageW - margin * 2;
      const usableH = pageH - margin * 2;

      const pxPerMm = canvas.width / usableW;
      const slicePxH = Math.max(1, Math.floor(usableH * pxPerMm));

      let offsetY = 0;
      let pageCount = 0;

      while (offsetY < canvas.height) {
        const h = Math.min(slicePxH, canvas.height - offsetY);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = h;
        let sctx = null;
        try {
          sctx = sliceCanvas.getContext('2d', { colorSpace: 'srgb' });
        } catch {
          sctx = null;
        }
        if (!sctx) sctx = sliceCanvas.getContext('2d');
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        sctx.drawImage(canvas, 0, offsetY, canvas.width, h, 0, 0, canvas.width, h);

        const imgData = format === 'JPEG'
          ? sliceCanvas.toDataURL('image/jpeg', 0.95)
          : sliceCanvas.toDataURL('image/png');
        const drawH = (h / canvas.width) * usableW;
        if (pageCount > 0) pdf.addPage();
        pdf.addImage(
          imgData,
          format,
          margin,
          margin,
          usableW,
          drawH,
          undefined,
          format === 'PNG' ? 'FAST' : 'NONE'
        );

        offsetY += h;
        pageCount++;
        if (pageCount > 25) break;
      }

      const dataUri = pdf.output('datauristring');
      const commaIdx = dataUri.indexOf(',');
      const base64 = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : '';
      return { pdf, base64, pageCount };
    }

    let result = buildPdf('PNG');
    if (result.base64.length > MAX_PDF_BASE64_LEN) {
      result = buildPdf('JPEG');
    }
    if (!result.base64) throw new Error('Generated PDF data is empty.');
    if (result.base64.length > MAX_PDF_BASE64_LEN) {
      throw new Error('Generated PDF exceeds 15 MB limit.');
    }

    const blob = result.pdf.output('blob');
    return { base64: result.base64, blob, fileName, pageCount: result.pageCount };
  }

  async function savePdfToDrive(opts = {}) {
    const {
      apiUrl,
      passcode,
      element,
      docType = 'DOC',
      refNo = '',
      fileName,
      ignoreSelector = '',
      orientation = 'portrait',
      marginMm = 8,
      downloadLocal = false
    } = opts;

    if (!apiUrl) throw new Error('Google Sheets API URL is not configured.');
    if (!passcode) throw new Error('Passcode required to save PDF to Google Drive.');
    if (!element) throw new Error('No printable content found to export.');

    const pdfRes = await renderElementToPdf(element, {
      docType,
      refNo,
      fileName,
      ignoreSelector,
      orientation,
      marginMm
    });

    if (downloadLocal) {
      downloadBlob(pdfRes.blob, pdfRes.fileName);
    }

    const r = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'uploadExportPdf',
        passcode,
        docType: sanitizeToken(docType, 'DOC').toUpperCase(),
        refNo: sanitizeToken(refNo, 'RECORD'),
        fileName: pdfRes.fileName,
        mimeType: 'application/pdf',
        base64: pdfRes.base64
      })
    });

    const raw = await r.text();
    if (!r.ok) throw new Error('HTTP ' + r.status + ' while saving PDF to Drive.');
    let j;
    try {
      j = JSON.parse(raw);
    } catch {
      throw new Error(
        /<!doctype|<html/i.test(raw)
          ? 'Google Apps Script returned HTML instead of JSON. Deploy the updated Code.gs / vercel.gs and check access is set to Anyone.'
          : 'Invalid response from Google Drive upload endpoint.'
      );
    }
    if (j.error) throw new Error(j.error);

    return {
      ok: true,
      url: j.url || '',
      fileId: j.fileId || '',
      fileName: j.fileName || pdfRes.fileName,
      folderId: j.folderId || '',
      folderName: j.folderName || '',
      pageCount: pdfRes.pageCount
    };
  }

  window.SMDPdfExport = {
    ensurePdfLibs,
    sanitizeToken,
    buildExportFileName,
    renderElementToPdf,
    savePdfToDrive,
    downloadBlob
  };
})();
