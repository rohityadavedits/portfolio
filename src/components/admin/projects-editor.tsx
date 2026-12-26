"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PortfolioEditorData } from "@/lib/db/portfolio-editor-model";
import { MediaField, TextArea, TextField, Toggle } from "./editor-fields";

type SavedProject = PortfolioEditorData["projects"][number];
export type EditableProject = Omit<SavedProject, "media"> & { media?: SavedProject["media"] };

export function ProjectsEditor({ projects, update }: { projects: EditableProject[]; update: (projects: EditableProject[]) => void }) {
  const [selected, setSelected] = useState(0);
  const active = projects[selected];

  function edit(fields: Partial<EditableProject>) {
    update(projects.map((project, index) => index === selected ? { ...project, ...fields } : project));
  }

  function move(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= projects.length) return;
    const next = [...projects];
    [next[index], next[destination]] = [next[destination], next[index]];
    update(next);
    if (selected === index) setSelected(destination);
    if (selected === destination) setSelected(index);
  }

  function addProject() {
    update([...projects, { title: "", category: "", description: "", isPublished: false, isVertical: false }]);
    setSelected(projects.length);
  }

  return (
    <div className="admin-projects-grid">
      <div className="grid content-start gap-2">
        <Button type="button" variant="outline" className="mb-2 w-fit" onClick={addProject}>
          <Plus aria-hidden="true" /> Add project
        </Button>
        <ul className="grid max-h-[30rem] gap-2 overflow-y-auto pr-1">
          {projects.map((project, index) => {
            const title = project.title || "Untitled project";
            return (
              <li className="admin-project-row" key={project.id ?? `draft-${index}`}>
                <button type="button" aria-pressed={index === selected} className="admin-project-select"
                  onClick={() => setSelected(index)}>
                  <span className="truncate font-medium">{title}</span>
                  <span className="text-xs text-muted-foreground">{project.isPublished ? "Published" : "Hidden"}</span>
                </button>
                <div className="flex shrink-0 gap-0.5">
                  <Button type="button" size="icon-sm" variant="ghost" disabled={index === 0} aria-label={`Move ${title} up`} onClick={() => move(index, -1)}>
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button type="button" size="icon-sm" variant="ghost" disabled={index === projects.length - 1} aria-label={`Move ${title} down`} onClick={() => move(index, 1)}>
                    <ArrowDown aria-hidden="true" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {active && (
        <div className="grid content-start gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="min-w-0 wrap-break-word text-lg font-semibold">{active.title || "New project"}</h3>
            {!active.id && (
              <Button type="button" variant="ghost" onClick={() => {
                update(projects.filter((_, index) => index !== selected));
                setSelected(Math.max(0, selected - 1));
              }}>
                <Trash2 aria-hidden="true" /> Remove draft
              </Button>
            )}
          </div>
          <TextField label="Project title" value={active.title} onChange={title => edit({ title })} />
          <TextField label="Category" value={active.category} onChange={category => edit({ category })} />
          <TextArea label="Description" value={active.description} onChange={description => edit({ description })} />
          <TextArea label="Contribution" rows={3} value={active.contribution ?? ""} onChange={value => edit({ contribution: value || undefined })} />
          <MediaField key={`media-${selected}`} label="Project video or image" kinds={["video", "image"]}
            url={active.media?.asset.url} image={active.media?.type === "image"}
            onUpload={(asset, _, isVertical) => {
              edit({ media: { type: "image", asset: { ...asset, alt: active.title } }, isVertical });
            }}
            onVideoUpload={(asset, isVertical) => {
              const previous = active.media?.type === "video" ? active.media.asset : undefined;
              const original = previous && ("provider" in previous ? previous.original : previous);
              edit({ media: { type: "video", asset: { ...asset, original } }, isVertical });
            }} />
          <p className="text-xs text-muted-foreground">
            {active.media?.type === "video" && ("provider" in active.media.asset ? "Hosted on Cloudinary. " : "Hosted on ImageKit. ")}
            New videos upload to Cloudinary as MP4 files up to 100 MB.
          </p>
          {active.media?.type === "image" && <TextField label="Image alt text" value={active.media.asset.alt}
            onChange={alt => {
              if (active.media?.type === "image") edit({ media: { type: "image", asset: { ...active.media.asset, alt } } });
            }} />}
          <MediaField key={`cover-${selected}`} label="Cover image (optional)" kinds={["image"]} image url={active.cover?.url}
            onUpload={asset => edit({ cover: { ...asset, alt: "" } })}
            onRemove={() => edit({ cover: undefined })} />
          <details className="admin-item">
            <summary className="cursor-pointer text-sm font-medium">Before and after comparison</summary>
            <p className="mt-3 text-sm text-muted-foreground">Upload matching source and finished frames to show the comparison.</p>
            {(["before", "after"] as const).map(side => (
              <div className="mt-3 grid gap-2" key={`${selected}-${side}`}>
                <MediaField label={side === "before" ? "Source frame" : "Finished frame"} kinds={["image"]} image
                  url={active.breakdown?.[side]?.url}
                  onUpload={asset => edit({ breakdown: { ...active.breakdown, [side]: { ...asset, alt: "" } } })}
                  onRemove={() => edit({ breakdown: { ...active.breakdown, [side]: undefined } })} />
              </div>
            ))}
          </details>
          <Toggle label="Show this project on the public portfolio" checked={active.isPublished}
            onChange={isPublished => edit({ isPublished })} />
          {active.media?.type === "video" && <Toggle label="Portrait video layout" checked={active.isVertical}
            onChange={isVertical => edit({ isVertical })} />}
        </div>
      )}
    </div>
  );
}
