"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { Eye, EyeOff, CookingPot } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/app/lib/auth-client"
import { Button } from "@/components/ui/button"
import { PhotoPicker } from "@/components/ui/photo-picker"
import { api } from "@/app/lib/api"
import { passwordMin, passwordMax, profileError } from "@/app/lib/profile"
import { uploadImage } from "@/app/lib/upload"

const inputClass =
  "mt-2 block w-full rounded-xl border border-input bg-card px-4 py-3 font-normal text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"

export function AuthForm({
  register = false,
  googleError = false,
  next = null,
}: {
  register?: boolean
  googleError?: boolean
  next?: string | null
}) {
  const [error, setError] = useState(
    googleError
      ? "Google sign-in was cancelled or failed. Please try again."
      : ""
  )
  const [busy, setBusy] = useState("")
  const [visible, setVisible] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const destination = next ?? "/dashboard"
  const otherPage =
    (register ? "/login" : "/register") +
    (next ? `?next=${encodeURIComponent(next)}` : "")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? "").trim()
    const email = field("email"),
      name = field("name")
    const password = String(data.get("password") ?? "")
    const issue = register && profileError(name)
    if (issue) return setError(issue)
    if (!password.trim()) return setError("Enter your password.")
    setBusy("email")
    setError("")
    try {
      const { error } = register
        ? await authClient.signUp.email({
            name,
            email,
            password,
          })
        : await authClient.signIn.email({ email, password, rememberMe: true })
      if (error) {
        if (error.code?.startsWith("USER_ALREADY_EXISTS"))
          setError("That email is already registered. Please log in.")
        else if (error.status === 429)
          setError("Too many attempts. Try again later.")
        else if (
          !register &&
          (error.status === 401 || error.code === "INVALID_EMAIL_OR_PASSWORD")
        )
          setError("Incorrect email or password. Please try again.")
        else
          setError(
            error.status >= 500
              ? "The service is unavailable. Try again shortly."
              : error.message || "Check your details and try again."
          )
      } else {
        if (register && photo) await savePhoto(photo)
        else toast.success(register ? "Account created." : "Logged in.")
        window.location.assign(destination)
        return
      }
    } catch {
      setError("Could not reach Caterly. Check your connection and try again.")
    }
    setBusy("")
  }

  // The upload needs a signed-in user, so the photo is added once the account exists.
  async function savePhoto(file: File) {
    try {
      const image = await uploadImage(file, "avatars")
      await api("/api/profile", { method: "PATCH", body: { image } })
      toast.success("Account created.")
    } catch {
      toast.warning(
        "Account created, but the photo did not upload. You can add it from your profile."
      )
    }
  }

  async function google() {
    setBusy("google")
    setError("")
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: destination,
        newUserCallbackURL: destination,
        errorCallbackURL: (register ? "/register" : "/login") + "?error=google",
      })
      if (!result.error && result.data?.url) return
    } catch {}
    setError("Could not start Google sign-in. Please try again.")
    setBusy("")
  }

  return (
    <section className="grid place-items-center bg-linear-to-b from-oat/60 to-background px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl shadow-espresso/5 sm:p-10">
        <CookingPot
          aria-hidden
          className="mx-auto mb-4 text-terracotta"
          size={34}
        />
        <h1 className="text-center text-3xl font-semibold">
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {register
            ? "Sign up to book catering packages."
            : "Log in to your Caterly account."}
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={!!busy}
          onClick={google}
          className="mt-7 w-full"
        >
          {busy === "google"
            ? "Connecting…"
            : register
              ? "Sign up with Google"
              : "Log in with Google"}
        </Button>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground before:flex-1 before:border-t after:flex-1 after:border-t">
          or use email
        </div>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <form onSubmit={submit} className="grid gap-4 text-sm font-medium">
          {register && (
            <>
              <label>
                Full name
                <input
                  required
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  className={inputClass}
                />
              </label>
              <PhotoPicker
                label="Profile photo (optional)"
                disabled={!!busy}
                onChange={({ file }) => setPhoto(file)}
              />
            </>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              className={inputClass}
            />
          </label>
          <div>
            <label htmlFor="password">Password</label>
            <div className="relative">
              <input
                required
                id="password"
                name="password"
                autoComplete={register ? "new-password" : "current-password"}
                type={visible ? "text" : "password"}
                minLength={register ? passwordMin : undefined}
                maxLength={register ? passwordMax : undefined}
                className={inputClass + " pr-12"}
              />
              <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 px-3 text-muted-foreground"
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {register && (
              <p className="mt-2 text-xs font-normal text-muted-foreground">
                Use {passwordMin} to {passwordMax} characters.
              </p>
            )}
          </div>
          <Button type="submit" disabled={!!busy} className="mt-1 w-full">
            {busy === "email"
              ? register && photo
                ? "Creating account…"
                : "Please wait…"
              : register
                ? "Create account"
                : "Log in"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm">
          {register ? "Already have an account?" : "New to Caterly?"}{" "}
          <Link
            className="font-bold text-terracotta hover:underline"
            href={otherPage}
          >
            {register ? "Log in" : "Register"}
          </Link>
        </p>
      </div>
    </section>
  )
}
