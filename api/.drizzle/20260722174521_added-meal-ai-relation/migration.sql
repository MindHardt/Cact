CREATE TABLE "meal_ai_prompts" (
	"food_id" uuid,
	"prompt_id" uuid,
	CONSTRAINT "meal_ai_prompts_pkey" PRIMARY KEY("food_id","prompt_id")
);
--> statement-breakpoint
ALTER TABLE "meal_ai_prompts" ADD CONSTRAINT "meal_ai_prompts_food_id_meals_id_fkey" FOREIGN KEY ("food_id") REFERENCES "meals"("id");--> statement-breakpoint
ALTER TABLE "meal_ai_prompts" ADD CONSTRAINT "meal_ai_prompts_prompt_id_ai_prompts_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "ai_prompts"("id");