import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

interface ViewedListing {
  listing_id: string;
  viewed_at: string;
  listing?: any;
}

interface RecommendedListing {
  id: string;
  title: string;
  type: string;
  city: string;
  starting_price: number;
  capacity: number;
  images: any[];
  score: number;
  reason: string;
}

export const useRecommendations = () => {
  const { user } = useAuth();
  const [viewHistory, setViewHistory] = useState<ViewedListing[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedListing[]>([]);
  const [similarVenues, setSimilarVenues] = useState<RecommendedListing[]>([]);
  const [loading, setLoading] = useState(true);

  // Track venue view
  const trackView = async (listingId: string) => {
    if (!user) return;

    try {
      // Check if already viewed recently (within 24 hours)
      const { data: existingView } = await supabase
        .from('analytics_events')
        .select('created_at')
        .eq('user_id', user.id)
        .eq('listing_id', listingId)
        .eq('event_type', 'listing_view')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .single();

      if (!existingView) {
        await supabase.from('analytics_events').insert([{
          user_id: user.id,
          listing_id: listingId,
          event_type: 'listing_view',
          meta: { timestamp: new Date().toISOString() }
        }]);
      }
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };

  // Fetch user's view history
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchViewHistory = async () => {
      try {
        const { data: views } = await supabase
          .from('analytics_events')
          .select(`
            listing_id,
            created_at,
            listings!inner(*)
          `)
          .eq('user_id', user.id)
          .eq('event_type', 'listing_view')
          .order('created_at', { ascending: false })
          .limit(20);

        if (views) {
          const viewHistory = views.map(view => ({
            listing_id: view.listing_id!,
            viewed_at: view.created_at,
            listing: view.listings
          }));
          setViewHistory(viewHistory);
          generateRecommendations(viewHistory);
        }
      } catch (error) {
        console.error('Error fetching view history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchViewHistory();
  }, [user]);

  // Generate recommendations based on view history
  const generateRecommendations = async (history: ViewedListing[]) => {
    if (history.length === 0) return;

    try {
      // Analyze user preferences from history
      const preferences = analyzePreferences(history);
      
      // Get all published listings
      const { data: allListings } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .not('id', 'in', `(${history.map(h => h.listing_id).join(',')})`);

      if (!allListings) return;

      // Score and rank listings
      const scoredListings: RecommendedListing[] = allListings
        .map(listing => ({
          id: listing.id,
          title: listing.title,
          type: listing.type,
          city: listing.city,
          starting_price: listing.starting_price || 0,
          capacity: listing.capacity || 0,
          images: Array.isArray(listing.images) ? listing.images : [],
          score: calculateRecommendationScore(listing, preferences),
          reason: generateReason(listing, preferences)
        }))
        .filter(listing => listing.score > 0.3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

      setRecommendations(scoredListings);
    } catch (error) {
      console.error('Error generating recommendations:', error);
    }
  };

  // Analyze user preferences from view history
  const analyzePreferences = (history: ViewedListing[]) => {
    const cityFreq: { [key: string]: number } = {};
    const typeFreq: { [key: string]: number } = {};
    const priceRanges: number[] = [];
    const capacityRanges: number[] = [];
    const amenities: string[] = [];

    history.forEach(({ listing }) => {
      if (!listing) return;

      cityFreq[listing.city] = (cityFreq[listing.city] || 0) + 1;
      typeFreq[listing.type] = (typeFreq[listing.type] || 0) + 1;
      
      if (listing.starting_price) priceRanges.push(listing.starting_price);
      if (listing.capacity) capacityRanges.push(listing.capacity);
      if (listing.amenities) amenities.push(...listing.amenities);
    });

    return {
      preferredCities: Object.entries(cityFreq)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([city]) => city),
      preferredTypes: Object.entries(typeFreq)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 2)
        .map(([type]) => type),
      avgPrice: priceRanges.length > 0 ? priceRanges.reduce((a, b) => a + b, 0) / priceRanges.length : 0,
      avgCapacity: capacityRanges.length > 0 ? capacityRanges.reduce((a, b) => a + b, 0) / capacityRanges.length : 0,
      commonAmenities: [...new Set(amenities)]
    };
  };

  // Calculate recommendation score
  const calculateRecommendationScore = (listing: any, preferences: any): number => {
    let score = 0;

    // City match (30%)
    if (preferences.preferredCities.includes(listing.city)) {
      score += 0.3;
    }

    // Type match (20%)
    if (preferences.preferredTypes.includes(listing.type)) {
      score += 0.2;
    }

    // Price similarity (20%)
    if (listing.starting_price && preferences.avgPrice > 0) {
      const priceDiff = Math.abs(listing.starting_price - preferences.avgPrice);
      const similarity = Math.max(0, 1 - (priceDiff / preferences.avgPrice));
      score += similarity * 0.2;
    }

    // Capacity similarity (15%)
    if (listing.capacity && preferences.avgCapacity > 0) {
      const capacityDiff = Math.abs(listing.capacity - preferences.avgCapacity);
      const similarity = Math.max(0, 1 - (capacityDiff / preferences.avgCapacity));
      score += similarity * 0.15;
    }

    // Amenity match (15%)
    if (listing.amenities && preferences.commonAmenities.length > 0) {
      const matchingAmenities = listing.amenities.filter((amenity: string) =>
        preferences.commonAmenities.includes(amenity)
      );
      score += (matchingAmenities.length / preferences.commonAmenities.length) * 0.15;
    }

    return score;
  };

  // Generate reason for recommendation
  const generateReason = (listing: any, preferences: any): string => {
    const reasons = [];

    if (preferences.preferredCities.includes(listing.city)) {
      reasons.push('in your preferred city');
    }

    if (preferences.preferredTypes.includes(listing.type)) {
      reasons.push('matches your venue type preference');
    }

    if (listing.amenities && preferences.commonAmenities.length > 0) {
      const matchingAmenities = listing.amenities.filter((amenity: string) =>
        preferences.commonAmenities.includes(amenity)
      );
      if (matchingAmenities.length > 0) {
        reasons.push('has amenities you like');
      }
    }

    return reasons.length > 0 ? reasons.join(' and ') : 'based on your browsing history';
  };

  // Get similar venues to a specific listing
  const getSimilarVenues = async (listingId: string) => {
    try {
      const { data: currentListing } = await supabase
        .from('listings')
        .select('*')
        .eq('id', listingId)
        .single();

      if (!currentListing) return;

      const { data: similarListings } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'published')
        .eq('type', currentListing.type)
        .eq('city', currentListing.city)
        .neq('id', listingId)
        .limit(6);

      if (similarListings) {
        const scored: RecommendedListing[] = similarListings
          .map(listing => ({
            id: listing.id,
            title: listing.title,
            type: listing.type,
            city: listing.city,
            starting_price: listing.starting_price || 0,
            capacity: listing.capacity || 0,
            images: Array.isArray(listing.images) ? listing.images : [],
            score: calculateSimilarityScore(listing, currentListing),
            reason: 'Similar venue in your area'
          }))
          .sort((a, b) => b.score - a.score);

        setSimilarVenues(scored);
      }
    } catch (error) {
      console.error('Error fetching similar venues:', error);
    }
  };

  // Calculate similarity score between two listings
  const calculateSimilarityScore = (listing1: any, listing2: any): number => {
    let score = 0;

    // Same city (30%)
    if (listing1.city === listing2.city) score += 0.3;

    // Same type (25%)
    if (listing1.type === listing2.type) score += 0.25;

    // Similar price (25%)
    if (listing1.starting_price && listing2.starting_price) {
      const priceDiff = Math.abs(listing1.starting_price - listing2.starting_price);
      const avgPrice = (listing1.starting_price + listing2.starting_price) / 2;
      const similarity = Math.max(0, 1 - (priceDiff / avgPrice));
      score += similarity * 0.25;
    }

    // Similar capacity (20%)
    if (listing1.capacity && listing2.capacity) {
      const capacityDiff = Math.abs(listing1.capacity - listing2.capacity);
      const avgCapacity = (listing1.capacity + listing2.capacity) / 2;
      const similarity = Math.max(0, 1 - (capacityDiff / avgCapacity));
      score += similarity * 0.2;
    }

    return score;
  };

  return {
    viewHistory,
    recommendations,
    similarVenues,
    loading,
    trackView,
    getSimilarVenues
  };
};