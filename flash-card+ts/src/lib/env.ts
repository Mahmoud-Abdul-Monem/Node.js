import { z, treeifyError } from 'zod';
process.loadEnvFile();
const envSchema = z.object({
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    PORT: z.coerce.number().int().positive().default(3000),
    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
    NODE_ENV: z
        .enum(['development', 'production', 'test'])
        .default('development'),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
    const parsed = envSchema.safeParse(process.env)

    if (!parsed.success) {
        console.error(treeifyError(parsed.error));
        throw new Error("missing env vars");
    }

    return parsed.data;
}

export const safeEnv = loadEnv();