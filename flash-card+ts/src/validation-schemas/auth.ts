import z from "zod";



export const registerSchema = z.object({
    email: z.email().toLowerCase().trim(),
    password: z.string().min(6).max(128)
})

export const loginSchema = z.object({
    email: z.email().toLowerCase().trim(),
    password: z.string().min(6).max(128)
})
