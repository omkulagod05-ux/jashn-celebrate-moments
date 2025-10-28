import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Mail, Phone, MapPin, Instagram } from "lucide-react";
import jashnLogo from "@/assets/jashn-logo.png";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gradient-footer border-t border-warm-orange/20">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block transition-elegant hover:scale-105">
              <div className="inline-block bg-white rounded-xl p-3 shadow-soft">
                <img src={jashnLogo} alt="Jashn" className="h-8 w-auto" />
              </div>
            </Link>
            <p className="text-white/80 text-sm">
              {t('footer.companyDescription')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-3 w-full gap-5">
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-white">{t('footer.company')}</h3>
              <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
                <Link to="/find-venues" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.findVenues')}
                </Link>
                <Link to="/service-providers" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.serviceProviders')}
                </Link>
                <Link to="/smart-match" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.smartMatch')}
                </Link>
                <Link to="/how-it-works" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.howItWorks')}
                </Link>
              </nav>
            </div>

            {/* For Business */}
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-white">{t('footer.forBusiness')}</h3>
              <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
                <Link to="/list-venue" className="text-white/80 hover:text-white transition-elegant">
                  {t('footer.listYourBusiness')}
                </Link>
                <Link to="/list-service" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.listService')}
                </Link>
                <Link to="/dashboard" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.dashboard')}
                </Link>
              </nav>
            </div>

            {/* Support */}
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-white">{t('footer.support')}</h3>
              <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
                <Link to="/contact-us" className="text-white/80 hover:text-white transition-elegant">
                  {t('nav.contactUs')}
                </Link>
                <Link to="/terms" className="text-white/80 hover:text-white transition-elegant">
                  {t('footer.termsConditions')}
                </Link>
                <a href="mailto:letsjashnn@gmail.com" className="text-white/80 hover:text-white transition-elegant flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  letsjashnn@gmail.com
                </a>
                <a href="tel:+918050439798" className="text-white/80 hover:text-white transition-elegant flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  +91 8050439798
                </a>
                <a href="https://www.instagram.com/lets.jashn/" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-elegant flex items-center gap-2">
                  <Instagram className="h-4 w-4" />
                  @lets.jashn
                </a>
              </nav>
            </div>
          </div>

        </div>

        {/* Copyright Section - Mobile Focused */}
        {/* <div className="mt-8 pt-6 border-t border-white/20 text-center">
          <p className="text-white/70 text-sm flex flex-col items-center justify-center gap-1">
            Copyright Jashn Management Services LLP 
            <span className="mx-2">•</span>
            Made with <Heart className="h-4 w-4 text-red-500 fill-red-500 mx-1" /> for celebrations
          </p>
        </div> */}
      </div>
    </footer>
  );
}