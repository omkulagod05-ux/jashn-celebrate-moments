import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Mail, Phone, MapPin } from "lucide-react";
import jashnLogo from "@/assets/jashn-logo.png";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gradient-warm-subtle border-t border-warm-orange/20">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2 transition-elegant hover:scale-105">
              <img src={jashnLogo} alt="Jashn" className="h-8 w-auto" />
            </Link>
            <p className="text-warm-gray text-sm">
              {t('footer.companyDescription')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-warm-maroon">{t('footer.company')}</h3>
            <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
              <Link to="/find-venues" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.findVenues')}
              </Link>
              <Link to="/service-providers" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.serviceProviders')}
              </Link>
              <Link to="/smart-match" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.smartMatch')}
              </Link>
              <Link to="/how-it-works" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.howItWorks')}
              </Link>
            </nav>
          </div>

          {/* For Business */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-warm-maroon">{t('footer.forBusiness')}</h3>
            <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
              <Link to="/list-venue" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('footer.listYourBusiness')}
              </Link>
              <Link to="/list-service" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.listService')}
              </Link>
              <Link to="/dashboard" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.dashboard')}
              </Link>
            </nav>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-base md:text-lg mb-3 md:mb-4 text-warm-maroon">{t('footer.support')}</h3>
            <nav className="flex flex-col space-y-2 md:space-y-3 text-sm">
              <Link to="/contact-us" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('nav.contactUs')}
              </Link>
              <Link to="/terms" className="text-warm-gray hover:text-warm-orange transition-elegant">
                {t('footer.termsConditions')}
              </Link>
              <a href="mailto:letsjashnn@gmail.com" className="text-warm-gray hover:text-warm-orange transition-elegant flex items-center gap-2">
                <Mail className="h-4 w-4" />
                letsjashnn@gmail.com
              </a>
              <a href="tel:+918050439798" className="text-warm-gray hover:text-warm-orange transition-elegant flex items-center gap-2">
                <Phone className="h-4 w-4" />
                +91 8050439798
              </a>
            </nav>
          </div>
        </div>

        <div className="border-t border-warm-orange/10 mt-8 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-warm-gray text-sm text-center md:text-left">
            {t('footer.copyright')}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-warm-gray text-sm">{t('footer.madeWith')}</span>
            <Heart className="h-5 w-5 text-warm-orange fill-current animate-pulse" />
            <span className="text-warm-gray text-sm">{t('footer.madeWithLove')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}