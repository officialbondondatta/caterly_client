import { Hero } from "@/components/home/hero"
import { FeaturedPackages } from "@/components/home/featured-packages"
import { HowItWorks } from "@/components/home/how-it-works"
import { BrowseCategories } from "@/components/home/browse-categories"

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <BrowseCategories />
    </>
  )
}
