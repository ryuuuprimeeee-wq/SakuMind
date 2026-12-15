import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/landing/hero";
import { ToolsSection } from "@/components/landing/tools-showcase";
import { HowItWorks } from "@/components/landing/workflow";
import { ExamplesSection } from "@/components/landing/examples";
import { PrivacySection } from "@/components/landing/privacy-section";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";
import { CallToAction } from "@/components/landing/call-to-action";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main id="main">
        <Hero />
        <ToolsSection />
        <HowItWorks />
        <ExamplesSection />
        <PrivacySection />
        <Pricing />
        <Faq />
        <CallToAction />
      </main>
      <SiteFooter />
    </div>
  );
}
