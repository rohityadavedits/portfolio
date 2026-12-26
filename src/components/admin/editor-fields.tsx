"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { upload } from "@imagekit/next";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/ui/file-upload";
import { Button } from "@/components/ui/button";
import { confirmCloudinaryVideoAction, confirmUploadAction, prepareUploadAction } from "@/app/admin/actions";
import { mediaKind, mediaMaxBytes, mediaRules, type MediaKind } from "@/lib/media-settings";
import type { CloudinaryVideoAsset, ImageKitAsset } from "@/lib/db/portfolio-models";

export const UploadContext = createContext<{ enabled: boolean; videoEnabled: boolean; busy: boolean; setBusy: (busy: boolean) => void }>({
  enabled: false, videoEnabled: false, busy: false, setBusy: () => {},
});

export function TextField({ label, value, onChange, type = "text" }: {
  label: string; value: string; onChange: (value: string) => void; type?: "text" | "email" | "month" | "url" | "number" | "tel";
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input className="admin-input" type={type} value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}

export function TextArea({ label, value, onChange, rows = 4 }: {
  label: string; value: string; onChange: (value: string) => void; rows?: number;
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <textarea className="admin-input resize-y" rows={rows} value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}

export function Toggle({ label, checked, onChange, disabled }: {
  label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean;
}) {
  return (
    <label className="admin-toggle">
      <input type="checkbox" disabled={disabled} checked={checked} onChange={event => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function ItemList<T>({ label, items, empty, onChange, render }: {
  label: string; items: T[]; empty: () => T; onChange: (items: T[]) => void; render: (item: T, update: (item: T) => void) => ReactNode;
}) {
  return (
    <div className="grid gap-3">
      {items.map((item, index) => (
        <div key={index} className="admin-item">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{label} {index + 1}</h3>
            <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
              onClick={() => onChange(items.filter((_, current) => current !== index))}><Trash2 aria-hidden="true" /></Button>
          </div>
          {render(item, next => onChange(items.map((current, position) => position === index ? next : current)))}
        </div>
      ))}
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => onChange([...items, empty()])}>
        <Plus aria-hidden="true" /> Add {label.toLowerCase()}
      </Button>
    </div>
  );
}

function uploadCloudinaryVideo(url: string, fields: Record<string, string>, file: File, onProgress: (percent: number) => void) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  form.set("file", file);

  return new Promise<string>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", url);
    request.responseType = "json";
    request.timeout = 180_000;
    request.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      if (lengthComputable) onProgress(Math.round(loaded * 100 / total));
    };
    request.onload = () => {
      const publicId: unknown = request.response?.public_id;
      if (request.status >= 200 && request.status < 300 && typeof publicId === "string" && publicId === fields.public_id) {
        resolve(publicId);
      } else if (request.status === 403) {
        reject(new Error("Cloudinary denied the upload. The API key needs permission to create video assets."));
      } else {
        reject(new Error("Cloudinary couldn’t upload this MP4. Check the file and your Cloudinary usage."));
      }
    };
    request.onerror = request.ontimeout = request.onabort = () => reject(new Error("Cloudinary video upload interrupted."));
    request.send(form);
  });
}

export function MediaField({ label, kinds, url, image, onUpload, onVideoUpload, onRemove }: {
  label: string; kinds: MediaKind[]; url?: string; image?: boolean;
  onUpload: (asset: ImageKitAsset, kind: MediaKind, isVertical: boolean) => void;
  onVideoUpload?: (asset: CloudinaryVideoAsset, isVertical: boolean) => void;
  onRemove?: () => void;
}) {
  const { enabled, videoEnabled, setBusy, busy } = useContext(UploadContext);
  const availableKinds = kinds.filter(kind => kind === "video" ? videoEnabled && onVideoUpload : enabled);
  const inputBusy = useRef(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);

  async function handleUpload(file: File) {
    if (busy || inputBusy.current) return;
    setNotice("");
    setFailed(false);
    const kind = mediaKind(file);
    if (!kind || !availableKinds.includes(kind)) {
      setFailed(true);
      setNotice("Choose a supported file type.");
      return;
    }
    if (file.size > mediaMaxBytes(kind)) {
      setFailed(true);
      setNotice(`This file exceeds the ${mediaRules[kind].maxMB} MB limit.`);
      return;
    }

    inputBusy.current = true;
    setBusy(true);
    setProgress(0);
    let failure = kind === "video" ? "Cloudinary couldn’t upload this MP4. Check your free-plan limits and try again."
      : "ImageKit couldn’t upload this file. Check the key’s upload permissions and try again.";
    try {
      const prepared = await prepareUploadAction({ kind, name: file.name, bytes: file.size });
      if (!prepared.ok) { failure = prepared.error; throw new Error(); }

      if (prepared.provider === "cloudinary") {
        const publicId = await uploadCloudinaryVideo(prepared.url, prepared.fields, file, setProgress).catch(error => {
          if (error instanceof Error) failure = error.message;
          throw error;
        });
        const uploaded = await confirmCloudinaryVideoAction(publicId);
        if (!uploaded.ok) { failure = uploaded.error; throw new Error(); }
        onVideoUpload?.(uploaded.asset, uploaded.isVertical);
      } else {
        const result = await upload({
          ...prepared.auth,
          file, fileName: prepared.fileName, folder: prepared.folder, checks: prepared.checks,
          useUniqueFileName: true, overwriteFile: false,
          onProgress: (event) => {
            if (event.lengthComputable) setProgress(Math.round(event.loaded * 100 / event.total));
          },
        });
        if (!result.fileId) throw new Error();
        const uploaded = await confirmUploadAction(result.fileId, kind);
        if (!uploaded.ok) { failure = uploaded.error; throw new Error(); }
        onUpload(uploaded.asset, kind, uploaded.isVertical);
      }
      setNotice("Uploaded. Save changes to publish it.");
    } catch {
      setFailed(true);
      setNotice(failure);
    } finally {
      setProgress(null);
      inputBusy.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="admin-media">
      {url && image && <Image src={url} alt="" width={88} height={64} unoptimized className="admin-media-thumb" />}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        {url && <a href={url} target="_blank" rel="noreferrer" className="admin-link">View current file</a>}
        {!url && <p className="text-xs text-muted-foreground">No file selected</p>}
        {progress !== null && <p role="status" className="mt-1 text-xs text-muted-foreground">{progress < 100 ? `Uploading… ${progress}%` : "Verifying upload…"}</p>}
        {notice && <p role={failed ? "alert" : "status"} className={`mt-1 text-xs ${failed ? "text-destructive" : "text-muted-foreground"}`}>{notice}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {availableKinds.length > 0 && (
          <FileUpload label={`${url ? "Replace" : "Upload"} ${label.toLowerCase()}`}
            disabled={busy || progress !== null}
            accept={availableKinds.flatMap(kind => mediaRules[kind].types).join(",")}
            onFile={file => void handleUpload(file)} />
        )}
        {url && onRemove && <Button type="button" size="sm" variant="ghost" aria-label={`Remove ${label.toLowerCase()}`} onClick={onRemove}>Remove</Button>}
      </div>
    </div>
  );
}
