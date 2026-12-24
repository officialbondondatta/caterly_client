"use client"

import { useEffect, useRef } from "react"
import { toast } from "sonner"

// Shows one toast when a server-rendered page reports a payment result.
export function PaymentToast({
  tone,
  message,
}: {
  tone: "success" | "error" | "info"
  message: string
}) {
  const shown = useRef(false)
  useEffect(() => {
    if (shown.current) return
    shown.current = true
    if (tone === "success") toast.success(message)
    else if (tone === "error") toast.error(message)
    else toast.info(message)
  }, [tone, message])
  return null
}
