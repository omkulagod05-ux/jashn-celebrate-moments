// Sitemap generation utility
export const generateSitemap = async () => {
  const baseUrl = window.location.origin;
  const currentDate = new Date().toISOString().split('T')[0];
  
  // Static pages
  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/find-venues', priority: '0.9', changefreq: 'daily' },
    { url: '/service-providers', priority: '0.9', changefreq: 'daily' },
    { url: '/smart-match', priority: '0.8', changefreq: 'weekly' },
    { url: '/how-it-works', priority: '0.7', changefreq: 'monthly' },
    { url: '/list-venue', priority: '0.8', changefreq: 'weekly' },
    { url: '/list-service', priority: '0.8', changefreq: 'weekly' },
    { url: '/contact-us', priority: '0.6', changefreq: 'monthly' },
    { url: '/terms', priority: '0.5', changefreq: 'yearly' },
  ];
  
  let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  // Add static pages
  staticPages.forEach(page => {
    sitemapXml += `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
  });

  sitemapXml += `
</urlset>`;

  return sitemapXml;
};

// Generate robots.txt content
export const generateRobotsTxt = () => {
  const baseUrl = window.location.origin;
  
  return `User-agent: *
Allow: /

# Sitemaps
Sitemap: ${baseUrl}/sitemap.xml

# Crawl-delay for respectful crawling
Crawl-delay: 1

# Allow all major search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Slurp
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: Baiduspider
Allow: /

User-agent: YandexBot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: LinkedInBot
Allow: /

# Block AI training crawlers if desired
# User-agent: ChatGPT-User
# Disallow: /

# User-agent: GPTBot
# Disallow: /

# User-agent: Google-Extended
# Disallow: /`;
};

// SEO score calculation utility
export const calculateSEOScore = (pageData: {
  title?: string;
  description?: string;
  keywords?: string;
  images?: string[];
  headings?: { h1: number; h2: number; h3: number };
  internalLinks?: number;
  structuredData?: boolean;
}) => {
  let score = 0;
  const issues: string[] = [];

  // Title check (20 points)
  if (pageData.title) {
    if (pageData.title.length >= 30 && pageData.title.length <= 60) {
      score += 20;
    } else if (pageData.title.length > 0) {
      score += 10;
      issues.push('Title should be between 30-60 characters');
    }
  } else {
    issues.push('Missing page title');
  }

  // Description check (20 points)
  if (pageData.description) {
    if (pageData.description.length >= 120 && pageData.description.length <= 160) {
      score += 20;
    } else if (pageData.description.length > 0) {
      score += 10;
      issues.push('Description should be between 120-160 characters');
    }
  } else {
    issues.push('Missing meta description');
  }

  // Keywords check (10 points)
  if (pageData.keywords) {
    score += 10;
  } else {
    issues.push('Missing meta keywords');
  }

  // Images with alt text (15 points)
  if (pageData.images && pageData.images.length > 0) {
    score += 15;
  } else {
    issues.push('No images found');
  }

  // Heading structure (15 points)
  if (pageData.headings) {
    if (pageData.headings.h1 === 1) {
      score += 10;
    } else if (pageData.headings.h1 > 1) {
      issues.push('Multiple H1 tags found');
    } else {
      issues.push('No H1 tag found');
    }
    
    if (pageData.headings.h2 > 0) {
      score += 5;
    } else {
      issues.push('No H2 tags found');
    }
  }

  // Internal links (10 points)
  if (pageData.internalLinks && pageData.internalLinks > 2) {
    score += 10;
  } else {
    issues.push('Too few internal links');
  }

  // Structured data (10 points)
  if (pageData.structuredData) {
    score += 10;
  } else {
    issues.push('No structured data found');
  }

  return {
    score: Math.min(score, 100),
    grade: score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F',
    issues
  };
};