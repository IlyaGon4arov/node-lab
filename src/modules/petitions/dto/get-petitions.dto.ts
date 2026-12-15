import z from "zod";
import { paginatedResponseBodyFabric, paginatedSchema, petitionSchema } from "./shared.constant.js";

export const getPetitionsRequestQuery = paginatedSchema;

export const getPetitionsResponseBody = paginatedResponseBodyFabric(petitionSchema);

export type GetPetitionsRequestQuery = z.infer<typeof getPetitionsRequestQuery>;
export type GetPetitionsResponseBody = z.infer<typeof getPetitionsResponseBody>;
