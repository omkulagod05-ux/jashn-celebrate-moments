import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, MapPin, Calendar, Users, Star, CheckCircle, ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Footer from "@/components/Footer";
import { SEOHelmet, generateOrganizationStructuredData } from "@/components/SEOHelmet";
import { defaultSEO } from "@/hooks/useSEO";

const features = [
  {
    icon: Heart,
    title: "Smart Match",
    description: "AI-powered matching for your perfect celebration setup",
  },
  {
    icon: CheckCircle,
    title: "Verified Listings",
    description: "All venues and services verified by Jashn for quality assurance",
  },
  {
    icon: Users,
    title: "Owner Dashboards",
    description: "Comprehensive analytics and booking management for providers",
  },
  {
    icon: MapPin,
    title: "Easy DIY Listing",
    description: "List your venue or service in minutes with our simple process",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Wedding Planner",
    content: "Jashn helped me find the perfect venue for my client's dream wedding. The verification process gives me confidence in every booking.",
    rating: 5,
  },
  {
    name: "Rahul Gupta",
    role: "Event Manager",
    content: "As a service provider, Jashn's platform has significantly increased my bookings. The dashboard analytics are incredibly helpful.",
    rating: 5,
  },
  {
    name: "Anisha Patel",
    role: "Birthday Party Host",
    content: "Found an amazing venue for my daughter's birthday party through Smart Match. The whole process was seamless!",
    rating: 5,
  },
];

const cities = [
  "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"
];

export default function Home() {
  const { t } = useTranslation();
  
  return (
    <div className="min-h-screen">
      <SEOHelmet 
        {...defaultSEO.home}
        structuredData={generateOrganizationStructuredData()}
        image="/jashn-logo.png"
        url="/"
      />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-32 md:py-40">
        {/* Background Image - Mobile Optimized */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/images/hero-wedding-chandelier.jpg)' }}
        />
        
        {/* Warm overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-background"></div>
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-5xl mx-auto text-center animate-fade-in">
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-black text-white text-balance mb-6 leading-tight tracking-tight">
              Celebrate Without Stress — <span className="text-gradient-secondary">Discover Venues</span> You'll Love
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 mb-8 md:mb-12 text-balance font-light">
              Find your perfect <em className="font-serif">jagah</em> for magical moments ✨
            </p>
            
            {/* Search Card - Glassmorphic */}
            <div className="max-w-2xl mx-auto mb-12 md:mb-16">
              <Card className="glass-card border-white/20 shadow-large">
                <CardContent className="p-6 md:p-8">
                  <h2 className="text-xl md:text-2xl font-display font-semibold text-foreground mb-6 text-center">
                    ✨ Start Your Perfect Celebration ✨
                  </h2>
                  <div className="space-y-3 md:space-y-4">
                    <div className="flex gap-3">
                      <Button variant="gradient" size="lg" asChild className="flex-1 h-12 touch-target text-base">
                        <Link to="/find-venues">
                          <Search className="h-5 w-5 mr-2" />
                          Find Venues
                        </Link>
                      </Button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button variant="outline" size="lg" asChild className="flex-1 h-12 touch-target text-base">
                        <Link to="/smart-match">
                          <Heart className="h-5 w-5 mr-2" />
                          Smart Match
                        </Link>
                      </Button>
                      <Button variant="outline" size="lg" asChild className="flex-1 h-12 touch-target text-base">
                        <Link to="/list-venue">
                          <MapPin className="h-5 w-5 mr-2" />
                          List Venue
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 max-w-4xl mx-auto">
              <div className="glass-card px-6 py-5 md:px-8 md:py-6 rounded-xl">
                <div className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white mb-2">1000+</div>
                <div className="text-white/80 font-light text-sm md:text-base">{t('home.featuredVenues')}</div>
              </div>
              <div className="glass-card px-6 py-5 md:px-8 md:py-6 rounded-xl">
                <div className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white mb-2">500+</div>
                <div className="text-white/80 font-light text-sm md:text-base">{t('home.featuredServices')}</div>
              </div>
              <div className="glass-card px-6 py-5 md:px-8 md:py-6 rounded-xl">
                <div className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white mb-2">10,000+</div>
                <div className="text-white/80 font-light text-sm md:text-base">{t('home.happyCelebrations')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              {t('home.whyChooseUs')} <span className="text-gradient-primary">Jashn</span>?
            </h2>
            <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
              Everything you need to plan the perfect celebration
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
            {features.map((feature, index) => (
              <Card key={index} className="text-center card-hover group">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-2xl mb-6 shadow-medium group-hover:shadow-large transition-elegant">
                    <feature.icon className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-gradient-warm">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">{t('home.howItWorksTitle')}</h2>
            <p className="text-xl text-muted-foreground">Simple steps to your perfect celebration</p>
          </div>
          
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl text-white text-2xl font-display font-bold mb-6 shadow-medium group-hover:shadow-large transition-elegant">
                  1
                </div>
                <h3 className="text-2xl font-display font-semibold mb-3">{t('home.step1Title')}</h3>
                <p className="text-muted-foreground leading-relaxed">{t('home.step1Desc')}</p>
              </div>
              
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl text-white text-2xl font-display font-bold mb-6 shadow-medium group-hover:shadow-large transition-elegant">
                  2
                </div>
                <h3 className="text-2xl font-display font-semibold mb-3">{t('home.step2Title')}</h3>
                <p className="text-muted-foreground leading-relaxed">{t('home.step2Desc')}</p>
              </div>
              
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl text-white text-2xl font-display font-bold mb-6 shadow-medium group-hover:shadow-large transition-elegant">
                  3
                </div>
                <h3 className="text-2xl font-display font-semibold mb-3">{t('home.step3Title')}</h3>
                <p className="text-muted-foreground leading-relaxed">{t('home.step3Desc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cities Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">Available Cities</h2>
            <p className="text-xl text-muted-foreground">Find venues and services in these cities</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-3">
            {cities.map((city) => (
              <Link key={city} to={`/find-venues?city=${encodeURIComponent(city)}`}>
                <Badge 
                  variant="outline" 
                  className="text-base py-3 px-6 rounded-full hover:bg-primary hover:text-primary-foreground transition-elegant cursor-pointer shadow-soft hover:shadow-medium font-medium"
                >
                  {city}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-gradient-subtle">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">What Our Users Say</h2>
            <p className="text-xl text-muted-foreground">Real stories from real celebrations</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="card-hover">
                <CardContent className="p-8">
                  <div className="flex items-center gap-1 mb-6">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed italic">"{testimonial.content}"</p>
                  <div>
                    <div className="font-display font-semibold text-lg">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-gradient-hero text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-display font-bold mb-6">Ready to Start Planning?</h2>
          <p className="text-xl md:text-2xl opacity-90 mb-12 text-balance max-w-3xl mx-auto font-light">
            Join thousands of happy customers who found their perfect celebration setup
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="premium" size="xl" asChild className="min-w-[220px]">
              <Link to="/smart-match">
                <Heart className="h-5 w-5" />
                Get Smart Match
              </Link>
            </Button>
            <Button variant="outline" size="xl" className="min-w-[220px] bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/40" asChild>
              <Link to="/find-venues">
                <Search className="h-5 w-5" />
                Browse Venues
              </Link>
            </Button>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}