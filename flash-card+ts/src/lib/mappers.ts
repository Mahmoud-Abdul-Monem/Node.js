import type { collectionsTable } from "../db/schema.ts";

type CollectionRow = typeof collectionsTable.$inferSelect;

export function toCollectionDto(row: CollectionRow, cardCount = 0) {
    return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        cardCount: Number(cardCount),
        createdAt: row.created_at,
    };
}

import type { flashCardsTable } from "../db/schema.ts";

type FlashcardRow = typeof flashCardsTable.$inferSelect;

export function toFlashcardDto(card: FlashcardRow) {
    return {
        id: card.id,
        collectionId: card.collection_id,
        frontText: card.front_text,
        frontImageUrl: card.front_image_path
            ? `/uploads/${card.front_image_path}`
            : null,
        backText: card.back_text,
        backImageUrl: card.back_image_path
            ? `/uploads/${card.back_image_path}`
            : null,
        createdAt: card.created_at,
        updatedAt: card.updated_at,
    };
}