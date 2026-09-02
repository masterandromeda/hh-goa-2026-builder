import { drawImageCover } from './imageUtils';
import { generateBuilderID } from './builderID';
import { getBuilderTitle } from './builderTitle';

const W = 1080;
const H = 1680;  // Taller passport format

export interface CardInput {
  name: string;
  role: string;
  teamName: string;
  skills: string[];
  builderTitle: string;
  photoDataUrl: string;
  qrDataUrl?: string;   // pre-rendered QR as data URL
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function hex2rgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function cyberpunkRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  clip = 14,
  strokeColor = '#00F5FF',
  fillColor = 'rgba(0,245,255,0.04)'
) {
  ctx.beginPath();
  ctx.moveTo(x + clip, y);
  ctx.lineTo(x + w - clip, y);
  ctx.lineTo(x + w, y + clip);
  ctx.lineTo(x + w, y + h - clip);
  ctx.lineTo(x + w - clip, y + h);
  ctx.lineTo(x + clip, y + h);
  ctx.lineTo(x, y + h - clip);
  ctx.lineTo(x, y + clip);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ── Background ───────────────────────────────────────────────────────────────

function drawBackground(ctx: CanvasRenderingContext2D) {
  // Base
  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, W, H);

  // Deep radial glows
  const g1 = ctx.createRadialGradient(W * 0.15, H * 0.25, 0, W * 0.15, H * 0.25, W * 0.7);
  g1.addColorStop(0, 'rgba(138,46,255,0.18)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(W * 0.85, H * 0.6, 0, W * 0.85, H * 0.6, W * 0.6);
  g2.addColorStop(0, 'rgba(0,245,255,0.1)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  const g3 = ctx.createRadialGradient(W * 0.5, H * 0.85, 0, W * 0.5, H * 0.85, W * 0.5);
  g3.addColorStop(0, 'rgba(255,0,170,0.08)');
  g3.addColorStop(1, 'transparent');
  ctx.fillStyle = g3;
  ctx.fillRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = 'rgba(0,245,255,0.04)';
  ctx.lineWidth = 1;
  const gs = 54;
  for (let x = 0; x <= W; x += gs) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += gs) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);

  // Diagonal data-stream lines (subtle)
  ctx.save();
  ctx.strokeStyle = 'rgba(0,245,255,0.025)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const xStart = (i * W) / 7;
    ctx.beginPath();
    ctx.moveTo(xStart, 0);
    ctx.lineTo(xStart + 200, H);
    ctx.stroke();
  }
  ctx.restore();

  // Background hex chars
  ctx.save();
  ctx.font = '13px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(0,245,255,0.055)';
  ctx.textAlign = 'left';
  const hexAlpha = '0123456789ABCDEF';
  const rng = (seed: number) => {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return Math.abs(s) / 0xffffffff; };
  };
  const rand = rng(42);
  for (let i = 0; i < 50; i++) {
    const rx = rand() * W;
    const ry = rand() * H;
    let str = '0x';
    for (let j = 0; j < 8; j++) str += hexAlpha[Math.floor(rand() * 16)];
    ctx.fillText(str, rx, ry);
  }
  ctx.restore();
}

// ── Card border / frame ───────────────────────────────────────────────────────

function drawFrame(ctx: CanvasRenderingContext2D) {
  const pad = 28;

  // Outer frame gradient border
  const grad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
  grad.addColorStop(0,   '#00F5FF');
  grad.addColorStop(0.35,'#8A2EFF');
  grad.addColorStop(0.65,'#FF00AA');
  grad.addColorStop(1,   '#00FFAA');

  ctx.save();
  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 20);
  ctx.stroke();
  ctx.restore();

  // Inner frame (subtle)
  ctx.save();
  ctx.strokeStyle = 'rgba(0,245,255,0.08)';
  ctx.lineWidth = 1;
  roundRect(ctx, pad + 8, pad + 8, W - (pad + 8) * 2, H - (pad + 8) * 2, 16);
  ctx.stroke();
  ctx.restore();

  // Corner accents — cyberpunk bracket style
  const corners = [
    [pad, pad, 1, 1],
    [W - pad, pad, -1, 1],
    [pad, H - pad, 1, -1],
    [W - pad, H - pad, -1, -1],
  ] as [number, number, number, number][];

  const L = 50;
  for (const [cx, cy, sx, sy] of corners) {
    ctx.save();
    ctx.strokeStyle = '#00F5FF';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#00F5FF';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(cx + sx * L, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * L);
    ctx.stroke();
    ctx.restore();
  }
}

