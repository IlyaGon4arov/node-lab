import z from "zod";

export const createPetitionRequestBodySchema = z.object({
  title: z.string().min(1).max(30),
  description: z.string().min(1).max(5000),
});

export const createPetitionResponseBodySchema = z.object({
  id: z.uuidv7(),
});

export type CreatePetitionRequestBody = z.infer<typeof createPetitionRequestBodySchema>;
export type CreatePetitionResponseBody = z.infer<typeof createPetitionResponseBodySchema>;
