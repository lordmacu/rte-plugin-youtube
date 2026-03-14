"use client";

import { useState, useEffect, useRef } from "react";
import { UnitToggle } from "./UnitToggle";

interface EmbedEditPopoverProps {
  embed: HTMLDivElement;
  pos: { top: number; left: number };
  onApply: () => void;
  onClose: () => void;
}

export function EmbedEditPopover({ embed, pos, onApply, onClose }: EmbedEditPopoverProps) {
  const [widthUnit, setWidthUnit] = useState<"px" | "%">(() =>
    embed.style.width?.includes("%") ? "%" : "px"
  );
  const [heightUnit, setHeightUnit] = useState<"px" | "%">(() =>
    embed.style.height?.includes("%") ? "%" : "px"
  );
  const [width, setWidth] = useState(() => String(parseInt(embed.style.width) || "640"));
  const [height, setHeight] = useState(() => String(parseInt(embed.style.height) || "360"));
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: globalThis.MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  function handleApply() {
    embed.style.width = `${width}${widthUnit}`;
    embed.style.height = `${height}${heightUnit}`;
    onApply();
    onClose();
  }

  return (
    <div ref={popoverRef} className="rte-img-popover" style={{ top: pos.top, left: pos.left }}>
      <div className="rte-img-popover-row">
        <label className="rte-img-popover-label">Width</label>
        <div className="rte-dim-row">
          <input
            className="input"
            type="number"
            min={1}
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            placeholder="640"
          />
          <UnitToggle value={widthUnit} onChange={setWidthUnit} />
        </div>
      </div>
      <div className="rte-img-popover-row">
        <label className="rte-img-popover-label">Height</label>
        <div className="rte-dim-row">
          <input
            className="input"
            type="number"
            min={1}
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="360"
          />
          <UnitToggle value={heightUnit} onChange={setHeightUnit} />
        </div>
      </div>
      <div className="rte-img-popover-actions">
        <button className="btn btn-primary btn-sm" type="button" onClick={handleApply}>
          Apply
        </button>
        <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
