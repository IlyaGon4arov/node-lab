import z from "zod";

export const petitionSchema = z.object({
  id: z.uuidv7(),
  title: z.string(),
  description: z.string(),
  author: z.object({
    id: z.uuidv7(),
    firstName: z.string(),
    lastName: z.string(),
    middleName: z.string().nullable(),
  }),
  votes: z.number().nonnegative().int(),
  voted: z.boolean().nullable(),
  createdAt: z.iso.datetime(),
});

export const paginatedSchema = z.object({
  cursor: z.uuidv7().optional(),
  limit: z.coerce.number().int().positive().min(1).max(50),
});

export const petitionIdParamSchema = z.object({
  petitionId: z.uuidv7(),
});

export function paginatedResponseBodyFabric<T extends z.ZodType>(item: T) {
  return z.object({
    data: z.array(item),
    meta: z.object({
      cursor: z.uuidv7().nullable(),
    }),
  });
}
