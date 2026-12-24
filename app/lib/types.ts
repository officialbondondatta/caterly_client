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
