import z from "zod";

export const tokenSchema = z.object({
  token: z.jwt(),
  expiresAt: z.iso.datetime(),
});

export const emailSchema = z.email().trim().toLowerCase().min(1);
