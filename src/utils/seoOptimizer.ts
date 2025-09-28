import { supabase } from '@/integrations/supabase/client';

export interface SEOData {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'business.business';
  structuredData?: object;
}

export const generateSitemap = async (): Promise<string> => {
  const baseUrl = window.location.origin;
  const now = new Date().toISOString();
  
  try {
    // Fetch all published listings
    const { data: listings } = await supabase
      .from('listings')
      .select('id, slug, updated_at, type')
      .eq('status', 'published');

    const staticPages = [
      { url: '', priority: '1.0', changefreq: 'daily', lastmod: now },
      { url: '/find-venues', priority: '0.9', changefreq: 'daily', lastmod: now },
      { url: '/service-providers', priority: '0.9', changefreq: 'daily', lastmod: now },
      { url: '/smart-match', priority: '0.8', changefreq: 'weekly', lastmod: now },
      { url: '/how-it-works', priority: '0.7', changefreq: 'monthly', lastmod: now },
      { url: '/contact', priority: '0.6', changefreq: 'monthly', lastmod: now },
      { url: '/terms', priority: '0.5', changefreq: 'yearly', lastmod: now }
    ];

    const listingPages = listings?.map(listing => ({
      url: `/${listing.type === 'venue' ? 'venue' : 'service'}/${listing.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: listing.updated_at
    })) || [];

    const allPages = [...staticPages, ...listingPages];

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${page.lastmod || now}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    return sitemapXml;
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return '';
  }
};

export const generateRobotsTxt = (): string => {
  const baseUrl = window.location.origin;
  
  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /dashboard/
Disallow: /auth/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml

# Crawl-delay for polite crawling
Crawl-delay: 1

# Allow specific search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Slurp
Allow: /

User-agent: DuckDuckBot
Allow: /`;
};

export const generateVenueStructuredData = (venue: any) => {
  return {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    "name": venue.title,
    "description": venue.description,
    "address": venue.address ? {
      "@type": "PostalAddress",
      "streetAddress": venue.address,
      "addressLocality": venue.city,
      "addressCountry": "IN"
    } : undefined,
    "url": `${window.location.origin}/venue/${venue.slug}`,
    "image": venue.images?.[0] ? `${window.location.origin}${venue.images[0]}` : undefined,
    "maximumAttendeeCapacity": venue.capacity,
    "amenityFeature": venue.amenities?.map((amenity: string) => ({
      "@type": "LocationFeatureSpecification",
      "name": amenity
    })),
    "priceRange": venue.starting_price ? `₹${venue.starting_price}+` : undefined,
    "aggregateRating": venue.averageRating ? {
      "@type": "AggregateRating",
      "ratingValue": venue.averageRating,
      "reviewCount": venue.reviewCount || 0
    } : undefined
  };
};

export const generateServiceStructuredData = (service: any) => {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": service.title,
    "description": service.description,
    "address": service.address ? {
      "@type": "PostalAddress",
      "streetAddress": service.address,
      "addressLocality": service.city,
      "addressCountry": "IN"
    } : undefined,
    "url": `${window.location.origin}/service/${service.slug}`,
    "image": service.images?.[0] ? `${window.location.origin}${service.images[0]}` : undefined,
    "priceRange": service.starting_price ? `₹${service.starting_price}+` : undefined,
    "serviceType": service.category,
    "aggregateRating": service.averageRating ? {
      "@type": "AggregateRating",
      "ratingValue": service.averageRating,
      "reviewCount": service.reviewCount || 0
    } : undefined,
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service"
    }
  };
};

export const generateBreadcrumbStructuredData = (breadcrumbs: Array<{name: string, url: string}>) => {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": `${window.location.origin}${crumb.url}`
    }))
  };
};

export const generateOrganizationStructuredData = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Jashn",
    "description": "India's premier event venue and service provider marketplace",
    "url": window.location.origin,
    "logo": `${window.location.origin}/jashn-logo.png`,
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "areaServed": "IN",
      "availableLanguage": ["en", "hi", "bn", "gu", "mr", "ta", "te"]
    },
    "sameAs": [
      "https://www.facebook.com/jashn",
      "https://www.instagram.com/jashn",
      "https://twitter.com/jashn",
      "https://www.linkedin.com/company/jashn"
    ]
  };
};

