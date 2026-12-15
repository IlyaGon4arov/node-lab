import z from "zod";
import { petitionIdParamSchema } from "./shared.constant.js";

export const createVoteRequestParamSchema = petitionIdParamSchema;

export type CreateVoteRequestParam = z.infer<typeof createVoteRequestParamSchema>;
