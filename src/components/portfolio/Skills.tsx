import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import skillsData from "@/content/skills.json";
import sectionsData from "@/content/sections.json";
import { getIcon } from "@/lib/icon-registry";
import type {
  SkillCategory,
  SkillsContent,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultSkills = skillsData as SkillsContent;
const defaultSections = sectionsData as SectionsContent;

export function SkillCategoryCard({ category }: { category: SkillCategory }) {
  const Icon = getIcon(category.icon);
  return (
    <div className="h-full rounded-2xl border border-border bg-background p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <h3 className="mb-4 text-lg font-semibold text-foreground">{category.title}</h3>
      <div className="flex flex-wrap gap-2">
        {category.skills.map((s) => (
          <span
            key={s}
            className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Skills({
  data = defaultSkills,
  heading = defaultSections.order.find((s) => s.id === "skills")?.heading ?? null,
}: {
  data?: SkillsContent;
  heading?: SectionHeadingData;
}) {
  const visibleCategories = data.categories.filter((c) => c.visible);

  return (
    <section id="skills" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((cat, i) => (
            <FadeIn key={cat.id} delay={i * 0.05}>
              <SkillCategoryCard category={cat} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
