import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactPayloadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(150),
  subject: z.string().trim().min(1, "Subject is required").max(150),
  message: z.string().trim().min(1, "Message is required").max(3000),
});

export const sendContactMessageFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactPayloadSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendContactEmail } = await import("@/server/contact-service");
    return sendContactEmail(data);
  });
