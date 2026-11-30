"use client";

import { useMemo, useRef, useState } from "react";
import { Accent } from "@/components/ui/Accent";
import { FilterChips } from "@/components/ui/FilterChips";
import { PlayIcon } from "@/components/ui/Icons";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import type { Project, SiteSettings } from "@/lib/types";
import { VideoModal } from "./VideoModal";

function ProjectCard({ project, onOpen, index }: { project: Project; onOpen: () => void; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const vertical = project.orientation === "vertical";

  // Hover preview only on devices with a real pointer — never autoplays on phones.
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const start = () => {
    if (!project.video_url || !canHover()) return;
    setPreviewing(true);
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };
  const stop = () => {
    videoRef.current?.pause();
    setPreviewing(false);
  };

  return (
    <Reveal
      delay={(index % 4) * 0.06}
      className={cn(vertical ? "row-span-5" : "col-span-2 row-span-3")}
    >
      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={start}
        onMouseLeave={stop}
        onFocus={start}
        onBlur={stop}
        className="group relative block h-full w-full overflow-hidden rounded-xl bg-mist text-left ring-1 ring-bone/10 transition duration-500 hover:ring-olive/60 md:rounded-2xl"
        aria-label={`Play ${project.brand} — ${project.title}`}
      >
        {project.thumbnail_url && (
          <Media
            src={project.thumbnail_url}
            alt=""
            fill
            loading="lazy"
            sizes={vertical ? "(min-width: 1024px) 25vw, 50vw" : "(min-width: 1024px) 50vw, 100vw"}
            className="object-cover transition-transform duration-[1.4s] ease-cine group-hover:scale-[1.04]"
          />
        )}
        {previewing && project.video_url && (
          <video
            ref={videoRef}
            src={project.video_url}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-ink/30" />

        {project.category && (
          <span className="glass eyebrow absolute left-3 top-3 rounded-full px-3 py-1.5 text-[0.56rem] text-bone md:left-4 md:top-4">
            {project.category}
          </span>
        )}
        {project.featured && (
          <span className="eyebrow absolute right-3 top-3 rounded-full bg-olive px-3 py-1.5 text-[0.56rem] font-semibold text-ink md:right-4 md:top-4">
            Featured
          </span>
        )}

        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 text-bone md:p-5">
          <span className="min-w-0">
            <span className="block text-lg font-semibold leading-none tracking-tight md:text-3xl">{project.brand}</span>
            <span className="mt-1.5 block truncate text-xs text-bone/70 md:text-sm">{project.title}</span>
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-olive text-ink transition duration-500 group-hover:scale-110 md:h-12 md:w-12">
            <PlayIcon className="ml-0.5 h-4 w-4" />
          </span>
        </span>
      </button>
    </Reveal>
  );
}

export function Work({ projects, copy }: { projects: Project[]; copy: SiteSettings["work"] }) {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<number | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category).filter((c): c is string => Boolean(c)))),
    [projects],
  );
  const filtered = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  if (projects.length === 0) return null;

  return (
    <section id="work" className="section-y glow relative bg-ink text-bone">
      <div className="container-x">
        <Reveal className="mb-12 md:mb-16">
          <div className="flex items-center gap-4">
            <p className="eyebrow shrink-0 text-bone">{copy.heading}</p>
            <span className="h-px flex-1 bg-bone/15" aria-hidden />
            <p className="eyebrow shrink-0 tabular-nums text-sand">
              {String(filtered.length).padStart(2, "0")} {filtered.length === 1 ? "project" : "projects"}
            </p>
          </div>
          <h2 className="display mt-6 max-w-5xl text-[clamp(2.6rem,7.5vw,6.5rem)]">
            <Accent text={copy.subheading} />
          </h2>
          <div className="mt-8">
            <FilterChips
              label="Filter projects"
              value={filter}
              onChange={setFilter}
              options={[{ value: "all", label: "All" }, ...categories.map((c) => ({ value: c, label: c }))]}
            />
          </div>
        </Reveal>

        {/*
          Container-query sized rows: a vertical card spans 5 rows (≈9:16) and a
          horizontal card spans 2 columns × 3 rows (≈16:9), so mixed formats tile
          without awkward gaps.
        */}
        <div className="[container-type:inline-size]">
          <div
            className="grid grid-flow-dense grid-cols-2 gap-2 [--cols:2] [--gap:0.5rem] md:gap-4 md:[--gap:1rem] lg:grid-cols-4 lg:[--cols:4]"
            style={{
              gridAutoRows:
                "calc((100cqw - (var(--cols) - 1) * var(--gap)) / var(--cols) * 16 / 9 / 5 - var(--gap) * 0.8)",
            }}
          >
            {filtered.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} onOpen={() => setOpen(i)} />
            ))}
          </div>
        </div>
      </div>

      <VideoModal projects={filtered} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </section>
  );
}
