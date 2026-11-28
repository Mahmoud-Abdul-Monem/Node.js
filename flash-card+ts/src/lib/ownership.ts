import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { collectionsTable, flashCardsTable } from "../db/schema.ts";
import { NotFoundError } from "./errors.ts";
import { toCollectionDto } from "./mappers.ts";

export async function requireOwnedCollection(collectionId: number, userId: number) {
    const [row] = await db
        .select({
            collection: collectionsTable,
            cardCount: sql<number>`cast(count(${flashCardsTable.id}) as int)`,
        })
        .from(collectionsTable)
        .leftJoin(
            flashCardsTable,
            eq(flashCardsTable.collection_id, collectionsTable.id)
        )
        .where(
            and(
                eq(collectionsTable.id, collectionId),
                eq(collectionsTable.user_id, userId)
            )
        )
        .groupBy(collectionsTable.id);

    if (!row) {
        throw new NotFoundError("Collection not found");
    }

    return toCollectionDto(row.collection, row.cardCount);
}