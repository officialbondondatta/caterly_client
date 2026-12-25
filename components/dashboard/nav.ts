import {
  BookOpenCheck,
  CalendarDays,
  ChefHat,
  CreditCard,
  Inbox,
  LayoutDashboard,
  MessageSquareText,
  Package,
  ReceiptText,
  Search,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"
import type { Role } from "@/app/lib/roles"

export type DashboardLink = { label: string; href: string; icon: LucideIcon }

// Pages per role, as listed in the brief.
export const dashboardNav: Record<Role, DashboardLink[]> = {
  Customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    {
      label: "Explore packages",
      href: "/dashboard/customer/packages",
      icon: Search,
    },
    {
      label: "My bookings",
      href: "/dashboard/customer/bookings",
      icon: BookOpenCheck,
    },
    {
      label: "Payments",
      href: "/dashboard/customer/payments",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
  ],
  "Catering Manager": [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    {
      label: "My packages",
      href: "/dashboard/manager/packages",
      icon: Package,
    },
    {
      label: "Booking requests",
      href: "/dashboard/manager/bookings",
      icon: BookOpenCheck,
    },
    { label: "Events", href: "/dashboard/manager/events", icon: CalendarDays },
    {
      label: "Payments",
      href: "/dashboard/manager/payments",
      icon: CreditCard,
    },
    {
      label: "Business profile",
      href: "/dashboard/manager/profile",
      icon: UserRound,
    },
  ],
  Admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Caterers", href: "/dashboard/admin/managers", icon: ChefHat },
    { label: "Customers", href: "/dashboard/admin/customers", icon: Users },
    { label: "Packages", href: "/dashboard/admin/packages", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    {
      label: "Bookings",
      href: "/dashboard/admin/bookings",
      icon: BookOpenCheck,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
    { label: "Messages", href: "/dashboard/admin/messages", icon: Inbox },
    {
      label: "Reviews",
      href: "/dashboard/admin/reviews",
      icon: MessageSquareText,
    },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
  ],
}

export const roleLabel: Record<Role, string> = {
  Customer: "Customer",
  "Catering Manager": "Caterer",
  Admin: "Admin",
}
