import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

export interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  created_at: string;
  avatar_url: string | null;
  phone: string | null;
}

export interface PendingListing {
  id: string;
  title: string;
  description: string;
  type: string;
  category: string;
  city: string;
  capacity: number;
  starting_price: number;
  images: string[];
  created_at: string;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  admin_notes?: string;
  rejection_reason?: string;
}

export interface PlatformStats {
  total_users: number;
  total_listings: number;
  pending_listings: number;
  published_listings: number;
  total_inquiries: number;
  new_users_today: number;
  new_listings_today: number;
  stat_date: string;
}

export interface AdminAction {
  id: string;
  action_type: string;
  target_type: string;
  target_id: string;
  details: any;
  created_at: string;
  admin_name: string;
}

export const useAdmin = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pendingListings, setPendingListings] = useState<PendingListing[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [adminActions, setAdminActions] = useState<AdminAction[]>([]);

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .single();

        setIsAdmin(!!data && !error);
      } catch (error) {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, [user]);

  // Fetch pending listings
  const fetchPendingListings = async () => {
    console.log('🔍 fetchPendingListings called, isAdmin:', isAdmin, 'user:', user?.id);
    
    if (!isAdmin) {
      console.log('❌ Not admin, skipping fetch');
      return;
    }

    try {
      console.log('📡 Fetching pending listings from Supabase...');
      
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      console.log('📨 Supabase response:', { data, error, count: data?.length });

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      // Process listings and fetch owner details separately
      const listingsWithOwners = await Promise.all(
        data.map(async (listing) => {
          console.log('🏢 Processing listing:', listing.id, listing.title);
          
          // Fetch owner profile separately to avoid RLS issues
          let ownerName = 'Unknown';
          let ownerEmail = 'Email not available';
          
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('name')
              .eq('user_id', listing.owner_id)
              .single();
            
            if (profile) {
              ownerName = profile.name || 'Unknown';
            }
          } catch (profileError) {
            console.log('⚠️ Could not fetch owner profile:', profileError);
          }

          return {
            id: listing.id,
            title: listing.title,
            description: listing.description || '',
            type: listing.type,
            category: listing.category || '',
            city: listing.city,
            capacity: listing.capacity || 0,
            starting_price: listing.starting_price || 0,
            images: Array.isArray(listing.images) ? listing.images as string[] : [],
            created_at: listing.created_at,
            owner_id: listing.owner_id,
            owner_name: ownerName,
            owner_email: ownerEmail,
            admin_notes: listing.admin_notes,
            rejection_reason: listing.rejection_reason
          };
        })
      );

      console.log('✅ Processed listings:', listingsWithOwners.length, listingsWithOwners);
      setPendingListings(listingsWithOwners);

      // Set up real-time subscription for listing changes
      const channel = supabase
        .channel('listings-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'listings',
            filter: 'status=eq.pending'
          },
          (payload) => {
            console.log('🔄 Real-time listing update:', payload);
            // Refresh pending listings when changes occur
            fetchPendingListings();
          }
        )
        .subscribe();

      // Return cleanup function
      return () => {
        supabase.removeChannel(channel);
      };

    } catch (error) {
      console.error('❌ Error fetching pending listings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending listings",
        variant: "destructive"
      });
    }
  };

  // Fetch all users
  const fetchUsers = async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Process users with proper typing
      const usersWithEmails = data.map((profile) => ({
        id: profile.id,
        name: profile.name,
        email: 'Email not available', // Note: Auth emails not accessible via admin API in client
        role: profile.role,
        created_at: profile.created_at,
        avatar_url: profile.avatar_url,
        phone: profile.phone
      }));

      setUsers(usersWithEmails);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive"
      });
    }
  };

  // Fetch platform statistics
  const fetchStats = async () => {
    if (!isAdmin) return;

    try {
      // Update stats first
      const { error: updateError } = await supabase.rpc('update_platform_statistics');
      if (updateError) throw updateError;

      // Fetch latest stats
      const { data, error } = await supabase
        .from('platform_statistics')
        .select('*')
        .order('stat_date', { ascending: false })
        .limit(1)
        .single();

      if (error) throw error;
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast({
        title: "Error",
        description: "Failed to fetch platform statistics",
        variant: "destructive"
      });
    }
  };

  // Fetch admin actions
  const fetchAdminActions = async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('admin_actions')
        .select(`
          *,
          profiles!admin_id (
            name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      const actionsWithNames = data.map(action => ({
        ...action,
        admin_name: (action.profiles as any)?.name || 'Unknown Admin'
      }));

      setAdminActions(actionsWithNames);
    } catch (error) {
      console.error('Error fetching admin actions:', error);
    }
  };

  // Approve listing
  const approveListing = async (listingId: string, adminNotes?: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('listings')
        .update({
          status: 'published',
          published_at: new Date().toISOString(),
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes || null
        })
        .eq('id', listingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Listing approved and published",
      });

      // Refresh data
      fetchPendingListings();
      fetchStats();
    } catch (error) {
      console.error('Error approving listing:', error);
      toast({
        title: "Error",
        description: "Failed to approve listing",
        variant: "destructive"
      });
    }
  };

  // Reject listing
  const rejectListing = async (listingId: string, reason: string, adminNotes?: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('listings')
        .update({
          status: 'rejected',
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason,
          admin_notes: adminNotes || null
        })
        .eq('id', listingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Listing rejected",
      });

      // Refresh data
      fetchPendingListings();
      fetchStats();
    } catch (error) {
      console.error('Error rejecting listing:', error);
      toast({
        title: "Error",
        description: "Failed to reject listing",
        variant: "destructive"
      });
    }
  };

  // Make user admin
  const makeUserAdmin = async (userId: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'admin',
          assigned_by: user?.id
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "User granted admin privileges",
      });

      fetchUsers();
    } catch (error) {
      console.error('Error making user admin:', error);
      toast({
        title: "Error",
        description: "Failed to grant admin privileges",
        variant: "destructive"
      });
    }
  };

  return {
    isAdmin,
    loading,
    pendingListings,
    users,
    stats,
    adminActions,
    fetchPendingListings,
    fetchUsers,
    fetchStats,
    fetchAdminActions,
    approveListing,
    rejectListing,
    makeUserAdmin
  };
};