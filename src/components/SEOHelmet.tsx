import React from 'react';
import { useSEO } from '@/hooks/useSEO';

interface SEOHelmetProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'place';
  structuredData?: object;
}

export const SEOHelmet: React.FC<SEOHelmetProps> = (props) => {
  useSEO(props);
  return null; // This component doesn't render anything visible
};

// Helper function to generate venue structured data
export const generateVenueStructuredData = (venue: any) => {
  return {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    "name": venue.title,
    "description": venue.description,
    "image": venue.images?.[0],
    "address": {
      "@type": "PostalAddress",
      "streetAddress": venue.location,
      "addressLocality": venue.city,
      "addressCountry": "IN"
    },
    "geo": venue.coordinates && {
      "@type": "GeoCoordinates",
      "latitude": venue.coordinates.lat,
      "longitude": venue.coordinates.lng
    },
    "aggregateRating": venue.average_rating && {
      "@type": "AggregateRating",
      "ratingValue": venue.average_rating,
      "reviewCount": venue.review_count || 0,
      "bestRating": 5,
      "worstRating": 1
    },
    "priceRange": venue.starting_price ? `₹${venue.starting_price}+` : undefined,
    "amenityFeature": venue.amenities?.map((amenity: string) => ({
      "@type": "LocationFeatureSpecification",
      "name": amenity
    })),
    "maximumAttendeeCapacity": venue.capacity,
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": venue.profiles?.phone,
      "contactType": "reservations"
    }
  };
};

// Helper function to generate service provider structured data
export const generateServiceStructuredData = (service: any) => {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": service.title,
    "description": service.description,
    "image": service.images?.[0],
    "address": {
      "@type": "PostalAddress",
      "addressLocality": service.location,
      "addressCountry": "IN"
    },
    "aggregateRating": service.average_rating && {
      "@type": "AggregateRating",
      "ratingValue": service.average_rating,
      "reviewCount": service.review_count || 0,
      "bestRating": 5,
      "worstRating": 1
    },
    "priceRange": service.starting_price ? `₹${service.starting_price}+` : undefined,
    "serviceType": service.category,
    "areaServed": service.location,
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": service.profiles?.phone,
      "contactType": "customer service"
    }
  };
};

// Helper function to generate breadcrumb structured data
export const generateBreadcrumbStructuredData = (breadcrumbs: Array<{name: string, url: string}>) => {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `${window.location.origin}${item.url}`
    }))
  };
};

// Helper function to generate organization structured data
export const generateOrganizationStructuredData = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Jashn",
    "description": "India's leading platform for finding venues and celebration services",
    "url": window.location.origin,
    "logo": `${window.location.origin}/jashn-logo.png`,
    "sameAs": [
      // Add social media URLs here when available
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "availableLanguage": ["English", "Hindi"]
    },
    "areaServed": {
      "@type": "Country",
      "name": "India"
    },
    "serviceType": [
      "Event Venue Booking",
      "Event Service Provider Directory",
      "Event Planning Services"
    ]
  };
};