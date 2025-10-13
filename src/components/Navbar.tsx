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
import { useAdmin } from "@/hooks/useAdmin";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NotificationCenter } from "@/components/NotificationCenter";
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
  const { isAdmin } = useAdmin();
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
        className="flex items-center gap-2 text-warm-maroon hover:text-warm-orange transition-smooth font-medium"
        onClick={onLinkClick}
      >
        <Heart className="h-4 w-4" />
        {t('nav.smartMatch')}
      </Link>
      
      <Link 
        to="/find-venues" 
        className="flex items-center gap-2 text-warm-maroon hover:text-warm-orange transition-smooth font-medium"
        onClick={onLinkClick}
      >
        <MapPin className="h-4 w-4" />
        {t('nav.findVenues')}
      </Link>
      
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 text-warm-maroon hover:text-warm-orange transition-smooth font-medium">
          <Users className="h-4 w-4" />
          {t('nav.serviceProviders')}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48 bg-cream/95 backdrop-blur-lg border-warm-orange/20">
          {serviceCategories.map((category) => (
            <DropdownMenuItem key={category} asChild className="text-warm-maroon hover:text-warm-orange hover:bg-warm-orange/10">
              <Link to={`/service-providers?category=${encodeURIComponent(category)}`}>
                {category}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <Link 
        to="/how-it-works" 
        className="text-warm-maroon hover:text-warm-orange transition-smooth font-medium"
        onClick={onLinkClick}
      >
        {t('nav.howItWorks')}
      </Link>
      
      <DropdownMenu>
        <DropdownMenuTrigger className=" text-start text-warm-maroon hover:text-warm-orange transition-smooth font-medium">
          {t('nav.cities')}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40 bg-cream/95 backdrop-blur-lg border-warm-orange/20">
          {cities.map((city) => (
            <DropdownMenuItem key={city} asChild className="text-warm-maroon hover:text-warm-orange hover:bg-warm-orange/10">
              <Link to={`/find-venues?city=${encodeURIComponent(city)}`}>
                {city}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <Link 
        to="/contact-us" 
        className="text-warm-maroon hover:text-warm-orange transition-smooth font-medium"
        onClick={onLinkClick}
      >
        {t('nav.contactUs')}
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-warm-orange/10 glass-nav shadow-soft backdrop-blur-lg bg-cream/80">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex h-20 items-center justify-between py-3">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 transition-elegant hover:opacity-80 hover:scale-105">
            <img src={jashnLogo} alt="Jashn" className="h-12 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLinks />
          </div>

          {/* Desktop Auth & CTA */}
          <div className="hidden md:flex items-center space-x-3">
            <LanguageSwitcher />
            {user && <NotificationCenter />}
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
                  <Link to="/dashboard">{t('nav.dashboard')}</Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">Admin Dashboard</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleSignOut}>
                  {t('nav.signOut')}
                </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="outline" onClick={() => navigate("/auth")}>
                {t('nav.signIn')}
              </Button>
            )}
            
            <Button variant="cta" asChild>
              <Link to="/list-venue">{t('nav.listVenue')}</Link>
            </Button>
            
            <Button variant="gradient" asChild>
              <Link to="/list-service">{t('nav.listService')}</Link>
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
              <SheetContent side="right" className="w-80 overflow-y-auto">
                <div className="flex flex-col space-y-8 mt-6 pb-safe">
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
                          {t('nav.dashboard')}
                        </Button>
                        {isAdmin && (
                          <Button 
                            variant="outline" 
                            className="w-full" 
                            onClick={() => {
                              navigate("/admin");
                              setIsMobileMenuOpen(false);
                            }}
                          >
                            Admin Dashboard
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          className="w-full" 
                          onClick={handleSignOut}
                        >
                          {t('nav.signOut')}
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
                        {t('nav.signIn')}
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
                      {t('nav.listVenue')}
                    </Button>
                    
                    <Button 
                      variant="gradient" 
                      className="w-full"
                      onClick={() => {
                        navigate("/list-service");
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      {t('nav.listService')}
                    </Button>
                    
                    <div className="mt-4 pt-4 border-t">
                      <LanguageSwitcher className="w-full" />
                    </div>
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