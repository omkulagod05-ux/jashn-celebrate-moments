import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { CalendarManagement } from '@/components/CalendarManagement';
import { 
  Plus, 
  Eye, 
  Phone, 
  Calendar, 
  BarChart3, 
  Heart,
  MapPin,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Settings
} from 'lucide-react';

interface Listing {
  id: string;
  title: string;
  city: string;
  status: string;
  type: string;
  starting_price: number;
  capacity: number;
  created_at: string;
  analytics: any;
}

interface Inquiry {
  id: string;
  occasion: string;
  date_of_event: string;
  guest_count: number;
  phone: string;
  message: string;
  status: string;
  owner_seen: boolean;
  created_at: string;
  listing_id: string;
  listings: {
    title: string;
  };
  profiles?: {
    name: string;
  };
}

interface Wishlist {
  id: string;
  created_at: string;
  listings: {
    title: string;
    city: string;
    starting_price: number;
    slug: string;
    type: string;
  };
}

const Dashboard = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [listings, setListings] = useState<Listing[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [wishlist, setWishlist] = useState<Wishlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && profile) {
      fetchDashboardData();
    }
  }, [user, profile]);

  const fetchDashboardData = async () => {
    try {
      if (profile?.role === 'customer') {
        // Fetch customer inquiries and wishlist
        const [inquiriesData, wishlistData] = await Promise.all([
          supabase
            .from('inquiries')
            .select(`
              *,
              listings!inquiries_listing_id_fkey (title)
            `)
            .eq('customer_id', user!.id)
            .order('created_at', { ascending: false }),
          
          supabase
            .from('wishlists')
            .select(`
              *,
              listings!wishlists_listing_id_fkey (title, city, starting_price, slug, type)
            `)
            .eq('user_id', user!.id)
            .order('created_at', { ascending: false })
        ]);

        if (inquiriesData.data) setInquiries(inquiriesData.data);
        if (wishlistData.data) setWishlist(wishlistData.data);
      } else {
        // Fetch owner listings and inquiries
        const [listingsData, inquiriesData] = await Promise.all([
          supabase
            .from('listings')
            .select('*')
            .eq('owner_id', user!.id)
            .order('created_at', { ascending: false }),
          
          supabase
            .from('inquiries')
            .select(`
              *,
              listings!inquiries_listing_id_fkey (title)
            `)
            .order('created_at', { ascending: false })
        ]);

        if (listingsData.data) setListings(listingsData.data);
        if (inquiriesData.data) setInquiries(inquiriesData.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const markInquiryAsSeen = async (inquiryId: string) => {
    try {
      await supabase
        .from('inquiries')
        .update({ owner_seen: true })
        .eq('id', inquiryId);
      
      setInquiries(prev => 
        prev.map(inq => 
          inq.id === inquiryId ? { ...inq, owner_seen: true } : inq
        )
      );
    } catch (error) {
      console.error('Error marking inquiry as seen:', error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">Login Required</h2>
            <p className="text-muted-foreground mb-4">
              Please login to access your dashboard
            </p>
            <Button onClick={() => navigate('/auth')}>
              Login / Sign Up
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isCustomer = profile?.role === 'customer';
  const pendingListings = listings.filter(l => l.status === 'pending').length;
  const newInquiries = inquiries.filter(i => !i.owner_seen).length;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {profile?.name || 'User'}!
            </h1>
            <p className="text-muted-foreground mt-1">
              {isCustomer ? 'Manage your inquiries and wishlist' : 'Manage your listings and bookings'}
            </p>
          </div>
          
          {!isCustomer && (
            <div className="flex gap-2">
              <Button onClick={() => navigate('/list-venue')}>
                <Plus className="h-4 w-4 mr-2" />
                List Venue
              </Button>
              <Button variant="outline" onClick={() => navigate('/list-service')}>
                <Plus className="h-4 w-4 mr-2" />
                List Service
              </Button>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {isCustomer ? (
            <>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Phone className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Total Inquiries</p>
                      <p className="text-2xl font-bold">{inquiries.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Heart className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Saved Items</p>
                      <p className="text-2xl font-bold">{wishlist.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Clock className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Pending Responses</p>
                      <p className="text-2xl font-bold">
                        {inquiries.filter(i => i.status === 'new').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <MapPin className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Total Listings</p>
                      <p className="text-2xl font-bold">{listings.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Phone className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">New Inquiries</p>
                      <p className="text-2xl font-bold">{newInquiries}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Clock className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Pending Approval</p>
                      <p className="text-2xl font-bold">{pendingListings}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Eye className="h-8 w-8 text-primary" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                      <p className="text-2xl font-bold">
                        {listings.reduce((acc, l) => acc + (l.analytics?.views || 0), 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Main Content */}
        <Tabs defaultValue={isCustomer ? "inquiries" : "listings"} className="space-y-6">
          <TabsList>
            {isCustomer ? (
              <>
                <TabsTrigger value="inquiries">My Inquiries</TabsTrigger>
                <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
              </>
            ) : (
              <>
                <TabsTrigger value="listings">My Listings</TabsTrigger>
                <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
                <TabsTrigger value="calendar">Calendar</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </>
            )}
          </TabsList>

          {/* Customer Inquiries */}
          {isCustomer && (
            <TabsContent value="inquiries" className="space-y-4">
              {inquiries.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Phone className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No inquiries yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start browsing venues and services to send your first inquiry
                    </p>
                    <Button onClick={() => navigate('/smart-match')}>
                      Find Perfect Match
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                inquiries.map((inquiry) => (
                  <Card key={inquiry.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold">{inquiry.listings?.title}</h3>
                          <p className="text-sm text-muted-foreground">{inquiry.occasion}</p>
                        </div>
                        <Badge variant={inquiry.status === 'new' ? 'secondary' : 'default'}>
                          {inquiry.status === 'new' ? 'Pending' : 'Responded'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Event Date</p>
                          <p>{inquiry.date_of_event || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Guests</p>
                          <p>{inquiry.guest_count || 'Not specified'}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-4">
                        Sent on {new Date(inquiry.created_at).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          )}

          {/* Customer Wishlist */}
          {isCustomer && (
            <TabsContent value="wishlist" className="space-y-4">
              {wishlist.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
                    <p className="text-muted-foreground mb-4">
                      Save venues and services you like for easy access later
                    </p>
                    <Button onClick={() => navigate('/find-venues')}>
                      Browse Venues
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {wishlist.map((item) => (
                    <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">{item.listings.title}</h3>
                          <Badge variant="outline">
                            {item.listings.type}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {item.listings.city}
                        </p>
                        <p className="text-lg font-bold text-primary">
                          ₹{item.listings.starting_price?.toLocaleString()} onwards
                        </p>
                        <div className="flex gap-2 mt-4">
                          <Button 
                            size="sm" 
                            onClick={() => navigate(`/${item.listings.type}/${item.listings.slug}`)}
                          >
                            View Details
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={async () => {
                              await supabase.from('wishlists').delete().eq('id', item.id);
                              setWishlist(prev => prev.filter(w => w.id !== item.id));
                              toast({ title: "Removed from wishlist" });
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          {/* Owner Listings */}
          {!isCustomer && (
            <TabsContent value="listings" className="space-y-4">
              {listings.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No listings yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start by listing your first venue or service
                    </p>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={() => navigate('/list-venue')}>
                        List Venue
                      </Button>
                      <Button variant="outline" onClick={() => navigate('/list-service')}>
                        List Service
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {listings.map((listing) => (
                    <Card key={listing.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">{listing.title}</h3>
                            <p className="text-sm text-muted-foreground">{listing.city}</p>
                          </div>
                          <Badge 
                            variant={
                              listing.status === 'published' ? 'default' :
                              listing.status === 'pending' ? 'secondary' : 'destructive'
                            }
                          >
                            {listing.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                          <div>
                            <p className="text-muted-foreground">Type</p>
                            <p className="capitalize">{listing.type}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Price</p>
                            <p>₹{listing.starting_price?.toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            <span>{listing.analytics?.views || 0} views</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            <span>{listing.analytics?.calls || 0} calls</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          {/* Owner Inquiries */}
          {!isCustomer && (
            <TabsContent value="inquiries" className="space-y-4">
              {inquiries.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Phone className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No inquiries yet</h3>
                    <p className="text-muted-foreground">
                      Inquiries from customers will appear here
                    </p>
                  </CardContent>
                </Card>
              ) : (
                inquiries.map((inquiry) => (
                  <Card key={inquiry.id} className={!inquiry.owner_seen ? 'border-primary' : ''}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold">{inquiry.listings?.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            From: {inquiry.profiles?.name || 'Customer'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {!inquiry.owner_seen && (
                            <Badge variant="destructive">New</Badge>
                          )}
                          <Badge variant={inquiry.status === 'new' ? 'secondary' : 'default'}>
                            {inquiry.status}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-muted-foreground">Occasion</p>
                          <p>{inquiry.occasion}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Event Date</p>
                          <p>{inquiry.date_of_event || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Guests</p>
                          <p>{inquiry.guest_count || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Phone</p>
                          <p>{inquiry.phone}</p>
                        </div>
                      </div>
                      
                      {inquiry.message && (
                        <div className="mb-4">
                          <p className="text-muted-foreground text-sm">Message</p>
                          <p className="text-sm">{inquiry.message}</p>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          onClick={() => window.open(`tel:${inquiry.phone}`, '_self')}
                        >
                          <Phone className="h-4 w-4 mr-1" />
                          Call Customer
                        </Button>
                        {!inquiry.owner_seen && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => markInquiryAsSeen(inquiry.id)}
                          >
                            Mark as Seen
                          </Button>
                        )}
                      </div>
                      
                      <p className="text-xs text-muted-foreground mt-4">
                        Received on {new Date(inquiry.created_at).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          )}

          {/* Calendar Management */}
          {!isCustomer && (
            <TabsContent value="calendar" className="space-y-6">
              {listings.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No listings to manage</h3>
                    <p className="text-muted-foreground mb-4">
                      Create your first listing to start managing availability
                    </p>
                    <Button onClick={() => navigate('/list-venue')}>
                      Create Listing
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {listings.map((listing) => (
                    <CalendarManagement
                      key={listing.id}
                      listingId={listing.id}
                      listingTitle={listing.title}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          {/* Owner Analytics */}
          {!isCustomer && (
            <TabsContent value="analytics">
              <Card>
                <CardHeader>
                  <CardTitle>Analytics Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        {listings.reduce((acc, l) => acc + (l.analytics?.views || 0), 0)}
                      </div>
                      <p className="text-muted-foreground">Total Views</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        {listings.reduce((acc, l) => acc + (l.analytics?.calls || 0), 0)}
                      </div>
                      <p className="text-muted-foreground">Total Calls</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        {inquiries.length}
                      </div>
                      <p className="text-muted-foreground">Total Inquiries</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;