// ── Header section ────────────────────────────────────────────────────────────

function drawHeader(ctx: CanvasRenderingContext2D) {
  const y0 = 72;

  // Top badge line
  ctx.save();
  ctx.font = '600 22px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(0,245,255,0.5)';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '8px';
  ctx.fillText('HACKER HOUSE GOA', W / 2, y0);
  ctx.letterSpacing = '0px';
  ctx.restore();

  // Main title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 82px "Orbitron", sans-serif';
  ctx.shadowColor = 'rgba(0,245,255,0.4)';
  ctx.shadowBlur = 24;

  // Gradient text
  const tg = ctx.createLinearGradient(100, 0, W - 100, 0);
  tg.addColorStop(0,    '#00F5FF');
  tg.addColorStop(0.45, '#FFFFFF');
  tg.addColorStop(1,    '#8A2EFF');
  ctx.fillStyle = tg;
  ctx.fillText('2026', W / 2, y0 + 92);
  ctx.restore();

  // Horizontal rule with diamond node
  const ry = y0 + 110;
  const grad = ctx.createLinearGradient(60, ry, W - 60, ry);
  grad.addColorStop(0,    'transparent');
  grad.addColorStop(0.2,  '#FF00AA');
  grad.addColorStop(0.5,  '#00F5FF');
  grad.addColorStop(0.8,  '#8A2EFF');
  grad.addColorStop(1,    'transparent');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, ry);
  ctx.lineTo(W - 60, ry);
  ctx.stroke();

  // Diamond center node
  ctx.save();
  ctx.translate(W / 2, ry);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#00F5FF';
  ctx.shadowColor = '#00F5FF';
  ctx.shadowBlur = 12;
  ctx.fillRect(-6, -6, 12, 12);
  ctx.restore();

  // Subtitle
  ctx.save();
  ctx.font = '500 22px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(200,220,255,0.4)';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '3px';
  ctx.fillText('VERIFIED BUILDER IDENTITY', W / 2, ry + 34);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

// ── Photo section ─────────────────────────────────────────────────────────────

function drawPhoto(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const cx = W / 2;
  const cy = 560;
  const photoW = 320;
  const photoH = 380;
  const pw = photoW / 2;
  const ph = photoH / 2;

  // Outer glow aura
  const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, pw * 1.8);
  aura.addColorStop(0,   'rgba(138,46,255,0.3)');
  aura.addColorStop(0.6, 'rgba(0,245,255,0.08)');
  aura.addColorStop(1,   'transparent');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - pw * 2, cy - ph * 2, pw * 4, ph * 4);

  // HUD rings
  ctx.save();
  ctx.translate(cx, cy);
  for (const [r, color, dashes] of [
    [pw + 46, 'rgba(138,46,255,0.5)', [20, 12, 4, 12]],
    [pw + 28, 'rgba(0,245,255,0.7)', [] as number[]],
  ] as [number, string, number[]][]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = dashes.length ? 1.5 : 3;
    ctx.setLineDash(dashes);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Corner notches
  ctx.strokeStyle = '#FF00AA';
  ctx.lineWidth = 3;
  const notchR = pw + 28;
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const x = notchR * Math.cos(angle);
    const y = notchR * Math.sin(angle);
    const ix = (notchR - 16) * Math.cos(angle);
    const iy = (notchR - 16) * Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.restore();

  // Photo clip — rounded rect
  ctx.save();
  ctx.shadowColor = 'rgba(0,245,255,0.5)';
  ctx.shadowBlur = 20;
  roundRect(ctx, cx - pw, cy - ph, photoW, photoH, 18);
  ctx.clip();
  drawImageCover(ctx, photo, cx - pw, cy - ph, photoW, photoH);
  ctx.restore();

  // Photo overlay — subtle color grade
  ctx.save();
  roundRect(ctx, cx - pw, cy - ph, photoW, photoH, 18);
  ctx.clip();
  const overlay = ctx.createLinearGradient(cx - pw, cy - ph, cx + pw, cy + ph);
  overlay.addColorStop(0, 'rgba(0,245,255,0.06)');
  overlay.addColorStop(1, 'rgba(138,46,255,0.12)');
  ctx.fillStyle = overlay;
  ctx.fillRect(cx - pw, cy - ph, photoW, photoH);
  ctx.restore();

  // Photo border
  ctx.save();
  const borderGrad = ctx.createLinearGradient(cx - pw, cy - ph, cx + pw, cy + ph);
  borderGrad.addColorStop(0,   '#00F5FF');
  borderGrad.addColorStop(0.5, '#8A2EFF');
  borderGrad.addColorStop(1,   '#FF00AA');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 4;
  ctx.shadowColor = '#00F5FF';
  ctx.shadowBlur = 18;
  roundRect(ctx, cx - pw, cy - ph, photoW, photoH, 18);
  ctx.stroke();
  ctx.restore();

  // Scan line across photo
  ctx.save();
  ctx.strokeStyle = 'rgba(0,245,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - pw, cy);
  ctx.lineTo(cx + pw, cy);
  ctx.stroke();
  ctx.restore();

  // HUD text decorations
  ctx.save();
  ctx.font = '11px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(138,46,255,0.7)';
  ctx.textAlign = 'right';
  ctx.fillText('// BIOMETRIC.SCAN.OK', cx - pw - 10, cy - ph + 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0,245,255,0.6)';
  ctx.fillText('TARGET >> LOCKED', cx + pw + 10, cy + ph - 6);
  ctx.restore();
}

