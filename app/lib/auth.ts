import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { profileError, passwordMin, passwordMax } from "./profile"

const client = new MongoClient(process.env.MONGODB_URI!)
export const db = client.db(process.env.MONGODB_DB || "database")

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "Customer",
        input: false,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/sign-up/email" &&
        typeof ctx.body?.password === "string" &&
        !ctx.body.password.trim()
      ) {
        throw new APIError("BAD_REQUEST", {
          message: "Enter a password containing more than spaces.",
        })
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        async before(user) {
          const message = profileError(user.name, user.image)
          if (message) throw new APIError("BAD_REQUEST", { message })
          return { data: { ...user, name: user.name.trim(), role: "Customer" } }
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: passwordMin,
    maxPasswordLength: passwordMax,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
})
