import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface Inquiry {
  id: string;
  customer_id: string;
  listing_id: string;
  phone: string;
  occasion?: string | null;
  message?: string | null;
  date_of_event?: string | null;
  guest_count?: number | null;
  status: string;
  owner_seen: boolean;
  created_at: string;
  
  // Joined data
  customer_profile?: {
    name: string;
    avatar_url?: string;
  } | null;
  listing?: {
    title: string;
    type: 'service' | 'venue';
    owner_id: string;
  } | null;
}

// Helper function to get user's listing IDs
const getUserListingIds = async (userId: string): Promise<string> => {
  const { data } = await supabase
    .from('listings')
    .select('id')
    .eq('owner_id', userId);
  
  return data?.map(l => l.id).join(',') || '';
};

export function useInquiries() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInquiries = async () => {
    if (!user) return;

    try {
      setIsLoading(true);

      // First fetch inquiries for the user
      const { data: inquiriesData, error: inquiriesError } = await supabase
        .from('inquiries')
        .select('*')
        .or(`customer_id.eq.${user.id},listing_id.in.(${await getUserListingIds(user.id)})`)
        .order('created_at', { ascending: false });

      if (inquiriesError) throw inquiriesError;

      if (!inquiriesData || inquiriesData.length === 0) {
        setInquiries([]);
        return;
      }

      // Fetch customer profiles
      const customerIds = [...new Set(inquiriesData.map(i => i.customer_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name, avatar_url')
        .in('user_id', customerIds);

      // Fetch listing details
      const listingIds = [...new Set(inquiriesData.map(i => i.listing_id))];
      const { data: listings } = await supabase
        .from('listings')
        .select('id, title, type, owner_id')
        .in('id', listingIds);

      // Transform the data
      const transformedInquiries: Inquiry[] = inquiriesData.map(inquiry => ({
        ...inquiry,
        customer_profile: profiles?.find(p => p.user_id === inquiry.customer_id) || null,
        listing: listings?.find(l => l.id === inquiry.listing_id) || null
      }));

      setInquiries(transformedInquiries);
    } catch (error: any) {
      console.error('Error fetching inquiries:', error);
      toast.error('Failed to load inquiries');
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (inquiryId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('inquiries')
        .update({ owner_seen: true })
        .eq('id', inquiryId);

      if (error) throw error;

      // Update local state
      setInquiries(prev => 
        prev.map(inquiry => 
          inquiry.id === inquiryId 
            ? { ...inquiry, owner_seen: true }
            : inquiry
        )
      );
    } catch (error: any) {
      console.error('Error marking inquiry as read:', error);
    }
  };

  const updateStatus = async (inquiryId: string, status: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('inquiries')
        .update({ status })
        .eq('id', inquiryId);

      if (error) throw error;

      // Update local state
      setInquiries(prev => 
        prev.map(inquiry => 
          inquiry.id === inquiryId 
            ? { ...inquiry, status }
            : inquiry
        )
      );

      toast.success(`Inquiry marked as ${status}`);
    } catch (error: any) {
      console.error('Error updating inquiry status:', error);
      toast.error('Failed to update inquiry status');
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [user]);

  // Real-time subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('inquiries-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'inquiries'
        },
        () => {
          fetchInquiries();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    inquiries,
    isLoading,
    markAsRead,
    updateStatus,
    refetch: fetchInquiries
  };
}