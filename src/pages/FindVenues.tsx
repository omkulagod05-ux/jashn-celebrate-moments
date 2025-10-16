import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, DollarSign, Grid, List, Star, Phone, Heart, ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAdvancedSearch } from '@/hooks/useAdvancedSearch';
import SearchAutocomplete from '@/components/ui/search-autocomplete';
import AdvancedFilters from '@/components/ui/advanced-filters';
import SearchHighlight from '@/components/ui/search-highlight';
import NoResults from '@/components/ui/no-results';
import VoiceSearch from '@/components/VoiceSearch';
import MapSearch from '@/components/MapSearch';
import AIChatbot from '@/components/AIChatbot';
import { SEOHelmet, generateBreadcrumbStructuredData } from '@/components/SEOHelmet';
import { defaultSEO } from '@/hooks/useSEO';
import { useTranslation } from 'react-i18next';
import { useAIRecommendations } from '@/hooks/useAIRecommendations';
import { useNavigate } from 'react-router-dom';
import { InquiryModal } from '@/components/InquiryModal';
import SmartVoiceSearch from '@/components/venue/SmartPeaker';
import LiveLocationButton from '@/components/venue/LiveLocation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface SearchFilters {
  city: string;
  budget: string;
  capacity: string;
  date: string;
  amenities: string[];
  priceRange?: number[];
  verifiedOnly?: boolean;
  availableOnly?: boolean;
  area?: string;
}

interface Venue {
  id: string;
  title: string;
  slug: string;
  city: string;
  address: string;
  starting_price: number;
  capacity: number;
  images: any[];
  amenities: any[];
  verified_by_jashn: boolean;
  type: 'venue';
  description: string;
  owner_id: string;
}

