import { index, jsonb, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";
import { type FoodPortion } from "cact-shared/zMeal.js";
import { users } from "../../data/schemas/auth-schema.js";
import type { NutritionalAndEnergyFacts } from "cact-shared/zNutritionalFacts.js";
import { defineRelations } from "drizzle-orm/relations";
import { aiPrompts } from "../ai-prompts/ai-prompt-schema.js";

export const meals = pgTable('meals', {
    id: uuid('id').primaryKey().$default(() => uuidv7()),
    name: text('name'),
    note: text('note'),
    mealTime: timestamp('meal_time').notNull(),
    portions: jsonb('portions').notNull().$type<FoodPortion[]>(),
    nutrition: jsonb('nutrition').notNull().$type<NutritionalAndEnergyFacts>(),
    userId: uuid('user_id').notNull().references(() => users.id)
}, table => [
    index('meal_time_user_idx').on(table.userId, table.mealTime)
]);

export const mealAiPrompts = pgTable('meal_ai_prompts', {
    mealId: uuid('food_id').notNull().references(() => meals.id),
    promptId: uuid('prompt_id').notNull().references(() => aiPrompts.id)
}, table => [
    primaryKey({ columns: [table.mealId, table.promptId] })
]);

export const mealRelations = defineRelations({ meals, aiPrompts, mealAiPrompts, users }, r => ({
    meals: { 
        users: r.one.users({
            from: r.meals.userId,
            to: r.users.id
        }),
        aiPrompts: r.many.aiPrompts({
            from: r.meals.id.through(r.mealAiPrompts.mealId),
            to: r.aiPrompts.id.through(r.mealAiPrompts.promptId)
        })
    },
    aiPrompts: {
        foods: r.many.meals()
    },
    users: {
        meals: r.many.meals()
    }
}));