export const generateReviewStructuredData = (reviews: any[]) => {
  if (!reviews || reviews.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "Review",
    "reviewBody": reviews[0].comment,
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": reviews[0].rating,
      "bestRating": 5
    },
    "author": {
      "@type": "Person",
      "name": reviews[0].user?.name || "Anonymous"
    },
    "datePublished": reviews[0].created_at
  };
};

export const updateMetaTags = (seoData: SEOData) => {
  // Update title
  document.title = seoData.title;

  // Update meta tags
  updateMetaTag('description', seoData.description);
  updateMetaTag('keywords', seoData.keywords?.join(', '));

  // Open Graph tags
  updateMetaTag('og:title', seoData.title, 'property');
  updateMetaTag('og:description', seoData.description, 'property');
  updateMetaTag('og:type', seoData.type || 'website', 'property');
  updateMetaTag('og:url', seoData.url || window.location.href, 'property');
  if (seoData.image) {
    updateMetaTag('og:image', seoData.image, 'property');
  }

  // Twitter Card tags
  updateMetaTag('twitter:card', 'summary_large_image', 'name');
  updateMetaTag('twitter:title', seoData.title, 'name');
  updateMetaTag('twitter:description', seoData.description, 'name');
  if (seoData.image) {
    updateMetaTag('twitter:image', seoData.image, 'name');
  }

  // Canonical URL
  updateCanonicalUrl(seoData.url || window.location.href);

  // Structured data
  if (seoData.structuredData) {
    addStructuredData(seoData.structuredData);
  }
};

const updateMetaTag = (name: string, content?: string, attribute: 'name' | 'property' = 'name') => {
  if (!content) return;

  let element = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
  
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  
  element.setAttribute('content', content);
};

const updateCanonicalUrl = (url: string) => {
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  
  canonical.setAttribute('href', url);
};

const addStructuredData = (data: object) => {
  // Remove existing structured data
  const existing = document.querySelector('script[type="application/ld+json"]');
  if (existing) {
    existing.remove();
  }

  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
};

export const calculateSEOScore = (pageData: {
  title?: string;
  description?: string;
  keywords?: string[];
  images?: string[];
  headings?: { h1: number; h2: number; h3: number };
  links?: { internal: number; external: number };
  structuredData?: boolean;
}) => {
  let score = 0;
  const issues: string[] = [];

  // Title (25 points)
  if (pageData.title) {
    if (pageData.title.length >= 30 && pageData.title.length <= 60) {
      score += 25;
    } else if (pageData.title.length > 0) {
      score += 15;
      issues.push(`Title length should be 30-60 characters (current: ${pageData.title.length})`);
    }
  } else {
    issues.push('Missing page title');
  }

  // Description (20 points)
  if (pageData.description) {
    if (pageData.description.length >= 120 && pageData.description.length <= 160) {
      score += 20;
    } else if (pageData.description.length > 0) {
      score += 10;
      issues.push(`Description length should be 120-160 characters (current: ${pageData.description.length})`);
    }
  } else {
    issues.push('Missing meta description');
  }

  // Keywords (10 points)
  if (pageData.keywords && pageData.keywords.length > 0) {
    score += 10;
  } else {
    issues.push('No keywords specified');
  }

  // Images (15 points)
  if (pageData.images && pageData.images.length > 0) {
    score += 15;
  } else {
    issues.push('No images found');
  }

  // Headings (15 points)
  if (pageData.headings) {
    if (pageData.headings.h1 === 1) {
      score += 10;
    } else if (pageData.headings.h1 === 0) {
      issues.push('Missing H1 tag');
    } else {
      issues.push('Multiple H1 tags found');
    }
    
    if (pageData.headings.h2 > 0) {
      score += 5;
    }
  }

  // Links (10 points)
  if (pageData.links) {
    if (pageData.links.internal > 0) {
      score += 5;
    }
    if (pageData.links.external > 0) {
      score += 5;
    }
  }

  // Structured Data (5 points)
  if (pageData.structuredData) {
    score += 5;
  } else {
    issues.push('No structured data found');
  }

  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';

  return { score, grade, issues };
};