import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Users, Calendar, Star } from "lucide-react";
import { Link } from "react-router-dom";

export default function HowItWorks() {
  const steps = [
    {
      icon: Search,
      title: "Browse & Discover",
      description: "Search through hundreds of verified venues and service providers in your city. Filter by location, price, capacity, and amenities."
    },
    {
      icon: Users,
      title: "Connect & Inquire",
      description: "Contact venue owners and service providers directly. Share your event details and get personalized quotes."
    },
    {
      icon: Calendar,
      title: "Book & Plan",
      description: "Check availability, finalize booking details, and coordinate with your chosen vendors for a seamless event."
    },
    {
      icon: Star,
      title: "Review & Share",
      description: "After your event, share your experience by leaving reviews to help other event planners make informed decisions."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            How Jashn Works
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Your complete guide to planning unforgettable events with Jashn's marketplace
          </p>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <Card key={index} className="text-center">
                <CardHeader>
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {step.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* For Event Planners */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">For Event Planners</h2>
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <h3 className="text-2xl font-semibold mb-4">Find Perfect Venues</h3>
                <p className="text-muted-foreground mb-4">
                  Browse our curated collection of venues from intimate spaces to grand halls. 
                  Each listing includes detailed photos, amenities, pricing, and real reviews from previous events.
                </p>
                <Link to="/find-venues">
                  <Button>Browse Venues</Button>
                </Link>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row-reverse items-center gap-8">
              <div className="flex-1">
                <h3 className="text-2xl font-semibold mb-4">Hire Service Providers</h3>
                <p className="text-muted-foreground mb-4">
                  Connect with photographers, caterers, decorators, and other professionals. 
                  View portfolios, compare prices, and read testimonials to make informed decisions.
                </p>
                <Link to="/service-providers">
                  <Button variant="outline">Find Services</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* For Business Owners */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">For Business Owners</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>List Your Venue</CardTitle>
                <CardDescription>
                  Showcase your space to thousands of event planners
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground mb-6">
                  <li>• Professional photography support</li>
                  <li>• Detailed analytics dashboard</li>
                  <li>• Direct inquiry management</li>
                  <li>• Calendar availability system</li>
                </ul>
                <Link to="/list-venue">
                  <Button className="w-full">List Your Venue</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Offer Your Services</CardTitle>
                <CardDescription>
                  Connect with clients looking for your expertise
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground mb-6">
                  <li>• Portfolio showcase features</li>
                  <li>• Customer review system</li>
                  <li>• Lead generation tools</li>
                  <li>• Booking management</li>
                </ul>
                <Link to="/list-service">
                  <Button variant="outline" className="w-full">List Your Service</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Planning?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of event planners who trust Jashn for their celebrations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/find-venues">
              <Button size="lg" variant="secondary">
                Find Venues
              </Button>
            </Link>
            <Link to="/service-providers">
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                Find Services
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}