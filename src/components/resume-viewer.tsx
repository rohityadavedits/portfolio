"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Button } from "@/components/ui/button";

export default function ResumeViewer({ src }: { src: string }) {
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let closed = false;
    let loading: ReturnType<typeof import("pdfjs-dist")["getDocument"]> | undefined;
    void import("pdfjs-dist").then(pdf => {
      if (closed) return;
      pdf.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      loading = pdf.getDocument({ url: src });
      return loading.promise.then(value => { if (!closed) setDocument(value); });
    }).catch(() => { if (!closed) setError(true); });
    return () => { closed = true; void loading?.destroy().catch(() => {}); };
  }, [src]);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!document || !element || !width) return;
    let stopped = false;
    let render: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | undefined;
    void document.getPage(page).then(sheet => {
      if (stopped) return;
      const deviceScale = Math.min(window.devicePixelRatio || 1, 2);
      const pageWidth = Math.min(width, 1060);
      const view = sheet.getViewport({ scale: pageWidth / sheet.getViewport({ scale: 1 }).width });
      element.width = Math.floor(view.width * deviceScale);
      element.height = Math.floor(view.height * deviceScale);
      element.style.width = `${Math.floor(view.width)}px`;
      element.style.height = `${Math.floor(view.height)}px`;
      render = sheet.render({ canvas: element, viewport: view, transform: [deviceScale, 0, 0, deviceScale, 0, 0] });
      return render.promise;
    }).catch(() => { if (!stopped) setError(true); });
    return () => { stopped = true; render?.cancel(); };
  }, [document, page, width]);

  return (
    <div className="resume-stage">
      {document && !error && (
        <div className="resume-pagination" aria-label="PDF pages">
          <Button size="icon-sm" variant="outline" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft /></Button>
          <span role="status">Page {page} of {document.numPages}</span>
          <Button size="icon-sm" variant="outline" aria-label="Next page" disabled={page === document.numPages} onClick={() => setPage(page + 1)}><ChevronRight /></Button>
        </div>
      )}
      <div ref={viewport} className="resume-page">
        {error && <p role="status">The preview is unavailable. You can still download the PDF.</p>}
        {!error && !document && <p role="status">Loading PDF…</p>}
        {!error && document && <canvas role="img" aria-label={`Resume, page ${page} of ${document.numPages}`} ref={canvas} />}
      </div>
    </div>
  );
}
