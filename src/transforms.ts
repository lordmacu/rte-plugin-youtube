// YouTube URL detection

export function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?(?:.*&)?v=([^&\s]+)/,
    /youtu\.be\/([^?\s]+)/,
    /youtube\.com\/shorts\/([^?\s]+)/,
    /youtube\.com\/embed\/([^?\s]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

// Convert stored iframe HTML → thumbnail div for display inside contenteditable
export function outputToEmbeds(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll<HTMLElement>(".rte-embed-wrap").forEach((wrap) => {
    const iframe = wrap.querySelector("iframe");
    if (!iframe) return;
    const src = iframe.getAttribute("src") ?? "";
    const m = src.match(/youtube\.com\/embed\/([^?&]+)/);
    if (!m) return;
    const videoId = m[1];
    wrap.setAttribute("data-video-id", videoId);
    wrap.innerHTML = `<img src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="YouTube video" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none">`;
  });
  return doc.body.innerHTML;
}

// Convert thumbnail div → iframe HTML for storage / onChange output
export function embedsToOutput(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll<HTMLElement>(".rte-embed-wrap[data-video-id]").forEach((wrap) => {
    const videoId = wrap.getAttribute("data-video-id");
    if (!videoId) return;
    wrap.removeAttribute("data-video-id");
    wrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen loading="lazy" title="YouTube video" style="width:100%;height:100%;border:0"></iframe>`;
  });
  return doc.body.innerHTML;
}
