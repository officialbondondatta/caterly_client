"use client"

import { Toaster as Sonner } from "sonner"
import { useTheme } from "next-themes"

/** App-wide toast host. Call `toast.success(...)` / `toast.error(...)` from "sonner". */
export function Toaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border-border !bg-card !text-card-foreground !shadow-lg !shadow-espresso/10 !font-sans",
          description: "!text-muted-foreground",
        },
      }}
    />
  )
}
