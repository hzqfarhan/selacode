import QRCode from 'qrcode';

export type ECC = 'L' | 'M' | 'Q' | 'H';

export interface GenerateOptions {
  ecc?: ECC;
  margin?: number;
  fg?: string;
  bg?: string;
  size?: number;
  logoDataUrl?: string | null;
}

export interface GenerateResult {
  matrix: boolean[][];
  modules: number;
  svg: string;
  canvas: HTMLCanvasElement;
  dataURL: string;
  blob: Blob;
}

const DEFAULT_SIZE = 512;

export async function generate(text: string, opts: GenerateOptions = {}): Promise<GenerateResult> {
  if (!text) throw new Error('Empty input');
  const ecc = opts.ecc ?? 'M';
  const margin = clamp(Math.floor(opts.margin ?? 4), 0, 8);
  const fg = opts.fg ?? '#000000';
  const bg = opts.bg ?? '#ffffff';
  const size = opts.size ?? DEFAULT_SIZE;

  const matrix = buildMatrix(text, ecc);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  const modules = matrix.length;
  const quiet = margin;
  const total = modules + quiet * 2;
  const cell = size / total;

  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (!matrix[r][c]) continue;
      ctx.fillStyle = fg;
      ctx.fillRect(
        Math.round((c + quiet) * cell),
        Math.round((r + quiet) * cell),
        Math.ceil(cell),
        Math.ceil(cell)
      );
    }
  }

  if (opts.logoDataUrl) {
    const img = await loadImage(opts.logoDataUrl);
    paintLogo(ctx, img, size);
  }

  const svg = matrixToSvg(matrix, { fg, bg, margin: quiet, cell: 10 });
  const dataURL = canvas.toDataURL('image/png');
  const blob = await toBlob(canvas);

  return { matrix, modules, svg, canvas, dataURL, blob };
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

function buildMatrix(text: string, ecc: ECC): boolean[][] {
  const code = QRCode.create(text, { errorCorrectionLevel: ecc });
  const size = code.modules.size;
  const data = code.modules.data;
  const grid: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      row.push(Boolean(data[r * size + c]));
    }
    grid.push(row);
  }
  return grid;
}

export function matrixToSvg(
  matrix: boolean[][],
  o: { fg: string; bg: string; margin: number; cell?: number }
): string {
  const size = matrix.length + o.margin * 2;
  const cell = o.cell ?? 10;
  const w = size * cell;
  const h = size * cell;
  const rects: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        rects.push(
          `<rect x="${(c + o.margin) * cell}" y="${(r + o.margin) * cell}" width="${cell}" height="${cell}"/>`
        );
      }
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">
  <rect width="100%" height="100%" fill="${o.bg}"/>
  <g fill="${o.fg}">${rects.join('')}</g>
</svg>`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Logo failed to load'));
    img.src = src;
  });
}

function paintLogo(ctx: CanvasRenderingContext2D, img: HTMLImageElement, size: number) {
  const max = Math.floor(size * 0.2);
  const ratio = Math.min(max / img.width, max / img.height, 1);
  const w = Math.round(img.width * ratio);
  const h = Math.round(img.height * ratio);
  const x = Math.round((size - w) / 2);
  const y = Math.round((size - h) / 2);
  const pad = Math.max(4, Math.round(size * 0.015));
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  ctx.drawImage(img, x, y, w, h);
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(text: string, filename: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  downloadBlob(blob, filename);
}
