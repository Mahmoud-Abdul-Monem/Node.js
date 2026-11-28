import { Router } from "express";
import { and, asc, eq } from "drizzle-orm";
import { db } from "../db/index.ts";
import { flashCardsTable } from "../db/schema.ts";
import { NotFoundError, UnprocessableError } from "../lib/errors.ts";
import { toFlashcardDto } from "../lib/mappers.ts";
import { requireOwnedCollection } from "../lib/ownership.ts";
import {
    deleteUploadedFile,
    uploadFlashcardImages,
} from "../lib/upload.ts";
import { checkAuth } from "../middleware/checkAuth.ts";
import { validateBody } from "../middleware/validate.ts";
import {
    createFlashcardSchema,
    updateFlashcardSchema,
} from "../validation-schemas/flashcards.ts";

export const flashcardRoute = Router();

type UploadedCardFiles = {
    frontImage?: Express.Multer.File[];
    backImage?: Express.Multer.File[];
};

function parsePositiveId(rawId: string | string[] | undefined, label = "ID"): number {
    const value = Array.isArray(rawId) ? rawId[0] : rawId;
    const id = Number(value);
    if (!value || !Number.isInteger(id) || id <= 0) {
        throw new UnprocessableError(`Invalid ${label}`);
    }
    return id;
}

flashcardRoute.get("/:collectionId/cards", checkAuth, async (req, res, next) => {
    try {
        const userId = req.user!.userId;
        const collectionId = parsePositiveId(req.params.collectionId, "collection ID");

        await requireOwnedCollection(collectionId, userId);

        const rows = await db
            .select()
            .from(flashCardsTable)
            .where(eq(flashCardsTable.collection_id, collectionId))
            .orderBy(asc(flashCardsTable.id));

        const cards = rows.map(toFlashcardDto);
        res.status(200).json({ cards });
    } catch (err) {
        next(err);
    }
});

flashcardRoute.post(
    "/:collectionId/cards",
    checkAuth,
    uploadFlashcardImages,
    validateBody(createFlashcardSchema),
    async (req, res, next) => {
        const files = req.files as UploadedCardFiles | undefined;
        const frontFilename = files?.frontImage?.[0]?.filename ?? null;
        const backFilename = files?.backImage?.[0]?.filename ?? null;

        try {
            const userId = req.user!.userId;
            const collectionId = parsePositiveId(req.params.collectionId, "collection ID");

            await requireOwnedCollection(collectionId, userId);

            const [created] = await db
                .insert(flashCardsTable)
                .values({
                    collection_id: collectionId,
                    front_text: req.body.frontText,
                    back_text: req.body.backText,
                    front_image_path: frontFilename,
                    back_image_path: backFilename,
                })
                .returning();

            if (!created) {
                throw new Error("Failed to create flashcard");
            }

            res.status(201).json({ card: toFlashcardDto(created) });
        } catch (err) {
            await Promise.all([
                deleteUploadedFile(frontFilename),
                deleteUploadedFile(backFilename),
            ]);
            next(err);
        }
    }
);

flashcardRoute.patch(
    "/:collectionId/cards/:cardId",
    checkAuth,
    uploadFlashcardImages,
    validateBody(updateFlashcardSchema),
    async (req, res, next) => {
        const files = req.files as UploadedCardFiles | undefined;
        const newFrontFilename = files?.frontImage?.[0]?.filename ?? null;
        const newBackFilename = files?.backImage?.[0]?.filename ?? null;

        try {
            const userId = req.user!.userId;
            const collectionId = parsePositiveId(req.params.collectionId, "collection ID");
            const cardId = parsePositiveId(req.params.cardId, "card ID");

            await requireOwnedCollection(collectionId, userId);

            const { frontText, backText, removeFrontImage, removeBackImage } = req.body;

            const hasAnyUpdate =
                frontText !== undefined ||
                backText !== undefined ||
                removeFrontImage !== undefined ||
                removeBackImage !== undefined ||
                Boolean(newFrontFilename) ||
                Boolean(newBackFilename);

            if (!hasAnyUpdate) {
                throw new UnprocessableError("At least one field or image must be provided");
            }

            const [existingCard] = await db
                .select()
                .from(flashCardsTable)
                .where(
                    and(
                        eq(flashCardsTable.id, cardId),
                        eq(flashCardsTable.collection_id, collectionId)
                    )
                );

            if (!existingCard) {
                throw new NotFoundError("Flashcard not found");
            }

            let nextFrontImagePath = existingCard.front_image_path;
            let oldFrontToDelete: string | null = null;

            if (newFrontFilename) {
                oldFrontToDelete = existingCard.front_image_path;
                nextFrontImagePath = newFrontFilename;
            } else if (removeFrontImage) {
                oldFrontToDelete = existingCard.front_image_path;
                nextFrontImagePath = null;
            }

            let nextBackImagePath = existingCard.back_image_path;
            let oldBackToDelete: string | null = null;

            if (newBackFilename) {
                oldBackToDelete = existingCard.back_image_path;
                nextBackImagePath = newBackFilename;
            } else if (removeBackImage) {
                oldBackToDelete = existingCard.back_image_path;
                nextBackImagePath = null;
            }

            const [updatedCard] = await db
                .update(flashCardsTable)
                .set({
                    ...(frontText !== undefined ? { front_text: frontText } : {}),
                    ...(backText !== undefined ? { back_text: backText } : {}),
                    front_image_path: nextFrontImagePath,
                    back_image_path: nextBackImagePath,
                    updated_at: new Date(),
                })
                .where(
                    and(
                        eq(flashCardsTable.id, cardId),
                        eq(flashCardsTable.collection_id, collectionId)
                    )
                )
                .returning();

            if (!updatedCard) {
                throw new NotFoundError("Flashcard not found");
            }

            await Promise.all([
                deleteUploadedFile(oldFrontToDelete),
                deleteUploadedFile(oldBackToDelete),
            ]);

            res.status(200).json({ card: toFlashcardDto(updatedCard) });
        } catch (err) {
            await Promise.all([
                deleteUploadedFile(newFrontFilename),
                deleteUploadedFile(newBackFilename),
            ]);
            next(err);
        }
    }
);

flashcardRoute.delete(
    "/:collectionId/cards/:cardId",
    checkAuth,
    async (req, res, next) => {
        try {
            const userId = req.user!.userId;
            const collectionId = parsePositiveId(req.params.collectionId, "collection ID");
            const cardId = parsePositiveId(req.params.cardId, "card ID");

            await requireOwnedCollection(collectionId, userId);

            const [deletedCard] = await db
                .delete(flashCardsTable)
                .where(
                    and(
                        eq(flashCardsTable.id, cardId),
                        eq(flashCardsTable.collection_id, collectionId)
                    )
                )
                .returning();

            if (!deletedCard) {
                throw new NotFoundError("Flashcard not found");
            }

            await Promise.all([
                deleteUploadedFile(deletedCard.front_image_path),
                deleteUploadedFile(deletedCard.back_image_path),
            ]);

            res.status(200).json({ ok: true });
        } catch (err) {
            next(err);
        }
    }
);