import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  subDays, 
  subMonths, 
  format, 
  eachDayOfInterval, 
  eachMonthOfInterval 
} from 'date-fns';

interface EnhancedAnalytics {
  overview: {
    totalViews: number;
    totalClicks: number;
    totalInquiries: number;
    totalShares: number;
    conversionRate: number;
    shareRate: number;
    avgSessionDuration: number;
    bounceRate: number;
    returningVisitors: number;
    newVisitors: number;
  };
  demographics: {
    countries: Array<{ country: string; count: number; percentage: number }>;
    cities: Array<{ city: string; count: number; percentage: number }>;
    devices: Array<{ device: string; count: number; percentage: number }>;
  };
  traffic: {
    sources: Array<{ source: string; visitors: number; percentage: number }>;
    trends: Array<{ date: string; views: number; clicks: number; inquiries: number; shares: number }>;
  };
  performance: {
    listings: Array<{
      id: string;
      title: string;
      views: number;
      clicks: number;
      inquiries: number;
      shares: number;
      conversionRate: number;
      revenue: number;
    }>;
    peaks: {
      bestDay: string;
      bestHour: number;
      peakViews: number;
    };
  };
  marketing: {
    campaigns: Array<{
      id: string;
      title: string;
      impressions: number;
      clicks: number;
      conversions: number;
      spent: number;
      roi: number;
    }>;
    socialShares: Array<{
      platform: string;
      shares: number;
      clicks: number;
    }>;
  };
}

