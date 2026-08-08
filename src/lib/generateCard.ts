import { drawImageCover } from './imageUtils';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1350;

interface CardData {
  name: string;
  stack: string;
  builderTitle: string;
  photoDataUrl: string;
}

// -----------------------------------------------------
// Utility: Glitch Text Drawer
// -----------------------------------------------------
function drawGlitchText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  primaryColor: string,
  glitchOffset = 3
) {
  ctx.font = font;
  ctx.textAlign = 'center';

  // Cyan channel offset
  ctx.fillStyle = 'rgba(0, 245, 212, 0.7)';
  ctx.fillText(text, x - glitchOffset, y);

  // Red/Pink channel offset
  ctx.fillStyle = 'rgba(255, 0, 229, 0.7)';
  ctx.fillText(text, x + glitchOffset, y);

  // Main text
  ctx.fillStyle = primaryColor;
  ctx.fillText(text, x, y);
}

// -----------------------------------------------------
// Background & Ambient
// -----------------------------------------------------
function drawCyberBackground(ctx: CanvasRenderingContext2D) {
  // Deep navy/black base
  ctx.fillStyle = '#030308';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Gradient neon glows
  const grad1 = ctx.createRadialGradient(200, 200, 0, 200, 200, 600);
  grad1.addColorStop(0, 'rgba(124, 58, 237, 0.15)'); // Purple
  grad1.addColorStop(1, 'transparent');
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const grad2 = ctx.createRadialGradient(900, 800, 0, 900, 800, 600);
  grad2.addColorStop(0, 'rgba(0, 245, 212, 0.1)'); // Teal
  grad2.addColorStop(1, 'transparent');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Grid overlay
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.05)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x <= CARD_WIDTH; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CARD_HEIGHT); ctx.stroke();
  }
  for (let y = 0; y <= CARD_HEIGHT; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CARD_WIDTH, y); ctx.stroke();
  }

  // Scanlines overlay (thin horizontal lines)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  for (let y = 0; y < CARD_HEIGHT; y += 4) {
    ctx.fillRect(0, y, CARD_WIDTH, 2);
  }

  // Random HEX/Binary code in background
  ctx.font = '14px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(0, 245, 212, 0.1)';
  ctx.textAlign = 'left';
  const hexChars = '0123456789ABCDEF';
  for (let i = 0; i < 40; i++) {
    const rx = Math.random() * CARD_WIDTH;
    const ry = Math.random() * CARD_HEIGHT;
    let str = '0x';
    for (let j = 0; j < 8; j++) str += hexChars[Math.floor(Math.random() * 16)];
    ctx.fillText(str, rx, ry);
  }
}

