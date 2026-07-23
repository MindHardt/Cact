import {z} from "zod";
import {zFood, zUnit} from "./zFood.js";
import {zDatetime, zUserId} from "./extras.js";
import { zNutritionalAndEnergyFacts } from "./zNutritionalFacts.js";
import { zAiPrompt } from "./zAiPrompt.js";

export const zFoodPortion = z.object({
    food: zFood,
    unit: zUnit,
    count: z.number().positive()
});

export type FoodPortion = z.infer<typeof zFoodPortion>;

export const zMealId = z.uuid().brand<'MealId'>();
export const zMeal = z.object({
    id: zMealId,
    mealTime: zDatetime,
    name: z.string().nullable(),
    note: z.string().nullable(),
    portions: z.array(zFoodPortion),
    nutrition: zNutritionalAndEnergyFacts,
    userId: zUserId
});
export const zMealWithPrompts = zMeal.extend({
    aiPrompts: z.array(zAiPrompt)
})

export type Meal = z.infer<typeof zMeal>;
export type MealWithPrompts = z.infer<typeof zMealWithPrompts>;