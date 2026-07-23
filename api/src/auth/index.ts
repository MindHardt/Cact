import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import {betterAuth, type BetterAuthOptions} from "better-auth";
import {db} from "../data/db.js";
import {openAPI} from "better-auth/plugins";
import {uuidv7} from "uuidv7";
import {z} from "zod";
import {ALLOWED_ORIGINS} from "../infra/origins.js";
import { users, sessions, accounts, verifications } from "../data/schemas/auth-schema.js";

const oauthConfig = z.union([
    z.object({
        GITHUB_CLIENT_ID: z.string().nonempty(),
        GITHUB_CLIENT_SECRET: z.string().nonempty()
    }),
    z.object({})
]).parse(process.env);


export const auth = betterAuth(({
    trustedOrigins: ALLOWED_ORIGINS,
    database: drizzleAdapter(db, {
        provider: 'pg',
        usePlural: true,
        schema: { users, sessions, accounts, verifications }
    }),
    socialProviders: {
        github: ('GITHUB_CLIENT_ID' in oauthConfig ? {
            clientId: oauthConfig.GITHUB_CLIENT_ID,
            clientSecret: oauthConfig.GITHUB_CLIENT_SECRET
        } : undefined)
    },
    advanced: {
        database: {
            generateId: () => uuidv7(),
        }
    },
    session: {
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60 // 5 minutes
        }
    },
    plugins: [
        openAPI()
    ]
} satisfies BetterAuthOptions) as BetterAuthOptions);