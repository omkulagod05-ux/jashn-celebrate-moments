import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Grid, List, Camera, Music, UtensilsCrossed, Palette, Users, Star, Phone, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAdvancedSearch } from '@/hooks/useAdvancedSearch';
import SearchAutocomplete from '@/components/ui/search-autocomplete';
import AdvancedFilters from '@/components/ui/advanced-filters';
import SearchHighlight from '@/components/ui/search-highlight';
import NoResults from '@/components/ui/no-results';
import { SEOHelmet, generateBreadcrumbStructuredData } from '@/components/SEOHelmet';
import { defaultSEO } from '@/hooks/useSEO';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { InquiryModal } from '@/components/InquiryModal';
import MaggicalHeader from '@/components/ui/MagicalHeader';
import {motion} from "framer-motion"

interface SearchFilters {
  city: string;
  budget: string;
  category: string;
  priceRange?: number[];
  verifiedOnly?: boolean;
  availableOnly?: boolean;
  area?: string;
}

interface ServiceProvider {
  id: string;
  title: string;
  slug: string;
  city: string;
  address: string;
  starting_price: number;
  images: any[];
  verified_by_jashn: boolean;
  type: 'service';
  description: string;
  category: string;
  owner_id: string;
}

const ServiceProviders = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<SearchFilters>({
    city: '',
    budget: '',
    category: ''
  });
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const { toast } = useToast();

  // Advanced search hook
  const {
    searchTerm,
    setSearchTerm,
    search,
    suggestions,
    popularSearches,
    trackSearch
  } = useAdvancedSearch({
    data: providers,
    searchKeys: ['title', 'city', 'description', 'category'],
    threshold: 0.4
  });

  const serviceCategories = [
    { id: 'event-management', label: 'Event Management', icon: Users },
    { id: 'photography', label: 'Photography', icon: Camera },
    { id: 'videography', label: 'Videography', icon: Camera },
    { id: 'catering', label: 'Catering', icon: UtensilsCrossed },
    { id: 'music-dj', label: 'Music & DJ', icon: Music },
    { id: 'decoration', label: 'Decoration', icon: Palette },
    { id: 'makeup-hair', label: 'Makeup & Hair', icon: Palette },
    { id: 'transportation', label: 'Transportation', icon: Users },
    { id: 'entertainment', label: 'Entertainment', icon: Music },
    { id: 'floral', label: 'Floral Design', icon: Palette }
  ];

  const budgetRanges = [
    { label: 'Under ₹25,000', value: '0-25000' },
    { label: '₹25,000 - ₹50,000', value: '25000-50000' },
    { label: '₹50,000 - ₹1,00,000', value: '50000-100000' },
    { label: '₹1,00,000 - ₹2,50,000', value: '100000-250000' },
    { label: 'Above ₹2,50,000', value: '250000+' }
  ];

  useEffect(() => {
    fetchProviders();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [providers, filters, searchTerm]);

  const fetchProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .eq('type', 'service')
        .order('verified_by_jashn', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProviders((data || []).map(item => ({
        ...item,
        type: 'service' as const,
        images: Array.isArray(item.images) ? item.images : []
      })));
    } catch (error) {
      console.error('Error fetching service providers:', error);
      toast({
        title: "Error",
        description: "Failed to load service providers. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    // Use advanced search if there's a search term
    let filtered = searchTerm ? search(searchTerm) : providers;

    // Apply additional filters
    filtered = filtered.filter(provider => {
      // City filter
      if (filters.city && !provider.city.toLowerCase().includes(filters.city.toLowerCase())) {
        return false;
      }

      // Category filter
      if (filters.category && provider.category !== filters.category) {
        return false;
      }

      // Budget filter
      if (filters.budget) {
        const [min, max] = filters.budget.split('-').map(b => parseInt(b.replace('+', '')));
        if (provider.starting_price) {
          if (max && provider.starting_price > max) return false;
          if (provider.starting_price < min) return false;
        }
      }

      // Price range filter
      if (filters.priceRange) {
        const [min, max] = filters.priceRange;
        if (provider.starting_price) {
          if (provider.starting_price < min || provider.starting_price > max) return false;
        }
      }

      // Verified only filter
      if (filters.verifiedOnly && !provider.verified_by_jashn) {
        return false;
      }

      return true;
    });

    // Sort by relevance and verification status
    filtered.sort((a, b) => {
      if (a.verified_by_jashn && !b.verified_by_jashn) return -1;
      if (!a.verified_by_jashn && b.verified_by_jashn) return 1;
      if (a.searchScore && b.searchScore) return a.searchScore - b.searchScore;
      return 0;
    });

    setFilteredProviders(filtered);

    // Track search analytics
    if (searchTerm && searchTerm.length > 2) {
      trackSearch(searchTerm, filtered);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      city: '',
      budget: '',
      category: '',
      priceRange: [0, 500000],
      verifiedOnly: false,
      availableOnly: false
    });
    setSearchTerm('');
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = serviceCategories.find(cat => cat.id === categoryId);
    return category ? category.icon : Users;
  };

  const handleViewDetails = (provider: ServiceProvider) => {
    navigate(`/service/${provider.slug}`);
  };

  const handleSendInquiry = (provider: ServiceProvider) => {
    setSelectedProvider(provider);
    setIsInquiryOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('serviceProviders.loading')}</p>
        </div>
      </div>
    );
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Service Providers', url: '/service-providers' }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <SEOHelmet
        {...defaultSEO.serviceProviders}
        keywords={`${defaultSEO.serviceProviders.keywords}, ${searchTerm}, ${filters.city}`}
        structuredData={generateBreadcrumbStructuredData(breadcrumbs)}
        url="/service-providers"
      />

      <div className="container mx-auto px-4 py-8">

        <MaggicalHeader star={true} className='font-bold bg-gradient-primary bg-clip-text text-transparent mb-4 text-3xl' title='Find Your Perfect Service Providers ' subtitle='Connect with trusted professionals who make your celebrations truly magical' />


        {/* Service Categories */}
        <div className="mb-8">
          <motion.h2
            className="text-2xl font-semibold mb-4"
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            {t('serviceProviders.browseByCategory')}
          </motion.h2>

          <motion.div
            className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-4"
            initial="hidden"
            whileInView="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.05 } },
            }}
            viewport={{ once: true }}
          >
            {serviceCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <motion.div
                  key={category.id}
                  variants={{
                    hidden: { opacity: 0, x: index % 2 === 0 ? -40 : 40 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.5, ease: "easeOut" },
                    },
                  }}
                >
                  <Card
                    className={`cursor-pointer transition-elegant hover:-translate-y-1 text-center p-4 bg-cream/50 ${filters.category === category.id
                        ? 'ring-2 ring-warm-orange shadow-warm'
                        : ''
                      }`}
                    onClick={() =>
                      handleFilterChange(
                        'category',
                        filters.category === category.id ? '' : category.id
                      )
                    }
                  >
                    <IconComponent className="w-8 h-8 mx-auto mb-2 text-warm-orange" />
                    <p className="text-xs font-medium text-warm-maroon">
                      {category.label}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Advanced Search */}
        <div className="mb-8">
          <SearchAutocomplete
            value={searchTerm}
            onChange={setSearchTerm}
            suggestions={suggestions}
            popularSearches={popularSearches}
            placeholder={t('serviceProviders.searchPlaceholder')}
          />
        </div>

        {/* Advanced Filters */}
        <div className="mb-8">
          <AdvancedFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={clearFilters}
            budgetRanges={budgetRanges}
            categories={serviceCategories}
            showCategories={true}
          />
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm text-muted-foreground">
            {t('serviceProviders.providersFound', { count: filteredProviders.length })}
            {searchTerm && ` ${t('serviceProviders.for')} "${searchTerm}"`}
          </span>
          <div className="flex gap-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Results */}
        {filteredProviders.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {filteredProviders.map(provider => {
              const CategoryIcon = getCategoryIcon(provider.category);
              return (
                <Card key={provider.id} className="overflow-hidden transition-elegant hover:-translate-y-1 hover:shadow-warm bg-cream/30">
                  <div className="relative">
                    {provider.images[0] && (
                      <img
                        src={provider.images[0]}
                        alt={provider.title}
                        className={`w-full object-cover ${viewMode === 'grid' ? 'h-56' : 'h-64 md:h-56'}`}
                      />
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                      {provider.verified_by_jashn && (
                        <Badge className="bg-gradient-warm text-white shadow-warm">
                          <Star className="w-3 h-3 mr-1 fill-current" />
                          Verified
                        </Badge>
                      )}
                      <Button variant="secondary" size="sm" className="p-2 bg-white/90 hover:bg-white">
                        <Heart className="w-4 h-4 text-warm-orange" />
                      </Button>
                    </div>
                    {provider.category && (
                      <div className="absolute bottom-2 left-2">
                        <Badge className="bg-cream/95 text-white border-warm-orange/20">
                          <CategoryIcon className="w-3 h-3 mr-1" />
                          
                          {/* {serviceCategories.find(cat => cat.id === provider.category)?.label || provider.category} */}
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6 bg-cream/50">
                    <div className={`${viewMode === 'list' ? 'md:flex md:justify-between' : ''}`}>
                      <div className={`${viewMode === 'list' ? 'md:flex-1' : ''}`}>
                        <h3 className="font-display font-semibold text-lg mb-2 text-warm-maroon">{provider.title}</h3>
                        <div className="space-y-2 text-sm text-warm-gray mb-3">
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {provider.city}
                          </p>
                          <p className="flex items-center gap-2 font-semibold text-warm-orange">
                            <DollarSign className="w-4 h-4" />
                            {t('serviceProviders.startingFrom')} ₹{provider.starting_price?.toLocaleString() || t('serviceProviders.contactForPrice')}
                          </p>
                        </div>
                        {provider.description && viewMode === 'list' && (
                          <p className="text-sm text-warm-gray mb-3 line-clamp-2">
                            {provider.description}
                          </p>
                        )}
                      </div>
                      <div className={`flex gap-2 ${viewMode === 'list' ? 'md:flex-col md:justify-center md:ml-4' : ''}`}>
                        <Button variant="outline" size="sm" className="flex-1 transition-elegant hover:-translate-y-0.5 border-warm-maroon/20 text-warm-maroon hover:bg-warm-maroon/5" onClick={() => handleViewDetails(provider)}>
                          {t('common.viewDetails')}
                        </Button>
                        <Button variant="gradient" size="sm" className="flex-1 transition-elegant hover:-translate-y-0.5" onClick={() => handleSendInquiry(provider)}>
                          <Phone className="w-4 h-4 mr-1" />
                          {t('common.contact')}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">{t('serviceProviders.noResults')}</p>
            <Button variant="outline" onClick={clearFilters}>
              {t('common.clearAllFilters')}
            </Button>
          </div>
        )}

        {/* Inquiry Modal */}
        {selectedProvider && (
          <InquiryModal
            isOpen={isInquiryOpen}
            onClose={() => setIsInquiryOpen(false)}
            listing={selectedProvider}
            ownerProfile={null}
          />
        )}
      </div>
    </div>
  );
};

export default ServiceProviders;