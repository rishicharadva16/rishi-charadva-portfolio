import { GraduationCap } from "lucide-react";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import educationData from "@/content/education.json";
import sectionsData from "@/content/sections.json";
import type {
  EducationContent,
  EducationItem,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultEducation = educationData as EducationContent;
const defaultSections = sectionsData as SectionsContent;

export function EducationCard({ item, className }: { item: EducationItem; className?: string }) {
  return (
    <div
      className={`relative rounded-2xl border border-border bg-background p-8 shadow-sm ${className ?? ""}`}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold text-foreground">{item.degree}</h3>
            <span className="text-sm font-medium text-accent">{item.period}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{item.institution}</p>
          {item.coursework.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-foreground">Relevant Coursework</p>
              <div className="flex flex-wrap gap-2">
                {item.coursework.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Education({
  data = defaultEducation,
  heading = defaultSections.order.find((s) => s.id === "education")?.heading ?? null,
}: {
  data?: EducationContent;
  heading?: SectionHeadingData;
}) {
  const visibleItems = data.items.filter((e) => e.visible);

  return (
    <section id="education" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-4xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        {visibleItems.map((item, i) => (
          <FadeIn key={item.id}>
            <EducationCard item={item} className={i > 0 ? "mt-6" : undefined} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
