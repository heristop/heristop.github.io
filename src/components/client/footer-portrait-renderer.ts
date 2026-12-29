const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const NAPE = 0.57;
const MAX_TILT = (1.2 * Math.PI) / 180;

export function headTransform(x: number, y: number, size: number) {
  const angle = clamp(x) * MAX_TILT;
  const cosine = Math.cos(angle),
    sine = Math.sin(angle);
  const px = 0.5,
    py = NAPE;
  return [
    size * cosine,
    size * sine,
    -size * sine,
    size * cosine,
    size * (px - cosine * px + sine * py),
    size * (py - sine * px - cosine * py + clamp(y) * 0.001),
  ] as const;
}

/** Keep the body on the canvas between frames. Only the head follows the pointer. */
export function createPortraitRenderer(canvas: HTMLCanvasElement, portrait: HTMLImageElement) {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("Canvas is unavailable");
  let size = canvas.width;
  let nape = Math.round(size * NAPE);
  let paintedSource: string | undefined;
  return {
    resize(width: number, ratio = 1) {
      size = Math.max(1, Math.round(width * Math.min(ratio, 2)));
      if (canvas.width !== size) {
        canvas.width = canvas.height = size;
        nape = Math.round(size * NAPE);
        paintedSource = undefined;
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
    },
    draw(x: number, y: number) {
      if (paintedSource !== portrait.currentSrc) {
        // Draw the full responsive file. Its naturalWidth is density-corrected
        // and cannot be used to crop the source at the nape.
        context.clearRect(0, 0, size, size);
        context.drawImage(portrait, 0, 0, size, size);
        paintedSource = portrait.currentSrc;
      }
      // Share a pixel-aligned edge so the two layers meet without a translucent seam.
      context.clearRect(0, 0, size, nape);
      context.save();
      context.beginPath();
      context.rect(0, 0, size, nape);
      context.clip();
      context.setTransform(...headTransform(x, y, size));
      context.beginPath();
      context.rect(0.24, 0.11, 0.52, 0.465);
      context.clip();
      context.drawImage(portrait, 0, 0, 1, 1);
      context.restore();
    },
  };
}
