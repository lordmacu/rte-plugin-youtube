"use client";

import "./youtube.css";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { RtePlugin, RtePluginProps, RtePluginHandlers } from "./types";
import { embedsToOutput, outputToEmbeds, getYouTubeId } from "./transforms";
import { YouTubePrompt } from "./YouTubePrompt";
import { EmbedSelectionOverlay } from "./EmbedSelectionOverlay";
import { EmbedEditPopover } from "./EmbedEditPopover";

// ─── Video preview modal ──────────────────────────────────────────────────────

function VideoPreviewModal({ videoId, onClose }: { videoId: string; onClose: () => void }) {
  useEffect(() => {
    function handler(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="rte-preview-backdrop" onMouseDown={onClose}>
      <div className="rte-preview-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="rte-preview-close"
          onMouseDown={(e) => {
            e.preventDefault();
            onClose();
          }}
          aria-label="Close preview"
        >
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M1 1l10 10M11 1L1 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div className="rte-preview-iframe-wrap">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title="YouTube video preview"
            frameBorder="0"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

// ─── YouTube plugin component ─────────────────────────────────────────────────

function YouTubePluginComponent({ api, toolbarSlot, overlaySlot }: RtePluginProps) {
  const { contentRef, wrapRef, emitChange, saveSelection, restoreSelection } = api;

  const [selectedEmbed, setSelectedEmbed] = useState<HTMLDivElement | null>(null);
  const [embedEditPos, setEmbedEditPos] = useState<{ top: number; left: number } | null>(null);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [ytPrompt, setYtPrompt] = useState<{
    url: string;
    videoId: string;
    x: number;
    y: number;
  } | null>(null);

  function insertYouTubeLink(prompt: { url: string; videoId: string; x: number; y: number }) {
    setYtPrompt(null);
    contentRef.current?.focus();
    restoreSelection();
    document.execCommand("insertHTML", false, `<a href="${prompt.url}">${prompt.url}</a>`);
    emitChange();
  }

  function insertYouTubeEmbed(
    prompt: { url: string; videoId: string; x: number; y: number },
    width: string,
    height: string
  ) {
    const { videoId } = prompt;
    setYtPrompt(null);
    contentRef.current?.focus();
    restoreSelection();
    const iframe = `<div class="rte-embed-wrap" data-video-id="${videoId}" style="width:${width};height:${height}"><img src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="YouTube video" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none"></div><p></p>`;
    document.execCommand("insertHTML", false, iframe);
    emitChange();
  }

  // ── Handler registration ──────────────────────────────────────────────────

  const handlersRef = useRef<Partial<RtePluginHandlers>>({});

  handlersRef.current = {
    onClick: (target: HTMLElement) => {
      const embed = target.closest<HTMLDivElement>(".rte-embed-wrap");
      if (embed) {
        setSelectedEmbed(embed);
        setEmbedEditPos(null);
        return true;
      }
      setSelectedEmbed(null);
      setEmbedEditPos(null);
      return false;
    },

    onPaste: (e: ClipboardEvent) => {
      const plainText = e.clipboardData?.getData("text/plain").trim() ?? "";
      const hasHtml = !!(e.clipboardData?.getData("text/html"));
      if (!hasHtml && plainText) {
        const videoId = getYouTubeId(plainText);
        if (videoId) {
          e.preventDefault();
          saveSelection();
          const editorRect = wrapRef.current?.getBoundingClientRect();
          const promptW = 280;
          const promptH = 110;
          const x = editorRect
            ? editorRect.left + (editorRect.width - promptW) / 2
            : window.innerWidth / 2 - promptW / 2;
          const y = editorRect
            ? editorRect.top + (editorRect.height - promptH) / 2
            : window.innerHeight / 2 - promptH / 2;
          setYtPrompt({ url: plainText, videoId, x, y });
          return true;
        }
      }
      return false;
    },

    onDrop: (e: DragEvent) => {
      const text = e.dataTransfer?.getData("text/plain").trim() ?? "";
      if (text) {
        const videoId = getYouTubeId(text);
        if (videoId) {
          e.preventDefault();
          saveSelection();
          const editorRect = wrapRef.current?.getBoundingClientRect();
          const promptW = 280;
          const promptH = 110;
          const x = editorRect
            ? editorRect.left + (editorRect.width - promptW) / 2
            : window.innerWidth / 2 - promptW / 2;
          const y = editorRect
            ? editorRect.top + (editorRect.height - promptH) / 2
            : window.innerHeight / 2 - promptH / 2;
          setYtPrompt({ url: text, videoId, x, y });
          return true;
        }
      }
      return false;
    },

    onKeyDown: (e: KeyboardEvent) => {
      if (selectedEmbed && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        selectedEmbed.remove();
        setSelectedEmbed(null);
        setEmbedEditPos(null);
        emitChange();
        return true;
      }
      return false;
    },
  };

  useEffect(() => {
    api.registerHandlers("youtube", {
      onClick: (...args) => handlersRef.current.onClick?.(...args),
      onPaste: (...args) => handlersRef.current.onPaste?.(...args),
      onDrop: (...args) => handlersRef.current.onDrop?.(...args),
      onKeyDown: (...args) => handlersRef.current.onKeyDown?.(...args),
    });
    return () => api.unregisterHandlers("youtube");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {toolbarSlot &&
        selectedEmbed &&
        createPortal(
          <>
            <span className="rte-sep" />
            <div className="rte-group">
              <button
                type="button"
                className="rte-btn active"
                data-tooltip="Edit embed size"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  if (embedEditPos) {
                    setEmbedEditPos(null);
                    return;
                  }
                  const r = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                  setEmbedEditPos({ top: r.bottom + 4, left: r.left });
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  style={{ marginRight: 4 }}
                >
                  <rect x="1" y="3" width="14" height="10" rx="2" fill="#ff0000" />
                  <polygon points="6.5,5.5 11,8 6.5,10.5" fill="#fff" />
                </svg>
                Edit video
              </button>
            </div>
          </>,
          toolbarSlot
        )}

      {overlaySlot &&
        createPortal(
          <>
            {selectedEmbed && (
              <EmbedSelectionOverlay
                embed={selectedEmbed}
                onPreview={() => {
                  const videoId = selectedEmbed.dataset.videoId;
                  if (videoId) setPreviewVideoId(videoId);
                }}
                onEdit={(pos) => setEmbedEditPos(pos)}
                onDelete={() => {
                  selectedEmbed.remove();
                  setSelectedEmbed(null);
                  setEmbedEditPos(null);
                  emitChange();
                }}
                onResize={() => emitChange()}
              />
            )}
            {selectedEmbed && embedEditPos && (
              <EmbedEditPopover
                embed={selectedEmbed}
                pos={embedEditPos}
                onApply={() => emitChange()}
                onClose={() => setEmbedEditPos(null)}
              />
            )}
            {ytPrompt && (
              <YouTubePrompt
                url={ytPrompt.url}
                videoId={ytPrompt.videoId}
                x={ytPrompt.x}
                y={ytPrompt.y}
                onLink={() => insertYouTubeLink(ytPrompt)}
                onEmbed={(w, h) => insertYouTubeEmbed(ytPrompt, w, h)}
                onClose={() => setYtPrompt(null)}
              />
            )}
            {previewVideoId && (
              <VideoPreviewModal
                videoId={previewVideoId}
                onClose={() => setPreviewVideoId(null)}
              />
            )}
          </>,
          overlaySlot
        )}
    </>
  );
}

// ─── Plugin descriptor ────────────────────────────────────────────────────────

export const youtubePlugin: RtePlugin = {
  id: "youtube",
  Component: YouTubePluginComponent,
  toOutput: embedsToOutput,
  toInput: outputToEmbeds,
};
