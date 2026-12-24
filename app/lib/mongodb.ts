import "server-only"
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI
if (!uri) throw new Error("MONGODB_URI is not configured")

const mongoGlobal = globalThis as typeof globalThis & {
  caterlyMongoClient?: MongoClient
}

// One client per server instance, reused across requests and dev reloads.
export const mongoClient =
  mongoGlobal.caterlyMongoClient ?? new MongoClient(uri)
mongoGlobal.caterlyMongoClient = mongoClient

export const dbName = process.env.MONGODB_DB || "caterly"

// If a connection attempt fails (a slow cold start on Vercel), the driver keeps the closed
// topology and later queries fail with "Topology is closed". connect() opens a new one in
// that case and returns at once when already connected. Never close this shared client.
export async function connectMongoDB() {
  await mongoClient.connect()
  return mongoClient.db(dbName)
}
