import type z from "zod";

export function mapResponse<TSchema extends z.ZodType>(schema: TSchema, value: z.input<TSchema>) {
    return schema.parse(value);
}