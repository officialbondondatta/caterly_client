import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { jwt } from "better-auth/plugins"
import { ObjectId } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { connectMongoDB, dbName, mongoClient } from "./mongodb"
import { profileError, passwordMin, passwordMax } from "./profile"

const db = mongoClient.db(dbName)

const appUrl = process.env.BETTER_AUTH_URL!

export const auth = betterAuth({
  baseURL: appUrl,
  database: mongodbAdapter(db, { client: mongoClient }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "Customer",
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Runs before every auth endpoint, including auth.api.getSession() on the server.
      await connectMongoDB()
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
          // Never trust a role from the request. Managers and admins are promoted by an admin.
          return {
            data: {
              ...user,
              name: user.name.trim(),
              role: "Customer",
              isActive: true,
            },
          }
        },
      },
    },
    session: {
      create: {
        async before(session) {
          const userId = String(session.userId)
          if (!ObjectId.isValid(userId)) return
          const owner = await db
            .collection("user")
            .findOne(
              { _id: new ObjectId(userId) },
              { projection: { isActive: 1 } }
            )
          if (owner?.isActive === false) {
            throw new APIError("FORBIDDEN", {
              message: "This account has been deactivated. Contact support.",
            })
          }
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
  plugins: [
    // Issues short-lived JWTs for the Express API, which checks them against /api/auth/jwks.
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: (user as { role?: string }).role ?? "Customer",
        }),
      },
    }),
  ],
})

export type Session = typeof auth.$Infer.Session
