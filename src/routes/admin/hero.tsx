import { createFileRoute } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Hero } from "@/components/portfolio/Hero";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { HeroContent } from "@/content/schema";

export const Route = createFileRoute("/admin/hero")({
  component: HeroEditor,
});

function HeroEditor() {
  const { content, updateContent, resolvePreviewUrl } = useAdmin();
  const hero = content.hero;
  if (!hero) return null;

  const update = (key: keyof HeroContent, value: string) => {
    updateContent("hero", { ...hero, [key]: value });
  };

  const previewHero: HeroContent = {
    ...hero,
    profileImage: resolvePreviewUrl(hero.profileImage),
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Hero</p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Hero Section</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit your landing headline, CTA buttons, and portrait photo.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Greeting</label>
            <Input
              value={hero.greeting}
              onChange={(e) => update("greeting", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Name *</label>
            <Input
              value={hero.name}
              onChange={(e) => update("name", e.target.value)}
              className="rounded-lg"
            />
            {!hero.name.trim() && (
              <p className="mt-1 text-xs text-destructive">Name is required.</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-foreground">Role</label>
            <Input
              value={hero.role}
              onChange={(e) => update("role", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-foreground">Intro Line</label>
            <Textarea
              value={hero.intro}
              onChange={(e) => update("intro", e.target.value)}
              rows={3}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Resume Button Label
            </label>
            <Input
              value={hero.resumeLabel}
              onChange={(e) => update("resumeLabel", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Resume URL</label>
            <Input
              value={hero.resumeUrl}
              onChange={(e) => update("resumeUrl", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Secondary Button Label
            </label>
            <Input
              value={hero.ctaLabel}
              onChange={(e) => update("ctaLabel", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Scroll Target Section ID
            </label>
            <Input
              value={hero.ctaTarget}
              onChange={(e) => update("ctaTarget", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              LinkedIn URL (optional)
            </label>
            <Input
              value={hero.linkedinUrl ?? ""}
              onChange={(e) => update("linkedinUrl", e.target.value)}
              placeholder="https://www.linkedin.com/in/..."
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              GitHub URL (optional)
            </label>
            <Input
              value={hero.githubUrl ?? ""}
              onChange={(e) => update("githubUrl", e.target.value)}
              placeholder="https://github.com/..."
              className="rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              label="Profile Photo"
              value={hero.profileImage}
              onChange={(url) => update("profileImage", url)}
              allowEmpty={false}
            />
          </div>
        </div>
      </section>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Live Preview</p>
        <Hero data={previewHero} preview />
      </div>
    </div>
  );
}
