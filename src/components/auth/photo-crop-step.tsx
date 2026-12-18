"use client";

import * as React from "react";
import { AlertTriangle, Image as ImageIcon } from "lucide-react";

interface PhotoCropStepProps {
  imageSrc: string;
  initialFailed?: boolean;
  onCancel: () => void;
  onRetryUpload: () => void;
  onSave: (croppedDataUrl: string) => void;
}

export function PhotoCropStep({
  imageSrc,
  initialFailed = false,
  onCancel,
  onRetryUpload,
  onSave,
}: PhotoCropStepProps) {
  const [zoom, setZoom] = React.useState(1.15);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const [uploadFailed, setUploadFailed] = React.useState(initialFailed);
  const dragStartRef = React.useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    setUploadFailed(initialFailed);
  }, [initialFailed, imageSrc]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const limit = 140 * zoom;
    setOffset({
      x: Math.max(-limit, Math.min(limit, dragStartRef.current.ox + dx)),
      y: Math.max(-limit, Math.min(limit, dragStartRef.current.oy + dy)),
    });
  }

  function handlePointerUp() {
    setDragging(false);
  }

  function handleSaveCrop() {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setUploadFailed(true);
      return;
    }

    const img = imgRef.current;
    const container = containerRef.current;
    if (!img || !container) {
      onSave(imageSrc);
      return;
    }

    try {
      const size = 320;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setUploadFailed(true);
        return;
      }

      const boxRect = container.getBoundingClientRect();
      const circleRatio = 0.76;
      const circleDiameter = boxRect.width * circleRatio;
      const scaleToCanvas = size / circleDiameter;

      const imgAspect = img.naturalWidth / (img.naturalHeight || 1);
      let drawW = boxRect.width;
      let drawH = boxRect.height;
      if (imgAspect > 1) {
        drawH = boxRect.height;
        drawW = drawH * imgAspect;
      } else {
        drawW = boxRect.width;
        drawH = drawW / imgAspect;
      }

      const scaledW = drawW * zoom;
      const scaledH = drawH * zoom;

      const imgLeftInBox = (boxRect.width - scaledW) / 2 + offset.x;
      const imgTopInBox = (boxRect.height - scaledH) / 2 + offset.y;

      const circleLeftInBox = (boxRect.width - circleDiameter) / 2;
      const circleTopInBox = (boxRect.height - circleDiameter) / 2;

      const dx = (imgLeftInBox - circleLeftInBox) * scaleToCanvas;
      const dy = (imgTopInBox - circleTopInBox) * scaleToCanvas;
      const dw = scaledW * scaleToCanvas;
      const dh = scaledH * scaleToCanvas;

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      ctx.drawImage(img, dx, dy, dw, dh);
      onSave(canvas.toDataURL("image/png"));
    } catch {
      setUploadFailed(true);
    }
  }

  /* 3f — Crop Photo (Upload Failed) */
  if (uploadFailed) {
    return (
      <div className="px-7 pt-7 pb-6">
        <div className="text-center">
          <h2 className="text-[18px] leading-[1.3] font-semibold tracking-[-0.015em] text-[#18181B]">
            Upload failed
          </h2>
          <p className="mt-1.5 text-[12px] leading-[1.45] text-[#71717A]">
            Check your connection and try again.
          </p>
        </div>

        <div className="mt-5 flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-[12px] bg-[#F2F1EC]">
          <div className="flex size-12 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
            <AlertTriangle className="size-5 stroke-[1.75] text-[#52525B]" />
          </div>
          <p className="text-[12.5px] font-medium text-[#3F3F46]">
            Upload failed
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 cursor-pointer rounded-[10px] text-[13.5px] font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (initialFailed) {
                onRetryUpload();
              } else {
                setUploadFailed(false);
              }
            }}
            className="h-11 cursor-pointer rounded-[10px] bg-[#141416] text-[13.5px] font-medium text-white transition-colors hover:bg-[#262629]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-7 pt-7 pb-6">
      <div className="text-center">
        <h2 className="text-[18px] leading-[1.3] font-semibold tracking-[-0.015em] text-[#18181B]">
          Crop your photo
        </h2>
        <p className="mx-auto mt-1.5 max-w-[270px] text-[12px] leading-[1.45] text-[#71717A]">
          For best results, use a PNG or JPG image at least 300 × 300px.
        </p>
      </div>

      {/* Interactive Square Crop Area */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mt-5 aspect-square w-full touch-none overflow-hidden rounded-[12px] bg-[#18181B] select-none cursor-grab active:cursor-grabbing"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Crop preview"
          draggable={false}
          onError={() => setUploadFailed(true)}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none select-none"
          style={{
            minWidth: "100%",
            minHeight: "100%",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          }}
        />

        {/* Circular Crop Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[76%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white/95"
          style={{
            boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.42)",
          }}
        />
      </div>

      {/* Zoom Slider */}
      <div className="mt-4 flex items-center gap-3 px-0.5">
        <ImageIcon className="size-3.5 shrink-0 text-[#71717A]" />
        <input
          type="range"
          min={1}
          max={2.6}
          step={0.02}
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          aria-label="Zoom photo"
          className="figma-crop-slider w-full flex-1"
        />
        <ImageIcon className="size-4 shrink-0 text-[#52525B]" />
      </div>

      {/* Bottom Actions */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="h-11 cursor-pointer rounded-[10px] text-[13.5px] font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSaveCrop}
          className="h-11 cursor-pointer rounded-[10px] bg-[#141416] text-[13.5px] font-medium text-white transition-colors hover:bg-[#262629]"
        >
          Save Photo
        </button>
      </div>
    </div>
  );
}
