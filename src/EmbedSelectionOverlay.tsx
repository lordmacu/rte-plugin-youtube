"use client";

import { useState, useEffect, type MouseEvent as ReactMouseEvent } from "react";

interface ImgRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface EmbedSelectionOverlayProps {
  embed: HTMLDivElement;
  onEdit: (pos: { top: number; left: number }) => void;
  onPreview: () => void;
  onDelete: () => void;
  onResize: () => void;
}

export function EmbedSelectionOverlay({
  embed,
  onEdit,
  onPreview,
  onDelete,
  onResize,
}: EmbedSelectionOverlayProps) {
  const [rect, setRect] = useState<ImgRect>(() => {
    const r = embed.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  });

  useEffect(() => {
    const sync = () => {
      const r = embed.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    const ro = new ResizeObserver(sync);
    ro.observe(embed);
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [embed]);

  function handleResizeDragStart(e: ReactMouseEvent<HTMLDivElement>) {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = embed.getBoundingClientRect().width;
    const startHeight = embed.getBoundingClientRect().height;
    function onMove(ev: globalThis.MouseEvent) {
      const newWidth = Math.max(80, startWidth + (ev.clientX - startX));
      const newHeight = Math.max(45, startHeight + (ev.clientY - startY));
      embed.style.width = `${newWidth}px`;
      embed.style.height = `${newHeight}px`;
      onResize();
    }
    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  return (
    <div
      className="rte-embed-overlay"
      style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
    >
      <div className="rte-img-size-badge">
        {Math.round(rect.width)} × {Math.round(rect.height)}
      </div>
      <div
        className="rte-img-resize-handle"
        title="Drag to resize"
        onMouseDown={handleResizeDragStart}
      >
        ⤢
      </div>
      <div className="rte-embed-overlay__toolbar">
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onPreview}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1" y="3" width="14" height="10" rx="2" fill="#dc0000" />
            <polygon points="6.5,5.5 11,8 6.5,10.5" fill="#fff" />
          </svg>
          Preview
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            const r = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
            onEdit({ top: r.bottom + 4, left: r.left });
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M11.5 2.5a2.121 2.121 0 0 1 3 3L5 15H2v-3L11.5 2.5z"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
          Edit size
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onDelete}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
}
