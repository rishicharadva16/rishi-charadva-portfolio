import { z } from "zod";
import contactData from "@/content/contact.json";
import type { ContactContent } from "@/content/schema";
import { getServerEnv } from "./env";

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(150),
  subject: z.string().trim().min(1, "Subject is required").max(150),
  message: z.string().trim().min(1, "Message is required").max(3000),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

const contactAttempts = new Map<string, { count: number; windowStart: number }>();
const MAX_MESSAGES = 5;
const WINDOW_MS = 10 * 60 * 1000;

function checkContactRateLimit(): boolean {
  const now = Date.now();
  const entry = contactAttempts.get("global");
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    contactAttempts.set("global", { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= MAX_MESSAGES) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getDefaultRecipientEmail(): string {
  const data = contactData as ContactContent;
  const emailRow = data.items.find(
    (item) => item.href.startsWith("mailto:") || item.label.toLowerCase() === "email",
  );
  if (emailRow?.href.startsWith("mailto:")) {
    return emailRow.href.replace(/^mailto:/i, "").trim();
  }
  return emailRow?.value?.trim() || "rishisoni1607@gmail.com";
}

export async function sendContactEmail(input: ContactMessageInput): Promise<{ ok: true }> {
  const valid = contactMessageSchema.parse(input);

  if (!checkContactRateLimit()) {
    throw new Error("Too many messages sent recently. Please try again in a few minutes.");
  }

  const resendApiKey = await getServerEnv("RESEND_API_KEY");
  const toEmail = (await getServerEnv("CONTACT_TO_EMAIL")) || getDefaultRecipientEmail();
  const fromEmail =
    (await getServerEnv("CONTACT_FROM_EMAIL")) || "Portfolio Contact <onboarding@resend.dev>";

  if (!resendApiKey) {
    throw new Error(
      "Email service is not configured. Set RESEND_API_KEY on the server or set Form Endpoint URL in /admin/contact.",
    );
  }

  const textBody = [
    `New message from your portfolio contact form:`,
    "",
    `Name: ${valid.name}`,
    `Email: ${valid.email}`,
    `Subject: ${valid.subject}`,
    "",
    "Message:",
    valid.message,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: valid.email,
      subject: `[Portfolio] ${valid.subject}`,
      text: textBody,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Resend email error:", res.status, errText);
    throw new Error("Failed to send email. Please try emailing directly.");
  }

  return { ok: true };
}
