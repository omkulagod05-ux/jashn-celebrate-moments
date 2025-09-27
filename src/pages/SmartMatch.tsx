import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, Users, DollarSign, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();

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

  const calculateMatch = (listing: any): { percentage: number; reasons: string[] } => {
    let score = 0;
    const reasons: string[] = [];
    const maxScore = 5;

    // City match (20%)
    if (listing.city.toLowerCase() === form.city.toLowerCase()) {
      score += 1;
      reasons.push('Perfect city match');
    }

    // Capacity match (20%)
    const guestCount = parseInt(form.guests);
    if (listing.capacity && guestCount <= listing.capacity) {
      score += 1;
      reasons.push('Suitable capacity');
    }

    // Budget match (20%)
    const [minBudget, maxBudget] = form.budget.split('-').map(b => parseInt(b.replace('+', '')));
    if (listing.starting_price) {
      if (maxBudget ? listing.starting_price <= maxBudget : listing.starting_price >= minBudget) {
        score += 1;
        reasons.push('Budget friendly');
      }
    }

    // Type preference (20%)
    if (listing.type === 'venue') {
      score += 1;
      reasons.push('Venue available');
    }

    // Verified bonus (20%)
    if (listing.verified_by_jashn) {
      score += 1;
      reasons.push('Jashn verified');
    }

    return {
      percentage: Math.round((score / maxScore) * 100),
      reasons
    };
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
    try {
      const { data: listings, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .ilike('city', `%${form.city}%`);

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
        .filter(result => result.matchPercentage >= 40)
        .sort((a, b) => b.matchPercentage - a.matchPercentage);

      setResults(matchedResults);

      // Track analytics
      await supabase.from('analytics_events').insert([{
        event_type: 'smart_match_search',
        meta: JSON.parse(JSON.stringify({ form, results_count: matchedResults.length }))
      }]);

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

        {/* Results */}
        {results.length > 0 && (
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold mb-6">
              Your Smart Matches ({results.length} found)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map(result => (
                <Card key={result.id} className="overflow-hidden hover-scale">
                  <div className="relative">
                    {result.images[0] && (
                      <img 
                        src={result.images[0]} 
                        alt={result.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded text-sm font-semibold">
                      {result.matchPercentage}% Match
                    </div>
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