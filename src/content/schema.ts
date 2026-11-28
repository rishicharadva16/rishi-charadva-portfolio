import { z } from "zod";

// --- Site ---
export const seoSchema = z.object({
  title: z.string().min(1, "Title is required").max(120),
  description: z.string().max(300),
  author: z.string().max(100),
  ogTitle: z.string().max(120),
  ogDescription: z.string().max(300),
});

export const navbarSchema = z.object({
  brand: z.string().min(1, "Brand text is required").max(60),
  brandAccent: z.string().max(10),
});

export const footerSchema = z.object({
  title: z.string().min(1, "Footer title is required").max(100),
  copyright: z.string().min(1, "Copyright text is required").max(100),
});

export const siteSchema = z.object({
  navbar: navbarSchema,
  footer: footerSchema,
  seo: seoSchema,
});

export type SiteContent = z.infer<typeof siteSchema>;

// --- Hero ---
export const heroSchema = z.object({
  greeting: z.string().max(60),
  name: z.string().min(1, "Name is required").max(100),
  role: z.string().max(100),
  intro: z.string().max(500),
  resumeUrl: z.string().max(300),
  resumeLabel: z.string().max(60),
  ctaLabel: z.string().max(60),
  ctaTarget: z.string().max(60),
  profileImage: z.string().max(300),
  linkedinUrl: z.string().max(300).optional(),
  githubUrl: z.string().max(300).optional(),
});

export type HeroContent = z.infer<typeof heroSchema>;

// --- About ---
export const highlightSchema = z.object({
  id: z.string().min(1),
  icon: z.string().min(1),
  label: z.string().min(1, "Label is required").max(80),
  visible: z.boolean(),
});

export const aboutSchema = z.object({
  paragraphs: z.array(z.string().max(2000)),
  highlights: z.array(highlightSchema),
});

export type AboutContent = z.infer<typeof aboutSchema>;
export type Highlight = z.infer<typeof highlightSchema>;

// --- Skills ---
export const skillCategorySchema = z.object({
  id: z.string().min(1),
  icon: z.string().min(1),
  title: z.string().min(1, "Category title is required").max(80),
  skills: z.array(z.string().min(1).max(60)),
  visible: z.boolean(),
});

export const skillsSchema = z.object({
  categories: z.array(skillCategorySchema),
});

export type SkillsContent = z.infer<typeof skillsSchema>;
export type SkillCategory = z.infer<typeof skillCategorySchema>;

// --- Projects ---
const urlOrHashOrEmpty = z
  .string()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val === "#" ||
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Must be a valid URL (https://...), path (/...), or #",
  );

export const projectSchema = z.object({
  id: z.string().min(1),
  image: z.string().max(300),
  name: z.string().min(1, "Project name is required").max(120),
  description: z.string().max(1000),
  tech: z.array(z.string().min(1).max(50)),
  github: urlOrHashOrEmpty,
  demo: urlOrHashOrEmpty.optional(),
  visible: z.boolean(),
});

export const projectsSchema = z.object({
  items: z.array(projectSchema),
});

export type ProjectsContent = z.infer<typeof projectsSchema>;
export type Project = z.infer<typeof projectSchema>;

// --- Education ---
export const educationItemSchema = z.object({
  id: z.string().min(1),
  degree: z.string().min(1, "Degree is required").max(150),
  period: z.string().max(60),
  institution: z.string().max(200),
  coursework: z.array(z.string().min(1).max(80)),
  visible: z.boolean(),
});

export const educationSchema = z.object({
  items: z.array(educationItemSchema),
});

export type EducationContent = z.infer<typeof educationSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;

// --- Experience ---
export const experienceItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Job title is required").max(120),
  period: z.string().max(60),
  company: z.string().max(150),
  icon: z.string().min(1),
  responsibilities: z.array(z.string().min(1).max(500)),
  skills: z.array(z.string().min(1).max(60)),
  visible: z.boolean(),
});

export const experienceSchema = z.object({
  items: z.array(experienceItemSchema),
});

export type ExperienceContent = z.infer<typeof experienceSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;

// --- Certificates ---
export const certificateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Certificate name is required").max(150),
  issuer: z.string().max(150),
  date: z.string().max(60),
  url: urlOrHashOrEmpty,
  image: z.string().max(300).optional(),
  visible: z.boolean(),
});

export const certificatesSchema = z.object({
  items: z.array(certificateSchema),
});

export type CertificatesContent = z.infer<typeof certificatesSchema>;
export type Certificate = z.infer<typeof certificateSchema>;

// --- Contact ---
const contactHrefSchema = z
  .string()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val === "#" ||
      val.startsWith("mailto:") ||
      val.startsWith("tel:") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Must be a valid URL, mailto:, or empty",
  );

export const contactItemSchema = z.object({
  id: z.string().min(1),
  icon: z.string().min(1),
  label: z.string().min(1, "Label is required").max(60),
  value: z.string().min(1, "Value is required").max(200),
  href: contactHrefSchema,
  visible: z.boolean(),
});

export const contactSchema = z.object({
  heading: z.string().min(1, "Heading is required").max(100),
  description: z.string().max(300),
  formEndpoint: z.string().max(500).optional(),
  items: z.array(contactItemSchema),
});

export type ContactContent = z.infer<typeof contactSchema>;
export type ContactItem = z.infer<typeof contactItemSchema>;

// --- Sections ---
export const sectionHeadingSchema = z
  .object({
    eyebrow: z.string().max(60),
    title: z.string().max(150),
    description: z.string().max(500),
  })
  .nullable();

export const sectionEntrySchema = z.object({
  id: z.string().min(1),
  navLabel: z.string().min(1).max(40),
  component: z.string().min(1),
  visible: z.boolean(),
  heading: sectionHeadingSchema,
});

export const sectionsSchema = z.object({
  order: z.array(sectionEntrySchema),
});

export type SectionsContent = z.infer<typeof sectionsSchema>;
export type SectionEntry = z.infer<typeof sectionEntrySchema>;
export type SectionHeadingData = z.infer<typeof sectionHeadingSchema>;

// --- Theme ---
export const themeSchema = z.object({
  primaryHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color"),
  accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color"),
  radiusRem: z.number().min(0).max(2),
});

export type ThemeContent = z.infer<typeof themeSchema>;

// --- Content file mapping ---
export const CONTENT_FILES = {
  site: "src/content/site.json",
  hero: "src/content/hero.json",
  about: "src/content/about.json",
  skills: "src/content/skills.json",
  projects: "src/content/projects.json",
  education: "src/content/education.json",
  experience: "src/content/experience.json",
  certificates: "src/content/certificates.json",
  contact: "src/content/contact.json",
  sections: "src/content/sections.json",
  theme: "src/content/theme.json",
} as const;

export type ContentKey = keyof typeof CONTENT_FILES;

export interface PortfolioContentMap {
  site: SiteContent;
  hero: HeroContent;
  about: AboutContent;
  skills: SkillsContent;
  projects: ProjectsContent;
  education: EducationContent;
  experience: ExperienceContent;
  certificates: CertificatesContent;
  contact: ContactContent;
  sections: SectionsContent;
  theme: ThemeContent;
}

export const CONTENT_SCHEMAS: { [K in ContentKey]: z.ZodType<PortfolioContentMap[K]> } = {
  site: siteSchema,
  hero: heroSchema,
  about: aboutSchema,
  skills: skillsSchema,
  projects: projectsSchema,
  education: educationSchema,
  experience: experienceSchema,
  certificates: certificatesSchema,
  contact: contactSchema,
  sections: sectionsSchema,
  theme: themeSchema,
};
