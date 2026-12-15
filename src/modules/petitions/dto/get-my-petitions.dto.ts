import z from "zod";
import { paginatedResponseBodyFabric, paginatedSchema, petitionSchema } from "./shared.constant.js";

export const getMyPetitionsRequestQuery = paginatedSchema;
export const getMyPetitionsResponseBody = paginatedResponseBodyFabric(petitionSchema);

export type GetMyPetitionsRequestQuery = z.infer<typeof getMyPetitionsRequestQuery>;
export type GetMyPetitionsResponseBody = z.infer<typeof getMyPetitionsResponseBody>;
