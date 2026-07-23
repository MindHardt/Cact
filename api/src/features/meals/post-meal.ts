import { zMeal, zMealWithPrompts } from "cact-shared/zMeal.js";
import type { Context } from "hono";
import type { HonoType } from "../../index.js";
import { z } from "zod";
import { db } from "../../data/db.js";
import { mealAiPrompts, meals } from "./meal-schema.js";
import { zAiPrompt } from "cact-shared/zAiPrompt.js";
import { mapResponse } from "../../infra/map-response.js";

export const zPostMealJson = zMeal.pick({
    name: true,
    mealTime: true,
    note: true,
    portions: true,
    nutrition: true
}).extend({
    aiPromptIds: z.array(zAiPrompt.shape.id)
});

export async function postMealHandler({ c, json }: {
    c: Context<HonoType>,
    json: z.infer<typeof zPostMealJson>
}) {

    const userId = c.get('user')!.id;
    const meal = await db.transaction(async tx => {
        const [meal] = await tx
            .insert(meals)
            .values({
                ...json,
                userId
            })
            .returning();
        await tx.insert(mealAiPrompts).values(json.aiPromptIds.map(promptId => ({
            promptId,
            mealId: meal.id
        })));
        const aiPrompts = await tx.query.aiPrompts.findMany({
            where: {
                id: {
                    in: json.aiPromptIds
                }
            }
        });
        return {
            ...meal,
            aiPrompts
        }
    });

    return c.json(mapResponse(zMealWithPrompts, meal));
}