// ── Identity block ────────────────────────────────────────────────────────────

function drawIdentity(
  ctx: CanvasRenderingContext2D,
  data: CardInput,
  builderID: string
) {
  const startY = 790;

  // Name
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 72px "Orbitron", sans-serif';
  const nameGrad = ctx.createLinearGradient(80, 0, W - 80, 0);
  nameGrad.addColorStop(0,   '#00F5FF');
  nameGrad.addColorStop(0.5, '#FFFFFF');
  nameGrad.addColorStop(1,   '#8A2EFF');
  ctx.fillStyle = nameGrad;
  ctx.shadowColor = 'rgba(0,245,255,0.3)';
  ctx.shadowBlur = 20;
  // Scale down name if long
  const nameText = data.name.toUpperCase();
  const nameMetrics = ctx.measureText(nameText);
  if (nameMetrics.width > W - 160) {
    const scale = (W - 160) / nameMetrics.width;
    ctx.font = `900 ${Math.floor(72 * scale)}px "Orbitron", sans-serif`;
  }
  ctx.fillText(nameText, W / 2, startY + 60);
  ctx.restore();

  // Role
  const roleText = `[ ${data.role.toUpperCase()} ]`;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '600 28px "Share Tech Mono", monospace';
  const roleWidth = ctx.measureText(roleText).width;
  const bw = roleWidth + 60;
  const bx = (W - bw) / 2;
  const by = startY + 82;
  cyberpunkRect(ctx, bx, by, bw, 52, 10, '#8A2EFF', 'rgba(138,46,255,0.08)');
  ctx.fillStyle = '#C084FC';
  ctx.shadowColor = '#8A2EFF';
  ctx.shadowBlur = 12;
  ctx.fillText(roleText, W / 2, by + 35);
  ctx.restore();

  // Builder Title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 36px "Orbitron", sans-serif';
  const titleGrad = ctx.createLinearGradient(200, 0, W - 200, 0);
  titleGrad.addColorStop(0, '#FF00AA');
  titleGrad.addColorStop(1, '#8A2EFF');
  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(255,0,170,0.4)';
  ctx.shadowBlur = 16;
  ctx.fillText(data.builderTitle.toUpperCase(), W / 2, startY + 186);
  ctx.restore();

  // Divider
  const dy = startY + 210;
  ctx.strokeStyle = 'rgba(0,245,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, dy); ctx.lineTo(W - 80, dy); ctx.stroke();

  // Details grid (2 cols)
  const detailStartY = dy + 36;
  const col1X = 100;
  const col2X = W / 2 + 20;

  const drawField = (label: string, value: string, x: number, y: number) => {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.font = '500 15px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(0,245,255,0.5)';
    ctx.letterSpacing = '2px';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.font = '600 24px "Space Grotesk", sans-serif';
    ctx.fillStyle = 'rgba(240,244,255,0.9)';
    ctx.letterSpacing = '0px';
    ctx.fillText(value, x, y + 28);
    ctx.restore();
  };

  drawField('Builder ID', builderID, col1X, detailStartY);
  drawField('Status', '● VERIFIED', col2X, detailStartY);

  const teamDisplay = data.teamName.trim() || 'Independent Builder';
  drawField('Team', teamDisplay, col1X, detailStartY + 72);
  drawField('Edition', 'GOA 2026', col2X, detailStartY + 72);
}

