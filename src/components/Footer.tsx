import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Mail, Phone, MapPin } from "lucide-react";
import jashnLogo from "@/assets/jashn-logo.png";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gradient-subtle border-t border-border/50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <img src={jashnLogo} alt="Jashn" className="h-8 w-auto" />
            </Link>
            <p className="text-muted-foreground text-sm">
              {t('footer.companyDescription')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg mb-4">{t('footer.company')}</h3>
            <nav className="flex flex-col space-y-3 text-sm">
              <Link to="/find-venues" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.findVenues')}
              </Link>
              <Link to="/service-providers" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.serviceProviders')}
              </Link>
              <Link to="/smart-match" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.smartMatch')}
              </Link>
              <Link to="/how-it-works" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.howItWorks')}
              </Link>
            </nav>
          </div>

          {/* For Business */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg mb-4">{t('footer.forBusiness')}</h3>
            <nav className="flex flex-col space-y-3 text-sm">
              <Link to="/list-venue" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('footer.listYourBusiness')}
              </Link>
              <Link to="/list-service" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.listService')}
              </Link>
              <Link to="/dashboard" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.dashboard')}
              </Link>
            </nav>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg mb-4">{t('footer.support')}</h3>
            <nav className="flex flex-col space-y-3 text-sm">
              <Link to="/contact-us" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('nav.contactUs')}
              </Link>
              <Link to="/terms" className="text-muted-foreground hover:text-primary transition-elegant">
                {t('footer.termsConditions')}
              </Link>
              <a href="mailto:letsjashnn@gmail.com" className="text-muted-foreground hover:text-primary transition-elegant flex items-center gap-2">
                <Mail className="h-4 w-4" />
                letsjashnn@gmail.com
              </a>
              <a href="tel:+918050439798" className="text-muted-foreground hover:text-primary transition-elegant flex items-center gap-2">
                <Phone className="h-4 w-4" />
                +91 8050439798
              </a>
            </nav>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">
            {t('footer.copyright')}
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span className="text-muted-foreground text-sm">{t('footer.madeWith')}</span>
            <Heart className="h-4 w-4 text-red-500 fill-current" />
            <span className="text-muted-foreground text-sm">{t('footer.madeWithLove')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}