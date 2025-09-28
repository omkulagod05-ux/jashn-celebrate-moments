import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter, X } from 'lucide-react';

interface AdvancedFiltersProps {
  filters: any;
  onFilterChange: (key: string, value: any) => void;
  onClearFilters: () => void;
  budgetRanges?: Array<{ label: string; value: string }>;
  amenities?: string[];
  categories?: Array<{ id: string; label: string }>;
  showAmenities?: boolean;
  showCategories?: boolean;
}

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  budgetRanges = [],
  amenities = [],
  categories = [],
  showAmenities = false,
  showCategories = false
}) => {
  const handleAmenityToggle = (amenity: string) => {
    const currentAmenities = filters.amenities || [];
    const newAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter((a: string) => a !== amenity)
      : [...currentAmenities, amenity];
    onFilterChange('amenities', newAmenities);
  };

  const handlePriceRangeChange = (values: number[]) => {
    onFilterChange('priceRange', values);
  };

  const hasActiveFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== '' && value !== null && value !== undefined;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Advanced Filters
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Location Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>City</Label>
            <Input
              placeholder="Enter city"
              value={filters.city || ''}
              onChange={(e) => onFilterChange('city', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Area/Locality</Label>
            <Input
              placeholder="Enter area or locality"
              value={filters.area || ''}
              onChange={(e) => onFilterChange('area', e.target.value)}
            />
          </div>
        </div>

        {/* Budget Selection */}
        {budgetRanges.length > 0 && (
          <div className="space-y-2">
            <Label>Budget Range</Label>
            <Select 
              value={filters.budget || ''} 
              onValueChange={(value) => onFilterChange('budget', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select budget range" />
              </SelectTrigger>
              <SelectContent>
                {budgetRanges.map(range => (
                  <SelectItem key={range.value} value={range.value}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Custom Price Range Slider */}
        <div className="space-y-3">
          <Label>Custom Price Range</Label>
          <div className="px-2">
            <Slider
              min={0}
              max={500000}
              step={5000}
              value={filters.priceRange || [0, 500000]}
              onValueChange={handlePriceRangeChange}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground mt-1">
              <span>₹{(filters.priceRange?.[0] || 0).toLocaleString()}</span>
              <span>₹{(filters.priceRange?.[1] || 500000).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Capacity Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Minimum Capacity</Label>
            <Input
              type="number"
              placeholder="Number of guests"
              value={filters.capacity || ''}
              onChange={(e) => onFilterChange('capacity', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Event Date</Label>
            <Input
              type="date"
              value={filters.date || ''}
              onChange={(e) => onFilterChange('date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        {/* Categories (for services) */}
        {showCategories && categories.length > 0 && (
          <div className="space-y-2">
            <Label>Service Category</Label>
            <Select 
              value={filters.category || ''} 
              onValueChange={(value) => onFilterChange('category', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Amenities (for venues) */}
        {showAmenities && amenities.length > 0 && (
          <div className="space-y-3">
            <Label>Amenities</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {amenities.map(amenity => (
                <div key={amenity} className="flex items-center space-x-2">
                  <Checkbox
                    id={amenity}
                    checked={(filters.amenities || []).includes(amenity)}
                    onCheckedChange={() => handleAmenityToggle(amenity)}
                  />
                  <Label 
                    htmlFor={amenity} 
                    className="text-sm font-normal cursor-pointer"
                  >
                    {amenity}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Options */}
        <div className="space-y-3">
          <Label>Additional Options</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="verified"
                checked={filters.verifiedOnly || false}
                onCheckedChange={(checked) => onFilterChange('verifiedOnly', checked)}
              />
              <Label htmlFor="verified" className="text-sm font-normal cursor-pointer">
                Show only verified listings
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="available"
                checked={filters.availableOnly || false}
                onCheckedChange={(checked) => onFilterChange('availableOnly', checked)}
              />
              <Label htmlFor="available" className="text-sm font-normal cursor-pointer">
                Show only available on selected date
              </Label>
            </div>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="space-y-2">
            <Label>Active Filters</Label>
            <div className="flex flex-wrap gap-2">
              {filters.city && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  City: {filters.city}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => onFilterChange('city', '')}
                  />
                </Badge>
              )}
              {filters.budget && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Budget: {budgetRanges.find(r => r.value === filters.budget)?.label}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => onFilterChange('budget', '')}
                  />
                </Badge>
              )}
              {filters.capacity && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Capacity: {filters.capacity}+
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => onFilterChange('capacity', '')}
                  />
                </Badge>
              )}
              {filters.amenities?.length > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Amenities: {filters.amenities.length}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => onFilterChange('amenities', [])}
                  />
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdvancedFilters;