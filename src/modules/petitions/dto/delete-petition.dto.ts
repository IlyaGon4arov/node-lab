import z from "zod";
import { petitionIdParamSchema } from "./shared.constant.js";

export const deletePetitionRequestParamSchema = petitionIdParamSchema;

export type DeletePetitionRequestParam = z.infer<typeof deletePetitionRequestParamSchema>;
