import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import aboutData from "@/content/about.json";
import sectionsData from "@/content/sections.json";
import { getIcon } from "@/lib/icon-registry";
import { renderBoldMarkdown } from "@/lib/content";
import type {
  AboutContent,
  Highlight,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultAbout = aboutData as AboutContent;
const defaultSections = sectionsData as SectionsContent;

export function HighlightTile({ item }: { item: Highlight }) {
  const Icon = getIcon(item.icon);
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <span className="text-sm font-medium text-foreground">{item.label}</span>
    </div>
  );
}

export function About({
  data = defaultAbout,
  heading = defaultSections.order.find((s) => s.id === "about")?.heading ?? null,
}: {
  data?: AboutContent;
  heading?: SectionHeadingData;
}) {
  const visibleHighlights = data.highlights.filter((h) => h.visible);

  return (
    <section id="about" className="scroll-mt-24 bg-secondary/60 py-24">
      <div className="mx-auto max-w-6xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <FadeIn>
            <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
              {data.paragraphs.map((p, i) => (
                <p key={i}>{renderBoldMarkdown(p)}</p>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleHighlights.map((item) => (
                <HighlightTile key={item.id} item={item} />
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
