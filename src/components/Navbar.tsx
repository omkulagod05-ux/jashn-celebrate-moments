import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Menu, X, Search, MapPin, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import jashnLogo from "@/assets/jashn-logo.png";

const serviceCategories = [
  "Event Management",
  "Catering",
  "Photography",
  "Decoration",
  "DJ & Music",
  "Makeup Artists",
  "Choreography",
  "Mehendi Artists",
];

const cities = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
];

export default function Navbar() {
  const { user, profile } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const NavLinks = ({ isMobile = false, onLinkClick = () => {} }) => (
    <>
      <Link 
        to="/smart-match" 
        className="flex items-center gap-2 text-foreground hover:text-primary transition-smooth"
        onClick={onLinkClick}
      >
        <Heart className="h-4 w-4" />
        Smart Match
      </Link>
      
      <Link 
        to="/find-venues" 
        className="flex items-center gap-2 text-foreground hover:text-primary transition-smooth"
        onClick={onLinkClick}
      >
        <MapPin className="h-4 w-4" />
        Find Venues
      </Link>
      
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 text-foreground hover:text-primary transition-smooth">
          <Users className="h-4 w-4" />
          Service Providers
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {serviceCategories.map((category) => (
            <DropdownMenuItem key={category} asChild>
              <Link to={`/service-providers?category=${encodeURIComponent(category)}`}>
                {category}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <Link 
        to="/how-it-works" 
        className="text-foreground hover:text-primary transition-smooth"
        onClick={onLinkClick}
      >
        How it works
      </Link>
      
      <DropdownMenu>
        <DropdownMenuTrigger className="text-foreground hover:text-primary transition-smooth">
          Cities
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40">
          {cities.map((city) => (
            <DropdownMenuItem key={city} asChild>
              <Link to={`/find-venues?city=${encodeURIComponent(city)}`}>
                {city}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <Link 
        to="/contact-us" 
        className="text-foreground hover:text-primary transition-smooth"
        onClick={onLinkClick}
      >
        Contact us
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img src={jashnLogo} alt="Jashn" className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLinks />
          </div>

          {/* Desktop Auth & CTA */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center text-white text-sm font-semibold">
                      {profile?.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm">{profile?.name || user.email}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut}>
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="outline" onClick={() => navigate("/auth")}>
                Sign in
              </Button>
            )}
            
            <Button variant="cta" asChild>
              <Link to="/list-venue">List a Venue</Link>
            </Button>
            
            <Button variant="gradient" asChild>
              <Link to="/list-service">List a Service</Link>
            </Button>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 mt-6">
                  <NavLinks isMobile onLinkClick={() => setIsMobileMenuOpen(false)} />
                  
                  <div className="border-t pt-6 space-y-3">
                    {user ? (
                      <>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
                          <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-semibold">
                            {profile?.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{profile?.name || user.email}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full" 
                          onClick={() => {
                            navigate("/dashboard");
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          Dashboard
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full" 
                          onClick={handleSignOut}
                        >
                          Sign out
                        </Button>
                      </>
                    ) : (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          navigate("/auth");
                          setIsMobileMenuOpen(false);
                        }}
                      >
                        Sign in
                      </Button>
                    )}
                    
                    <Button 
                      variant="cta" 
                      className="w-full"
                      onClick={() => {
                        navigate("/list-venue");
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      List a Venue
                    </Button>
                    
                    <Button 
                      variant="gradient" 
                      className="w-full"
                      onClick={() => {
                        navigate("/list-service");
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      List a Service
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}