import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/landing/hero";
import { AudienceStrip } from "@/components/landing/audience-strip";
import { Features } from "@/components/landing/features";
import { ToolsShowcase } from "@/components/landing/tools-showcase";
import { Workflow } from "@/components/landing/workflow";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";
import { CallToAction } from "@/components/landing/call-to-action";

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas">
      <SiteHeader />
      <main id="main">
        <Hero />
        <AudienceStrip />
        <Features />
        <ToolsShowcase />
        <Workflow />
        <Pricing />
        <Faq />
        <CallToAction />
      </main>
      <SiteFooter />
    </div>
  );
}
