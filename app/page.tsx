import { CallToAction } from "@/components/homepage/CallToAction";
import { Features } from "@/components/homepage/Features";
import { Hero } from "@/components/homepage/Hero";
import { HowItWorks } from "@/components/homepage/HowItWorks";
import { SectionSpacer } from "@/components/homepage/SectionSpacer";
import { Testimonial } from "@/components/homepage/Testimonial";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function HomePage() {
  return (
    <div className="flex-1 bg-surface">
      <Navbar />
      <div className="px-4 pt-6 md:px-8 md:pt-[60px] lg:px-12">
        <main className="mx-auto max-w-[1280px] border-x border-t border-border-light">
          <Hero />
          <SectionSpacer className="h-[73px] bg-surface" />
          <HowItWorks />
          <SectionSpacer className="bg-hatch h-[78px]" />
          <Features />
          <SectionSpacer className="bg-hatch h-[70px]" />
          <Testimonial />
          <SectionSpacer className="bg-hatch h-[79px]" />
          <CallToAction />
          <SectionSpacer className="bg-hatch h-[79px] border-b border-border-light" />
        </main>
        <div className="mx-auto max-w-[1280px] border-x border-border-light">
          <Footer />
        </div>
      </div>
    </div>
  );
}
