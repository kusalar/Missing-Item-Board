import type { LostFoundItem } from '../types';
import { formatShortDate } from './format';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openPrintablePoster(item: LostFoundItem): void {
  const win = window.open('', '_blank', 'width=820,height=980');
  if (!win) {
    window.alert('Please allow popups for this page to print the noticeboard poster.');
    return;
  }

  const isLost = item.type === 'lost';
  const accent = item.status === 'returned' ? '#0f172a' : isLost ? '#b45309' : '#047857';
  const bannerLabel =
    item.status === 'returned'
      ? 'REUNITED'
      : isLost
        ? 'LOST ON CAMPUS'
        : 'FOUND ON CAMPUS';

  const slips = Array.from({ length: 6 })
    .map(
      () => `
      <div class="slip">
        <div class="slip-title">${escapeHtml(item.title.slice(0, 20))}</div>
        <div class="slip-contact">${escapeHtml(item.contactInfo)}</div>
        <div class="slip-sub">${escapeHtml(item.reporterDept)}</div>
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>JGEC Poster — ${escapeHtml(item.title)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: #f1f5f9;
      padding: 24px;
      color: #0f172a;
    }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
      background: #fff;
      border: 4px solid ${accent};
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
    }
    .top {
      background: ${accent};
      color: #fff;
      text-align: center;
      padding: 22px 28px;
    }
    .college {
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      opacity: 0.92;
      font-weight: 700;
    }
    .banner {
      font-size: 46px;
      font-weight: 900;
      letter-spacing: 0.04em;
      margin-top: 6px;
      line-height: 1.05;
    }
    .content {
      padding: 28px 34px 20px;
    }
    .photo {
      width: 100%;
      max-height: 290px;
      object-fit: cover;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      margin-bottom: 22px;
    }
    .title {
      font-size: 30px;
      font-weight: 800;
      margin-bottom: 12px;
      text-align: center;
      line-height: 1.2;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 18px 0 22px;
      padding: 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
    }
    .meta-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
      font-weight: 700;
    }
    .meta-value {
      font-size: 15px;
      font-weight: 700;
      margin-top: 3px;
    }
    .desc {
      font-size: 16px;
      line-height: 1.55;
      color: #334155;
      text-align: center;
      margin-bottom: 18px;
    }
    .reward {
      text-align: center;
      background: #fef3c7;
      border: 1px dashed #d97706;
      color: #92400e;
      font-weight: 700;
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 18px;
      font-size: 15px;
    }
    .contact-box {
      border: 2px solid #0f172a;
      border-radius: 12px;
      padding: 14px 18px;
      text-align: center;
    }
    .contact-box .lbl { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; font-weight: 700; }
    .contact-box .val { font-size: 22px; font-weight: 800; color: ${accent}; margin-top: 4px; }
    .contact-box .who { font-size: 13px; color: #475569; margin-top: 3px; }
    .tear-hint {
      text-align: center;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #64748b;
      padding: 8px 0 6px;
      border-top: 2px dashed #94a3b8;
      margin-top: 18px;
    }
    .slips {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
    }
    .slip {
      border-right: 1.5px dashed #94a3b8;
      padding: 14px 6px;
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      text-align: center;
      min-height: 150px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }
    .slip:first-child { border-right: none; }
    .slip-title { font-size: 11px; font-weight: 700; color: #0f172a; }
    .slip-contact { font-size: 11px; font-weight: 800; color: ${accent}; }
    .slip-sub { font-size: 10px; color: #64748b; }
    .actions {
      text-align: center;
      margin-top: 16px;
    }
    .btn {
      background: ${accent};
      color: #fff;
      border: none;
      padding: 10px 24px;
      font-size: 14px;
      font-weight: 700;
      border-radius: 10px;
      cursor: pointer;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { box-shadow: none; max-width: none; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div class="college">Jalpaiguri Government Engineering College • Noticeboard</div>
      <div class="banner">${bannerLabel}</div>
    </div>
    <div class="content">
      ${item.imageDataUrl ? `<img class="photo" src="${item.imageDataUrl}" alt="${escapeHtml(item.title)}" />` : ''}
      <div class="title">${escapeHtml(item.title)}</div>
      <div class="meta-grid">
        <div>
          <div class="meta-label">Location</div>
          <div class="meta-value">${escapeHtml(item.location)}</div>
        </div>
        <div>
          <div class="meta-label">Date ${isLost ? 'Lost' : 'Found'}</div>
          <div class="meta-value">${escapeHtml(formatShortDate(item.dateOccurred))}</div>
        </div>
        <div>
          <div class="meta-label">Category</div>
          <div class="meta-value">${escapeHtml(item.category)}</div>
        </div>
        <div>
          <div class="meta-label">Listing ID</div>
          <div class="meta-value">${escapeHtml(item.id)}</div>
        </div>
      </div>
      <p class="desc">${escapeHtml(item.description)}</p>
      ${item.rewardNote ? `<div class="reward">★ ${escapeHtml(item.rewardNote)}</div>` : ''}
      <div class="contact-box">
        <div class="lbl">If you have any info, please contact</div>
        <div class="val">${escapeHtml(item.contactInfo)}</div>
        <div class="who">${escapeHtml(item.reporterName)} (${escapeHtml(item.reporterDept)})</div>
      </div>
    </div>
    <div class="tear-hint">✂ Cut along dashed lines for tear-off contact slips ✂</div>
    <div class="slips">${slips}</div>
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print Poster</button>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
