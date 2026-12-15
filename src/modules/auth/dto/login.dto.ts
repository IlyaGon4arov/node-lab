import z from "zod";
import { emailSchema, tokenSchema } from "./shared.constant.js";

export const loginRequestBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export const loginResponseBodySchema = z.object({
  access: tokenSchema,
  refresh: tokenSchema,
});

export type LoginRequestBody = z.infer<typeof loginRequestBodySchema>;
export type LoginResponseBody = z.infer<typeof loginResponseBodySchema>;
