import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface Campaign {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  start_date: string;
  end_date: string;
  budget: number;
  spent: number;
  target_listings: any;
  settings: any;
  metrics: any;
  created_at: string;
}

interface DiscountCode {
  id: string;
  code: string;
  title: string;
  description: string;
  type: string;
  value: number;
  min_booking_amount: number;
  max_discount_amount?: number;
  usage_limit?: number;
  usage_count: number;
  applicable_listings: any;
  start_date: string;
  end_date: string;
  active: boolean;
}

interface FeaturedListing {
  id: string;
  listing_id: string;
  position: string;
  priority: number;
  start_date: string;
  end_date: string;
  cost_per_day: number;
  total_cost: number;
  impressions: number;
  clicks: number;
  conversions: number;
  active: boolean;
}

export const useMarketing = () => {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>([]);
  const [featuredListings, setFeaturedListings] = useState<FeaturedListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchMarketingData();
    }
  }, [user]);

  const fetchMarketingData = async () => {
    if (!user) return;

    try {
      const [campaignsData, discountsData, featuredData] = await Promise.all([
        supabase
          .from('marketing_campaigns')
          .select('*')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('discount_codes')
          .select('*')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('featured_listings')
          .select(`
            *,
            listings!featured_listings_listing_id_fkey (title, type)
          `)
          .order('created_at', { ascending: false })
      ]);

      if (campaignsData.data) setCampaigns(campaignsData.data);
      if (discountsData.data) setDiscountCodes(discountsData.data);
      if (featuredData.data) setFeaturedListings(featuredData.data);
    } catch (error) {
      console.error('Error fetching marketing data:', error);
      toast.error('Failed to load marketing data');
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async (campaignData: any) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .insert([{
          title: campaignData.title || '',
          description: campaignData.description || '',
          type: campaignData.type || 'featured_listing',
          status: 'draft',
          start_date: campaignData.start_date,
          end_date: campaignData.end_date,
          budget: campaignData.budget || 0,
          spent: 0,
          target_listings: campaignData.target_listings || [],
          settings: campaignData.settings || {},
          metrics: campaignData.metrics || {},
          owner_id: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      setCampaigns(prev => [data, ...prev]);
      toast.success('Campaign created successfully');
      return data;
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast.error('Failed to create campaign');
      return null;
    }
  };

  const updateCampaign = async (id: string, updates: Partial<Campaign>) => {
    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setCampaigns(prev => 
        prev.map(campaign => 
          campaign.id === id ? { ...campaign, ...data } : campaign
        )
      );
      toast.success('Campaign updated successfully');
      return data;
    } catch (error) {
      console.error('Error updating campaign:', error);
      toast.error('Failed to update campaign');
      return null;
    }
  };

  const createDiscountCode = async (codeData: any) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('discount_codes')
        .insert([{
          code: codeData.code || '',
          title: codeData.title || '',
          description: codeData.description || '',
          type: codeData.type || 'percentage',
          value: codeData.value || 0,
          min_booking_amount: codeData.min_booking_amount || 0,
          max_discount_amount: codeData.max_discount_amount,
          usage_limit: codeData.usage_limit,
          usage_count: 0,
          applicable_listings: codeData.applicable_listings || [],
          start_date: codeData.start_date,
          end_date: codeData.end_date,
          active: true,
          owner_id: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      setDiscountCodes(prev => [data, ...prev]);
      toast.success('Discount code created successfully');
      return data;
    } catch (error) {
      console.error('Error creating discount code:', error);
      toast.error('Failed to create discount code');
      return null;
    }
  };

  const updateDiscountCode = async (id: string, updates: Partial<DiscountCode>) => {
    try {
      const { data, error } = await supabase
        .from('discount_codes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setDiscountCodes(prev => 
        prev.map(code => 
          code.id === id ? { ...code, ...data } : code
        )
      );
      toast.success('Discount code updated successfully');
      return data;
    } catch (error) {
      console.error('Error updating discount code:', error);
      toast.error('Failed to update discount code');
      return null;
    }
  };

  const createFeaturedListing = async (featuredData: any) => {
    try {
      const { data, error } = await supabase
        .from('featured_listings')
        .insert([{
          listing_id: featuredData.listing_id,
          position: featuredData.position || 'general',
          priority: featuredData.priority || 1,
          start_date: featuredData.start_date,
          end_date: featuredData.end_date,
          cost_per_day: featuredData.cost_per_day || 0,
          total_cost: featuredData.total_cost || 0,
          active: true
        }])
        .select()
        .single();

      if (error) throw error;

      setFeaturedListings(prev => [data, ...prev]);
      toast.success('Listing featured successfully');
      return data;
    } catch (error) {
      console.error('Error featuring listing:', error);
      toast.error('Failed to feature listing');
      return null;
    }
  };

  const trackSocialShare = async (listingId: string, platform: string, shareUrl: string) => {
    try {
      await supabase
        .from('social_shares')
        .insert([{
          listing_id: listingId,
          platform,
          share_url: shareUrl,
          shared_by: user?.id
        }]);
    } catch (error) {
      console.error('Error tracking social share:', error);
    }
  };

  const getShareUrl = (listingId: string, platform: string) => {
    const baseUrl = window.location.origin;
    const listingUrl = `${baseUrl}/listing/${listingId}`;
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(listingUrl)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(listingUrl)}&text=Check out this amazing venue!`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`Check out this amazing venue: ${listingUrl}`)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(listingUrl)}`,
      email: `mailto:?subject=Amazing Venue&body=Check out this venue: ${listingUrl}`
    };
    
    return shareUrls[platform as keyof typeof shareUrls] || listingUrl;
  };

  return {
    campaigns,
    discountCodes,
    featuredListings,
    loading,
    createCampaign,
    updateCampaign,
    createDiscountCode,
    updateDiscountCode,
    createFeaturedListing,
    trackSocialShare,
    getShareUrl,
    refetch: fetchMarketingData
  };
};