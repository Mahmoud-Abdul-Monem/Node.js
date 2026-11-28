import { defineRelations } from "drizzle-orm"
import { serial, varchar, timestamp, integer, pgTable, text } from "drizzle-orm/pg-core"


export const usersTable = pgTable("users", {
    id: serial().primaryKey(),
    email: varchar({ length: 255 }).notNull().unique(),
    password_hash: text().notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
})


export const collectionsTable = pgTable("collections", {
    id: serial().primaryKey(),
    user_id: integer().notNull().references(() => usersTable.id, { onDelete: "cascade" }),
    title: varchar({ length: 255 }).notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
})

export const flashCardsTable = pgTable("flashcards", {
    id: serial().primaryKey(),
    collection_id: integer().notNull().references(() => collectionsTable.id, { onDelete: "cascade" }),
    front_text: text().notNull(),
    front_image_path: text(),
    back_text: text().notNull(),
    back_image_path: text(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

export const schemaRelations = defineRelations(
    { collectionsTable, flashCardsTable, usersTable },
    (r) => ({
        usersTable: {
            collections: r.many.collectionsTable({
                from: r.usersTable.id,
                to: r.collectionsTable.user_id,
            }),
        },
        collectionsTable: {
            user: r.one.usersTable({
                from: r.collectionsTable.user_id,
                to: r.usersTable.id,
            }),
            flashCards: r.many.flashCardsTable({
                from: r.collectionsTable.id,
                to: r.flashCardsTable.collection_id,
            }),
        },
        flashCardsTable: {
            collection: r.one.collectionsTable({
                from: r.flashCardsTable.collection_id,
                to: r.collectionsTable.id,
            }),
        },
    })
);