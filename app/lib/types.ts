import type { Role } from "./roles"

export type Category = {
  _id: string
  name: string
  slug: string
  description?: string
  icon?: string
  image?: string
  packageCount: number
}

export type PackageCard = {
  _id: string
  name: string
  description: string
  image: string
  pricePerPerson: number
  minGuests: number
  category?: { _id: string; name: string; slug: string; icon?: string }
  isFeatured?: boolean
  rating?: { average: number; count: number }
  bookingCount?: number
  menuItemCount?: number
  businessName?: string
}

export type PackageList = {
  packages: PackageCard[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ManagerPackage = Omit<PackageCard, "businessName"> & {
  isAvailable: boolean
  isVisible: boolean
  isArchived: boolean
  updatedAt?: string
}

// The editable fields, as the manager package endpoint returns them.
export type ManagerPackageDetail = {
  _id: string
  name: string
  description: string
  additionalInfo?: string
  categoryId: string
  image: string
  gallery: string[]
  pricePerPerson: number
  minGuests: number
  menuItems: MenuItem[]
}

export type Testimonial = {
  _id: string
  packageId: string
  customerName: string
  customerImage?: string | null
  packageName: string
  businessName: string
  eventType: string
  rating: number
  comment: string
  createdAt: string
}

export const MENU_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Side Dish",
  "Dessert",
  "Beverage",
] as const
export type MenuCategory = (typeof MENU_CATEGORIES)[number]

export type MenuItem = {
  _id: string
  name: string
  description?: string
  category: MenuCategory
  image?: string | null
}

export type Caterer = {
  _id: string
  name: string
  image?: string | null
  businessName?: string
  businessDescription?: string
  businessPhone?: string
  businessAddress?: string
  businessImage?: string | null
  createdAt: string
}

export type PackageDetail = Omit<
  PackageCard,
  "businessName" | "menuItemCount"
> & {
  managerId: string
  additionalInfo?: string
  gallery: string[]
  isAvailable: boolean
  menuItems: MenuItem[]
  manager?: Caterer
  createdAt: string
}

export type PackageReview = Omit<Testimonial, "packageId"> & {
  packageId: string
}

export type PackageReviews = {
  reviews: PackageReview[]
  total: number
  page: number
  limit: number
  totalPages: number
  breakdown: Record<"1" | "2" | "3" | "4" | "5", number>
}

export const EVENT_TYPES = [
  "Wedding",
  "Birthday",
  "Corporate",
  "Family Gathering",
  "Outdoor Event",
  "Other",
] as const
export type EventType = (typeof EVENT_TYPES)[number]

export type Quote = {
  pricePerPerson: number
  guestCount: number
  totalAmount: number
  minGuests: number
}

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]
export type PaymentStatus =
  "Unpaid" | "Pending" | "Paid" | "Failed" | "Refunded"

export type UpcomingBooking = {
  _id: string
  packageSnapshot: { name: string; image: string; businessName?: string }
  eventType: EventType
  eventDate: string
  eventTime: string
  location: string
  guestCount: number
  totalAmount: number
  status: BookingStatus
}

export type MonthPoint = { month: string; label: string }

export type CustomerStats = {
  totals: {
    bookings: number
    upcoming: number
    pending: number
    confirmed: number
    completed: number
    spent: number
    paidEvents: number
    guestsServed: number
  }
  awaitingPayment: { count: number; amount: number }
  byStatus: Record<BookingStatus, number>
  byEventType: Record<EventType, number>
  monthlySpending: (MonthPoint & { spent: number; events: number })[]
  upcoming: UpcomingBooking[]
  recent: (UpcomingBooking & {
    paymentStatus: PaymentStatus
    createdAt: string
  })[]
  toReview: {
    _id: string
    packageSnapshot: { name: string; image: string }
    eventDate: string
  }[]
}

