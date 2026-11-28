import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { Navbar } from "@/components/portfolio/Navbar";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { Skills } from "@/components/portfolio/Skills";
import { Projects } from "@/components/portfolio/Projects";
import { Education } from "@/components/portfolio/Education";
import { Experience } from "@/components/portfolio/Experience";
import { Certificates } from "@/components/portfolio/Certificates";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import siteData from "@/content/site.json";
import heroData from "@/content/hero.json";
import aboutData from "@/content/about.json";
import skillsData from "@/content/skills.json";
import projectsData from "@/content/projects.json";
import educationData from "@/content/education.json";
import experienceData from "@/content/experience.json";
import certificatesData from "@/content/certificates.json";
import contactData from "@/content/contact.json";
import sectionsData from "@/content/sections.json";
import themeData from "@/content/theme.json";
import type { PortfolioContentMap, SectionEntry } from "@/content/schema";
import { applyThemeCssVars } from "@/lib/theme";

const defaultData: PortfolioContentMap = {
  site: siteData as PortfolioContentMap["site"],
  hero: heroData as PortfolioContentMap["hero"],
  about: aboutData as PortfolioContentMap["about"],
  skills: skillsData as PortfolioContentMap["skills"],
  projects: projectsData as PortfolioContentMap["projects"],
  education: educationData as PortfolioContentMap["education"],
  experience: experienceData as PortfolioContentMap["experience"],
  certificates: certificatesData as PortfolioContentMap["certificates"],
  contact: contactData as PortfolioContentMap["contact"],
  sections: sectionsData as PortfolioContentMap["sections"],
  theme: themeData as PortfolioContentMap["theme"],
};

export const Route = createFileRoute("/")({
  component: Index,
});

function renderSection(section: SectionEntry, data: PortfolioContentMap) {
  switch (section.component) {
    case "Hero":
      return <Hero key={section.id} data={data.hero} />;
    case "About":
      return <About key={section.id} data={data.about} heading={section.heading} />;
    case "Skills":
      return <Skills key={section.id} data={data.skills} heading={section.heading} />;
    case "Projects":
      return <Projects key={section.id} data={data.projects} heading={section.heading} />;
    case "Education":
      return <Education key={section.id} data={data.education} heading={section.heading} />;
    case "Experience":
      return <Experience key={section.id} data={data.experience} heading={section.heading} />;
    case "Certificates":
      return <Certificates key={section.id} data={data.certificates} heading={section.heading} />;
    case "Contact":
      return <Contact key={section.id} data={data.contact} heading={section.heading} />;
    default:
      return null;
  }
}

function Index() {
  const [data, setData] = useState<PortfolioContentMap>(defaultData);
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    sessionStorage.removeItem("admin_tab_unlocked");
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") !== "draft") return;

    try {
      const raw = localStorage.getItem("admin_draft");
      if (!raw) return;
      const parsed = JSON.parse(raw) as { content?: Partial<PortfolioContentMap> };
      if (parsed.content) {
        const merged = { ...defaultData, ...parsed.content };
        setData(merged);
        setIsDraftPreview(true);
        if (merged.theme) {
          applyThemeCssVars(merged.theme);
        }
      }
    } catch {
      /* ignore malformed draft */
    }
  }, []);

  const visibleSections = data.sections.order.filter((s) => s.visible);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      {isDraftPreview && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full border border-border bg-background/95 px-4 py-2 text-xs font-medium text-foreground shadow-md backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-accent" />
          Previewing unsaved admin draft
          <a href="/" className="text-accent hover:underline">
            Exit preview
          </a>
        </div>
      )}
      <Navbar site={data.site} sections={data.sections} />
      <main>{visibleSections.map((section) => renderSection(section, data))}</main>
      <Footer site={data.site} />
      <Toaster position="top-right" richColors />
    </div>
  );
}