const FindVenues = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<SearchFilters>({
    city: '',
    budget: '',
    capacity: '',
    date: '',
    amenities: []
  });
  const [showAIRecommendations, setShowAIRecommendations] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; radius: number } | null>(null);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const { toast } = useToast();

  // AI-powered recommendations
  const {
    recommendations: aiRecommendations,
    loading: aiLoading,
    trackRecommendationInteraction
  } = useAIRecommendations({
    listingType: 'venue',
    limit: 6,
    refreshTrigger: filters
  });

  // Advanced search hook
  const {
    searchTerm,
    setSearchTerm,
    search,
    suggestions,
    popularSearches,
    trackSearch
  } = useAdvancedSearch({
    data: venues,
    searchKeys: ['title', 'city', 'description', 'address'],
    threshold: 0.4
  });

  const distance = ["2", "5", "10", "20", "50", "100"]

  const budgetRanges = [
    { label: 'Under ₹25,000', value: '0-25000' },
    { label: '₹25,000 - ₹50,000', value: '25000-50000' },
    { label: '₹50,000 - ₹1,00,000', value: '50000-100000' },
    { label: '₹1,00,000 - ₹2,50,000', value: '100000-250000' },
    { label: 'Above ₹2,50,000', value: '250000+' }
  ];

  const commonAmenities = [
    'Parking', 'AC', 'Catering Kitchen', 'Sound System', 'Projector',
    'WiFi', 'Garden Area', 'Decorations Allowed', 'Photography Allowed'
  ];

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [venues, filters, searchTerm]);

  const fetchVenues = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .eq('type', 'venue')
        .order('verified_by_jashn', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVenues((data || []).map(item => ({
        ...item,
        type: 'venue' as const,
        images: Array.isArray(item.images) ? item.images : [],
        amenities: Array.isArray(item.amenities) ? item.amenities : []
      })));
    } catch (error) {
      console.error('Error fetching venues:', error);
      toast({
        title: t('common.error'),
        description: t('findVenues.loadError'),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    // Use advanced search if there's a search term
    let filtered = searchTerm ? search(searchTerm) : venues;

    // Apply location filter if set
    if (userLocation) {
      filtered = filtered.filter(venue => {
        // Mock distance calculation (in production, use real coordinates)
        const distance = Math.random() * 50; // Mock distance in km
        return distance <= userLocation.radius;
      });
    }

    // Apply additional filters
    filtered = filtered.filter(venue => {
      // City filter
      if (filters.city && !venue.city.toLowerCase().includes(filters.city.toLowerCase())) {
        return false;
      }

      // Capacity filter
      if (filters.capacity) {
        const capacity = parseInt(filters.capacity);
        if (venue.capacity && venue.capacity < capacity) {
          return false;
        }
      }

      // Budget filter
      if (filters.budget) {
        const [min, max] = filters.budget.split('-').map(b => parseInt(b.replace('+', '')));
        if (venue.starting_price) {
          if (max && venue.starting_price > max) return false;
          if (venue.starting_price < min) return false;
        }
      }

      // Price range filter
      if (filters.priceRange) {
        const [min, max] = filters.priceRange;
        if (venue.starting_price) {
          if (venue.starting_price < min || venue.starting_price > max) return false;
        }
      }

      // Amenities filter
      if (filters.amenities && filters.amenities.length > 0) {
        const venueAmenities = venue.amenities || [];
        const hasAllAmenities = filters.amenities.every(amenity =>
          venueAmenities.some((va: any) => va.key === amenity || va === amenity)
        );
        if (!hasAllAmenities) return false;
      }

      // Verified only filter
      if (filters.verifiedOnly && !venue.verified_by_jashn) {
        return false;
      }

      return true;
    });

    // Sort by relevance (search score) and verification status
    filtered.sort((a, b) => {
      if (a.verified_by_jashn && !b.verified_by_jashn) return -1;
      if (!a.verified_by_jashn && b.verified_by_jashn) return 1;
      if (a.searchScore && b.searchScore) return a.searchScore - b.searchScore;
      return 0;
    });

    setFilteredVenues(filtered);

    // Track search analytics
    if (searchTerm && searchTerm.length > 2) {
      trackSearch(searchTerm, filtered);
    }

    // Show AI recommendations when no results found
    setShowAIRecommendations(filtered.length === 0 && (searchTerm !== '' || Object.values(filters).some(f => Array.isArray(f) ? f.length > 0 : f !== '')));
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string | string[]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const clearFilters = () => {
    setFilters({
      city: '',
      budget: '',
      capacity: '',
      date: '',
      amenities: [],
      priceRange: [0, 500000],
      verifiedOnly: false,
      availableOnly: false
    });
    setSearchTerm('');
    setUserLocation(null);
    setShowAIRecommendations(false);
  };

  const handleLocationFilter = (location: { lat: number; lng: number; radius: number }) => {
    setUserLocation(location);
  };

  const handleVenueSelect = (venue: any) => {
    // Navigate to venue detail or add to filters
    toast({
      title: 'Venue Selected',
      description: `Selected ${venue.title} in ${venue.city}`,
    });
  };

  const handleVoiceSearch = (query: string) => {
    setSearchTerm(query);
    toast({
      title: 'Voice Search',
      description: `Searching for: "${query}"`,
    });
  };

  const handleViewDetails = (venue: Venue) => {
    navigate(`/venue/${venue.slug}`);
  };

  const handleSendInquiry = (venue: Venue) => {
    setSelectedVenue(venue);
    setIsInquiryOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="animate-pulse">
              <div className="h-10 bg-muted rounded-lg w-1/3 mx-auto mb-4"></div>
              <div className="h-6 bg-muted rounded-lg w-1/2 mx-auto"></div>
            </div>
          </div>
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg h-48 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Find Venues', url: '/find-venues' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHelmet
        {...defaultSEO.findVenues}
        keywords={`${defaultSEO.findVenues.keywords}, ${searchTerm}, ${filters.city}`}
        structuredData={generateBreadcrumbStructuredData(breadcrumbs)}
        url="/find-venues"
      />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12 animate-fade-in px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
            Find Your Perfect <span className="text-accent">Venue</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg lg:text-xl max-w-3xl mx-auto">
            Discover amazing venues for your special celebration ✨
          </p>
        </div>

        {/* Advanced Search with Voice */}
        <SmartVoiceSearch
          sendVoiceToFront={(value) => console.log("yes i got in front", value)}
          onSearch={(query) => console.log("Search triggered for:", query)}
          onFilterChange={(key, value) => console.log("Filter changed for:", key, value)}
        />


        {/* Advanced Filters  */}
        <div className="flex gap-2 py-4 overflow-x-auto">
          <AdvancedFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={clearFilters}
            budgetRanges={budgetRanges}
            amenities={commonAmenities}
            showAmenities={true}
          />
          <LiveLocationButton onLocationFetched={(data) => console.log(data)} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="flex items-center text-white gap-2 text-warm-maroon hover:text-warm-orange transition-smooth font-medium">
                <span className='text-white'>Radius</span>
                <ChevronDown className="h-4 w-4 text-white" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              className="bg-white backdrop-blur-lg border border-warm-orange/20 rounded-lg shadow-md"
            >
              {distance?.map((category) => (
                <DropdownMenuItem
                  key={category}
                  onSelect={() => {
                    if (userLocation?.lat && userLocation?.lng) {
                      setUserLocation({
                        ...userLocation,
                        radius: Number(category),
                      });
                    }
                  }}
                  className="cursor-pointer text-warm-maroon hover:text-warm-orange hover:bg-warm-orange/10 transition"
                >
                  {category} km
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm text-muted-foreground">
            {t('findVenues.venuesFound', { count: filteredVenues.length })}
            {searchTerm && ` ${t('findVenues.for')} "${searchTerm}"`}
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
        {filteredVenues.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {filteredVenues.map(venue => (
              <Card key={venue.id} className="overflow-hidden card-hover group">
                <div className="relative">
                  {venue.images[0] && (
                    <img
                      src={venue.images[0]}
                      alt={venue.title}
                      className={`w-full object-cover transition-elegant group-hover:scale-110 ${viewMode === 'grid' ? 'h-56' : 'h-64 md:h-48'}`}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.svg';
                      }}
                    />
                  )}
                  <div className="absolute top-3 right-3 flex gap-2">
                    {venue.verified_by_jashn && (
                      <Badge className="bg-accent text-white shadow-medium border-0">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        {t('common.verified')}
                      </Badge>
                    )}
                    <Button variant="secondary" size="sm" className="p-2 bg-white/90 backdrop-blur-sm transition-elegant hover:scale-110 hover:bg-white">
                      <Heart className="w-4 h-4 text-primary" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className={`${viewMode === 'list' ? 'md:flex md:justify-between' : ''}`}>
                    <div className={`${viewMode === 'list' ? 'md:flex-1' : ''}`}>
                      <h3 className="font-display font-semibold text-xl mb-3 group-hover:text-primary transition-elegant">
                        <SearchHighlight text={venue.title} searchTerm={searchTerm} />
                      </h3>
                      <div className="space-y-2 text-sm text-muted-foreground mb-4">
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-primary" />
                          <SearchHighlight text={venue.city} searchTerm={searchTerm} />
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-primary" />
                          {t('common.capacity')}: <span className="font-medium">{venue.capacity || t('findVenues.contactForDetails')}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-accent" />
                          {t('findVenues.startingFrom')} <span className="font-display font-bold text-accent text-lg">₹{venue.starting_price?.toLocaleString() || t('findVenues.contactForPrice')}</span>
                        </p>
                      </div>
                      {venue.description && viewMode === 'list' && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {venue.description}
                        </p>
                      )}
                    </div>
                    <div className={`flex gap-2 ${viewMode === 'list' ? 'md:flex-col md:justify-center md:ml-4' : ''}`}>
                      <Button variant="outline" size="sm" className="flex-1 transition-elegant hover:-translate-y-0.5 hover:border-primary" onClick={() => handleViewDetails(venue)}>
                        {t('common.viewDetails')}
                      </Button>
                      <Button variant="gradient" size="sm" className="flex-1 transition-elegant hover:-translate-y-0.5" onClick={() => handleSendInquiry(venue)}>
                        <Phone className="w-4 h-4 mr-1" />
                        {t('common.inquire')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {/* AI Recommendations */}
            {showAIRecommendations && aiRecommendations.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  🤖 AI Recommendations for You
                </h3>
                <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  {aiRecommendations.map(venue => (
                    <Card
                      key={venue.id}
                      className="overflow-hidden card-hover border-primary/20 bg-gradient-warm"
                      onClick={() => trackRecommendationInteraction(venue.id, 'click')}
                    >
                      <div className="relative">
                        {venue.images[0] && (
                          <img
                            src={venue.images[0]}
                            alt={venue.title}
                            className="w-full h-56 object-cover"
                            loading="lazy"
                          />
                        )}
                        <Badge className="absolute top-3 left-3 bg-gradient-primary shadow-medium">
                          AI Match: {Math.round(venue.recommendation_score * 100)}%
                        </Badge>
                      </div>
                      <CardContent className="p-6">
                        <h3 className="font-display font-semibold text-xl mb-2">{venue.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3 italic">{venue.recommendation_reason}</p>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {venue.city}
                          </p>
                          <p className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            ₹{venue.starting_price?.toLocaleString()}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <NoResults
              searchTerm={searchTerm}
              onClearFilters={clearFilters}
              suggestions={suggestions.map(s => s.value)}
              popularSearches={popularSearches}
              onSuggestionClick={setSearchTerm}
            />
          </div>
        )}

        {/* AI Chatbot */}
        <AIChatbot />

        {/* Inquiry Modal */}
        {selectedVenue && (
          <InquiryModal
            isOpen={isInquiryOpen}
            onClose={() => setIsInquiryOpen(false)}
            listing={selectedVenue}
            ownerProfile={null}
          />
        )}
      </div>
    </div>
  );
};

export default FindVenues;