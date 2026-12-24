import { serverApi } from "@/app/lib/api-server"
import type { PackageReviews as PackageReviewsData } from "@/app/lib/types"
import { Avatar, Stars } from "@/components/reviews/review-parts"

const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

export async function PackageReviews({ packageId }: { packageId: string }) {
  const data = await serverApi<PackageReviewsData>(
    `/api/reviews/package/${packageId}`,
    {
      query: { limit: 6 },
    }
  )

  if (!data)
    return (
      <p className="mt-4 text-muted-foreground">
        Reviews couldn&apos;t be loaded right now.
      </p>
    )
  if (data.total === 0) {
    return (
      <p className="mt-4 rounded-3xl border border-dashed border-border bg-card/50 p-8 text-center text-muted-foreground">
        No reviews yet. Customers can review this package after their event is
        completed and paid.
      </p>
    )
  }

  const sum = Object.entries(data.breakdown).reduce(
    (acc, [star, n]) => acc + Number(star) * n,
    0
  )
  const average = sum / data.total

  return (
    <div className="mt-6 grid gap-8 md:grid-cols-[15rem_1fr]">
      <div>
        <p className="font-heading text-5xl font-semibold">
          {average.toFixed(1)}
        </p>
        <Stars rating={average} className="mt-2" />
        <p className="mt-1 text-sm text-muted-foreground">
          {data.total} {data.total === 1 ? "review" : "reviews"}
        </p>
        <ul className="mt-5 space-y-2">
          {(["5", "4", "3", "2", "1"] as const).map((star) => (
            <li key={star} className="flex items-center gap-3 text-sm">
              <span className="w-3 text-muted-foreground">{star}</span>
              <progress
                value={data.breakdown[star]}
                max={data.total}
                aria-label={`${star} star reviews`}
                className="h-2 flex-1 appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-honey [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-honey"
              />
              <span className="w-4 text-right text-muted-foreground tabular-nums">
                {data.breakdown[star]}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <ul className="space-y-4">
          {data.reviews.map((review) => (
            <li key={review._id}>
              <figure className="rounded-3xl border border-border/70 bg-card p-6">
                <figcaption className="flex items-center gap-3">
                  <Avatar
                    name={review.customerName}
                    image={review.customerImage}
                  />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold">{review.customerName}</p>
                    <p className="text-muted-foreground">
                      {review.eventType} ·{" "}
                      {date.format(new Date(review.createdAt))}
                    </p>
                  </div>
                  <Stars rating={review.rating} size={15} />
                </figcaption>
                <blockquote className="mt-4 leading-7 text-foreground/90">
                  {review.comment}
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
        {data.total > data.reviews.length && (
          <p className="mt-4 text-sm text-muted-foreground">
            Showing the latest {data.reviews.length} of {data.total} reviews.
          </p>
        )}
      </div>
    </div>
  )
}
