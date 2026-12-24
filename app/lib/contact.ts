export const CONTACT_TOPICS = [
  { value: "general", label: "General question" },
  { value: "booking", label: "Help with a booking" },
  { value: "partner", label: "Become a catering partner" },
  { value: "feedback", label: "Feedback about Caterly" },
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"]

export type ContactField = "name" | "email" | "phone" | "topic" | "message"

export type ContactState = {
  status: "idle" | "error" | "sent"
  message?: string
  errors?: Partial<Record<ContactField, string>>
  values?: Partial<Record<ContactField, string>>
}

export const isTopic = (value: string): value is ContactTopic =>
  CONTACT_TOPICS.some((t) => t.value === value)
