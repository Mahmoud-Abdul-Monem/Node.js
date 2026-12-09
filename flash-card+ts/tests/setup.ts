import { afterAll, beforeAll } from "vitest";
import { Pool } from "pg";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const projectDatabaseUrl = process.env.DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error("Set TEST_DATABASE_URL to a dedicated PostgreSQL test database before running integration tests.");
}
if (projectDatabaseUrl && testDatabaseUrl === projectDatabaseUrl) {
  throw new Error("TEST_DATABASE_URL must be separate from DATABASE_URL.");
}

const databaseName = decodeURIComponent(new URL(testDatabaseUrl).pathname.slice(1));
if (!/(^|[_-])test($|[_-])/i.test(databaseName)) {
  throw new Error("The TEST_DATABASE_URL database name must include 'test'.");
}

// App modules load after setupFiles, so the application pool uses this test-only database.
process.env.DATABASE_URL = testDatabaseUrl;
process.env.NODE_ENV = "test";

const pool = new Pool({ connectionString: testDatabaseUrl });

beforeAll(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id serial PRIMARY KEY,
      email varchar(255) NOT NULL UNIQUE,
      password_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS collections (
      id serial PRIMARY KEY,
      user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title varchar(255) NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS flashcards (
      id serial PRIMARY KEY,
      collection_id integer NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
      front_text text NOT NULL,
      front_image_path text,
      back_text text NOT NULL,
      back_image_path text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);
});

afterAll(async () => {
  await pool.end();
});
