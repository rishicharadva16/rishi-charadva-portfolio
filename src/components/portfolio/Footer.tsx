import siteData from "@/content/site.json";
import type { SiteContent } from "@/content/schema";

const defaultSite = siteData as SiteContent;

export function Footer({ site = defaultSite }: { site?: SiteContent }) {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 sm:flex-row">
        <p className="text-sm font-semibold text-foreground">{site.footer.title}</p>
        <p className="text-sm text-muted-foreground">{site.footer.copyright}</p>
      </div>
    </footer>
  );
}
