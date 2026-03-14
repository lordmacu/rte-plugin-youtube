# rte-plugin-youtube

YouTube embed plugin for the CMS RichTextEditor.

## Features

- Paste a YouTube URL → prompt to insert as link or embed
- Drag & drop YouTube URL into the editor
- Embed displays as a thumbnail with play button overlay (contenteditable-safe)
- Select embed to show red overlay with resize handle (top-right)
- Drag resize handle to resize width & height simultaneously
- "Edit video" toolbar button → popover to set exact width / height
- Preview button → modal with real iframe + autoplay
- Delete selected embed with `Backspace` / `Delete`
- `toOutput` converts thumbnail divs → `<iframe>` for storage
- `toInput` converts stored `<iframe>` → thumbnail divs for editing

## Structure

```
src/
├── types.ts                  ← RtePlugin, RteEditorAPI, RtePluginHandlers, RtePluginProps
├── index.ts                  ← exports youtubePlugin + transforms + types
├── YouTubePlugin.tsx         ← main plugin component
├── youtube.css               ← all plugin styles (.rte-yt-*, .rte-embed-*, .rte-preview-*)
├── EmbedSelectionOverlay.tsx ← red border + resize handle + toolbar overlay
├── EmbedEditPopover.tsx      ← width / height edit popover
├── YouTubePrompt.tsx         ← link-or-embed prompt shown on paste/drop
├── transforms.ts             ← getYouTubeId, embedsToOutput, outputToEmbeds
└── UnitToggle.tsx            ← px / % unit toggle button
```

## How it integrates

This plugin follows the RichTextEditor plugin contract:

```ts
interface RtePlugin {
  id: string;
  Component: React.ComponentType<RtePluginProps>;
  toOutput?: (html: string) => string;
  toInput?: (html: string) => string;
}
```

The editor passes `toolbarSlot` and `overlaySlot` (DOM nodes) to the component.
The plugin uses `createPortal` to inject its toolbar buttons and overlays into those slots.

`toOutput` and `toInput` handle the thumbnail ↔ iframe conversion transparently.

## Usage

Register in `plugins/registry.ts` of your RichTextEditor setup:

```ts
import { youtubePlugin } from "rte-plugin-youtube";

export const PLUGIN_REGISTRY = {
  youtube: youtubePlugin,
};
```

Activate in `plugins/plugins.json`:

```json
["youtube"]
```

## Supported URL formats

- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/shorts/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`

## Storage format

The editor stores clean `<iframe>` HTML:

```html
<div class="rte-embed-wrap" style="width:640px;height:360px">
  <iframe src="https://www.youtube.com/embed/VIDEO_ID" frameborder="0" allowfullscreen loading="lazy" title="YouTube video" style="width:100%;height:100%;border:0"></iframe>
</div>
```

## CSS

Import `src/youtube.css` (or let Next.js bundle it automatically when you import `YouTubePlugin.tsx`).
All classes are prefixed with `.rte-yt-`, `.rte-embed-`, or `.rte-preview-` to avoid collisions.

## Peer dependencies

- `react >= 18`
- `react-dom >= 18`
