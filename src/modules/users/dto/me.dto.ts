import z from "zod";

export const getMeResponseBodySchema = z.object({
  id: z.uuid(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  middleName: z.string().nullable(),
  email: z.email().toLowerCase().min(1),
});

export type GetMeResponseBody = z.infer<typeof getMeResponseBodySchema>;
