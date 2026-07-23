import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import {z} from "zod";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as path from "node:path";
import { relations } from './schemas/relations.js';

export const { DATABASE_URL, DATABASE_MIGRATIONS_FOLDER } = z.object({
    DATABASE_URL: z.string().nonempty(),
    DATABASE_MIGRATIONS_FOLDER: z.string().optional().default(() => path.join(process.cwd(), '.drizzle'))
}).parse(process.env);

export const db = drizzle(DATABASE_URL, {
    logger: true,
    relations
});

export async function autoMigrate() {
    await migrate(db, { migrationsFolder: DATABASE_MIGRATIONS_FOLDER })
}