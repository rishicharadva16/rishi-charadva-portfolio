import { CheckCircle2 } from "lucide-react";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import { getIcon } from "@/lib/icon-registry";
import experienceData from "@/content/experience.json";
import sectionsData from "@/content/sections.json";
import type {
  ExperienceContent,
  ExperienceItem,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultExperience = experienceData as ExperienceContent;
const defaultSections = sectionsData as SectionsContent;

export function ExperienceCard({ item, className }: { item: ExperienceItem; className?: string }) {
  const Icon = getIcon(item.icon);
  return (
    <div
      className={`rounded-2xl border border-border bg-background p-8 shadow-sm ${className ?? ""}`}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
          {Icon && <Icon className="h-6 w-6" />}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
            <span className="text-sm font-medium text-accent">{item.period}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{item.company}</p>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold text-foreground">Responsibilities</p>
              <ul className="space-y-2">
                {item.responsibilities.map((r, i) => (
                  <li key={`${i}-${r}`} className="flex gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold text-foreground">Skills Learned</p>
              <div className="flex flex-wrap gap-2">
                {item.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Experience({
  data = defaultExperience,
  heading = defaultSections.order.find((s) => s.id === "experience")?.heading ?? null,
}: {
  data?: ExperienceContent;
  heading?: SectionHeadingData;
}) {
  const visibleItems = data.items.filter((e) => e.visible);

  return (
    <section id="experience" className="scroll-mt-24 bg-secondary/60 py-24">
      <div className="mx-auto max-w-4xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        {visibleItems.map((item, idx) => (
          <FadeIn key={item.id}>
            <ExperienceCard item={item} className={idx > 0 ? "mt-6" : undefined} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
