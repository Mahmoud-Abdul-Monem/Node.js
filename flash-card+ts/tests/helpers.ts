import request from "supertest";
import { randomUUID } from "node:crypto";
import { createApp } from "../src/app.ts";

export const app = createApp();

export interface TestUser {
  id: number;
  email: string;
  cookie: string;
}

export async function createUser(email: string, password = "password123"): Promise<TestUser> {
  const [local, domain] = email.split("@");
  const uniqueEmail = `${local}+${randomUUID()}@${domain}`;
  const response = await request(app)
    .post("/api/auth/register")
    .send({ email: uniqueEmail, password })
    .expect(201);

  const cookie = response.headers["set-cookie"]?.[0]?.split(";")[0];
  if (!cookie) throw new Error("Registration did not return an authentication cookie");

  return { id: response.body.user.id, email: response.body.user.email, cookie };
}
