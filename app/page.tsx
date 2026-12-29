import Customizer from "@/components/home/Customizer";
import FAQ from "@/components/home/FAQ";
import Features from "@/components/home/Features";
import FinalCTA from "@/components/home/FinalCTA";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import Pricing from "@/components/home/Pricing";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeStructuredData } from "@/lib/seo";
import { getSiteConfig } from "@/lib/site-config";

/**
 * Home page: only the important sections, in order of the buying decision —
 * what it is, what it does, make it yours, price, how it works, FAQ, order.
 */
export default async function HomePage() {
  const config = await getSiteConfig();

  return (
    <>
      <JsonLd data={homeStructuredData(config)} />
      <Hero />
      <Features />
      <Customizer />
      <Pricing />
      <HowItWorks />
      <FAQ />
      <FinalCTA />
    </>
  );
}