export type ManagerStats = {
  totals: {
    bookings: number
    pendingRequests: number
    confirmedBookings: number
    upcomingEvents: number
    ongoingEvents: number
    completedEvents: number
    revenue: number
    paidEvents: number
    guestsServed: number
    acceptanceRate: number
  }
  awaitingPayment: { count: number; amount: number }
  packages: { total: number; available: number; paused: number; hidden: number }
  rating: { average: number; count: number }
  byStatus: Record<BookingStatus, number>
  byEventType: Record<EventType, number>
  monthlyRevenue: (MonthPoint & { revenue: number; events: number })[]
  monthlyRequests: (MonthPoint & { requests: number; accepted: number })[]
  topPackages: {
    packageId: string
    name: string
    bookings: number
    guests: number
    revenue: number
  }[]
  upcoming: (UpcomingBooking & { customerName: string })[]
  recentRequests: (UpcomingBooking & {
    customerName: string
    createdAt: string
  })[]
}

export type AdminStats = {
  totals: {
    users: number
    customers: number
    managers: number
    admins: number
    inactiveUsers: number
    packages: number
    categories: number
    bookings: number
    completedEvents: number
    revenue: number
    paidTransactions: number
    averageOrder: number
    refunded: number
  }
  packages: {
    total: number
    listed: number
    hidden: number
    featured: number
    archived: number
    averagePrice: number
  }
  awaitingPayment: { count: number; amount: number }
  byStatus: Record<BookingStatus, number>
  byEventType: Record<EventType, number>
  monthlyRevenue: (MonthPoint & { revenue: number; transactions: number })[]
  monthlyBookings: (MonthPoint & {
    bookings: number
    guests: number
    value: number
  })[]
  monthlySignups: (MonthPoint & { signups: number; customers: number })[]
  topPackages: {
    packageId: string
    name: string
    businessName?: string
    bookings: number
    revenue: number
  }[]
  byCategory: { name: string; bookings: number; revenue: number }[]
  byManager: {
    managerId: string
    name: string
    businessName?: string
    isActive: boolean
    bookings: number
    completed: number
    pending: number
    revenue: number
    rating: number
    reviews: number
  }[]
  recentBookings: {
    _id: string
    customerName: string
    packageSnapshot: { name: string; businessName?: string }
    eventDate: string
    guestCount: number
    totalAmount: number
    status: BookingStatus
    paymentStatus: PaymentStatus
    createdAt: string
  }[]
}

export type ManagerReviews = {
  reviews: PackageReview[]
  total: number
  average: number
  count: number
}

export type BookingSummary = {
  _id: string
  packageId: string
  packageSnapshot: {
    name: string
    image: string
    businessName?: string
    categoryName?: string
  }
  customerName?: string
  eventType: EventType
  eventDate: string
  eventTime: string
  location: string
  guestCount: number
  pricePerPerson: number
  totalAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  createdAt: string
  updatedAt: string
}

export type ManagerBooking = Omit<BookingSummary, "updatedAt"> & {
  customerName: string
  customerEmail: string
  contactPhone: string
  specialRequests?: string
}

