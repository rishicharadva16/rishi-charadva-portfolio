import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  Image,
  Layers,
  Mail,
  Palette,
  RefreshCw,
  Settings,
  User,
  Zap,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/portfolio/FadeIn";
import type { ContentKey } from "@/content/schema";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

const cards = [
  {
    label: "Site & SEO",
    description: "Brand, footer, and meta tags",
    icon: Settings,
    to: "/admin/site",
    key: "site",
  },
  {
    label: "Hero",
    description: "Greeting, bio, photo, and resume CTA",
    icon: Zap,
    to: "/admin/hero",
    key: "hero",
  },
  {
    label: "About",
    description: "Paragraphs and highlight tiles",
    icon: User,
    to: "/admin/about",
    key: "about",
  },
  {
    label: "Skills",
    description: "Categories and skill chips",
    icon: Code2,
    to: "/admin/skills",
    key: "skills",
  },
  {
    label: "Projects",
    description: "Project cards, images, and links",
    icon: FolderOpen,
    to: "/admin/projects",
    key: "projects",
  },
  {
    label: "Education",
    description: "Degrees, grades, and coursework",
    icon: GraduationCap,
    to: "/admin/education",
    key: "education",
  },
  {
    label: "Experience",
    description: "Roles, responsibilities, and skills",
    icon: Briefcase,
    to: "/admin/experience",
    key: "experience",
  },
  {
    label: "Certificates",
    description: "Credentials and course links",
    icon: Award,
    to: "/admin/certificates",
    key: "certificates",
  },
  {
    label: "Contact",
    description: "Links, info rows, and form endpoint",
    icon: Mail,
    to: "/admin/contact",
    key: "contact",
  },
  {
    label: "Sections",
    description: "Order, visibility, and headings",
    icon: Layers,
    to: "/admin/sections",
    key: "sections",
  },
  {
    label: "Media & Files",
    description: "Uploaded images and resume PDF",
    icon: Image,
    to: "/admin/media",
  },
  {
    label: "Theme",
    description: "Brand colors and corner radius",
    icon: Palette,
    to: "/admin/theme",
    key: "theme",
  },
] as const;

function Dashboard() {
  const { content, dirty, mode, loadContent, media } = useAdmin();

  const stats = [
    { label: "Projects", count: content.projects?.items.length ?? 0 },
    { label: "Certificates", count: content.certificates?.items.length ?? 0 },
    { label: "Experience", count: content.experience?.items.length ?? 0 },
    { label: "Education", count: content.education?.items.length ?? 0 },
    { label: "Media files", count: media.length },
  ];

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Dashboard
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Portfolio Content Manager
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Source of truth:{" "}
              <span className="font-medium text-foreground">
                {mode === "github" ? "GitHub Repository" : "Local Disk (Dev Mode)"}
              </span>
              . Edits are autosaved locally until you click Publish.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => void loadContent(false)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reload from source
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <a href="/?preview=draft" target="_blank" rel="noreferrer">
                Preview site
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border bg-background p-5 shadow-sm"
          >
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{s.count}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="flex items-start gap-4 rounded-2xl border border-border bg-background p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
              <card.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">{card.label}</p>
                {"key" in card && card.key && dirty.has(card.key) && (
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                    Edited
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{card.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
