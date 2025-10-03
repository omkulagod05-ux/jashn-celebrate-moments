import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Search, MapPin, Phone, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import HomeSearchCard from "@/components/HomeSearchCard";
import FeaturedVenuesCarousel from "@/components/FeaturedVenuesCarousel";
import FeaturedServicesCarousel from "@/components/FeaturedServicesCarousel";
import { SEOHelmet } from "@/components/SEOHelmet";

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
          className="relative min-h-[85vh] md:min-h-[90vh] flex items-center justify-center bg-cover bg-center bg-no-repeat overflow-hidden py-20 md:py-28"
          style={{ backgroundImage: 'url(/images/hero-wedding-chandelier.jpg)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-warm-maroon/85 via-warm-maroon/80 to-warm-maroon/95 brightness-90"></div>
          
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="max-w-5xl mx-auto text-center animate-fade-in">
              <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-black text-white text-balance mb-6 leading-tight tracking-tight">
                <span className="font-bold">Celebrate Without Stress</span> — <span className="text-gradient-animated">Discover Venues</span> You'll Love
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 mb-8 md:mb-12 text-balance font-light">
                Find your perfect <em className="font-serif">jagah</em> for magical moments ✨
              </p>
            </div>

            <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <HomeSearchCard />
            </div>
          </div>
        </section>

        <FeaturedVenuesCarousel />
        <FeaturedServicesCarousel />

        {/* How It Works */}
        <section className="py-8 md:py-12 bg-warm-cream/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-4xl mx-auto text-center mb-12 md:mb-16">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-warm-maroon mb-4">How It Works</h2>
              <p className="text-base md:text-lg lg:text-xl text-warm-gray">From dream to reality in just three simple steps. We've made venue booking as easy as ordering your favorite meal.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
              <div className="relative bg-white rounded-3xl p-6 md:p-8 shadow-soft hover:shadow-medium transition-elegant">
                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-warm-maroon text-white flex items-center justify-center font-bold text-lg shadow-medium">1</div>
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-warm-maroon/10 flex items-center justify-center">
                    <Search className="h-10 w-10 text-warm-maroon" />
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-display font-bold text-warm-maroon mb-3 text-center">Select Date, Budget & Type</h3>
                <p className="text-warm-gray text-center">Tell us your celebration date, preferred budget range, and type of function. Our smart filters will show you the best matches.</p>
              </div>

              <div className="relative bg-white rounded-3xl p-6 md:p-8 shadow-soft hover:shadow-medium transition-elegant">
                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-warm-orange text-white flex items-center justify-center font-bold text-lg shadow-medium">2</div>
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-warm-orange/10 flex items-center justify-center">
                    <MapPin className="h-10 w-10 text-warm-orange" />
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-display font-bold text-warm-maroon mb-3 text-center">Explore Venues with Real-Time Availability</h3>
                <p className="text-warm-gray text-center">Browse through verified venues with real photos, detailed amenities, and live availability for your chosen date.</p>
              </div>

              <div className="relative bg-white rounded-3xl p-6 md:p-8 shadow-soft hover:shadow-medium transition-elegant">
                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-warm-maroon text-white flex items-center justify-center font-bold text-lg shadow-medium">3</div>
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-warm-maroon/10 flex items-center justify-center">
                    <Phone className="h-10 w-10 text-warm-maroon" />
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-display font-bold text-warm-maroon mb-3 text-center">Book or Contact Instantly</h3>
                <p className="text-warm-gray text-center">Connect directly with venue owners, ask questions, or make instant bookings. No hidden fees, no stress.</p>
              </div>
            </div>

            <div className="flex justify-center items-center gap-3 mt-12">
              <div className="w-3 h-3 rounded-full bg-warm-cream"></div>
              <div className="w-3 h-3 rounded-full bg-pink-400"></div>
              <div className="w-3 h-3 rounded-full bg-warm-cream"></div>
            </div>
          </div>
        </section>

        {/* Cities */}
        <section className="py-8 md:py-12 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-12 text-warm-maroon">Available Cities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
              {cities.map((city) => (
                <Link key={city} to={`/find-venues?city=${city}`} className="group bg-white rounded-2xl p-4 md:p-6 shadow-soft hover:shadow-medium transition-elegant text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-warm-orange group-hover:scale-110 transition-transform" />
                  <p className="font-medium text-warm-maroon group-hover:text-warm-orange transition-colors">{city}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 md:py-24 bg-gradient-primary text-white">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6">Ready to Start Planning?</h2>
            <p className="text-lg md:text-xl mb-8 md:mb-12 max-w-2xl mx-auto text-white/90">Let us help you find the perfect venue for your celebration</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-white text-warm-maroon hover:bg-warm-cream transition-elegant shadow-large" asChild>
                <Link to="/smart-match"><Sparkles className="mr-2 h-5 w-5" />Smart Match</Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-white/20 backdrop-blur-sm border-2 border-white text-white hover:bg-white hover:text-warm-maroon transition-elegant shadow-lg" asChild>
                <Link to="/find-venues"><Search className="mr-2 h-5 w-5" />Browse Venues</Link>
              </Button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}
