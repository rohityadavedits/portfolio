"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { BentoGrid } from "@/components/ui/bento-grid";
import { CardContainer } from "@/components/ui/3d-card";
import { Tabs } from "@/components/ui/tabs";
import { AnimatedModal } from "@/components/ui/animated-modal";
import { Compare } from "@/components/ui/compare";
import { videoThumbnail } from "@/lib/video-thumbnail";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { PublicProject } from "@/lib/db/public-portfolio";

function ProjectCard({ project, lead }: { project: PublicProject; lead: boolean }) {
  const [failedPreview, setFailedPreview] = useState("");
  const [videoFailed, setVideoFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const media = project.media;
  const preview = project.cover?.url ?? (media.type === "image" ? media.asset.url : videoThumbnail(media.asset.url));
  const hasPreview = failedPreview !== preview;
  const breakdown = project.breakdown;
  const reduced = useReducedMotion();
  const imageLayoutId = reduced ? undefined : `project-image-${project.id}`;
  const titleLayoutId = reduced ? undefined : `project-title-${project.id}`;

  return (
    <motion.article className="project-card" data-lead={lead} data-portrait={project.isVertical}
      initial={reduced ? false : { opacity: .48, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: .15 }} transition={{ duration: reduced ? 0 : .38 }}>
      <CardContainer>
      <GlowingEffect spread={34} variant="white" glow disabled={false} proximity={45} borderWidth={1.5} className="hidden rounded-[inherit] motion-safe:lg:block" />
      <Dialog open={open} onOpenChange={next => {
        if (!next) player.current?.pause();
        setOpen(next);
      }}>
        <DialogTrigger asChild>
          <button type="button" className="group/project relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[inherit] text-left"
            onClick={event => {
              if (media.type !== "video") return;
              event.preventDefault();
              // Mount and play within the gesture so browsers can authorize audible playback.
              flushSync(() => {
                setVideoFailed(false);
                setOpen(true);
              });
              const video = player.current;
              if (video) {
                video.muted = false;
                void video.play().catch(() => {});
              }
            }}>
            <motion.div layoutId={imageLayoutId} className="project-image">
              {hasPreview && (
                <Image src={preview} alt="" fill unoptimized onError={() => setFailedPreview(preview)} />
              )}
              {media.type === "video" && (
                <span className={`project-play ${hasPreview ? "" : "project-play-centered"}`}>
                  <Play aria-hidden="true" size={16} fill="currentColor" />
                </span>
              )}
            </motion.div>
            <div className="project-caption">
              <div>
                <p className="eyebrow mb-1.5">{project.category}</p>
                <motion.h3 layoutId={titleLayoutId} className="text-lg font-semibold tracking-tight">{project.title}</motion.h3>
              </div>
              <ArrowUpRight aria-hidden="true" size={19} className="shrink-0 text-muted-foreground group-hover/project:text-primary" />
            </div>
          </button>
        </DialogTrigger>
        <AnimatedModal>
          <DialogTitle asChild><motion.h2 layoutId={titleLayoutId} className="pr-6 text-2xl">{project.title}</motion.h2></DialogTitle>
          <DialogDescription>{project.description}</DialogDescription>
          <motion.div layoutId={imageLayoutId} className="project-modal-media">
          {media.type === "video" ? (
            <>
            <video
              ref={player}
              aria-label={project.title}
              className="project-player"
              data-portrait={project.isVertical}
              src={media.asset.url}
              poster={hasPreview ? preview : undefined}
              controls
              autoPlay
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
            />
            {videoFailed && <p role="status" className="text-sm text-muted-foreground">This video is temporarily unavailable.</p>}
            </>
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
              <Image src={media.asset.url} fill alt={media.asset.alt} unoptimized className="object-contain" />
            </div>
          )}
          </motion.div>
          {breakdown?.before && breakdown.after && (
            <section aria-label="Project breakdown" className="grid gap-2">
              <h3 className="text-sm font-medium">Project breakdown</h3>
              <Compare before={breakdown.before} after={breakdown.after} />
            </section>
          )}
          {project.contribution && <p className="text-sm leading-relaxed text-muted-foreground">{project.contribution}</p>}
        </AnimatedModal>
      </Dialog>
      </CardContainer>
    </motion.article>
  );
}

export function ProjectGallery({ projects }: { projects: PublicProject[] }) {
  const [filter, setFilter] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const categories = [...new Set(projects.map(({ category }) => category))];
  const filtered = filter === null ? projects : projects.filter((project) => project.category === filter);
  const visible = expanded ? filtered : filtered.slice(0, 3);

  if (!projects.length) return null;

  return (
    <>
      <Tabs labels={["All", ...categories]} selected={filter === null ? 0 : categories.indexOf(filter) + 1}
        onSelect={index => { setFilter(index ? categories[index - 1] : null); setExpanded(false); }} />
      <div id="project-list">
        <BentoGrid className="studio-bento">
          {visible.map((project, index) => <ProjectCard key={project.id} project={project} lead={index === 0 && visible.length >= 3} />)}
        </BentoGrid>
      </div>
      {filtered.length > 3 && (
        <div className="mt-7 flex justify-center">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            aria-expanded={expanded}
            aria-controls="project-list"
            onClick={() => {
              setExpanded(!expanded);
              if (expanded) document.getElementById("career")?.scrollIntoView();
            }}
          >
            {expanded ? "Show fewer projects" : `Show all ${filtered.length} projects`}
            <ArrowDown aria-hidden="true" className={expanded ? "rotate-180" : ""} />
          </Button>
        </div>
      )}
    </>
  );
}
