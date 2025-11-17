import { HeroSection } from "@/components/home/hero-section"
import { FeaturedEvents } from "@/components/home/featured-events"
import { HowItWorks } from "@/components/home/how-it-works"
import { StatsSection } from "@/components/home/stats-section"

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <FeaturedEvents />
      <HowItWorks />
      <StatsSection />
    </main>
  )
}
