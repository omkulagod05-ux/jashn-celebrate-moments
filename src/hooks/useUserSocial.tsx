import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface UserFollow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
  profile?: {
    name: string;
    avatar_url: string;
  };
}

interface VenueFollow {
  id: string;
  user_id: string;
  venue_id: string;
  created_at: string;
  listing?: {
    title: string;
    images: any[];
  };
}

interface UserReputation {
  id: string;
  user_id: string;
  trust_score: number;
  total_bookings: number;
  successful_bookings: number;
  reviews_given: number;
  reviews_received: number;
  average_rating: number;
  verification_level: number;
}

export function useUserSocial() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [followers, setFollowers] = useState<UserFollow[]>([]);
  const [following, setFollowing] = useState<UserFollow[]>([]);
  const [venueFollows, setVenueFollows] = useState<VenueFollow[]>([]);
  const [reputation, setReputation] = useState<UserReputation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSocialData();
    }
  }, [user]);

  const fetchSocialData = async () => {
    if (!user) return;

    try {
      // Fetch followers
      const { data: followersData } = await supabase
        .from('user_follows')
        .select('*')
        .eq('following_id', user.id);

      // Fetch following
      const { data: followingData } = await supabase
        .from('user_follows')
        .select('*')
        .eq('follower_id', user.id);

      // Fetch venue follows
      const { data: venueFollowsData } = await supabase
        .from('venue_follows')
        .select('*')
        .eq('user_id', user.id);

      // Fetch user reputation
      const { data: reputationData } = await supabase
        .from('user_reputation')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setFollowers((followersData || []) as UserFollow[]);
      setFollowing((followingData || []) as UserFollow[]);
      setVenueFollows((venueFollowsData || []) as VenueFollow[]);
      setReputation(reputationData);
    } catch (error) {
      console.error('Error fetching social data:', error);
    } finally {
      setLoading(false);
    }
  };

  const followUser = async (targetUserId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_follows')
        .insert({
          follower_id: user.id,
          following_id: targetUserId,
        });

      if (error) throw error;

      toast({
        title: t('social.followSuccess'),
        description: t('social.userFollowed'),
      });

      fetchSocialData();
    } catch (error: any) {
      toast({
        title: t('social.followError'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const unfollowUser = async (targetUserId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId);

      if (error) throw error;

      toast({
        title: t('social.unfollowSuccess'),
        description: t('social.userUnfollowed'),
      });

      fetchSocialData();
    } catch (error: any) {
      toast({
        title: t('social.unfollowError'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const followVenue = async (venueId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('venue_follows')
        .insert({
          user_id: user.id,
          venue_id: venueId,
        });

      if (error) throw error;

      toast({
        title: t('social.venueFollowSuccess'),
        description: t('social.venueFollowed'),
      });

      fetchSocialData();
    } catch (error: any) {
      toast({
        title: t('social.venueFollowError'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const unfollowVenue = async (venueId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('venue_follows')
        .delete()
        .eq('user_id', user.id)
        .eq('venue_id', venueId);

      if (error) throw error;

      toast({
        title: t('social.venueUnfollowSuccess'),
        description: t('social.venueUnfollowed'),
      });

      fetchSocialData();
    } catch (error: any) {
      toast({
        title: t('social.venueUnfollowError'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const isFollowingUser = (targetUserId: string) => {
    return following.some(follow => follow.following_id === targetUserId);
  };

  const isFollowingVenue = (venueId: string) => {
    return venueFollows.some(follow => follow.venue_id === venueId);
  };

  return {
    followers,
    following,
    venueFollows,
    reputation,
    loading,
    followUser,
    unfollowUser,
    followVenue,
    unfollowVenue,
    isFollowingUser,
    isFollowingVenue,
    refetch: fetchSocialData,
  };
}