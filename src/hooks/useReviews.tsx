import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user_id: string;
  owner_reply?: string;
  profiles: {
    name: string;
    avatar_url?: string;
  };
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: Record<number, number>;
}

export const useReviews = (listingId: string) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const { data: reviewsData, error } = await supabase
        .from('reviews')
        .select(`
          id,
          rating,
          comment,
          created_at,
          user_id,
          owner_reply
        `)
        .eq('listing_id', listingId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch profile data separately
      const reviewsWithProfiles = [];
      if (reviewsData) {
        for (const review of reviewsData) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('name, avatar_url')
            .eq('user_id', review.user_id)
            .single();

          reviewsWithProfiles.push({
            ...review,
            profiles: profileData || { name: 'Anonymous', avatar_url: null }
          });
        }
      }

      setReviews(reviewsWithProfiles);
      
      // Calculate stats
      if (reviewsWithProfiles && reviewsWithProfiles.length > 0) {
        const totalReviews = reviewsWithProfiles.length;
        const totalRating = reviewsWithProfiles.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / totalReviews;

        const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviewsWithProfiles.forEach(review => {
          ratingBreakdown[review.rating as keyof typeof ratingBreakdown]++;
        });

        setStats({
          averageRating: Math.round(averageRating * 10) / 10,
          totalReviews,
          ratingBreakdown
        });
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (listingId) {
      fetchReviews();
    }
  }, [listingId]);

  return {
    reviews,
    stats,
    isLoading,
    refetch: fetchReviews
  };
};