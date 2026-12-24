"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"
import { ApiError, api, errorMessage } from "@/app/lib/api"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]
const MIN = 10
const MAX = 600

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const router = useRouter()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState("")
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>(
    {}
  )
  const [busy, setBusy] = useState(false)
  const shown = hover || rating
  const length = comment.trim().length

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found: typeof errors = {}
    if (!rating) found.rating = "Choose a rating."
    if (length < MIN) found.comment = `Write at least ${MIN} characters.`
    else if (length > MAX)
      found.comment = `Keep the review under ${MAX} characters.`
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      await api("/api/reviews", {
        method: "POST",
        body: { bookingId, rating, comment: comment.trim() },
      })
      toast.success("Thanks for your review.")
      router.refresh()
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        toast.info(error.message)
        router.refresh()
      } else {
        if (
          error instanceof ApiError &&
          error.details &&
          typeof error.details === "object"
        ) {
          setErrors(error.details as typeof errors)
        }
        toast.error(errorMessage(error))
      }
      setBusy(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold">Your rating</legend>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <label
                key={star}
                onMouseEnter={() => setHover(star)}
                className="cursor-pointer rounded-md p-0.5 has-focus-visible:ring-3 has-focus-visible:ring-ring/40"
              >
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  disabled={busy}
                  onChange={() => {
                    setRating(star)
                    setErrors((e) => ({ ...e, rating: undefined }))
                  }}
                  className="sr-only"
                />
                <span className="sr-only">
                  {star} {star === 1 ? "star" : "stars"}, {RATING_WORDS[star]}
                </span>
                <Star
                  aria-hidden
                  size={28}
                  className={cn(
                    "transition-colors",
                    star <= shown ? "fill-honey text-honey" : "text-border"
                  )}
                />
              </label>
            ))}
          </div>
          <span
            aria-hidden
            className="text-sm font-semibold text-muted-foreground"
          >
            {RATING_WORDS[shown]}
          </span>
        </div>
        {errors.rating && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <div>
        <label
          htmlFor="review-comment"
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm font-semibold"
        >
          Your review
          <span
            className={cn(
              "text-xs font-normal",
              length > MAX ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {length} / {MAX}
          </span>
        </label>
        <textarea
          id="review-comment"
          rows={4}
          value={comment}
          disabled={busy}
          onChange={(e) => {
            setComment(e.target.value)
            if (errors.comment) setErrors((v) => ({ ...v, comment: undefined }))
          }}
          placeholder="What did your guests enjoy? Did the food arrive on time and match the menu?"
          aria-invalid={!!errors.comment || undefined}
          aria-describedby={errors.comment ? "review-comment-error" : undefined}
          className="mt-2 block w-full resize-y rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none aria-invalid:border-destructive"
        />
        {errors.comment && (
          <p
            id="review-comment-error"
            role="alert"
            className="mt-1.5 text-xs text-destructive"
          >
            {errors.comment}
          </p>
        )}
      </div>

      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Posting…" : "Post review"}
      </Button>
    </form>
  )
}
