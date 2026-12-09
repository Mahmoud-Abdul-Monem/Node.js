import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, createUser } from "./helpers.ts";

describe("POST /api/auth/login", () => {
  it("logs in with valid credentials and omits the password hash", async () => {
    const registered = await createUser("auth-login@example.com");

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: registered.email, password: "password123" })
      .expect(200);

    expect(response.body.user).toMatchObject({ id: registered.id, email: registered.email });
    expect(response.body.user).not.toHaveProperty("passwordHash");
    expect(response.body.user).not.toHaveProperty("password_hash");
    expect(response.headers["set-cookie"]?.[0]).toContain("flashcards_token=");
  });

  it("rejects an incorrect password without setting an auth cookie", async () => {
    const user = await createUser("auth-wrong-password@example.com");

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "wrong-password" })
      .expect(401);

    expect(response.body).toEqual({ error: "Invalid email or password" });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects an email that is not registered", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "not-registered@example.com", password: "password123" })
      .expect(401);

    expect(response.body).toEqual({ error: "Invalid email or password" });
  });

  it("rejects an invalid request body", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "not-an-email", password: "" })
      .expect(422);

    expect(response.body.error).toBe("Invalid request body");
  });
});
