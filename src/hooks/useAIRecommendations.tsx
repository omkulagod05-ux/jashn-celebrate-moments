import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { useUserPreferences } from './useUserPreferences';
import { supabase } from '@/integrations/supabase/client';

interface AIRecommendation {
  id: string;
  title: string;
  city: string;
  type: string;
  starting_price: number;
  capacity: number;
  images: any[];
  amenities: any[];
  verified_by_jashn: boolean;
  recommendation_score: number;
  recommendation_reason: string;
  distance?: number;
}

interface UseAIRecommendationsProps {
  listingType?: 'venue' | 'service';
  limit?: number;
  refreshTrigger?: any;
}

export const useAIRecommendations = ({
  listingType = 'venue',
  limit = 10,
  refreshTrigger
}: UseAIRecommendationsProps = {}) => {
  const { user } = useAuth();
  const { preferences, userBehavior } = useUserPreferences();
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    if (!user && (!preferences || preferences.length === 0)) {
      // For non-logged users, return popular/featured venues
      await fetchPopularRecommendations();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke('ai-recommendations', {
        body: {
          userId: user?.id,
          preferences: preferences,
          listingType,
          limit
        }
      });

      if (functionError) {
        throw new Error(functionError.message);
      }

      setRecommendations(data.recommendations || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch AI recommendations';
      console.error('Error fetching AI recommendations:', err);
      setError(errorMessage);
      
      // Fallback to popular recommendations
      await fetchPopularRecommendations();
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularRecommendations = async () => {
    try {
      // Get popular venues based on analytics events
      const { data: analyticsData } = await supabase
        .from('analytics_events')
        .select('listing_id, meta')
        .eq('event_type', 'listing_view')
        .order('created_at', { ascending: false })
        .limit(100);

      // Count views per listing
      const viewCounts = new Map();
      analyticsData?.forEach(event => {
        if (event.listing_id) {
          viewCounts.set(event.listing_id, (viewCounts.get(event.listing_id) || 0) + 1);
        }
      });

      // Get top viewed listings
      const topListingIds = Array.from(viewCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit * 2) // Get more to filter by type
        .map(([id]) => id);

      if (topListingIds.length > 0) {
        const { data: listings } = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'published')
          .eq('type', listingType)
          .in('id', topListingIds)
          .limit(limit);

        const popularRecommendations = listings?.map(listing => ({
          ...listing,
          images: Array.isArray(listing.images) ? listing.images : [],
          amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
          recommendation_score: 0.8 + Math.random() * 0.2, // Mock scores
          recommendation_reason: 'Popular choice based on user engagement'
        })) || [];

        setRecommendations(popularRecommendations);
      } else {
        // Fallback to latest verified listings
        const { data: fallbackListings } = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'published')
          .eq('type', listingType)
          .order('verified_by_jashn', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(limit);

        const fallbackRecommendations = fallbackListings?.map(listing => ({
          ...listing,
          images: Array.isArray(listing.images) ? listing.images : [],
          amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
          recommendation_score: listing.verified_by_jashn ? 0.9 : 0.7,
          recommendation_reason: listing.verified_by_jashn 
            ? 'Verified and highly rated venue'
            : 'Quality venue recommended for you'
        })) || [];

        setRecommendations(fallbackRecommendations);
      }
    } catch (err) {
      console.error('Error fetching popular recommendations:', err);
    }
  };

  const trackRecommendationInteraction = async (
    recommendationId: string, 
    interactionType: 'view' | 'click' | 'inquiry'
  ) => {
    try {
      await supabase.from('analytics_events').insert({
        event_type: 'recommendation_interaction',
        listing_id: recommendationId,
        user_id: user?.id,
        meta: {
          interaction_type: interactionType,
          recommendation_type: 'ai_powered',
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error tracking recommendation interaction:', error);
    }
  };

  const refreshRecommendations = () => {
    fetchRecommendations();
  };

  // Auto-fetch recommendations on component mount and when dependencies change
  useEffect(() => {
    fetchRecommendations();
  }, [user?.id, preferences, userBehavior, listingType, refreshTrigger]);

  return {
    recommendations,
    loading,
    error,
    refreshRecommendations,
    trackRecommendationInteraction
  };
};