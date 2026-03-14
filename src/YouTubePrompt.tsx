"use client";

import { useState, useEffect } from "react";
import { UnitToggle } from "./UnitToggle";

interface YouTubePromptProps {
  url: string;
  videoId: string;
  x: number;
  y: number;
  onLink: () => void;
  onEmbed: (width: string, height: string) => void;
  onClose: () => void;
}

export function YouTubePrompt({ url, x, y, onLink, onEmbed, onClose }: YouTubePromptProps) {
  const [step, setStep] = useState<"choose" | "embed">("choose");
  const [width, setWidth] = useState("640");
  const [height, setHeight] = useState("360");
  const [widthUnit, setWidthUnit] = useState<"px" | "%">("px");
  const [heightUnit, setHeightUnit] = useState<"px" | "%">("px");

  useEffect(() => {
    const handler = (e: globalThis.MouseEvent) => {
      const el = (e.target as HTMLElement).closest(".rte-yt-prompt");
      if (!el) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const short = url.length > 48 ? url.slice(0, 45) + "…" : url;

  const CloseBtn = () => (
    <button
      type="button"
      className="rte-yt-prompt__close"
      onMouseDown={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label="Dismiss"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path
          d="M1 1l10 10M11 1L1 11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );

  if (step === "embed") {
    return (
      <div className="rte-yt-prompt" style={{ top: y, left: x }}>
        <div className="rte-yt-prompt__header">
          <div className="rte-yt-prompt__label">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1" y="3" width="14" height="10" rx="2" fill="#ff0000" />
              <polygon points="6.5,5.5 11,8 6.5,10.5" fill="#fff" />
            </svg>
            Embed settings
          </div>
          <CloseBtn />
        </div>
        <div className="rte-yt-prompt__embed-form">
          <div className="rte-yt-prompt__field">
            <label className="rte-yt-prompt__field-label">Width</label>
            <div className="rte-dim-row">
              <input
                className="form-input"
                type="number"
                min="1"
                value={width}
                onMouseDown={(e) => e.stopPropagation()}
                onChange={(e) => setWidth(e.target.value)}
              />
              <UnitToggle value={widthUnit} onChange={setWidthUnit} />
            </div>
          </div>
          <div className="rte-yt-prompt__field">
            <label className="rte-yt-prompt__field-label">Height</label>
            <div className="rte-dim-row">
              <input
                className="form-input"
                type="number"
                min="1"
                value={height}
                onMouseDown={(e) => e.stopPropagation()}
                onChange={(e) => setHeight(e.target.value)}
              />
              <UnitToggle value={heightUnit} onChange={setHeightUnit} />
            </div>
          </div>
        </div>
        <div className="rte-yt-prompt__actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onMouseDown={(e) => {
              e.preventDefault();
              setStep("choose");
            }}
          >
            ← Back
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onMouseDown={(e) => {
              e.preventDefault();
              onEmbed(width + widthUnit, height + heightUnit);
            }}
          >
            Insert
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rte-yt-prompt" style={{ top: y, left: x }}>
      <div className="rte-yt-prompt__header">
        <div className="rte-yt-prompt__label">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1" y="3" width="14" height="10" rx="2" fill="#ff0000" />
            <polygon points="6.5,5.5 11,8 6.5,10.5" fill="#fff" />
          </svg>
          YouTube URL detected
        </div>
        <CloseBtn />
      </div>
      <div className="rte-yt-prompt__url">{short}</div>
      <div className="rte-yt-prompt__actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onMouseDown={(e) => {
            e.preventDefault();
            onLink();
          }}
        >
          Insert as link
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onMouseDown={(e) => {
            e.preventDefault();
            setStep("embed");
          }}
        >
          Embed video
        </button>
      </div>
    </div>
  );
}
