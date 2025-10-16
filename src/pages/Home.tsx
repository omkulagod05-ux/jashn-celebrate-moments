import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Search, MapPin, Phone, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import HomeSearchCard from "@/components/HomeSearchCard";
import FeaturedVenuesCarousel from "@/components/FeaturedVenuesCarousel";
import FeaturedServicesCarousel from "@/components/FeaturedServicesCarousel";
import { SEOHelmet } from "@/components/SEOHelmet";
import HeroText from "@/components/home/HeroTop";
import HowItWorksSection from "@/components/home/HowItWorks";
import AvailableCities from "@/components/home/Cities";
import CallToActionSection from "@/components/home/CallToActionSection";

const cities = [
  "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai",
  "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Indore", "Belagavi"
];

export default function Home() {
  const { t } = useTranslation();

  return (
    <>
      <SEOHelmet
        title="Find Perfect Wedding Venues & Event Spaces in India - Jashn"
        description="Discover and book the perfect wedding venues, party halls, and event spaces across India. Browse verified venues with real-time availability, detailed amenities, and instant booking."
      />

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section
          className="relative min-h-[85vh] md:min-h-[90vh] flex items-center justify-center bg-cover bg-center bg-no-repeat overflow-hidden py-10 md:py-28"
          style={{ backgroundImage: 'url(/images/hero-celebration.jpg)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>

          <div className="container px-4 md:px-6 relative z-10">
            <HeroText />

            <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <HomeSearchCard />
            </div>
          </div>
        </section>

        <FeaturedVenuesCarousel />
        <FeaturedServicesCarousel />

        {/* How It Works */}
        <HowItWorksSection />

        {/* Cities */}
        <AvailableCities cities={cities} />

        {/* CTA */}
        <CallToActionSection />

        <Footer />
      </div>
    </>
  );
}
