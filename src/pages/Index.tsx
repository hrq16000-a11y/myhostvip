import { useEffect } from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Benefits from "@/components/landing/Benefits";
import Performance from "@/components/landing/Performance";
import SiteCreation from "@/components/landing/SiteCreation";
import DecisionGuide from "@/components/landing/Testimonials";
import PricingSection from "@/components/landing/PricingSection";
import ConversionBanner from "@/components/landing/ConversionBanner";
import Footer from "@/components/landing/Footer";

const Index = () => {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>('main[data-myhost-motion="home"]');
    if (
      !home ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) return;

    const targets = Array.from(home.querySelectorAll<HTMLElement>("[data-myhost-reveal]"));
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

    targets.forEach((target) => observer.observe(target));
    home.classList.add("myhost-motion-ready");

    return () => {
      observer.disconnect();
      home.classList.remove("myhost-motion-ready");
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main data-myhost-motion="home">
        <Hero />
        <PricingSection />
        <div data-myhost-reveal><Benefits /></div>
        <div data-myhost-reveal><Performance /></div>
        <SiteCreation />
        <DecisionGuide />
        <ConversionBanner />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
