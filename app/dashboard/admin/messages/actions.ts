"use server"

import { revalidatePath } from "next/cache"
import {
  setMessageStatus,
  type MessageStatus,
} from "@/app/lib/contact-messages"
import { getSession } from "@/app/lib/session"

export async function updateMessageStatus(id: string, status: MessageStatus) {
  const session = await getSession()
  if (session?.user.role !== "Admin") {
    return { ok: false, message: "Only admins can update messages." }
  }
  if (status !== "new" && status !== "handled") {
    return { ok: false, message: "Choose a valid status." }
  }
  const updated = await setMessageStatus(id, status)
  if (!updated) return { ok: false, message: "Message not found." }
  revalidatePath("/dashboard/admin/messages")
  return {
    ok: true,
    message: status === "handled" ? "Marked as handled." : "Marked as new.",
  }
}
