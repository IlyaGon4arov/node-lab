import z from "zod";
import { tokenSchema } from "./shared.constant.js";

export const refreshResponseBodySchema = z.object({
  access: tokenSchema,
  refresh: tokenSchema,
});

export type RefreshResponseBody = z.infer<typeof refreshResponseBodySchema>;
