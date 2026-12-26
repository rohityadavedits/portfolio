"use client";

import dynamic from "next/dynamic";
import { Download, FileText } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const Viewer = dynamic(() => import("./resume-viewer"), { ssr: false, loading: () => <p role="status">Loading PDF…</p> });
const ResumeContext = createContext<(() => void) | undefined>(undefined);

export function ResumeDialog({ preview, download, children }: {
  preview?: string;
  download?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <ResumeContext.Provider value={preview ? () => setOpen(true) : undefined}>
      {children}
      {preview && download && <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="resume-dialog">
          <header className="flex flex-wrap items-center justify-between gap-2 pr-8">
            <DialogTitle className="text-xl">Resume</DialogTitle>
            <Button asChild variant="outline" size="sm">
              <a href={download} download><Download aria-hidden="true" /> Download Resume</a>
            </Button>
          </header>
          <DialogDescription className="sr-only">Preview or download Rohit’s Resume PDF.</DialogDescription>
          {open && <Viewer key={preview} src={preview} />}
        </DialogContent>
      </Dialog>}
    </ResumeContext.Provider>
  );
}

export function ResumeTrigger({ className, styled = true }: { className?: string; styled?: boolean }) {
  const open = useContext(ResumeContext);
  if (!open) return null;
  return styled
    ? <Button type="button" variant="outline" onClick={open} className={className}>Resume <FileText aria-hidden="true" /></Button>
    : <button type="button" className={className} onClick={open}>Resume <FileText size={14} aria-hidden="true" /></button>;
}
