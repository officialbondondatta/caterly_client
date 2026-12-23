"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { Eye, EyeOff, CookingPot } from "lucide-react"
import { authClient } from "@/app/lib/auth-client"
import { passwordMin, passwordMax, profileError } from "@/app/lib/profile"

const inputClass =
  "mt-2 block w-full rounded-lg border bg-background px-3 py-3 font-normal focus:outline-2 focus:outline-orange-600"

export function AuthForm({
  register = false,
  googleError = false,
}: {
  register?: boolean
  googleError?: boolean
}) {
  const [error, setError] = useState(
    googleError
      ? "Google sign-in was cancelled or failed. Please try again."
      : ""
  )
  const [busy, setBusy] = useState("")
  const [visible, setVisible] = useState(false)
  const destination = register
    ? "/dashboard?welcome=registered"
    : "/dashboard?welcome=login"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? "").trim()
    const email = field("email"),
      name = field("name"),
      image = field("image")
    const password = String(data.get("password") ?? "")
    const issue = register && profileError(name, image)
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
            image: image || undefined,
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
        window.location.assign(destination)
        return
      }
    } catch {
      setError("Could not reach CaterPro. Check your connection and try again.")
    }
    setBusy("")
  }

  async function google() {
    setBusy("google")
    setError("")
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard?welcome=login",
        newUserCallbackURL: "/dashboard?welcome=registered",
        errorCallbackURL: (register ? "/register" : "/login") + "?error=google",
      })
      if (!result.error && result.data?.url) return
    } catch {}
    setError("Could not start Google sign-in. Please try again.")
    setBusy("")
  }

  return (
    <section className="grid place-items-center bg-orange-50/50 px-4 py-12 dark:bg-stone-950">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm sm:p-9">
        <CookingPot
          aria-hidden
          className="mx-auto mb-4 text-orange-600"
          size={34}
        />
        <h1 className="text-center text-3xl font-bold tracking-tight">
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {register
            ? "Join CaterPro as a customer."
            : "Log in to your CaterPro account."}
        </p>
        <button
          type="button"
          disabled={!!busy}
          onClick={google}
          className="mt-6 w-full rounded-lg border py-3 text-sm font-semibold hover:bg-muted disabled:opacity-60"
        >
          {busy === "google"
            ? "Connecting…"
            : register
              ? "Sign up with Google"
              : "Log in with Google"}
        </button>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground before:flex-1 before:border-t after:flex-1 after:border-t">
          or use email
        </div>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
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
              <label>
                Profile photo URL (optional)
                <input
                  type="url"
                  placeholder="https://"
                  maxLength={2048}
                  name="image"
                  className={inputClass}
                />
              </label>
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
                Use {passwordMin}–{passwordMax} characters.
              </p>
            )}
          </div>
          <button
            disabled={!!busy}
            className="rounded-lg bg-orange-700 py-3 font-semibold text-white hover:bg-orange-800 disabled:opacity-60"
          >
            {busy === "email"
              ? "Please wait…"
              : register
                ? "Create account"
                : "Log in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm">
          {register ? "Already have an account?" : "New to CaterPro?"}{" "}
          <Link
            className="font-semibold text-orange-700 hover:underline dark:text-orange-400"
            href={register ? "/login" : "/register"}
          >
            {register ? "Log in" : "Register"}
          </Link>
        </p>
      </div>
    </section>
  )
}
