import type { z } from "zod";
import type { buyItemSchema, gameSchema, solveMessageSchema } from "../schemas/endpoints.js";

export type GameParams = z.infer<typeof gameSchema.params>;
export type SolveMessageParams = z.infer<typeof solveMessageSchema.params>;
export type BuyItemParams = z.infer<typeof buyItemSchema.params>;
