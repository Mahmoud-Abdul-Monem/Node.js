import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, createUser } from "./helpers.ts";

describe("collection access and ownership", () => {
  it("shows each user only their own collections", async () => {
    const userA = await createUser("collections-a@example.com");
    const userB = await createUser("collections-b@example.com");
    const createdA = await request(app)
      .post("/api/collections").set("Cookie", userA.cookie).send({ title: "A collection" }).expect(201);
    const createdB = await request(app)
      .post("/api/collections").set("Cookie", userB.cookie).send({ title: "B collection" }).expect(201);

    const responseA = await request(app).get("/api/collections").set("Cookie", userA.cookie).expect(200);
    const responseB = await request(app).get("/api/collections").set("Cookie", userB.cookie).expect(200);

    expect(responseA.body.collections).toEqual([expect.objectContaining({
      id: createdA.body.collection.id, userId: userA.id, title: "A collection", cardCount: 0,
    })]);
    expect(responseB.body.collections).toEqual([expect.objectContaining({
      id: createdB.body.collection.id, userId: userB.id, title: "B collection", cardCount: 0,
    })]);
  });

  it("requires authentication to create a collection", async () => {
    const response = await request(app)
      .post("/api/collections")
      .send({ title: "Private collection" })
      .expect(401);

    expect(response.body).toEqual({ error: "Authentication required" });
  });

  it("creates a collection for the authenticated user", async () => {
    const user = await createUser("collections-create@example.com");

    const response = await request(app)
      .post("/api/collections")
      .set("Cookie", user.cookie)
      .send({ title: "Organic Chemistry" })
      .expect(201);

    expect(response.body.collection).toMatchObject({
      userId: user.id,
      title: "Organic Chemistry",
      cardCount: 0,
    });
    expect(response.body.collection.id).toEqual(expect.any(Number));
  });

  it("blocks another user from deleting a collection", async () => {
    const owner = await createUser("collections-owner@example.com");
    const otherUser = await createUser("collections-other@example.com");
    const created = await request(app)
      .post("/api/collections").set("Cookie", owner.cookie).send({ title: "Keep this" }).expect(201);
    const id = created.body.collection.id;

    const response = await request(app)
      .delete(`/api/collections/${id}`)
      .set("Cookie", otherUser.cookie)
      .expect(404);

    expect(response.body).toEqual({ error: "Collection not found" });
    await request(app).get(`/api/collections/${id}`).set("Cookie", owner.cookie).expect(200);
  });

  it("deletes a collection owned by the authenticated user", async () => {
    const owner = await createUser("collections-delete@example.com");
    const created = await request(app)
      .post("/api/collections").set("Cookie", owner.cookie).send({ title: "Remove this" }).expect(201);
    const id = created.body.collection.id;

    const deleted = await request(app)
      .delete(`/api/collections/${id}`)
      .set("Cookie", owner.cookie)
      .expect(200);

    expect(deleted.body).toEqual({ ok: true });
    await request(app).get(`/api/collections/${id}`).set("Cookie", owner.cookie).expect(404);
    const list = await request(app).get("/api/collections").set("Cookie", owner.cookie).expect(200);
    expect(list.body.collections).not.toContainEqual(expect.objectContaining({ id }));
  });
});
