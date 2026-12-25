"use server"

import { headers } from "next/headers"
import { ObjectId } from "mongodb"
import { notifyAdmins } from "@/app/lib/contact-messages"
import { connectMongoDB } from "@/app/lib/mongodb"
import {
  isTopic,
  type ContactField,
  type ContactState,
} from "@/app/lib/contact"
import { getSession } from "@/app/lib/session"

// Per server instance. Enough to stop one visitor from flooding the inbox.
const recent = new Map<string, number[]>()
const WINDOW = 10 * 60 * 1000
const LIMIT = 3

function limited(key: string) {
  const now = Date.now()
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW)
  if (hits.length >= LIMIT) return true
  recent.set(key, [...hits, now])
  return false
}

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const read = (key: ContactField) => String(formData.get(key) ?? "").trim()
  const values = {
    name: read("name"),
    email: read("email"),
    phone: read("phone"),
    topic: read("topic"),
    message: read("message"),
  }

  // Hidden field that people never see. Bots that fill it get a normal-looking reply.
  if (String(formData.get("company") ?? "")) return { status: "sent" }

  const errors: ContactState["errors"] = {}
  if (values.name.length < 2 || values.name.length > 100)
    errors.name = "Enter your name."
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ||
    values.email.length > 200
  )
    errors.email = "Enter a valid email address."
  if (values.phone && !/^\+?[0-9][0-9\s-]{6,18}$/.test(values.phone))
    errors.phone = "Enter a valid phone number, or leave it empty."
  if (!isTopic(values.topic)) errors.topic = "Choose a topic."
  if (values.message.length < 10)
    errors.message = "Write at least 10 characters."
  else if (values.message.length > 2000)
    errors.message = "Keep the message under 2000 characters."
  if (Object.keys(errors).length) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      errors,
      values,
    }
  }

  const requestHeaders = await headers()
  const session = await getSession()
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  if (limited(session?.user.id ?? ip)) {
    return {
      status: "error",
      message:
        "You've sent a few messages already. Try again in a few minutes.",
      values,
    }
  }

  try {
    const db = await connectMongoDB()
    await db.collection("contactMessages").insertOne({
      ...values,
      phone: values.phone || null,
      userId:
        session && ObjectId.isValid(session.user.id)
          ? new ObjectId(session.user.id)
          : null,
      status: "new",
      createdAt: new Date(),
    })
  } catch {
    return {
      status: "error",
      message:
        "Your message couldn't be sent. Try again, or email us directly.",
      values,
    }
  }

  try {
    const partner = values.topic === "partner"
    await notifyAdmins({
      title: partner ? "New catering partner request" : "New contact message",
      message: `${values.name} wrote: "${values.message.slice(0, 120)}${values.message.length > 120 ? "…" : ""}"`,
      link: partner
        ? "/dashboard/admin/messages?topic=partner"
        : "/dashboard/admin/messages",
    })
  } catch {
    // The message is saved; a missed notification still shows on the Messages page.
  }

  return { status: "sent" }
}
