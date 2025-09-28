import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

interface UserPreference {
  id: string;
  user_id: string;
  preference_type: 'search' | 'inquiry' | 'view';
  data: {
    occasion?: string;
    city?: string;
    budget_range?: string;
    capacity_range?: number;
    venue_type?: string;
    amenities?: string[];
    price_preference?: 'low' | 'medium' | 'high';
  };
  weight: number;
  created_at: string;
}

interface UserBehavior {
  preferredCities: string[];
  preferredOccasions: string[];
  budgetTrend: string;
  capacityTrend: number;
  amenityPreferences: string[];
  pricePreference: 'low' | 'medium' | 'high';
}

export const useUserPreferences = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreference[]>([]);
  const [userBehavior, setUserBehavior] = useState<UserBehavior | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch user preferences
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchPreferences = async () => {
      try {
        const { data, error } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) throw error;

        if (data) {
          setPreferences(data as UserPreference[]);
          generateUserBehavior(data as UserPreference[]);
        }
      } catch (error) {
        console.error('Error fetching preferences:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, [user]);

  // Generate user behavior pattern from preferences
  const generateUserBehavior = (prefs: UserPreference[]) => {
    if (prefs.length === 0) return;

    const cityFreq: { [key: string]: number } = {};
    const occasionFreq: { [key: string]: number } = {};
    const budgetFreq: { [key: string]: number } = {};
    const amenityFreq: { [key: string]: number } = {};
    let totalCapacity = 0;
    let capacityCount = 0;

    prefs.forEach(pref => {
      const data = pref.data;
      
      if (data.city) {
        cityFreq[data.city] = (cityFreq[data.city] || 0) + pref.weight;
      }
      
      if (data.occasion) {
        occasionFreq[data.occasion] = (occasionFreq[data.occasion] || 0) + pref.weight;
      }
      
      if (data.budget_range) {
        budgetFreq[data.budget_range] = (budgetFreq[data.budget_range] || 0) + pref.weight;
      }
      
      if (data.capacity_range) {
        totalCapacity += data.capacity_range * pref.weight;
        capacityCount += pref.weight;
      }
      
      if (data.amenities) {
        data.amenities.forEach(amenity => {
          amenityFreq[amenity] = (amenityFreq[amenity] || 0) + pref.weight;
        });
      }
    });

    const behavior: UserBehavior = {
      preferredCities: Object.entries(cityFreq)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([city]) => city),
      preferredOccasions: Object.entries(occasionFreq)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([occasion]) => occasion),
      budgetTrend: Object.entries(budgetFreq)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || '',
      capacityTrend: capacityCount > 0 ? Math.round(totalCapacity / capacityCount) : 0,
      amenityPreferences: Object.entries(amenityFreq)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([amenity]) => amenity),
      pricePreference: determinePricePreference(budgetFreq)
    };

    setUserBehavior(behavior);
  };

  const determinePricePreference = (budgetFreq: { [key: string]: number }): 'low' | 'medium' | 'high' => {
    const budgetRanges = Object.keys(budgetFreq);
    if (budgetRanges.some(range => range.includes('250000+'))) return 'high';
    if (budgetRanges.some(range => range.includes('100000'))) return 'medium';
    return 'low';
  };

  // Track user preference
  const trackPreference = async (
    type: 'search' | 'inquiry' | 'view',
    data: UserPreference['data']
  ) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('user_preferences').insert([{
        user_id: user.id,
        preference_type: type,
        data,
        weight: type === 'inquiry' ? 3 : type === 'view' ? 1 : 2
      }]);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error tracking preference:', error);
    }
  };

  // Get personalized recommendations
  const getPersonalizedWeight = (listing: any): number => {
    if (!userBehavior) return 1;

    let weight = 1;

    // City preference
    if (userBehavior.preferredCities.includes(listing.city)) {
      weight += 0.3;
    }

    // Capacity preference
    if (listing.capacity && userBehavior.capacityTrend > 0) {
      const capacityDiff = Math.abs(listing.capacity - userBehavior.capacityTrend);
      const maxDiff = userBehavior.capacityTrend * 0.5; // 50% tolerance
      if (capacityDiff <= maxDiff) {
        weight += 0.2;
      }
    }

    // Amenity preferences
    if (listing.amenities && userBehavior.amenityPreferences.length > 0) {
      const listingAmenities = Array.isArray(listing.amenities) ? listing.amenities : [];
      const matchingAmenities = listingAmenities.filter((amenity: string) =>
        userBehavior.amenityPreferences.includes(amenity)
      );
      weight += (matchingAmenities.length / userBehavior.amenityPreferences.length) * 0.2;
    }

    // Price preference
    if (listing.starting_price && userBehavior.pricePreference) {
      const price = listing.starting_price;
      if (
        (userBehavior.pricePreference === 'low' && price <= 50000) ||
        (userBehavior.pricePreference === 'medium' && price > 50000 && price <= 150000) ||
        (userBehavior.pricePreference === 'high' && price > 150000)
      ) {
        weight += 0.15;
      }
    }

    return Math.min(weight, 2); // Cap at 2x
  };

  return {
    preferences,
    userBehavior,
    loading,
    trackPreference,
    getPersonalizedWeight
  };
};