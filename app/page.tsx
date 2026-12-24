import { Hero } from "@/components/home/hero"
import { FeaturedPackages } from "@/components/home/featured-packages"
import { HowItWorks } from "@/components/home/how-it-works"
import { BrowseCategories } from "@/components/home/browse-categories"
import { WhyCaterly } from "@/components/home/why-caterly"
import { Testimonials } from "@/components/home/testimonials"
import { PartnerCta } from "@/components/home/partner-cta"

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <BrowseCategories />
      <Testimonials />
      <WhyCaterly />
      <PartnerCta />
    </>
  )
}