// ── Skills ────────────────────────────────────────────────────────────────────

function drawSkills(ctx: CanvasRenderingContext2D, skills: string[]) {
  if (!skills.length) return;

  const startY = 1200;
  const colsX = 80;

  ctx.save();
  ctx.font = '500 14px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(0,245,255,0.5)';
  ctx.textAlign = 'left';
  ctx.letterSpacing = '2px';
  ctx.fillText('SKILLS & TECHNOLOGIES', colsX, startY);
  ctx.restore();

  const visibleSkills = skills.slice(0, 12);
  let x = colsX;
  let y = startY + 26;
  const chipPadX = 18;
  const chipPadY = 9;
  const chipH = 36;
  const gap = 10;

  ctx.save();
  ctx.font = '600 17px "Share Tech Mono", monospace';

  for (const skill of visibleSkills) {
    const tw = ctx.measureText(skill).width;
    const chipW = tw + chipPadX * 2;

    if (x + chipW > W - colsX) {
      x = colsX;
      y += chipH + gap;
    }
    if (y > 1330) break;

    // Chip BG
    cyberpunkRect(ctx, x, y, chipW, chipH, 6, 'rgba(0,245,255,0.3)', 'rgba(0,245,255,0.07)');
    ctx.fillStyle = '#00F5FF';
    ctx.shadowBlur = 0;
    ctx.fillText(skill, x + chipPadX, y + chipPadY + 16);

    x += chipW + gap;
  }
  ctx.restore();
}

// ── QR + blockchain badges ────────────────────────────────────────────────────

