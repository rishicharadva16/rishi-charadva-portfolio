import { createFileRoute } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SiteContent } from "@/content/schema";

export const Route = createFileRoute("/admin/site")({
  component: SiteEditor,
});

function SiteEditor() {
  const { content, updateContent } = useAdmin();
  const site = content.site;
  if (!site) return null;

  const updateNavbar = (field: keyof SiteContent["navbar"], value: string) => {
    updateContent("site", {
      ...site,
      navbar: { ...site.navbar, [field]: value },
    });
  };

  const updateFooter = (field: keyof SiteContent["footer"], value: string) => {
    updateContent("site", {
      ...site,
      footer: { ...site.footer, [field]: value },
    });
  };

  const updateSeo = (field: keyof SiteContent["seo"], value: string) => {
    updateContent("site", {
      ...site,
      seo: { ...site.seo, [field]: value },
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Global Settings
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Site & SEO</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit navbar branding, footer copy, and SEO metadata.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Navbar Brand</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Brand Text</label>
            <Input
              value={site.navbar.brand}
              onChange={(e) => updateNavbar("brand", e.target.value)}
              className="rounded-lg"
            />
            {!site.navbar.brand.trim() && (
              <p className="mt-1 text-xs text-destructive">Brand text is required.</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Accent Suffix
            </label>
            <Input
              value={site.navbar.brandAccent}
              onChange={(e) => updateNavbar("brandAccent", e.target.value)}
              className="rounded-lg"
            />
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-border bg-secondary/60 px-4 py-3">
          <p className="mb-1 text-xs text-muted-foreground">Preview</p>
          <span className="text-lg font-bold tracking-tight text-primary">
            {site.navbar.brand}
            <span className="text-accent">{site.navbar.brandAccent}</span>
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Footer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Footer Title
            </label>
            <Input
              value={site.footer.title}
              onChange={(e) => updateFooter("title", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Copyright Line
            </label>
            <Input
              value={site.footer.copyright}
              onChange={(e) => updateFooter("copyright", e.target.value)}
              className="rounded-lg"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">SEO & Social Meta</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Page Title</label>
            <Input
              value={site.seo.title}
              onChange={(e) => updateSeo("title", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Meta Description
            </label>
            <Textarea
              value={site.seo.description}
              onChange={(e) => updateSeo("description", e.target.value)}
              rows={3}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Author</label>
            <Input
              value={site.seo.author}
              onChange={(e) => updateSeo("author", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Open Graph Title
            </label>
            <Input
              value={site.seo.ogTitle}
              onChange={(e) => updateSeo("ogTitle", e.target.value)}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Open Graph Description
            </label>
            <Textarea
              value={site.seo.ogDescription}
              onChange={(e) => updateSeo("ogDescription", e.target.value)}
              rows={3}
              className="rounded-lg"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
