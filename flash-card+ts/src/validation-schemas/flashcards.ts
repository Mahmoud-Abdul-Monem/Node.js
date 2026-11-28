import z from "zod";


export const createFlashcardSchema = z.object({
    frontText: z.string().trim().min(1, "Front text is required").max(2000),
    backText: z.string().trim().min(1, "Back text is required").max(2000),
});



const booleanField = z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((val) => (val === "true" ? true : val === "false" ? false : val));

export const updateFlashcardSchema = z.object({
    frontText: z.string().trim().min(1).max(2000).optional(),
    backText: z.string().trim().min(1).max(2000).optional(),
    removeFrontImage: booleanField,
    removeBackImage: booleanField,
});