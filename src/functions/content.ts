import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const publishInputSchema = z.object({
  files: z.array(
    z.object({
      path: z.string().min(1),
      content: z.string(),
      encoding: z.enum(["utf-8", "base64"]).optional(),
    }),
  ),
  deletePaths: z.array(z.string()).optional(),
  expectedShas: z.record(z.string(), z.string()).optional(),
  message: z.string().min(1).max(200),
});

export const loadAllContentFn = createServerFn({ method: "GET" }).handler(async () => {
  const { requireAdminSession } = await import("@/server/session");
  await requireAdminSession();
  const { loadAllContent } = await import("@/server/github-service");
  return loadAllContent();
});

export const publishContentFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => publishInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireAdminSession } = await import("@/server/session");
    await requireAdminSession();
    const { publishChanges } = await import("@/server/github-service");
    return publishChanges(data);
  });

export const listMediaFn = createServerFn({ method: "GET" }).handler(async () => {
  const { requireAdminSession } = await import("@/server/session");
  await requireAdminSession();
  const { listMediaFiles } = await import("@/server/github-service");
  return listMediaFiles();
});
