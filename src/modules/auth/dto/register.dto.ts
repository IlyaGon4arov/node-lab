import z from "zod";
import { emailSchema } from "./shared.constant.js";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,64}$/; // min 8 symbols, with 1 lowercase letter, 1 uppercase letter, 1 digit and 1 special symbol

const passwordSchema = z.string().regex(PASSWORD_REGEX);
const nameSchema = z.string().trim().toLowerCase().min(1).max(25);

export const registerRequestBodySchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  middleName: nameSchema.optional(),
});

export type RegisterRequestBody = z.infer<typeof registerRequestBodySchema>;
