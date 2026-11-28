import { Router } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { collectionsTable, flashCardsTable } from "../db/schema.ts";
import { NotFoundError, UnprocessableError } from "../lib/errors.ts";
import { toCollectionDto } from "../lib/mappers.ts";
import { requireOwnedCollection } from "../lib/ownership.ts";
import { deleteUploadedFile } from "../lib/upload.ts";
import { checkAuth } from "../middleware/checkAuth.ts";
import { validateBody } from "../middleware/validate.ts";
import { collectionSchema } from "../validation-schemas/collections.ts";

export const collectionRoute = Router();

function parsePositiveId(rawId: string | string[] | undefined, label = "ID"): number {
    const value = Array.isArray(rawId) ? rawId[0] : rawId;
    const id = Number(value);
    if (!value || !Number.isInteger(id) || id <= 0) {
        throw new UnprocessableError(`Invalid ${label}`);
    }
    return id;
}

collectionRoute.get("/", checkAuth, async (req, res, next) => {
    try {
        const userId = req.user!.userId;

        const rows = await db
            .select({
                collection: collectionsTable,
                cardCount: sql<number>`cast(count(${flashCardsTable.id}) as int)`,
            })
            .from(collectionsTable)
            .leftJoin(
                flashCardsTable,
                eq(flashCardsTable.collection_id, collectionsTable.id)
            )
            .where(eq(collectionsTable.user_id, userId))
            .groupBy(collectionsTable.id)
            .orderBy(desc(collectionsTable.created_at));

        const collections = rows.map((r) => toCollectionDto(r.collection, r.cardCount));
        res.status(200).json({ collections });
    } catch (err) {
        next(err);
    }
});

collectionRoute.get("/:collectionId", checkAuth, async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const collectionId = parsePositiveId(req.params.collectionId);
        const collection = await requireOwnedCollection(collectionId, userId);

        res.status(200).json({ collection });
    } catch (err) {
        next(err);
    }
});

collectionRoute.post("/", checkAuth, validateBody(collectionSchema), async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const [created] = await db
            .insert(collectionsTable)
            .values({ title: req.body.title, user_id: userId })
            .returning();

        if (!created) {
            throw new Error("Failed to create collection");
        }

        const collection = toCollectionDto(created, 0);
        res.status(201).json({ collection });
    } catch (err) {
        next(err);
    }
});

collectionRoute.patch("/:collectionId", checkAuth, validateBody(collectionSchema), async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const collectionId = parsePositiveId(req.params.collectionId!);

        const owned = await requireOwnedCollection(collectionId, userId);

        const [updated] = await db
            .update(collectionsTable)
            .set({ title: req.body.title })
            .where(
                and(
                    eq(collectionsTable.id, collectionId),
                    eq(collectionsTable.user_id, userId)
                )
            )
            .returning();

        if (!updated) {
            throw new NotFoundError("Collection not found");
        }

        const collection = toCollectionDto(updated, owned.cardCount);
        res.status(200).json({ collection });
    } catch (err) {
        next(err);
    }
});

collectionRoute.delete("/:collectionId", checkAuth, async (req, res, next) => {
    try {
        const userId = req.user!.userId;

        const collectionId = parsePositiveId(req.params.collectionId);

        await requireOwnedCollection(collectionId, userId);

        const cards = await db
            .select({
                front_image_path: flashCardsTable.front_image_path,
                back_image_path: flashCardsTable.back_image_path,
            })
            .from(flashCardsTable)
            .where(eq(flashCardsTable.collection_id, collectionId));

        await db
            .delete(collectionsTable)
            .where(
                and(
                    eq(collectionsTable.id, collectionId),
                    eq(collectionsTable.user_id, userId)
                )
            );

        const imagePaths = cards.flatMap((c) => [c.front_image_path, c.back_image_path]);
        await Promise.all(imagePaths.map((p) => deleteUploadedFile(p)));

        res.status(200).json({ ok: true });
    } catch (err) {
        next(err);
    }
});