function drawBottomSection(
  ctx: CanvasRenderingContext2D,
  builderID: string,
  qrDataUrl: string | undefined
) {
  const sectionY = 1360;

  // Divider
  const dg = ctx.createLinearGradient(0, sectionY, W, sectionY);
  dg.addColorStop(0,   'transparent');
  dg.addColorStop(0.3, '#8A2EFF');
  dg.addColorStop(0.7, '#00F5FF');
  dg.addColorStop(1,   'transparent');
  ctx.strokeStyle = dg;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, sectionY); ctx.lineTo(W - 80, sectionY); ctx.stroke();

  const qrSize = 180;
  const qrX = 80;
  const qrY = sectionY + 28;

  // QR placeholder or real QR
  if (qrDataUrl) {
    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    // Draw white background for QR
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, 6);
    ctx.fill();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  } else {
    // Placeholder QR grid
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, 6);
    ctx.fill();
    ctx.fillStyle = '#000000';
    // Draw simplified QR pattern
    const cell = qrSize / 21;
    const qrPattern = [
      [0,0,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,0,0],
      [0,1,0,0,0,0,1,0,1,0,1,0,1,0,0,0,1,0,0],
      [0,1,0,1,1,0,1,0,0,0,0,0,1,0,1,0,1,0,0],
      [0,1,1,1,1,1,1,0,0,1,0,0,1,1,1,1,1,0,0],
      [0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0],
      [0,1,1,0,1,0,1,0,0,1,0,1,0,0,1,0,1,0,0],
      [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0],
      [1,1,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,1,1],
    ];
    for (let row = 0; row < qrPattern.length; row++) {
      for (let col = 0; col < qrPattern[row].length; col++) {
        if (qrPattern[row][col]) {
          ctx.fillRect(qrX + col * cell + cell, qrY + row * cell + cell, cell, cell);
        }
      }
    }
    ctx.restore();
  }

  // QR label
  ctx.save();
  ctx.font = '12px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(0,245,255,0.4)';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN TO VERIFY', qrX + qrSize / 2, qrY + qrSize + 20);
  ctx.restore();

  // Badges — right side
  const badgeX = qrX + qrSize + 50;
  const badgeY = sectionY + 28;
  const bw = W - badgeX - 80;
  const bh = 52;
  const bg = 12;

  const badges = [
    { label: '● BLOCKCHAIN IDENTITY', sub: 'POLYGON VERIFIED', color: '#8A2EFF', bg: 'rgba(138,46,255,0.08)' },
    { label: '⬡ AI × CRYPTO BUILDER', sub: 'HH GOA 2026', color: '#00F5FF', bg: 'rgba(0,245,255,0.06)' },
    { label: '✦ VERIFIED BUILDER', sub: 'ACTIVE STATUS', color: '#00FFAA', bg: 'rgba(0,255,170,0.06)' },
  ];

  ctx.save();
  for (let i = 0; i < badges.length; i++) {
    const b = badges[i];
    const by = badgeY + i * (bh + bg);
    cyberpunkRect(ctx, badgeX, by, bw, bh, 8, b.color, b.bg);

    ctx.font = '700 18px "Share Tech Mono", monospace';
    ctx.fillStyle = b.color;
    ctx.textAlign = 'left';
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 8;
    ctx.fillText(b.label, badgeX + 18, by + 20);

    ctx.font = '500 13px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(200,220,255,0.35)';
    ctx.shadowBlur = 0;
    ctx.fillText(b.sub, badgeX + 18, by + 38);
  }
  ctx.restore();

  // Builder ID large watermark (faint)
  ctx.save();
  ctx.font = '900 100px "Orbitron", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  ctx.textAlign = 'center';
  ctx.fillText(builderID, W / 2, 1580);
  ctx.restore();
}

// ── Footer ────────────────────────────────────────────────────────────────────

function drawFooter(ctx: CanvasRenderingContext2D) {
  const fy = H - 68;

  // Goa sunset horizon line
  ctx.strokeStyle = 'rgba(255,0,170,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();

  // Semi-circle sun
  const sunGrad = ctx.createRadialGradient(W / 2, fy, 0, W / 2, fy, 50);
  sunGrad.addColorStop(0, 'rgba(255,107,0,0.7)');
  sunGrad.addColorStop(0.6, 'rgba(255,0,170,0.3)');
  sunGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(W / 2, fy, 50, Math.PI, 0);
  ctx.fill();

  // Hashtag
  ctx.save();
  ctx.font = '700 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(0,245,255,0.5)';
  ctx.textAlign = 'center';
  ctx.fillText('#HHGoa2026  ×  #BuildersOfWeb3  ×  #AIxCrypto', W / 2, H - 34);
  ctx.restore();
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function generateCard(data: CardInput): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot get canvas context');

  // Load photo
  const photo = new Image();
  photo.crossOrigin = 'anonymous';
  await new Promise<void>((res, rej) => {
    photo.onload = () => res();
    photo.onerror = () => rej(new Error('Failed to load photo'));
    photo.src = data.photoDataUrl;
  });

  const builderID = generateBuilderID(data.name);

  drawBackground(ctx);
  drawFrame(ctx);
  drawHeader(ctx);
  drawPhoto(ctx, photo);
  drawIdentity(ctx, data, builderID);
  drawSkills(ctx, data.skills);
  drawBottomSection(ctx, builderID, data.qrDataUrl);
  drawFooter(ctx);

  return canvas.toDataURL('image/png');
}

export function downloadCardAsPng(dataUrl: string, name: string): void {
  const link = document.createElement('a');
  link.download = `${name.replace(/\s+/g, '_')}_HH_Goa_2026_Builder_ID.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadCardHD(dataUrl: string, name: string): void {
  // The card is already 1080×1680 which is HD by default
  downloadCardAsPng(dataUrl, `${name}_HD`);
}
