import { zMeal, zMealWithPrompts } from "cact-shared/zMeal.js";
import { z } from "zod";
import type { Context } from "hono";
import type { HonoType } from "../../index.js";
import { db } from "../../data/db.js";
import { mealAiPrompts, meals } from "./meal-schema.js";
import { and, eq } from "drizzle-orm";
import { zPostMealJson } from "./post-meal.js";
import { mapResponse } from "../../infra/map-response.js";


export const zPatchMealParams = zMeal.pick({
    id: true
});

export const zPatchMealJson = zPostMealJson.partial();

export async function patchMealHandler({ c, params, json }: {
    c: Context<HonoType>,
    params: z.infer<typeof zPatchMealParams>,
    json: z.infer<typeof zPatchMealJson>
}) {

    const userId = c.get('user')!.id;

    const meal = await db.transaction(async tx => {
        const { aiPromptIds, ...fields } = json;

        if (Object.keys(fields).length > 0) {
            await tx
                .update(meals)
                .set(fields)
                .where(eq(meals.id, params.id));
        }
        if (aiPromptIds) {
            await tx.delete(mealAiPrompts).where(eq(mealAiPrompts.mealId, params.id));
            if (aiPromptIds.length > 0) {
                await tx.insert(mealAiPrompts).values(aiPromptIds.map(promptId => ({
                    promptId,
                    mealId: params.id
                })));
            }
        }

        const meal = await tx.query.meals.findFirst({
            with: {
                aiPrompts: true
            },
            where: {
                id: params.id,
                userId
            }
        });
        if (!meal) {
            tx.rollback();
        }
        return meal;
    })

    return meal ? c.json(mapResponse(zMealWithPrompts, meal)) : c.body(null, { status: 404 });
}