import { Button } from "@/components/ui/button";
import { ArrowRight, Download, Github, Linkedin } from "lucide-react";
import { FadeIn } from "./FadeIn";
import heroData from "@/content/hero.json";
import type { HeroContent } from "@/content/schema";

const defaultHero = heroData as HeroContent;

export function Hero({
  data = defaultHero,
  preview = false,
}: {
  data?: HeroContent;
  preview?: boolean;
}) {
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const textBlock = (
    <>
      <p className="mb-4 text-sm font-medium tracking-wide text-accent">{data.greeting}</p>
      <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
        {data.name}
      </h1>
      <p className="mt-4 text-xl font-medium text-primary sm:text-2xl">{data.role}</p>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        {data.intro}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg" className="rounded-full">
          <a href={data.resumeUrl} download>
            <Download className="h-4 w-4" />
            {data.resumeLabel}
          </a>
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="rounded-full"
          onClick={() => scrollTo(data.ctaTarget)}
        >
          {data.ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      {(data.linkedinUrl || data.githubUrl) && (
        <div className="mt-5 flex items-center gap-3">
          {data.linkedinUrl && (
            <a
              href={data.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {data.githubUrl && (
            <a
              href={data.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
        </div>
      )}
    </>
  );

  const photoBlock = (
    <div className="relative">
      <div aria-hidden className="absolute -inset-4 rounded-3xl bg-accent/10" />
      <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary shadow-sm">
        <img
          src={data.profileImage}
          alt={`${data.name} portrait`}
          width={480}
          height={480}
          className="h-[320px] w-[320px] object-cover sm:h-[400px] sm:w-[400px] lg:h-[440px] lg:w-[440px]"
        />
      </div>
    </div>
  );

  if (preview) {
    return (
      <section className="relative flex items-center overflow-hidden rounded-2xl border border-border bg-background py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,theme(colors.blue.100)_0%,transparent_55%)]"
        />
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>{textBlock}</div>
          <div className="flex justify-center lg:justify-end">{photoBlock}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,theme(colors.blue.100)_0%,transparent_55%)]"
      />
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <FadeIn>{textBlock}</FadeIn>
        <FadeIn delay={0.15} className="flex justify-center lg:justify-end">
          {photoBlock}
        </FadeIn>
      </div>
    </section>
  );
}
