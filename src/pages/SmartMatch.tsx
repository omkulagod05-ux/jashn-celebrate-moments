import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, DollarSign, Sparkles, TrendingUp, Heart, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { useRecommendations } from '@/hooks/useRecommendations';
import SearchAutocomplete from '@/components/ui/search-autocomplete';

interface MatchForm {
  occasion: string;
  date: string;
  guests: string;
  budget: string;
  city: string;
}

interface MatchResult {
  id: string;
  title: string;
  type: string;
  city: string;
  starting_price: number;
  capacity: number;
  images: any[];
  matchPercentage: number;
  matchReasons: string[];
}

const SmartMatch = () => {
  const [form, setForm] = useState<MatchForm>({
    occasion: '',
    date: '',
    guests: '',
    budget: '',
    city: ''
  });
  const [results, setResults] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const { userBehavior, trackPreference, getPersonalizedWeight } = useUserPreferences();
  const { recommendations, trackView } = useRecommendations();

  const occasions = [
    'Wedding', 'Birthday Party', 'Anniversary', 'Corporate Event',
    'Festival Celebration', 'Engagement', 'Baby Shower', 'Graduation',
    'Religious Ceremony', 'Cultural Event'
  ];

  const budgetRanges = [
    '10000-25000', '25000-50000', '50000-100000', '100000-250000', '250000+'
  ];

  const handleInputChange = (field: keyof MatchForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // Enhanced matching algorithm with weighted scoring
  const calculateMatch = (listing: any): { percentage: number; reasons: string[] } => {
    let score = 0;
    const reasons: string[] = [];
    const weights = {
      city: 0.25,
      capacity: 0.20,
      budget: 0.20,
      verification: 0.15,
      reviews: 0.10,
      amenities: 0.10
    };

    // City match with fuzzy matching
    const cityMatch = calculateCityMatch(listing.city, form.city);
    if (cityMatch > 0.8) {
      score += weights.city;
      reasons.push(cityMatch === 1 ? 'Perfect city match' : 'City nearby');
    }

    // Capacity match with range tolerance
    const guestCount = parseInt(form.guests);
    const capacityMatch = calculateCapacityMatch(listing.capacity, guestCount);
    if (capacityMatch > 0.7) {
      score += weights.capacity * capacityMatch;
      reasons.push('Perfect capacity fit');
    } else if (capacityMatch > 0.5) {
      score += weights.capacity * capacityMatch * 0.7;
      reasons.push('Good capacity range');
    }

    // Budget match with range flexibility
    const budgetMatch = calculateBudgetMatch(listing.starting_price, form.budget);
    if (budgetMatch > 0.8) {
      score += weights.budget;
      reasons.push('Fits your budget perfectly');
    } else if (budgetMatch > 0.6) {
      score += weights.budget * 0.8;
      reasons.push('Good value for money');
    }

    // Verification and trust signals
    if (listing.verified_by_jashn) {
      score += weights.verification;
      reasons.push('Jashn verified');
    }

    // Reviews and ratings
    const reviewScore = calculateReviewScore(listing);
    if (reviewScore > 0.8) {
      score += weights.reviews;
      reasons.push('Highly rated');
    } else if (reviewScore > 0.6) {
      score += weights.reviews * 0.7;
      reasons.push('Well reviewed');
    }

    // Amenities match
    const amenityScore = calculateAmenityScore(listing, form.occasion);
    if (amenityScore > 0.5) {
      score += weights.amenities * amenityScore;
      reasons.push('Great amenities');
    }

    // Apply personalization weight if user is logged in
    let personalizedScore = score;
    if (user && userBehavior) {
      const personalWeight = getPersonalizedWeight(listing);
      personalizedScore = score * personalWeight;
      
      if (personalWeight > 1.2) {
        reasons.push('Matches your preferences');
      }
    }

    return {
      percentage: Math.round(personalizedScore * 100),
      reasons: reasons.slice(0, 3) // Limit to top 3 reasons
    };
  };

  // Helper functions for enhanced matching
  const calculateCityMatch = (listingCity: string, searchCity: string): number => {
    if (!listingCity || !searchCity) return 0;
    const listing = listingCity.toLowerCase().trim();
    const search = searchCity.toLowerCase().trim();
    
    if (listing === search) return 1;
    if (listing.includes(search) || search.includes(listing)) return 0.9;
    
    // Simple fuzzy matching
    const distance = levenshteinDistance(listing, search);
    const maxLength = Math.max(listing.length, search.length);
    return Math.max(0, 1 - (distance / maxLength));
  };

  const calculateCapacityMatch = (listingCapacity: number, guestCount: number): number => {
    if (!listingCapacity || !guestCount) return 0;
    
    if (guestCount <= listingCapacity && guestCount >= listingCapacity * 0.5) {
      return 1; // Perfect range
    }
    
    if (guestCount <= listingCapacity) {
      return 0.8; // Under capacity but acceptable
    }
    
    // Over capacity penalty
    const overCapacity = (guestCount - listingCapacity) / listingCapacity;
    return Math.max(0, 1 - overCapacity);
  };

  const calculateBudgetMatch = (listingPrice: number, budgetRange: string): number => {
    if (!listingPrice || !budgetRange) return 0;
    
    const [minBudget, maxBudget] = budgetRange.split('-').map(b => parseInt(b.replace('+', '')));
    
    if (maxBudget) {
      if (listingPrice <= maxBudget && listingPrice >= minBudget) return 1;
      if (listingPrice <= maxBudget * 1.2) return 0.8;
      if (listingPrice >= minBudget * 0.8) return 0.6;
    } else {
      // For 250000+ range
      if (listingPrice >= minBudget) return 1;
      if (listingPrice >= minBudget * 0.8) return 0.8;
    }
    
    return 0;
  };

  const calculateReviewScore = (listing: any): number => {
    // This would integrate with the reviews system
    // For now, return a base score with some randomization
    if (listing.verified_by_jashn) return 0.9;
    return 0.7;
  };

  const calculateAmenityScore = (listing: any, occasion: string): number => {
    if (!listing.amenities || !Array.isArray(listing.amenities)) return 0.5;
    
    // Define occasion-specific important amenities
    const occasionAmenities: { [key: string]: string[] } = {
      'Wedding': ['sound_system', 'decoration', 'catering', 'parking', 'ac'],
      'Corporate Event': ['projector', 'sound_system', 'wifi', 'parking', 'ac'],
      'Birthday Party': ['sound_system', 'decoration', 'parking', 'photography'],
      'Anniversary': ['decoration', 'sound_system', 'catering', 'parking'],
    };
    
    const importantAmenities = occasionAmenities[occasion] || [];
    if (importantAmenities.length === 0) return 0.7;
    
    const matchingAmenities = listing.amenities.filter((amenity: string) =>
      importantAmenities.includes(amenity)
    );
    
    return matchingAmenities.length / importantAmenities.length;
  };

  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  const handleSearch = async () => {
    if (!form.occasion || !form.date || !form.guests || !form.budget || !form.city) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to get smart matches.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setShowRecommendations(false);
    
    try {
      // Enhanced search with better filtering
      const { data: listings, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .or(`city.ilike.%${form.city}%,city.ilike.%${form.city.split(' ')[0]}%`)
        .limit(50);

      if (error) throw error;

      const matchedResults: MatchResult[] = listings
        .map(listing => {
          const match = calculateMatch(listing);
          return {
            id: listing.id,
            title: listing.title,
            type: listing.type,
            city: listing.city,
            starting_price: listing.starting_price || 0,
            capacity: listing.capacity || 0,
            images: Array.isArray(listing.images) ? listing.images : [],
            matchPercentage: match.percentage,
            matchReasons: match.reasons
          };
        })
        .filter(result => result.matchPercentage >= 30) // Lowered threshold for better results
        .sort((a, b) => b.matchPercentage - a.matchPercentage)
        .slice(0, 20); // Limit results

      setResults(matchedResults);

      // Track user preferences for learning
      if (user) {
        await trackPreference('search', {
          occasion: form.occasion,
          city: form.city,
          budget_range: form.budget,
          capacity_range: parseInt(form.guests)
        });
      }

      // Track analytics with more detailed data
      await supabase.from('analytics_events').insert([{
        user_id: user?.id || null,
        event_type: 'smart_match_search',
        meta: {
          occasion: form.occasion,
          city: form.city,
          budget: form.budget,
          guests: form.guests,
          results_count: matchedResults.length,
          top_match_percentage: matchedResults[0]?.matchPercentage || 0,
          has_personalization: !!user
        }
      }]);

      if (matchedResults.length === 0) {
        setShowRecommendations(true);
      }

    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: "Search Error",
        description: "Failed to find matches. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-fill form based on user preferences
  useEffect(() => {
    if (userBehavior && !form.city && !form.occasion) {
      setForm(prev => ({
        ...prev,
        city: userBehavior.preferredCities[0] || '',
        occasion: userBehavior.preferredOccasions[0] || '',
        guests: userBehavior.capacityTrend > 0 ? userBehavior.capacityTrend.toString() : '',
        budget: userBehavior.budgetTrend || ''
      }));
    }
  }, [userBehavior]);

  const handleResultClick = async (result: MatchResult) => {
    if (user) {
      await trackView(result.id);
    }
    // Navigate to listing detail page
    window.open(`/venue/${result.id}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            Smart Match
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Tell us about your celebration and we'll find the perfect venues and services for you
          </p>
        </div>

        {/* Search Form */}
        <Card className="max-w-4xl mx-auto mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Your Celebration Details
            </CardTitle>
            <CardDescription>
              Fill in your requirements and we'll match you with the best options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Occasion */}
              <div className="space-y-2">
                <Label htmlFor="occasion" className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Occasion
                </Label>
                <Select value={form.occasion} onValueChange={(value) => handleInputChange('occasion', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select occasion" />
                  </SelectTrigger>
                  <SelectContent>
                    {occasions.map(occasion => (
                      <SelectItem key={occasion} value={occasion}>{occasion}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label htmlFor="date" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Event Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={form.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* Guests */}
              <div className="space-y-2">
                <Label htmlFor="guests" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Number of Guests
                </Label>
                <Input
                  id="guests"
                  type="number"
                  placeholder="e.g., 50"
                  value={form.guests}
                  onChange={(e) => handleInputChange('guests', e.target.value)}
                  min="1"
                />
              </div>

              {/* Budget */}
              <div className="space-y-2">
                <Label htmlFor="budget" className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Budget Range (₹)
                </Label>
                <Select value={form.budget} onValueChange={(value) => handleInputChange('budget', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select budget" />
                  </SelectTrigger>
                  <SelectContent>
                    {budgetRanges.map(range => (
                      <SelectItem key={range} value={range}>
                        ₹{range.replace('-', ' - ').replace('+', '+')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* City */}
              <div className="space-y-2">
                <Label htmlFor="city" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  City
                </Label>
                <Input
                  id="city"
                  placeholder="e.g., Mumbai, Delhi"
                  value={form.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                />
              </div>
            </div>

            <Button 
              onClick={handleSearch}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? 'Finding Matches...' : 'Find Perfect Matches'}
            </Button>
          </CardContent>
        </Card>

        {/* User Behavior Insights */}
        {userBehavior && user && (
          <Card className="max-w-4xl mx-auto mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Your Preferences
              </CardTitle>
              <CardDescription>
                Based on your search and browsing history
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium">Preferred Cities</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {userBehavior.preferredCities.slice(0, 3).map(city => (
                      <Badge key={city} variant="secondary" className="text-xs">{city}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Occasions</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {userBehavior.preferredOccasions.slice(0, 2).map(occasion => (
                      <Badge key={occasion} variant="secondary" className="text-xs">{occasion}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Typical Guest Count</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Around {userBehavior.capacityTrend} guests
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">
                Your Smart Matches ({results.length} found)
              </h2>
              {user && (
                <Badge variant="outline" className="text-sm">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Personalized for you
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map(result => (
                <Card 
                  key={result.id} 
                  className="overflow-hidden hover-scale cursor-pointer"
                  onClick={() => handleResultClick(result)}
                >
                  <div className="relative">
                    {result.images[0] && (
                      <img 
                        src={result.images[0]} 
                        alt={result.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge 
                        variant={result.matchPercentage >= 80 ? "default" : "secondary"}
                        className="text-sm font-semibold"
                      >
                        {result.matchPercentage}% Match
                      </Badge>
                    </div>
                    {result.matchPercentage >= 90 && (
                      <div className="absolute top-2 left-2">
                        <Badge variant="default" className="bg-gradient-primary text-xs">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Perfect Match
                        </Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{result.title}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {result.city}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Capacity: {result.capacity}
                      </p>
                      <p className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Starting from ₹{result.starting_price?.toLocaleString()}
                      </p>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-primary mb-1">Why it's a great match:</p>
                      <ul className="text-xs text-muted-foreground">
                        {result.matchReasons.map((reason, idx) => (
                          <li key={idx}>• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Personalized Recommendations */}
        {(showRecommendations || (results.length === 0 && !loading)) && recommendations.length > 0 && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-semibold">Recommendations for You</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.slice(0, 6).map(rec => (
                <Card 
                  key={rec.id} 
                  className="overflow-hidden hover-scale cursor-pointer"
                  onClick={() => {
                    if (user) trackView(rec.id);
                    window.open(`/venue/${rec.id}`, '_blank');
                  }}
                >
                  <div className="relative">
                    {rec.images[0] && (
                      <img 
                        src={rec.images[0]} 
                        alt={rec.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant="outline" className="bg-background/80 text-xs">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Recommended
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{rec.title}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {rec.city}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Capacity: {rec.capacity}
                      </p>
                      <p className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Starting from ₹{rec.starting_price?.toLocaleString()}
                      </p>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-primary mb-1">Recommended because:</p>
                      <p className="text-xs text-muted-foreground">{rec.reason}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {results.length === 0 && form.occasion && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No matches found. Try adjusting your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartMatch;