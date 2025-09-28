import { useState } from "react";
import { Link } from "react-router-dom";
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
  return (
    <div className="min-h-screen">
      <SEOHelmet 
        {...defaultSEO.home}
        structuredData={generateOrganizationStructuredData()}
        image="/jashn-logo.png"
        url="/"
      />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-subtle py-24 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
              Find the perfect venue &{" "}
              <span className="text-gradient-primary">celebration services</span>{" "}
              in your city
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 text-balance">
              Weddings, birthdays, baby showers, corporate meetups — search by date, budget & guest count
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Button variant="hero" size="xl" asChild>
                <Link to="/smart-match">
                  <Heart className="h-5 w-5" />
                  Smart Match
                </Link>
              </Button>
              <Button variant="cta" size="xl" asChild>
                <Link to="/find-venues">
                  <Search className="h-5 w-5" />
                  Find Venues
                </Link>
              </Button>
              <Button variant="gradient" size="xl" asChild>
                <Link to="/list-venue">
                  <MapPin className="h-5 w-5" />
                  List a Venue
                </Link>
              </Button>
            </div>
            
            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-primary">1000+</div>
                <div className="text-muted-foreground">Verified Venues</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">500+</div>
                <div className="text-muted-foreground">Service Providers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">10,000+</div>
                <div className="text-muted-foreground">Happy Celebrations</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose <span className="text-gradient-primary">Jashn</span>?
            </h2>
            <p className="text-xl text-muted-foreground text-balance">
              Everything you need to plan the perfect celebration
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center shadow-soft hover:shadow-medium transition-smooth">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-lg mb-6">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">Simple steps to your perfect celebration</p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-primary rounded-full text-white text-xl font-bold mb-6">
                  1
                </div>
                <h3 className="text-xl font-semibold mb-3">Sign In</h3>
                <p className="text-muted-foreground">Quick Google sign-in to get started with your celebration planning</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-primary rounded-full text-white text-xl font-bold mb-6">
                  2
                </div>
                <h3 className="text-xl font-semibold mb-3">Search or List</h3>
                <p className="text-muted-foreground">Find venues and services or list your own to help others celebrate</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-primary rounded-full text-white text-xl font-bold mb-6">
                  3
                </div>
                <h3 className="text-xl font-semibold mb-3">Book & Celebrate</h3>
                <p className="text-muted-foreground">Connect with providers, book your perfect setup, and celebrate!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cities Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Available Cities</h2>
            <p className="text-xl text-muted-foreground">Find venues and services in these cities</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4">
            {cities.map((city) => (
              <Link key={city} to={`/find-venues?city=${encodeURIComponent(city)}`}>
                <Badge 
                  variant="outline" 
                  className="text-lg py-2 px-4 hover:bg-primary hover:text-primary-foreground transition-smooth cursor-pointer"
                >
                  {city}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Users Say</h2>
            <p className="text-xl text-muted-foreground">Real stories from real celebrations</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="shadow-soft hover:shadow-medium transition-smooth">
                <CardContent className="p-8">
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">"{testimonial.content}"</p>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Planning?</h2>
          <p className="text-xl opacity-90 mb-8 text-balance">
            Join thousands of happy customers who found their perfect celebration setup
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="secondary" size="xl" asChild>
              <Link to="/smart-match">
                <Heart className="h-5 w-5" />
                Get Smart Match
              </Link>
            </Button>
            <Button variant="outline" size="xl" className="bg-white/10 border-white/20 text-white hover:bg-white/20" asChild>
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