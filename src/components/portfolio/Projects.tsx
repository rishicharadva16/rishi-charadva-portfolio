import { useState } from "react";
import { ChevronLeft, ChevronRight, Code2, ExternalLink, Github, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import projectsData from "@/content/projects.json";
import sectionsData from "@/content/sections.json";
import type {
  Project,
  ProjectsContent,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultProjects = projectsData as ProjectsContent;
const defaultSections = sectionsData as SectionsContent;

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index?: number;
}) {
  return (
    <article className="grid gap-5 lg:h-[380px] lg:grid-cols-[1.4fr_1fr] lg:items-stretch">
      {/* Uniform landscape frame keeps every project the exact same shape without cropping */}
      <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/40 lg:aspect-auto lg:h-full">
        {project.image ? (
          <img
            src={project.image}
            alt={project.name}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No image uploaded
          </div>
        )}
      </div>

      {/* Project Details Panel — fixed to match image height; scrolls internally if text is long */}
      <div className="flex h-full min-h-0 flex-col justify-between rounded-xl border border-border bg-secondary/40 p-5">
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Project Details
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-accent shadow-sm">
              <Sparkles className="h-3 w-3" />
              {typeof index === "number"
                ? `Project ${String(index + 1).padStart(2, "0")}`
                : "Featured"}
            </span>
          </div>

          <h3 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {project.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          {project.tech.length > 0 && (
            <div className="mt-3.5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Technologies Used
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex shrink-0 flex-wrap gap-2 border-t border-border pt-3.5">
          {project.github && (
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <a href={project.github} target="_blank" rel="noreferrer">
                <Github className="h-4 w-4" />
                View on GitHub
              </a>
            </Button>
          )}
          {project.demo && (
            <Button asChild size="sm" className="rounded-full">
              <a href={project.demo} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" />
                View Demo Video
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects({
  data = defaultProjects,
  heading = defaultSections.order.find((s) => s.id === "projects")?.heading ?? null,
}: {
  data?: ProjectsContent;
  heading?: SectionHeadingData;
}) {
  const visibleProjects = data.items.filter((p) => p.visible);
  const [activeIndex, setActiveIndex] = useState(0);

  if (visibleProjects.length === 0) return null;

  const safeIndex = activeIndex >= visibleProjects.length ? 0 : activeIndex;
  const currentProject = visibleProjects[safeIndex];
  const total = visibleProjects.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section id="projects" className="scroll-mt-24 bg-secondary/60 py-20">
      <div className="mx-auto max-w-6xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}

        <FadeIn>
          <div className="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5">
            {/* Showcase Header Bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                  <Code2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                    Selected Project
                  </p>
                  <p className="truncate text-sm font-semibold uppercase tracking-wide text-foreground">
                    {currentProject.name}
                  </p>
                </div>
              </div>

              {total > 1 && (
                <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/60 p-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous project"
                    className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground transition hover:bg-background hover:text-foreground"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-2 text-xs font-semibold tabular-nums text-foreground">
                    {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next project"
                    className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground transition hover:bg-background hover:text-foreground"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Active Project Showcase */}
            <ProjectCard project={currentProject} index={safeIndex} />

            {/* Showcase Footer Navigation */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Viewing project {String(safeIndex + 1).padStart(2, "0")} of{" "}
                {String(total).padStart(2, "0")}
              </p>

              {total > 1 && (
                <div className="flex items-center gap-2" role="tablist" aria-label="Projects">
                  {visibleProjects.map((proj, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View ${proj.name}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-2 rounded-full transition-all ${isActive
                          ? "w-7 bg-accent"
                          : "w-2 bg-border hover:bg-muted-foreground/50"
                          }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
