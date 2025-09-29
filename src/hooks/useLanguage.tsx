import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

export const useLanguage = () => {
  const { i18n, t } = useTranslation();

  useEffect(() => {
    // Check for user's preferred language in localStorage
    const savedLanguage = localStorage.getItem('preferred-language');
    if (savedLanguage && savedLanguage !== i18n.language) {
      i18n.changeLanguage(savedLanguage);
    }
  }, [i18n]);

  const changeLanguage = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    localStorage.setItem('preferred-language', languageCode);
  };

  const formatCurrency = (amount: number) => {
    // Indian currency formatting with proper locale support
    const currentLanguage = i18n.language;
    
    // Use Indian numbering system for all languages
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const currentLanguage = i18n.language;
    
    // Use appropriate locale for date formatting
    const locale = currentLanguage === 'en' ? 'en-IN' : 
                   currentLanguage === 'hi' ? 'hi-IN' :
                   currentLanguage === 'ta' ? 'ta-IN' :
                   currentLanguage === 'te' ? 'te-IN' :
                   currentLanguage === 'bn' ? 'bn-IN' :
                   currentLanguage === 'gu' ? 'gu-IN' :
                   currentLanguage === 'mr' ? 'mr-IN' :
                   currentLanguage === 'kn' ? 'kn-IN' : 'en-IN';
    
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateObj);
  };

  const getTextDirection = () => {
    // Most Indian languages are LTR, but can be extended for RTL languages
    return 'ltr';
  };

  return {
    currentLanguage: i18n.language,
    changeLanguage,
    t,
    formatCurrency,
    formatDate,
    getTextDirection,
    isRTL: getTextDirection() === 'rtl',
  };
};