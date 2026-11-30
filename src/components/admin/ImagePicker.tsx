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

type ActivePointer = {
  x: number;
  y: number;
};

export default function ImagePicker({ onCropped, width, height, round, disabled }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // References for gesture tracking
  const activePointers = useRef<Map<number, ActivePointer>>(new Map());
  const pinchStartDistance = useRef<number | null>(null);
  const pinchStartZoom = useRef<number>(1);
  const pinchStartCenter = useRef<{ x: number; y: number } | null>(null);
  const pinchStartOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const singlePointerLast = useRef<{ x: number; y: number } | null>(null);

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

  // Clear gesture tracking helper
  const resetGestures = useCallback(() => {
    activePointers.current.clear();
    pinchStartDistance.current = null;
    pinchStartCenter.current = null;
    singlePointerLast.current = null;
  }, []);

  // Lock body scroll while modal is active & handle Escape key
  useEffect(() => {
    if (!image) return;
    const orig = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setImage(null);
        resetGestures();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = orig;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [image, resetGestures]);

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
      resetGestures();
      setImage(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      window.alert('This photo could not be opened. Please use a JPG, PNG or WEBP image.');
    };
    img.src = url;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pointers = Array.from(activePointers.current.values());
    if (pointers.length === 1) {
      singlePointerLast.current = { x: pointers[0].x, y: pointers[0].y };
      pinchStartDistance.current = null;
    } else if (pointers.length >= 2) {
      const p1 = pointers[0];
      const p2 = pointers[1];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      pinchStartDistance.current = dist > 0 ? dist : 1;
      pinchStartZoom.current = zoom;
      pinchStartCenter.current = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      pinchStartOffset.current = { ...offset };
      singlePointerLast.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activePointers.current.has(e.pointerId)) return;
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pointers = Array.from(activePointers.current.values());

    // Single finger or mouse drag
    if (pointers.length === 1) {
      if (!singlePointerLast.current) {
        singlePointerLast.current = { x: pointers[0].x, y: pointers[0].y };
        return;
      }
      const ratio = width / e.currentTarget.clientWidth;
      const dx = (pointers[0].x - singlePointerLast.current.x) * ratio;
      const dy = (pointers[0].y - singlePointerLast.current.y) * ratio;
      singlePointerLast.current = { x: pointers[0].x, y: pointers[0].y };
      setOffset((o) => clamp(o.x + dx, o.y + dy, zoom));
    }
    // Two finger pinch zoom + pan
    else if (pointers.length >= 2 && pinchStartDistance.current) {
      const p1 = pointers[0];
      const p2 = pointers[1];
      const currentDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const scaleFactor = currentDist / pinchStartDistance.current;
      const rawNewZoom = pinchStartZoom.current * scaleFactor;
      const newZoom = Math.min(MAX_ZOOM, Math.max(minZoom, rawNewZoom));

      // Calculate pan relative to gesture midpoint
      const currentCenter = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const startCenter = pinchStartCenter.current || currentCenter;
      const ratio = width / e.currentTarget.clientWidth;
      const centerDx = (currentCenter.x - startCenter.x) * ratio;
      const centerDy = (currentCenter.y - startCenter.y) * ratio;

      setZoom(newZoom);
      setOffset(
        clamp(
          pinchStartOffset.current.x + centerDx,
          pinchStartOffset.current.y + centerDy,
          newZoom
        )
      );
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if capture was already released
    }

    activePointers.current.delete(e.pointerId);
    const pointers = Array.from(activePointers.current.values());

    // Transition smoothly from 2 fingers to 1 finger without jumping
    if (pointers.length === 1) {
      singlePointerLast.current = { x: pointers[0].x, y: pointers[0].y };
      pinchStartDistance.current = null;
      pinchStartCenter.current = null;
    } else if (pointers.length === 0) {
      resetGestures();
    }
  };

  // Mouse wheel / trackpad pinch over the canvas without scrolling the page
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.stopPropagation();

    // Sensitive delta factor for smooth zooming
    const zoomDelta = -e.deltaY * 0.002;
    const newZoom = Math.min(MAX_ZOOM, Math.max(minZoom, zoom + zoomDelta));
    setZoom(newZoom);
    setOffset((o) => clamp(o.x, o.y, newZoom));
  };

  const handleZoomSlider = (value: number) => {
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
        resetGestures();
      },
      type,
      0.85
    );
  };

  const handleClose = () => {
    setImage(null);
    resetGestures();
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto"
          >
            <div className="w-full max-w-md my-auto max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-4 sm:p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-green-900">Adjust photo</h3>
                <span className="text-[11px] font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Pinch or use slider to zoom. Drag or swipe to position.
              </p>

              {/* Photo Canvas Container */}
              <div
                className={`mx-auto overflow-hidden bg-gray-100 ring-2 ring-green-600 ${
                  round ? 'rounded-full max-w-[260px] aspect-square' : 'rounded-2xl max-w-full'
                }`}
              >
                <canvas
                  ref={canvasRef}
                  width={width}
                  height={height}
                  className="block w-full h-auto cursor-move select-none touch-none"
                  style={{ touchAction: 'none' }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUpOrCancel}
                  onPointerCancel={handlePointerUpOrCancel}
                  onLostPointerCapture={handlePointerUpOrCancel}
                  onWheel={handleWheel}
                />
              </div>

              {/* Zoom Slider */}
              <label className="block text-xs font-semibold text-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <span>Zoom</span>
                  <span className="text-[11px] text-gray-400">
                    {minZoom.toFixed(1)}x - {MAX_ZOOM}x
                  </span>
                </div>
                <input
                  type="range"
                  min={minZoom}
                  max={MAX_ZOOM}
                  step="any"
                  value={zoom}
                  onChange={(e) => handleZoomSlider(Number(e.target.value))}
                  className="mt-1 w-full accent-green-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
                />
              </label>

              {error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
                  {error}
                </div>
              )}

              {/* Action Buttons: ensuring minimum 44px tap targets */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-green-700 hover:bg-green-50 min-h-[44px] transition focus:outline-none focus:ring-2 focus:ring-green-600"
                >
                  Reset
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 min-h-[44px] transition focus:outline-none focus:ring-2 focus:ring-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-green-600 hover:bg-green-700 text-white min-h-[44px] shadow-sm transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-600"
                  >
                    {busy ? 'Preparing...' : 'Use photo'}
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
