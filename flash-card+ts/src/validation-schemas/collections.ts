import z from "zod";


export const collectionSchema = z.object({ title: z.string().trim().min(1).max(100) })