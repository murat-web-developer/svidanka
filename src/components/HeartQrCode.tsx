"use client";

import { useEffect, useRef } from "react";
import { Download } from "lucide-react";
import QRCode from "qrcode";

interface HeartQrCodeProps {
  url: string;
  color?: string;
  exportSize?: number;
  className?: string;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

/** Deterministic pseudo-random bit for decorative lobe modules so renders never flicker. */
function lobeBit(r: number, c: number, distFromEdge: number): boolean {
  const hash = Math.abs(Math.imul(r + 131, 73856093) ^ Math.imul(c + 257, 19349663));
  // Slightly denser near the outer contour so the heart silhouette stays crisp
  const threshold = distFromEdge < 1.3 ? 65 : 52;
  return hash % 100 < threshold;
}

function isFinderModule(r: number, c: number, n: number): boolean {
  if (r < 7 && c < 7) return true;
  if (r < 7 && c >= n - 7) return true;
  if (r >= n - 7 && c < 7) return true;
  return false;
}

function drawDiamondModule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const half = size / 2;
  const radius = size * 0.14;
  ctx.beginPath();
  ctx.roundRect(cx - half, cy - half, size, size, radius);
  ctx.fill();
}

function drawFinderDiamond(
  ctx: CanvasRenderingContext2D,
  centerCol: number,
  centerRow: number,
  m: number,
  color: string
) {
  const cx = centerCol * m;
  const cy = centerRow * m;

  // Outer 7x7 ring
  ctx.strokeStyle = color;
  ctx.lineWidth = m;
  ctx.lineJoin = "round";
  ctx.strokeRect(cx - 3 * m, cy - 3 * m, 6 * m, 6 * m);

  // Inner 3x3 solid core
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(cx - 1.5 * m, cy - 1.5 * m, 3 * m, 3 * m, m * 0.25);
  ctx.fill();
}

export function HeartQrCode({
  url,
  color = "#E84C3D",
  exportSize = 1024,
  className = "",
  onCanvasReady,
}: HeartQrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const qr = QRCode.create(url, { errorCorrectionLevel: "Q" });
    const n = qr.modules.size;

    // Pure white background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, exportSize, exportSize);

    // Heart geometry in rotated grid units (45 deg clockwise):
    // Max X = N * (1 / (2*sqrt(2)) + 0.5)
    // Top Y = -N * (1 / (2*sqrt(2)) + 0.5), Bottom Y = N / sqrt(2)
    const lobeExtent = 1 / (2 * Math.SQRT2) + 0.5;
    const heartWidthUnits = 2 * lobeExtent * n;
    const yCenterUnits = (-lobeExtent * n + n / Math.SQRT2) / 2;

    const drawableSize = exportSize * 0.82;
    const m = drawableSize / heartWidthUnits;

    const originX = exportSize / 2;
    const originY = exportSize / 2 - yCenterUnits * m;

    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(Math.PI / 4);

    const gridCenter = (n - 1) / 2;
    ctx.translate(-gridCenter * m, -gridCenter * m);

    const moduleDrawSize = m * 0.84;
    ctx.fillStyle = color;

    // 1. Real QR data modules (skipping the 3 finder patterns)
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (isFinderModule(r, c, n)) continue;
        if (qr.modules.get(r, c)) {
          drawDiamondModule(ctx, c * m, r * m, moduleDrawSize);
        }
      }
    }

    // 2. Decorative diamond modules in the two upper semicircular lobes
    // Keep c <= -2 (left lobe) and r <= -2 (right lobe) so a >= 1-module quiet zone borders the QR code
    const lobeRadius = n / 2;
    const leftCenterC = -0.5;
    const leftCenterR = (n - 1) / 2;
    const rightCenterC = (n - 1) / 2;
    const rightCenterR = -0.5;

    const maxExtra = Math.ceil(lobeRadius);

    // Left semicircular lobe (c <= -2)
    for (let r = 0; r < n; r++) {
      for (let c = -maxExtra; c <= -2; c++) {
        const dist = Math.hypot(c - leftCenterC, r - leftCenterR);
        if (dist <= lobeRadius - 0.35 && lobeBit(r, c, lobeRadius - 0.35 - dist)) {
          drawDiamondModule(ctx, c * m, r * m, moduleDrawSize);
        }
      }
    }

    // Right semicircular lobe (r <= -2)
    for (let r = -maxExtra; r <= -2; r++) {
      for (let c = 0; c < n; c++) {
        const dist = Math.hypot(c - rightCenterC, r - rightCenterR);
        if (dist <= lobeRadius - 0.35 && lobeBit(r, c, lobeRadius - 0.35 - dist)) {
          drawDiamondModule(ctx, c * m, r * m, moduleDrawSize);
        }
      }
    }

    // 3. Three crisp finder patterns (top, right, left of the rotated heart)
    drawFinderDiamond(ctx, 3, 3, m, color);
    drawFinderDiamond(ctx, n - 4, 3, m, color);
    drawFinderDiamond(ctx, 3, n - 4, m, color);

    ctx.restore();
    onCanvasReady?.(canvas);
  }, [url, color, exportSize, onCanvasReady]);

  return (
    <canvas
      ref={canvasRef}
      width={exportSize}
      height={exportSize}
      aria-label="QR-код приглашения в форме сердца"
      className={className}
    />
  );
}

interface HeartQrCardProps {
  url: string;
  fileName?: string;
}

export function HeartQrCard({
  url,
  fileName = "svidanka-qr-heart.png",
}: HeartQrCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = fileName;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      data-testid="heart-qr-card"
      className="mt-4 flex flex-col items-center gap-5 rounded-2xl border border-[#E7E0D8] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E7E0D8] bg-white p-2">
        <HeartQrCode
          url={url}
          exportSize={1024}
          onCanvasReady={(el) => {
            canvasRef.current = el;
          }}
          className="h-52 w-52 sm:h-56 sm:w-56"
        />
      </div>

      <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
        <p className="font-sans text-sm font-medium text-[#4A352E]">
          QR-сердечко для приглашения
        </p>
        <p className="mt-1 font-sans text-xs leading-relaxed text-[#85746E]">
          Камера телефона сразу откроет страницу приглашения. Можно скачать картинку в высоком качестве для печати или отправки.
        </p>
        <button
          type="button"
          onClick={handleDownload}
          data-testid="download-qr-png"
          className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#4A352E] px-5 font-sans text-sm font-medium text-white transition-colors hover:bg-[#3E2C26]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Скачать QR (PNG)
        </button>
      </div>
    </div>
  );
}
