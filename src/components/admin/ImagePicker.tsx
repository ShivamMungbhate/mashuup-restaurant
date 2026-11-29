'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  onCropped: (file: File) => void;
  width: number; // saved image width in pixels
  height: number; // saved image height in pixels
  round?: boolean; // circular preview and transparent PNG (for the logo)
  disabled?: boolean;
};

const MAX_ZOOM = 4;

export default function ImagePicker({ onCropped, width, height, round, disabled }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Zoom 1 fills the shape. minZoom shows the whole photo.
  const coverScale = image
    ? Math.max(width / image.naturalWidth, height / image.naturalHeight)
    : 1;
  const minZoom = image
    ? Math.min(width / image.naturalWidth, height / image.naturalHeight) / coverScale
    : 1;

  // Stops the photo being dragged out of the frame
  const clamp = useCallback(
    (x: number, y: number, z: number) => {
      if (!image) return { x: 0, y: 0 };
      const maxX = Math.max(0, (image.naturalWidth * coverScale * z - width) / 2);
      const maxY = Math.max(0, (image.naturalHeight * coverScale * z - height) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
      };
    },
    [image, coverScale, width, height]
  );

  // The preview canvas is also the image that gets saved
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !image) return;
    const drawWidth = image.naturalWidth * coverScale * zoom;
    const drawHeight = image.naturalHeight * coverScale * zoom;
    ctx.clearRect(0, 0, width, height);
    if (!round) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      image,
      (width - drawWidth) / 2 + offset.x,
      (height - drawHeight) / 2 + offset.y,
      drawWidth,
      drawHeight
    );
  }, [image, zoom, offset, coverScale, width, height, round]);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets you choose the same photo again
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError('');
      setBusy(false);
      setImage(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      window.alert('This photo could not be opened. Please use a JPG, PNG or WEBP image.');
    };
    img.src = url;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!lastPoint.current) return;
    // Converts screen movement into saved-image pixels
    const ratio = width / e.currentTarget.clientWidth;
    const dx = (e.clientX - lastPoint.current.x) * ratio;
    const dy = (e.clientY - lastPoint.current.y) * ratio;
    lastPoint.current = { x: e.clientX, y: e.clientY };
    setOffset((o) => clamp(o.x + dx, o.y + dy, zoom));
  };

  const handleZoom = (value: number) => {
    setZoom(value);
    setOffset((o) => clamp(o.x, o.y, value));
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    const type = round ? 'image/png' : 'image/jpeg';
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setBusy(false);
          setError('Could not prepare the photo. Please try another one.');
          return;
        }
        const name = round ? 'photo.png' : 'photo.jpg';
        onCropped(new File([blob], name, { type }));
        setImage(null);
      },
      type,
      0.85
    );
  };

  return (
    <>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleSelect}
        disabled={disabled}
        className="hidden"
      />

      {image &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Adjust photo"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          >
            <div className="w-full max-w-md max-h-full overflow-y-auto rounded-3xl bg-white p-5 space-y-4">
              <h3 className="text-base font-bold text-green-900">Adjust photo</h3>
              <p className="text-xs text-gray-500">Drag to move. Use the slider to zoom.</p>

              <div
                className={`mx-auto overflow-hidden bg-gray-100 ring-2 ring-green-600 ${round ? 'rounded-full max-w-[280px]' : 'rounded-2xl'}`}
              >
                <canvas
                  ref={canvasRef}
                  width={width}
                  height={height}
                  className="block w-full h-auto cursor-move select-none"
                  style={{ touchAction: 'none' }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    lastPoint.current = { x: e.clientX, y: e.clientY };
                  }}
                  onPointerMove={handlePointerMove}
                  onPointerUp={() => (lastPoint.current = null)}
                  onPointerCancel={() => (lastPoint.current = null)}
                />
              </div>

              <label className="block text-xs font-semibold text-gray-700">
                Zoom
                <input
                  type="range"
                  min={minZoom}
                  max={MAX_ZOOM}
                  step="any"
                  value={zoom}
                  onChange={(e) => handleZoom(Number(e.target.value))}
                  className="mt-2 w-full accent-green-600"
                />
              </label>

              {error && <p className="text-xs text-red-600">{error}</p>}

              <div className="flex justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-green-700"
                >
                  Reset
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold bg-green-600 text-white disabled:opacity-50"
                  >
                    Use photo
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