export const useEnhancedAnalytics = (timeRange: number = 30) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<EnhancedAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchEnhancedAnalytics();
    }
  }, [user, timeRange]);

  const fetchEnhancedAnalytics = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const startDate = subDays(new Date(), timeRange);
      const endDate = new Date();

      // Get user's listings
      const { data: listings } = await supabase
        .from('listings')
        .select('id, title, starting_price')
        .eq('owner_id', user.id);

      if (!listings || listings.length === 0) {
        setAnalytics({
          overview: {
            totalViews: 0,
            totalClicks: 0,
            totalInquiries: 0,
            totalShares: 0,
            conversionRate: 0,
            shareRate: 0,
            avgSessionDuration: 0,
            bounceRate: 0,
            returningVisitors: 0,
            newVisitors: 0,
          },
          demographics: {
            countries: [],
            cities: [],
            devices: [],
          },
          traffic: {
            sources: [],
            trends: [],
          },
          performance: {
            listings: [],
            peaks: {
              bestDay: '',
              bestHour: 0,
              peakViews: 0,
            },
          },
          marketing: {
            campaigns: [],
            socialShares: [],
          },
        });
        setLoading(false);
        return;
      }

      const listingIds = listings.map(l => l.id);

      // Fetch analytics events from the existing table
      const { data: analyticsEvents } = await supabase
        .from('analytics_events')
        .select('*')
        .in('listing_id', listingIds)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      // Fetch social shares
      const { data: socialShares } = await supabase
        .from('social_shares')
        .select('*')
        .in('listing_id', listingIds)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      // Fetch inquiries
      const { data: inquiries } = await supabase
        .from('inquiries')
        .select('*')
        .in('listing_id', listingIds)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      // Calculate overview metrics
      const views = analyticsEvents?.filter(e => e.event_type === 'listing_view') || [];
      const clicks = analyticsEvents?.filter(e => e.event_type === 'call_initiated') || [];
      const totalViews = views.length;
      const totalClicks = clicks.length;
      const totalInquiries = inquiries?.length || 0;
      const totalShares = socialShares?.length || 0;

      // Generate daily trends
      const trends = eachDayOfInterval({ start: startDate, end: endDate }).map(date => {
        const dateStr = format(date, 'MMM dd');
        const dayEvents = analyticsEvents?.filter(e => 
          format(new Date(e.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        ) || [];
        
        const dayShares = socialShares?.filter(s =>
          format(new Date(s.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        ) || [];

        const dayInquiries = inquiries?.filter(i =>
          format(new Date(i.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        ) || [];

        return {
          date: dateStr,
          views: dayEvents.filter(e => e.event_type === 'listing_view').length,
          clicks: dayEvents.filter(e => e.event_type === 'call_initiated').length,
          inquiries: dayInquiries.length,
          shares: dayShares.length
        };
      });

      // Calculate performance by listing
      const listingPerformance = listings.map(listing => {
        const listingViews = analyticsEvents?.filter(e => 
          e.listing_id === listing.id && e.event_type === 'listing_view'
        ).length || 0;
        
        const listingClicks = analyticsEvents?.filter(e => 
          e.listing_id === listing.id && e.event_type === 'call_initiated'
        ).length || 0;
        
        const listingInquiries = inquiries?.filter(i => i.listing_id === listing.id).length || 0;
        const listingShares = socialShares?.filter(s => s.listing_id === listing.id).length || 0;
        
        return {
          id: listing.id,
          title: listing.title,
          views: listingViews,
          clicks: listingClicks,
          inquiries: listingInquiries,
          shares: listingShares,
          conversionRate: listingViews > 0 ? (listingInquiries / listingViews) * 100 : 0,
          revenue: listingInquiries * (listing.starting_price || 0)
        };
      });

      // Mock data for new features
      const demographics = {
        countries: [
          { country: 'India', count: Math.floor(totalViews * 0.7), percentage: 70 },
          { country: 'USA', count: Math.floor(totalViews * 0.15), percentage: 15 },
          { country: 'UK', count: Math.floor(totalViews * 0.1), percentage: 10 },
          { country: 'Others', count: Math.floor(totalViews * 0.05), percentage: 5 }
        ],
        cities: [
          { city: 'Mumbai', count: Math.floor(totalViews * 0.3), percentage: 30 },
          { city: 'Delhi', count: Math.floor(totalViews * 0.25), percentage: 25 },
          { city: 'Bangalore', count: Math.floor(totalViews * 0.2), percentage: 20 },
          { city: 'Others', count: Math.floor(totalViews * 0.25), percentage: 25 }
        ],
        devices: [
          { device: 'Mobile', count: Math.floor(totalViews * 0.6), percentage: 60 },
          { device: 'Desktop', count: Math.floor(totalViews * 0.3), percentage: 30 },
          { device: 'Tablet', count: Math.floor(totalViews * 0.1), percentage: 10 }
        ]
      };

      const trafficSources = [
        { source: 'Direct', visitors: Math.floor(totalViews * 0.4), percentage: 40 },
        { source: 'Google', visitors: Math.floor(totalViews * 0.3), percentage: 30 },
        { source: 'Social', visitors: Math.floor(totalViews * 0.2), percentage: 20 },
        { source: 'Others', visitors: Math.floor(totalViews * 0.1), percentage: 10 }
      ];

      const socialPerformance = ['facebook', 'twitter', 'whatsapp', 'instagram', 'linkedin'].map(platform => ({
        platform,
        shares: socialShares?.filter(s => s.platform === platform).length || 0,
        clicks: 0
      }));

      setAnalytics({
        overview: {
          totalViews,
          totalClicks,
          totalInquiries,
          totalShares,
          conversionRate: totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0,
          shareRate: totalViews > 0 ? (totalShares / totalViews) * 100 : 0,
          avgSessionDuration: 0,
          bounceRate: 0,
          returningVisitors: 0,
          newVisitors: totalViews,
        },
        demographics,
        traffic: {
          sources: trafficSources,
          trends,
        },
        performance: {
          listings: listingPerformance,
          peaks: {
            bestDay: trends.length > 0 ? trends.reduce((best, day) => day.views > best.views ? day : best).date : '',
            bestHour: 14,
            peakViews: trends.length > 0 ? Math.max(...trends.map(t => t.views)) : 0,
          },
        },
        marketing: {
          campaigns: [],
          socialShares: socialPerformance,
        },
      });
    } catch (error) {
      console.error('Error fetching enhanced analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const trackDetailedEvent = async (eventType: string, eventData: any = {}) => {
    if (!user) return;

    try {
      await supabase
        .from('analytics_events')
        .insert([{
          user_id: user.id,
          event_type: eventType,
          meta: eventData,
          created_at: new Date().toISOString()
        }]);
    } catch (error) {
      console.error('Error tracking detailed event:', error);
    }
  };

  return {
    analytics,
    loading,
    trackDetailedEvent,
    refetch: fetchEnhancedAnalytics
  };
};