import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, DollarSign, Grid, List, Search, Filter, Star, Phone, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SearchFilters {
  city: string;
  budget: string;
  capacity: string;
  date: string;
  amenities: string[];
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
  type: string;
  description: string;
}

const FindVenues = () => {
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
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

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
        images: Array.isArray(item.images) ? item.images : [],
        amenities: Array.isArray(item.amenities) ? item.amenities : []
      })));
    } catch (error) {
      console.error('Error fetching venues:', error);
      toast({
        title: "Error",
        description: "Failed to load venues. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = venues.filter(venue => {
      // Search term filter
      if (searchTerm && !venue.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !venue.city.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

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

      // Amenities filter
      if (filters.amenities.length > 0) {
        const venueAmenities = venue.amenities || [];
        const hasAllAmenities = filters.amenities.every(amenity => 
          venueAmenities.some((va: any) => va.key === amenity || va === amenity)
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    });

    setFilteredVenues(filtered);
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
      amenities: []
    });
    setSearchTerm('');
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

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            Find Venues
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover perfect venues for your celebration across India
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Search & Filter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search venues by name or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* City */}
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  placeholder="Enter city"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                />
              </div>

              {/* Budget */}
              <div className="space-y-2">
                <Label>Budget Range</Label>
                <Select value={filters.budget} onValueChange={(value) => handleFilterChange('budget', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select budget" />
                  </SelectTrigger>
                  <SelectContent>
                    {budgetRanges.map(range => (
                      <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Capacity */}
              <div className="space-y-2">
                <Label>Minimum Capacity</Label>
                <Input
                  type="number"
                  placeholder="Number of guests"
                  value={filters.capacity}
                  onChange={(e) => handleFilterChange('capacity', e.target.value)}
                />
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label>Event Date</Label>
                <Input
                  type="date"
                  value={filters.date}
                  onChange={(e) => handleFilterChange('date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-2">
              <Label>Amenities</Label>
              <div className="flex flex-wrap gap-2">
                {commonAmenities.map(amenity => (
                  <Badge
                    key={amenity}
                    variant={filters.amenities.includes(amenity) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleAmenity(amenity)}
                  >
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {filteredVenues.length} venues found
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
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {filteredVenues.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {filteredVenues.map(venue => (
              <Card key={venue.id} className="overflow-hidden hover-scale">
                <div className="relative">
                  {venue.images[0] && (
                    <img 
                      src={venue.images[0]} 
                      alt={venue.title}
                      className={`w-full object-cover ${viewMode === 'grid' ? 'h-48' : 'h-64 md:h-48'}`}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.svg';
                      }}
                    />
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    {venue.verified_by_jashn && (
                      <Badge className="bg-primary text-primary-foreground">
                        <Star className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                    <Button variant="secondary" size="sm" className="p-2">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className={`${viewMode === 'list' ? 'md:flex md:justify-between' : ''}`}>
                    <div className={`${viewMode === 'list' ? 'md:flex-1' : ''}`}>
                      <h3 className="font-semibold text-lg mb-2">{venue.title}</h3>
                      <div className="space-y-2 text-sm text-muted-foreground mb-3">
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {venue.city}
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Capacity: {venue.capacity || 'Contact for details'}
                        </p>
                        <p className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          Starting from ₹{venue.starting_price?.toLocaleString() || 'Contact for price'}
                        </p>
                      </div>
                      {venue.description && viewMode === 'list' && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {venue.description}
                        </p>
                      )}
                    </div>
                    <div className={`flex gap-2 ${viewMode === 'list' ? 'md:flex-col md:justify-center md:ml-4' : ''}`}>
                      <Button variant="outline" size="sm" className="flex-1">
                        View Details
                      </Button>
                      <Button size="sm" className="flex-1">
                        <Phone className="w-4 h-4 mr-1" />
                        Inquire
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">No venues found matching your criteria</p>
            <Button variant="outline" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindVenues;