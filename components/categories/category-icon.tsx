import { BriefcaseBusiness, Cake, Heart, Sparkles, Star, Trees, Users, Utensils, type LucideIcon } from "lucide-react"

// Icon names the API allows for categories (CATEGORY_ICONS on the server).
const icons: Record<string, LucideIcon> = {
  heart: Heart,
  briefcase: BriefcaseBusiness,
  cake: Cake,
  trees: Trees,
  users: Users,
  utensils: Utensils,
  star: Star,
  sparkles: Sparkles,
}

export function CategoryIcon({ name, size = 20, className }: { name?: string; size?: number; className?: string }) {
  const Icon = icons[name ?? ""] ?? Utensils
  return <Icon aria-hidden size={size} className={className} />
}
