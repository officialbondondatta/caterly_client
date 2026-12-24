import Image from "next/image"
import { MENU_CATEGORIES, type MenuItem } from "@/app/lib/types"

export function PackageMenu({ items }: { items: MenuItem[] }) {
  const groups = MENU_CATEGORIES.map((course) => ({
    course,
    items: items.filter((item) => item.category === course),
  })).filter((g) => g.items.length)

  if (!groups.length)
    return (
      <p className="mt-4 text-muted-foreground">
        The caterer hasn&apos;t added the menu yet.
      </p>
    )

  return (
    <div className="mt-6 space-y-8">
      {groups.map((group) => (
        <div key={group.course}>
          <h3 className="flex items-center gap-3 text-sm font-bold tracking-[0.14em] text-olive uppercase">
            {group.course}
            <span aria-hidden className="h-px flex-1 bg-border" />
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {group.items.map((item) => (
              <li
                key={item._id}
                className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4"
              >
                {item.image && (
                  <Image
                    src={item.image}
                    alt=""
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{item.name}</p>
                  {item.description && (
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