export type ManagerBookingList = {
  bookings: ManagerBooking[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ManagerEvent = Omit<
  ManagerBooking,
  "packageId" | "pricePerPerson" | "createdAt"
> & {
  statusHistory: StatusChange[]
  nextStatus: "Preparation" | "In Progress" | "Completed" | null
}

export type ManagerEventList = {
  events: ManagerEvent[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type BookingList = {
  bookings: BookingSummary[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type StatusChange = {
  status: BookingStatus
  at: string
  by?: string
  note?: string
}

export type Payment = {
  _id: string
  transactionId: string
  amount: number
  currency: string
  method?: string
  status: "Pending" | "Paid" | "Failed" | "Refunded"
  paidAt?: string | null
  createdAt: string
}

export type BookingDetail = BookingSummary & {
  customerEmail?: string
  contactPhone: string
  specialRequests?: string
  packageSnapshot: BookingSummary["packageSnapshot"] & {
    pricePerPerson: number
    minGuests: number
    menuItems: MenuItem[]
  }
  customerId: string
  managerId: string
  statusHistory: StatusChange[]
  cancelReason?: string
  cancelledBy?: "Admin"
  rejectionReason?: string
  paidAt?: string | null
  paidAmount?: number
  transactionId?: string
  manager?: Pick<
    Caterer,
    | "_id"
    | "name"
    | "businessName"
    | "businessPhone"
    | "businessAddress"
    | "businessImage"
  >
  payments: Payment[]
  review?: {
    _id: string
    rating: number
    comment: string
    createdAt: string
  } | null
}

export const TRANSACTION_STATUSES = [
  "Paid",
  "Pending",
  "Failed",
  "Refunded",
] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

export type Transaction = {
  _id: string
  transactionId: string
  bookingId: string
  customerName: string
  customerEmail?: string
  packageName: string
  amount: number
  currency: string
  method?: string
  status: TransactionStatus
  failureReason?: string
  paidAt?: string | null
  createdAt: string
  manager?: { _id: string; name: string; businessName?: string }
}

export type TransactionDetail = Transaction & {
  managerId: string
  refundedAt?: string | null
  stripePaymentIntentId?: string
  updatedAt: string
  manager?: Transaction["manager"] & { email?: string }
  booking?: {
    _id: string
    packageSnapshot: { name: string; image: string }
    eventType: EventType
    eventDate: string
    location: string
    guestCount: number
    pricePerPerson: number
    totalAmount: number
    status: BookingStatus
    paymentStatus: PaymentStatus
  }
}

export type TransactionList = {
  payments: Transaction[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type PaymentSummary = {
  totalRevenue: number
  successfulTransactions: number
  transactionCounts: Record<TransactionStatus, number>
  awaitingPayment: {
    count: number
    amount: number
    bookings: {
      _id: string
      customerName: string
      customerEmail: string
      packageSnapshot: { name: string; businessName?: string }
      eventDate: string
      guestCount: number
      totalAmount: number
      completedAt?: string
    }[]
  }
}

export type AdminAccount = {
  _id: string
  name: string
  email: string
  image?: string | null
  phone?: string
  role: Role
  isActive?: boolean
  createdAt: string
}

export type AdminManager = AdminAccount & {
  businessName?: string
  businessDescription?: string
  businessPhone?: string
  businessAddress?: string
  businessImage?: string
  packageCount: number
  bookingCount: number
  completedEvents: number
  revenue: number
}

export type AdminUser = AdminAccount & {
  bookingCount: number
  totalSpent: number
  lastBookingAt?: string
}

export type AdminUserList = {
  users: AdminUser[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type AdminBookingRow = {
  _id: string
  packageSnapshot: { name: string; businessName?: string }
  customerName?: string
  eventType?: EventType
  eventDate: string
  guestCount: number
  totalAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export type AdminManagerDetail = {
  manager: AdminManager
  packages: (PackageCard & {
    isAvailable: boolean
    isVisible: boolean
    isArchived?: boolean
  })[]
  bookings: AdminBookingRow[]
}

export type AdminUserDetail = { user: AdminUser; bookings: AdminBookingRow[] }

export type AdminBooking = {
  _id: string
  customerName: string
  customerEmail: string
  contactPhone: string
  managerId: string
  packageId: string
  packageSnapshot: { name: string; image: string; businessName?: string }
  eventType: EventType
  eventDate: string
  eventTime: string
  location: string
  guestCount: number
  totalAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  rejectionReason?: string
  cancelReason?: string
  cancelledBy?: "Admin"
  createdAt: string
}

export type BookingCaterer = {
  _id: string
  businessName?: string
  bookings: number
}

export type AdminBookingList = {
  bookings: AdminBooking[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type AdminPackage = PackageCard & {
  isAvailable: boolean
  isVisible: boolean
  isArchived: boolean
  managerId: string
  managerInactive?: boolean
  createdAt: string
}

export type AdminPackageList = {
  packages: AdminPackage[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type AdminReview = Testimonial & {
  isVisible: boolean
  bookingId: string
  managerId: string
}

export type AdminReviewList = {
  reviews: AdminReview[]
  total: number
  page: number
  limit: number
  totalPages: number
}
