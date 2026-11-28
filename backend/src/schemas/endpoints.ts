import { z } from "zod";

const pathParam = z.string().regex(/^[a-zA-Z0-9]+$/, {
    error: "Must contain only Latin letters and digits",
});

export const gameSchema = {
    params: z.object({ gameId: pathParam }),
};

export const solveMessageSchema = {
    params: z.object({ gameId: pathParam, adId: pathParam }),
};

export const buyItemSchema = {
    params: z.object({ gameId: pathParam, itemId: pathParam }),
};
