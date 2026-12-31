// Focusly — summit certificate rendering, PNG download, PDF export and print.
// The certificate is only ever produced for a track whose completion criteria
// have been verified against real progress records (see data/gamification.js).
(function () {
  'use strict';

  const W = 1600;
  const H = 1131; // ISO A4 landscape ratio

  function generateId(userId, issuedAt) {
    const year = (issuedAt || new Date().toISOString()).slice(0, 4);
    let h = 7;
    const seed = (userId || 'focusly') + year;
    for (let i = 0; i < seed.length; i++) {
      h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    }
    return 'FOC-' + year + '-' + h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  function drawBrain(ctx, cx, cy, scale, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // stylised brain outline
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(-20, -40, -40, -28, -40, -10);
    ctx.bezierCurveTo(-52, 2, -46, 22, -30, 28);
    ctx.bezierCurveTo(-28, 42, -10, 48, 2, 40);
    ctx.lineTo(2, 54);
    ctx.lineTo(14, 54);
    ctx.lineTo(14, 42);
    ctx.bezierCurveTo(34, 40, 48, 24, 44, 6);
    ctx.bezierCurveTo(54, -8, 44, -28, 26, -30);
    ctx.bezierCurveTo(20, -40, 8, -42, 0, -34);
    ctx.closePath();
    ctx.stroke();

    // folds
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.lineTo(2, 40);
    ctx.moveTo(2, -14);
    ctx.bezierCurveTo(-14, -8, -20, 4, -18, 16);
    ctx.moveTo(2, 8);
    ctx.bezierCurveTo(18, 14, 24, 24, 22, 34);
    ctx.moveTo(-30, -8);
    ctx.bezierCurveTo(-18, -4, -10, -2, 2, -2);
    ctx.stroke();

    // neural nodes
    [[-24, 20], [26, -14], [4, 44]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawMountainRange(ctx, y, w, colorFill, colorLine) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, y);
    const pts = [
      [0, 0], [0.09, -60], [0.17, -24], [0.28, -104], [0.37, -46],
      [0.47, -138], [0.58, -58], [0.68, -96], [0.79, -34], [0.9, -78], [1, -16]
    ];
    pts.forEach(([px, py]) => ctx.lineTo(px * w, y + py));
    ctx.lineTo(w, y);
    ctx.closePath();
    ctx.fillStyle = colorFill;
    ctx.fill();
    if (colorLine) {
      ctx.strokeStyle = colorLine;
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * w, y + py) : ctx.moveTo(px * w, y + py)));
      ctx.stroke();
    }
    ctx.restore();
  }

  async function ensureFonts() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((res) => setTimeout(res, 2500))
        ]);
      } catch (_) { /* continue with fallback fonts */ }
    }
  }

  async function render(data) {
    await ensureFonts();
    const name = (data.name || 'Focusly Learner').trim();
    const trackLabel = data.trackLabel || 'Learning Journey';
    const issuedAt = data.issuedAt || new Date().toISOString();
    const certId = data.certId || generateId(data.userId, issuedAt);
    const dateText = new Date(issuedAt).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#080d1d');
    bg.addColorStop(0.5, '#0d1430');
    bg.addColorStop(1, '#120e28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // atmospheric glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.34, 60, W / 2, H * 0.34, W * 0.62);
    glow.addColorStop(0, 'rgba(124, 108, 246, 0.28)');
    glow.addColorStop(1, 'rgba(124, 108, 246, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // mountain range
    drawMountainRange(ctx, H - 90, W, 'rgba(6, 10, 24, 0.85)', 'rgba(212, 163, 89, 0.35)');
    drawMountainRange(ctx, H - 40, W, 'rgba(4, 7, 16, 0.95)', null);

    // gold frame
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 5;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // corner accents
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 3;
    [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(x, y + sy * 54);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * 54, y);
      ctx.stroke();
    });

    // brain logo
    drawBrain(ctx, W / 2, 176, 1.15, '#d4a359');

    // heading
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8ddc7';
    ctx.font = '600 62px Fraunces, Georgia, serif';
    ctx.fillText('CERTIFICATE OF APPRECIATION', W / 2, 306);

    ctx.fillStyle = 'rgba(232, 221, 199, 0.72)';
    ctx.font = '500 26px Manrope, Arial, sans-serif';
    ctx.fillText('THIS CERTIFICATE IS PROUDLY PRESENTED TO', W / 2, 386);

    // recipient name
    ctx.fillStyle = '#ffffff';
    const nameSize = name.length > 26 ? 74 : 92;
    ctx.font = '700 ' + nameSize + 'px Fraunces, Georgia, serif';
    ctx.fillText(name.slice(0, 40), W / 2, 494);

    // flourish
    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, 528);
    ctx.lineTo(W / 2 + 240, 528);
    ctx.stroke();
    ctx.fillStyle = '#d4a359';
    ctx.beginPath();
    ctx.arc(W / 2, 528, 7, 0, Math.PI * 2);
    ctx.fill();

    // body copy
    ctx.fillStyle = 'rgba(232, 221, 199, 0.9)';
    ctx.font = '400 27px Manrope, Arial, sans-serif';
    ctx.fillText('in recognition of dedication, consistency and commitment towards', W / 2, 596);
    ctx.fillText('learning and personal growth through Focusly.', W / 2, 638);

    // track
    ctx.fillStyle = '#8ee7c6';
    ctx.font = '600 34px Manrope, Arial, sans-serif';
    ctx.fillText(trackLabel, W / 2, 716);

    // meta row
    ctx.fillStyle = 'rgba(232, 221, 199, 0.75)';
    ctx.font = '400 23px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('AWARDED ON ' + dateText.toUpperCase(), W / 2, 792);
    ctx.fillText('CERTIFICATE ID  ' + certId, W / 2, 830);

    // footer
    ctx.fillStyle = '#d4a359';
    ctx.font = 'italic 44px Yellowtail, cursive';
    ctx.fillText('Focusly', W / 2 - 300, 946);
    ctx.fillStyle = 'rgba(232, 221, 199, 0.65)';
    ctx.font = '500 22px Manrope, Arial, sans-serif';
    ctx.fillText('Train Your Mind. Conquer Your Goals.', W / 2 + 46, 940);

    ctx.fillStyle = 'rgba(232, 221, 199, 0.42)';
    ctx.font = '400 18px Manrope, Arial, sans-serif';
    ctx.fillText(
      'Issued by Focusly for personal learning achievement — not an accredited professional qualification.',
      W / 2,
      1010
    );

    return canvas;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function downloadPNG(canvas, filename) {
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, filename || 'focusly-certificate.png');
    }, 'image/png');
  }

  // Minimal single-page PDF (JPEG image embedded) — no external libraries.
  function downloadPDF(canvas, filename) {
    const jpegB64 = canvas.toDataURL('image/jpeg', 0.92);
    const jpegBin = atob(jpegB64.split(',')[1]);
    const jpegBytes = new Uint8Array(jpegBin.length);
    for (let i = 0; i < jpegBin.length; i++) jpegBytes[i] = jpegBin.charCodeAt(i);

    const pageW = 842; // A4 landscape points
    const pageH = 595;
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [];
    let offset = 0;
    const push = (data) => {
      const bytes = typeof data === 'string' ? enc.encode(data) : data;
      chunks.push(bytes);
      offset += bytes.length;
    };
    const beginObj = (n) => {
      offsets[n] = offset;
      push(n + ' 0 obj\n');
    };

    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    beginObj(1);
    push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    beginObj(2);
    push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    beginObj(3);
    push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] ' +
      '/Resources << /XObject << /Im0 5 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 4 0 R >>\nendobj\n'
    );

    const content = 'q\n' + pageW + ' 0 0 ' + pageH + ' 0 0 cm\n/Im0 Do\nQ\n';
    beginObj(4);
    push('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');

    beginObj(5);
    push('<< /Type /XObject /Subtype /Image /Width ' + canvas.width + ' /Height ' + canvas.height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpegBytes.length + ' >>\nstream\n');
    push(jpegBytes);
    push('\nendstream\nendobj\n');

    const xrefStart = offset;
    let xref = 'xref\n0 6\n0000000000 65535 f \n';
    for (let i = 1; i <= 5; i++) {
      xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    push(xref);
    push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefStart + '\n%%EOF\n');

    const total = chunks.reduce((n, c) => n + c.length, 0);
    const pdf = new Uint8Array(total);
    let pos = 0;
    chunks.forEach((c) => {
      pdf.set(c, pos);
      pos += c.length;
    });

    downloadBlob(new Blob([pdf], { type: 'application/pdf' }), filename || 'focusly-certificate.pdf');
  }

  function print(canvas, title) {
    const url = canvas.toDataURL('image/png');
    const win = window.open('', '_blank');
    if (!win) return false;
    win.document.write(
      '<!DOCTYPE html><html><head><title>' + (title || 'Focusly Certificate') + '</title>' +
      '<style>@page{size:A4 landscape;margin:10mm}body{margin:0;background:#0b1020;display:flex;align-items:center;justify-content:center;min-height:100vh}' +
      'img{width:100%;max-width:297mm;height:auto}</style></head><body><img src="' + url + '" alt="Certificate" /></body></html>'
    );
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 600);
    return true;
  }

  window.FocuslyCertificate = { generateId, render, downloadPNG, downloadPDF, print, W, H };
})();
