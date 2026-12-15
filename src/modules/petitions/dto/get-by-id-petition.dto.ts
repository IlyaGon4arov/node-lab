import z from "zod";
import { petitionIdParamSchema, petitionSchema } from "./shared.constant.js";

export const getPetitionByIdRequestParamSchema = petitionIdParamSchema;

export const getPetitionByIdResponseBodySchema = petitionSchema;

export type GetPetitionByIdRequestParam = z.infer<typeof getPetitionByIdRequestParamSchema>;
export type GetPetitionByIdResponseBody = z.infer<typeof getPetitionByIdResponseBodySchema>;
