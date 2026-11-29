import { useState, type ElementType, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";
import { getIcon } from "@/lib/icon-registry";
import { sendContactMessageFn } from "@/functions/contact";
import contactData from "@/content/contact.json";
import sectionsData from "@/content/sections.json";
import type {
  ContactContent,
  ContactItem,
  SectionHeadingData,
  SectionsContent,
} from "@/content/schema";

const defaultContact = contactData as ContactContent;
const defaultSections = sectionsData as SectionsContent;

export function ContactInfoRow({ item }: { item: ContactItem }) {
  const Icon = getIcon(item.icon);
  const Wrapper: ElementType = item.href ? "a" : "div";
  return (
    <Wrapper
      {...(item.href ? { href: item.href, target: "_blank", rel: "noreferrer" } : {})}
      className="flex items-start gap-4 rounded-xl border border-transparent p-3 transition hover:border-border hover:bg-secondary"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {item.label}
        </p>
        <p className="truncate text-sm font-medium text-foreground">{item.value}</p>
      </div>
    </Wrapper>
  );
}

export function Contact({
  data = defaultContact,
  heading = defaultSections.order.find((s) => s.id === "contact")?.heading ?? null,
}: {
  data?: ContactContent;
  heading?: SectionHeadingData;
}) {
  const [submitting, setSubmitting] = useState(false);
  const visibleItems = data.items.filter((c) => c.visible);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };
    setSubmitting(true);

    try {
      if (data.formEndpoint) {
        const res = await fetch(data.formEndpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error("Failed to send message");
        }
      } else {
        await sendContactMessageFn({ data: payload });
      }

      form.reset();
      toast.success("Message sent — I'll get back to you soon.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send message right now. Please email me directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 bg-secondary/60 py-24">
      <div className="mx-auto max-w-6xl px-6">
        {heading && (
          <SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            description={heading.description || undefined}
          />
        )}
        <div className="grid gap-8 lg:grid-cols-2">
          <FadeIn>
            <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">{data.heading}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{data.description}</p>
              <ul className="mt-6 space-y-4">
                {visibleItems.map((item) => (
                  <li key={item.id}>
                    <ContactInfoRow item={item} />
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <form
              onSubmit={onSubmit}
              className="space-y-4 rounded-2xl border border-border bg-background p-8 shadow-sm"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
                  <Input name="name" required placeholder="Your name" className="rounded-lg" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
                  <Input
                    name="email"
                    required
                    type="email"
                    placeholder="you@example.com"
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Subject</label>
                <Input
                  name="subject"
                  required
                  placeholder="What's this about?"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Message</label>
                <Textarea
                  name="message"
                  required
                  rows={5}
                  placeholder="Write your message..."
                  className="rounded-lg"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full rounded-full sm:w-auto"
              >
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
