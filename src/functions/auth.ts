import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const loginSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export const loginFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => loginSchema.parse(data))
  .handler(async ({ data }) => {
    const { loginAdmin } = await import("@/server/session");
    await loginAdmin(data.password);
    return { success: true };
  });

export const checkSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { isAuthenticated } = await import("@/server/session");
  const authenticated = await isAuthenticated();
  return { authenticated };
});

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  const { logoutAdmin } = await import("@/server/session");
  logoutAdmin();
  return { success: true };
});
