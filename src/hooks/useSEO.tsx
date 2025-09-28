import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SEOData {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'place';
  structuredData?: object;
}

export const useSEO = (seoData: SEOData) => {
  const location = useLocation();
  
  useEffect(() => {
    // Update title
    if (seoData.title) {
      document.title = seoData.title;
    }
    
    // Update meta tags
    updateMetaTag('description', seoData.description);
    updateMetaTag('keywords', seoData.keywords);
    
    // Update Open Graph tags
    updateMetaTag('og:title', seoData.title, 'property');
    updateMetaTag('og:description', seoData.description, 'property');
    updateMetaTag('og:type', seoData.type || 'website', 'property');
    updateMetaTag('og:url', `${window.location.origin}${seoData.url || location.pathname}`, 'property');
    updateMetaTag('og:image', seoData.image, 'property');
    
    // Update Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image', 'name');
    updateMetaTag('twitter:title', seoData.title, 'name');
    updateMetaTag('twitter:description', seoData.description, 'name');
    updateMetaTag('twitter:image', seoData.image, 'name');
    
    // Update canonical URL
    updateCanonicalUrl(`${window.location.origin}${seoData.url || location.pathname}`);
    
    // Add structured data
    if (seoData.structuredData) {
      addStructuredData(seoData.structuredData);
    }
    
    return () => {
      // Cleanup function can be added here if needed
    };
  }, [seoData, location.pathname]);
};

const updateMetaTag = (name: string, content?: string, attribute: 'name' | 'property' = 'name') => {
  if (!content) return;
  
  let element = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
  
  if (element) {
    element.content = content;
  } else {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    element.content = content;
    document.head.appendChild(element);
  }
};

const updateCanonicalUrl = (url: string) => {
  let element = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (element) {
    element.href = url;
  } else {
    element = document.createElement('link');
    element.rel = 'canonical';
    element.href = url;
    document.head.appendChild(element);
  }
};

const addStructuredData = (data: object) => {
  // Remove existing structured data
  const existingScript = document.querySelector('script[type="application/ld+json"]');
  if (existingScript) {
    existingScript.remove();
  }
  
  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
};

// Predefined SEO configurations for common pages
export const defaultSEO = {
  home: {
    title: 'Jashn - Celebrate Moments | Find Perfect Venues & Celebration Services',
    description: 'Find the perfect venue and celebration services for weddings, birthdays, corporate events. Verified venues and service providers across India.',
    keywords: 'event venues, wedding venues, birthday party venues, corporate events, celebration services, event planning',
    type: 'website' as const,
  },
  findVenues: {
    title: 'Find Event Venues | Wedding Halls, Party Venues & More | Jashn',
    description: 'Discover amazing venues for your events. Browse wedding halls, banquet halls, party venues, and more. Book verified venues with transparent pricing.',
    keywords: 'find venues, wedding halls, banquet halls, party venues, event venues booking',
    type: 'website' as const,
  },
  serviceProviders: {
    title: 'Event Service Providers | Photographers, Decorators & More | Jashn',
    description: 'Connect with trusted event service providers. Find photographers, decorators, caterers, DJs and more for your celebrations.',
    keywords: 'event services, photographers, decorators, caterers, DJ services, event planning services',
    type: 'website' as const,
  },
};