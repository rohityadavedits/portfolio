"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function FileUpload({ label, accept, disabled, onFile }: {
  label: string;
  accept: string;
  disabled: boolean;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const { getRootProps, isDragActive } = useDropzone({
    disabled,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDrop: ([file]) => { if (file) onFile(file); },
  });

  return (
    <div {...getRootProps({ className: cn("studio-dropzone", isDragActive && "studio-dropzone-active") })}>
      <input ref={input} type="file" className="sr-only" tabIndex={-1} aria-hidden="true"
        accept={accept} disabled={disabled} onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onFile(file);
        }} />
      <motion.button type="button" className="admin-upload" disabled={disabled}
        whileHover={reduceMotion ? undefined : { y: -2 }} onClick={() => input.current?.click()}>
        <Upload size={15} aria-hidden="true" /> {label}
      </motion.button>
      <span aria-hidden="true" className="text-xs text-muted-foreground">or drop file</span>
    </div>
  );
}
