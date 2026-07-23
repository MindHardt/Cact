import {index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";
import { users } from "../../data/schemas/auth-schema.js";
import {defineRelations, sql, type SQL } from "drizzle-orm";
import {uploads} from "../uploads/upload-schema.js";
import type {FoodUnit} from "cact-shared/zFood.js";
import type { NutritionalFacts } from "cact-shared/zNutritionalFacts.js";


export const foods = pgTable('foods', {
    id: uuid('id').primaryKey().$default(() => uuidv7()),
    name: text('name').notNull(),
    description: text('description'),
    facts: jsonb('facts').$type<NutritionalFacts>().notNull(),
    authorId: uuid('author_id').references(() => users.id, { onDelete: "set null" }),
    tags: text('tags')
        .notNull()
        .generatedAlwaysAs((): SQL =>
            // lang=postgresql
            sql`UPPER(${foods.name} || ' ' || COALESCE(${foods.description}, ''))`),
    units: jsonb('units').$type<FoodUnit[]>().notNull(),
    imageId: uuid('image_id').references(() => uploads.id),
    barcode: text('barcode'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date())
}, table => [
    index('foods_tags_idx').on(table.tags),
    index('foods_barcode_idx').on(table.barcode)
]);

export const foodRelations = defineRelations({ foods, users }, r => ({
    foods: {
        users: r.one.users({
            from: r.foods.authorId,
            to: r.users.id,
            optional: true
        })
    },
    users: {
        foods: r.many.foods()
    }
}))