import { defineConfig } from 'drizzle-kit';

import { safeEnv } from "./src/lib/env"

export default defineConfig({
    out: './drizzle',
    schema: './src/db/schema.ts',
    dialect: 'postgresql',
    dbCredentials: {
        url: safeEnv.DATABASE_URL,
    },
});