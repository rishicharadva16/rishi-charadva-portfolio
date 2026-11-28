import { Award, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import certificatesData from "@/content/certificates.json";
import sectionsData from "@/content/sections.json";
import type {
  Certificate,
  CertificatesContent,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultCertificates = certificatesData as CertificatesContent;
const defaultSections = sectionsData as SectionsContent;

export function CertificateCard({ certificate }: { certificate: Certificate }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {certificate.image && (
        <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl border border-border bg-secondary">
          <img
            src={certificate.image}
            alt={certificate.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-accent/10 text-accent">
        <Award className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{certificate.name}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{certificate.issuer}</p>
      <p className="mt-1 text-xs text-muted-foreground">{certificate.date}</p>
      <div className="mt-auto pt-4">
        <Button
          asChild
          size="sm"
          variant="ghost"
          className="h-8 px-0 text-accent hover:bg-transparent hover:text-primary"
        >
          <a href={certificate.url || "#"} target="_blank" rel="noreferrer">
            View Certificate
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>
      </div>
    </div>
  );
}

export function Certificates({
  data = defaultCertificates,
  heading = defaultSections.order.find((s) => s.id === "certificates")?.heading ?? null,
}: {
  data?: CertificatesContent;
  heading?: SectionHeadingData;
}) {
  const visibleCerts = data.items.filter((c) => c.visible);

  return (
    <section id="certificates" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCerts.map((c, i) => (
            <FadeIn key={c.id} delay={i * 0.05}>
              <CertificateCard certificate={c} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
