import { cn } from "@/lib/utils"

export function SectionHeading({
  eyebrow,
  title,
  children,
  align = "left",
  className,
}: {
  eyebrow: string
  title: React.ReactNode
  children?: React.ReactNode
  align?: "left" | "center"
  className?: string
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <p className="text-sm font-bold tracking-[0.18em] text-terracotta uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl">
        {title}
      </h2>
      {children && (
        <div className="mt-4 text-lg leading-8 text-pretty text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  )
}
