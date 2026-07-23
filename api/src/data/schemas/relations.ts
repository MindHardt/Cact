import { relations as authRelations } from "./auth-schema.js";
import { foodRelations } from "../../features/foods/food-schema.js";
import { uploadRelations } from "../../features/uploads/upload-schema.js";
import { mealRelations } from "../../features/meals/meal-schema.js";
import { aiPromptRelations } from "../../features/ai-prompts/ai-prompt-schema.js";
import { targetRelations } from "../../features/targets/target-schema.js";

export const relations = { 
    ...authRelations, 
    ...foodRelations, 
    ...uploadRelations, 
    ...mealRelations, 
    ...aiPromptRelations, 
    ...targetRelations 
};

