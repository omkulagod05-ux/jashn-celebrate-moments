import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Grid, List, Search, Camera, Music, UtensilsCrossed, Palette, Users, Star, Phone, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SearchFilters {
  city: string;
  budget: string;
  category: string;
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
  type: string;
  description: string;
  category: string;
}

const ServiceProviders = () => {
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<SearchFilters>({
    city: '',
    budget: '',
    category: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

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
    let filtered = providers.filter(provider => {
      // Search term filter
      if (searchTerm && !provider.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !provider.city.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !provider.category?.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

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

      return true;
    });

    setFilteredProviders(filtered);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      city: '',
      budget: '',
      category: ''
    });
    setSearchTerm('');
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = serviceCategories.find(cat => cat.id === categoryId);
    return category ? category.icon : Users;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading service providers...</p>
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
            Service Providers
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Find trusted professionals to make your celebration perfect
          </p>
        </div>

        {/* Service Categories */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-4">
            {serviceCategories.map(category => {
              const IconComponent = category.icon;
              return (
                <Card 
                  key={category.id} 
                  className={`cursor-pointer hover-scale text-center p-4 ${filters.category === category.id ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => handleFilterChange('category', filters.category === category.id ? '' : category.id)}
                >
                  <IconComponent className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-xs font-medium">{category.label}</p>
                </Card>
              );
            })}
          </div>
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
                placeholder="Search service providers by name, city, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

              {/* Category */}
              <div className="space-y-2">
                <Label>Service Category</Label>
                <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceCategories.map(category => (
                      <SelectItem key={category.id} value={category.id}>{category.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {filteredProviders.length} providers found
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
        {filteredProviders.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {filteredProviders.map(provider => {
              const CategoryIcon = getCategoryIcon(provider.category);
              return (
                <Card key={provider.id} className="overflow-hidden hover-scale">
                  <div className="relative">
                    {provider.images[0] && (
                      <img 
                        src={provider.images[0]} 
                        alt={provider.title}
                        className={`w-full object-cover ${viewMode === 'grid' ? 'h-48' : 'h-64 md:h-48'}`}
                      />
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                      {provider.verified_by_jashn && (
                        <Badge className="bg-primary text-primary-foreground">
                          <Star className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                      <Button variant="secondary" size="sm" className="p-2">
                        <Heart className="w-4 h-4" />
                      </Button>
                    </div>
                    {provider.category && (
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="secondary" className="bg-white/90 text-gray-800">
                          <CategoryIcon className="w-3 h-3 mr-1" />
                          {serviceCategories.find(cat => cat.id === provider.category)?.label || provider.category}
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className={`${viewMode === 'list' ? 'md:flex md:justify-between' : ''}`}>
                      <div className={`${viewMode === 'list' ? 'md:flex-1' : ''}`}>
                        <h3 className="font-semibold text-lg mb-2">{provider.title}</h3>
                        <div className="space-y-2 text-sm text-muted-foreground mb-3">
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {provider.city}
                          </p>
                          <p className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Starting from ₹{provider.starting_price?.toLocaleString() || 'Contact for price'}
                          </p>
                        </div>
                        {provider.description && viewMode === 'list' && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {provider.description}
                          </p>
                        )}
                      </div>
                      <div className={`flex gap-2 ${viewMode === 'list' ? 'md:flex-col md:justify-center md:ml-4' : ''}`}>
                        <Button variant="outline" size="sm" className="flex-1">
                          View Details
                        </Button>
                        <Button size="sm" className="flex-1">
                          <Phone className="w-4 h-4 mr-1" />
                          Contact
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
            <p className="text-muted-foreground text-lg mb-4">No service providers found matching your criteria</p>
            <Button variant="outline" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceProviders;