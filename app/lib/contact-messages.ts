import "server-only"
import { ObjectId, type Filter } from "mongodb"
import type { ContactTopic } from "@/app/lib/contact"
import { connectMongoDB } from "@/app/lib/mongodb"
import type { Role } from "@/app/lib/roles"

export type MessageStatus = "new" | "handled"

type MessageDoc = {
  _id: ObjectId
  name: string
  email: string
  phone: string | null
  topic: ContactTopic
  message: string
  userId: ObjectId | null
  status: MessageStatus
  createdAt: Date
  handledAt?: Date
}

export type ContactMessage = {
  _id: string
  name: string
  email: string
  phone: string | null
  topic: ContactTopic
  message: string
  status: MessageStatus
  createdAt: string
  // The Caterly account behind the message: the sender's own login, or one registered with the same email.
  account: { _id: string; name: string; email: string; role: Role } | null
}

export const MESSAGE_PAGE_SIZE = 10

export async function listMessages(query: {
  status?: MessageStatus
  topic?: ContactTopic
  page: number
}) {
  const db = await connectMongoDB()
  const messages = db.collection<MessageDoc>("contactMessages")
  const filter: Filter<MessageDoc> = {}
  if (query.status) filter.status = query.status
  if (query.topic) filter.topic = query.topic

  const [docs, total, newCounts] = await Promise.all([
    messages
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * MESSAGE_PAGE_SIZE)
      .limit(MESSAGE_PAGE_SIZE)
      .toArray(),
    messages.countDocuments(filter),
    messages
      .aggregate<{ _id: ContactTopic; count: number }>([
        { $match: { status: "new" } },
        { $group: { _id: "$topic", count: { $sum: 1 } } },
      ])
      .toArray(),
  ])

  const users = db.collection("user")
  const accounts = await users
    .find(
      {
        $or: [
          { _id: { $in: docs.flatMap((d) => (d.userId ? [d.userId] : [])) } },
          { email: { $in: docs.map((d) => d.email.toLowerCase()) } },
        ],
      },
      { projection: { name: 1, email: 1, role: 1 } }
    )
    .toArray()

  const items: ContactMessage[] = docs.map((d) => {
    const account =
      accounts.find((a) => d.userId && a._id.equals(d.userId)) ??
      accounts.find((a) => a.email === d.email.toLowerCase())
    return {
      _id: d._id.toHexString(),
      name: d.name,
      email: d.email,
      phone: d.phone,
      topic: d.topic,
      message: d.message,
      status: d.status,
      createdAt: d.createdAt.toISOString(),
      account: account
        ? {
            _id: account._id.toHexString(),
            name: account.name,
            email: account.email,
            role: account.role,
          }
        : null,
    }
  })

  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / MESSAGE_PAGE_SIZE)),
    newByTopic: Object.fromEntries(newCounts.map((c) => [c._id, c.count])),
  }
}

export async function setMessageStatus(id: string, status: MessageStatus) {
  if (!ObjectId.isValid(id)) return false
  const db = await connectMongoDB()
  const result = await db
    .collection<MessageDoc>("contactMessages")
    .updateOne(
      { _id: new ObjectId(id) },
      status === "handled"
        ? { $set: { status, handledAt: new Date() } }
        : { $set: { status }, $unset: { handledAt: "" } }
    )
  return result.matchedCount === 1
}

// Lands in the admins' notification bell, which the API serves from the same collection.
export async function notifyAdmins(input: {
  title: string
  message: string
  link: string
}) {
  const db = await connectMongoDB()
  const admins = await db
    .collection("user")
    .find(
      { role: "Admin", isActive: { $ne: false } },
      { projection: { _id: 1 } }
    )
    .toArray()
  if (!admins.length) return
  const now = new Date()
  await db.collection("notifications").insertMany(
    admins.map((a) => ({
      userId: a._id,
      type: "account",
      ...input,
      read: false,
      createdAt: now,
    }))
  )
}