// -----------------------------------------------------
// Photo Frame (HUD / Hexagon)
// -----------------------------------------------------
function drawPhotoHUD(ctx: CanvasRenderingContext2D, photo: HTMLImageElement, cx: number, cy: number, size: number) {
  const r = size / 2;

  // Outer HUD rings
  ctx.save();
  ctx.translate(cx, cy);

  // Spinning dash ring
  ctx.beginPath();
  ctx.arc(0, 0, r + 40, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([15, 10, 5, 10]);
  ctx.stroke();

  // Solid neon ring
  ctx.beginPath();
  ctx.arc(0, 0, r + 20, 0, Math.PI * 2);
  ctx.strokeStyle = '#7C3AED'; // Purple
  ctx.lineWidth = 4;
  ctx.setLineDash([]);
  ctx.stroke();

  // Crosshairs / Targets
  ctx.strokeStyle = '#FF00E5';
  ctx.lineWidth = 2;
  const t = r + 30;
  // Top, right, bottom, left notches
  [[-t, 0], [t, 0], [0, -t], [0, t]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x > 0 ? x - 10 : x < 0 ? x + 10 : x, y > 0 ? y - 10 : y < 0 ? y + 10 : y);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  ctx.restore();

  // Hexagon clipping path for the photo
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6; // Pointy top
    const px = r * Math.cos(angle);
    const py = r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.clip();

  // Draw the image inside hexagon
  drawImageCover(ctx, photo, -r, -r, size, size);
  ctx.restore();

  // Draw Hexagon border on top
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = r * Math.cos(angle);
    const py = r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = '#00F5D4'; // Teal
  ctx.lineWidth = 6;
  ctx.stroke();
  
  // Inner glow
  ctx.shadowColor = '#00F5D4';
  ctx.shadowBlur = 15;
  ctx.stroke();
  ctx.restore();
}

// -----------------------------------------------------
// Main Generation Logic
// -----------------------------------------------------
export async function generateCard(data: CardData): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot get canvas context');

  // 1. Background
  drawCyberBackground(ctx);

  // 2. Top Header
  drawGlitchText(ctx, 'HACKER HOUSE GOA 2026', CARD_WIDTH / 2, 120, '900 64px "Orbitron", sans-serif', '#FFFFFF', 4);
  
  ctx.font = '600 18px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#00F5D4';
  ctx.letterSpacing = '6px';
  ctx.fillText('BUILDERS. AI. CRYPTO. IMPACT.', CARD_WIDTH / 2, 160);
  ctx.letterSpacing = '0px';

  // Divider Line
  ctx.strokeStyle = '#FF00E5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 190);
  ctx.lineTo(CARD_WIDTH - 100, 190);
  ctx.stroke();
  // Circuit node
  ctx.fillStyle = '#00F5D4';
  ctx.fillRect(CARD_WIDTH / 2 - 5, 185, 10, 10);

  // 3. Photo Area (Center Top)
  const photo = new Image();
  photo.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    photo.onload = () => resolve();
    photo.onerror = () => reject(new Error('Failed to load photo'));
    photo.src = data.photoDataUrl;
  });
  
  const photoY = 420;
  drawPhotoHUD(ctx, photo, CARD_WIDTH / 2, photoY, 320);

  // HUD Text near photo
  ctx.font = '14px "Share Tech Mono", monospace';
  ctx.fillStyle = '#7C3AED';
  ctx.textAlign = 'right';
  ctx.fillText('// SYS.IDENT.VERIFIED', CARD_WIDTH / 2 - 200, photoY - 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#00F5D4';
  ctx.fillText('TARGET_LOCKED >>', CARD_WIDTH / 2 + 200, photoY + 100);

  // 4. Name (Big & Bold with Gradient)
  ctx.textAlign = 'center';
  ctx.font = '900 60px "Orbitron", sans-serif';
  
  const nameText = data.name.toUpperCase();
  const nameGrad = ctx.createLinearGradient(100, 620, CARD_WIDTH - 100, 620);
  nameGrad.addColorStop(0, '#00F5D4');
  nameGrad.addColorStop(0.5, '#00B4F5');
  nameGrad.addColorStop(1, '#FF00E5');
  
  // Glitch effect on name
  drawGlitchText(ctx, nameText, CARD_WIDTH / 2, 680, '900 60px "Orbitron", sans-serif', '#FFFFFF');
  ctx.fillStyle = nameGrad;
  ctx.fillText(nameText, CARD_WIDTH / 2, 680);

  // 5. Stack / Role (Badge Style Terminal Tag)
  const stackText = `[ ${data.stack.toUpperCase()} ]`;
  ctx.font = '600 24px "Share Tech Mono", monospace';
  const stackWidth = ctx.measureText(stackText).width;
  const badgeWidth = stackWidth + 60;
  const badgeX = (CARD_WIDTH - badgeWidth) / 2;
  const badgeY = 720;
  const badgeHeight = 46;

  // Badge background
  ctx.fillStyle = 'rgba(0, 245, 212, 0.1)';
  ctx.fillRect(badgeX, badgeY, badgeWidth, badgeHeight);
  // Badge border
  ctx.strokeStyle = '#00F5D4';
  ctx.lineWidth = 2;
  ctx.strokeRect(badgeX, badgeY, badgeWidth, badgeHeight);
  // Badge corners (Cyberpunk clipped look pseudo-effect)
  ctx.fillStyle = '#00F5D4';
  ctx.fillRect(badgeX - 4, badgeY - 4, 8, 8);
  ctx.fillRect(badgeX + badgeWidth - 4, badgeY - 4, 8, 8);
  ctx.fillRect(badgeX - 4, badgeY + badgeHeight - 4, 8, 8);
  ctx.fillRect(badgeX + badgeWidth - 4, badgeY + badgeHeight - 4, 8, 8);

  // Badge text
  ctx.fillStyle = '#00F5D4';
  ctx.fillText(stackText, CARD_WIDTH / 2, badgeY + 32);

  // 6. Builder Title
  ctx.font = '800 42px "Orbitron", sans-serif';
  const titleY = 860;
  drawGlitchText(ctx, data.builderTitle.toUpperCase(), CARD_WIDTH / 2, titleY, '800 42px "Orbitron", sans-serif', '#FF5500', 5);

  // 7. Footer Area
  // HH GOA Watermark
  ctx.font = '900 120px "Orbitron", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.textAlign = 'center';
  ctx.fillText('HH GOA', CARD_WIDTH / 2, 1050);

  // Neon Goa Silhouette
  // Simplified horizon line
  ctx.strokeStyle = '#FF00E5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, CARD_HEIGHT - 180);
  ctx.lineTo(CARD_WIDTH, CARD_HEIGHT - 180);
  ctx.stroke();

  // Sunset Sun
  const sunGrad = ctx.createLinearGradient(CARD_WIDTH / 2, CARD_HEIGHT - 300, CARD_WIDTH / 2, CARD_HEIGHT - 180);
  sunGrad.addColorStop(0, 'rgba(255, 85, 0, 0)');
  sunGrad.addColorStop(1, 'rgba(255, 85, 0, 0.6)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(CARD_WIDTH / 2, CARD_HEIGHT - 180, 80, Math.PI, 0);
  ctx.fill();
  
  // Neon Waves
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = CARD_HEIGHT - 160 + i * 20;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(CARD_WIDTH / 4, y - 10, CARD_WIDTH / 2, y);
    ctx.quadraticCurveTo(CARD_WIDTH * 0.75, y + 10, CARD_WIDTH, y);
    ctx.stroke();
  }

  // Palm silhouette (abstract geometric)
  ctx.fillStyle = 'rgba(124, 58, 237, 0.3)';
  ctx.beginPath();
  ctx.moveTo(CARD_WIDTH - 150, CARD_HEIGHT - 180);
  ctx.lineTo(CARD_WIDTH - 140, CARD_HEIGHT - 280);
  ctx.lineTo(CARD_WIDTH - 130, CARD_HEIGHT - 180);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(CARD_WIDTH - 140, CARD_HEIGHT - 280);
  ctx.lineTo(CARD_WIDTH - 200, CARD_HEIGHT - 240);
  ctx.lineTo(CARD_WIDTH - 140, CARD_HEIGHT - 260);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(CARD_WIDTH - 140, CARD_HEIGHT - 280);
  ctx.lineTo(CARD_WIDTH - 80, CARD_HEIGHT - 250);
  ctx.lineTo(CARD_WIDTH - 140, CARD_HEIGHT - 260);
  ctx.fill();

  // Hashtag
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#00B4F5';
  ctx.fillText('#FrameInGoa', CARD_WIDTH / 2, CARD_HEIGHT - 80);

  // Small terminal text
  ctx.font = '14px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.fillText('// Built for Impact // Code for Change // Build the Future', CARD_WIDTH / 2, CARD_HEIGHT - 40);

  return canvas.toDataURL('image/png');
}

export function downloadCardAsPng(dataUrl: string, name: string): void {
  const link = document.createElement('a');
  link.download = `${name.replace(/\s+/g, '_')}_HH_Goa_2026_ID.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
