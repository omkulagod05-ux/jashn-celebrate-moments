import { useEffect, useState } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Eye, MapPin, Users, DollarSign, Calendar, Trash2 } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/optimized-image';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const AdminPublishedListings = () => {
  const { isAdmin, loading } = useAdmin();
  const { toast } = useToast();
  const [publishedListings, setPublishedListings] = useState<any[]>([]);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [delistReason, setDelistReason] = useState('');

  const fetchPublishedListings = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select(`
          *,
          profiles!listings_owner_id_fkey (name, phone)
        `)
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (error) throw error;
      setPublishedListings(data || []);
    } catch (error) {
      console.error('Error fetching published listings:', error);
      toast({
        title: "Error",
        description: "Failed to load published listings",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (isAdmin && !loading) {
      fetchPublishedListings();
    }
  }, [isAdmin, loading]);

  const handleDelist = async (listingId: string) => {
    if (!delistReason.trim()) return;

    try {
      const { error } = await supabase
        .from('listings')
        .update({ 
          status: 'archived',
          rejection_reason: delistReason,
          admin_notes: `Delisted on ${new Date().toISOString()}`
        })
        .eq('id', listingId);

      if (error) throw error;

      toast({
        title: "Listing Delisted",
        description: "The listing has been removed from the platform"
      });

      fetchPublishedListings();
      setDelistReason('');
      setSelectedListing(null);
    } catch (error) {
      console.error('Error delisting:', error);
      toast({
        title: "Error",
        description: "Failed to delist the listing",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Published Listings</h2>
          <Badge variant="secondary">Loading...</Badge>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading published listings...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Published Listings</h2>
          <Badge variant="destructive">Access Denied</Badge>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Access Denied</h3>
            <p className="text-muted-foreground">You don't have admin privileges to view this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Published Listings</h2>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchPublishedListings}
          >
            Refresh
          </Button>
          <Badge variant="secondary">{publishedListings.length} published</Badge>
        </div>
      </div>

      {publishedListings.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No Published Listings</h3>
            <p className="text-muted-foreground">No listings are currently published on the platform.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {publishedListings.map((listing) => (
            <Card key={listing.id} className="overflow-hidden">
              <div className="grid md:grid-cols-3 gap-6">
                {/* Image Section */}
                <div className="relative h-48 md:h-full">
                  {listing.images && listing.images.length > 0 ? (
                    <OptimizedImage
                      src={listing.images[0]}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  )}
                  <Badge className="absolute top-2 left-2" variant="default">
                    Published
                  </Badge>
                </div>

                {/* Content Section */}
                <div className="md:col-span-2 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {listing.title}
                      </h3>
                      <div className="flex items-center text-muted-foreground mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span className="text-sm">{listing.city}</span>
                      </div>
                      <Badge variant="outline" className="mb-2">
                        {listing.type} • {listing.category}
                      </Badge>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedListing(listing)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{listing.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                          {/* Images Grid */}
                          {listing.images && listing.images.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                              {listing.images.slice(0, 6).map((image: string, index: number) => (
                                <OptimizedImage
                                  key={index}
                                  src={image}
                                  alt={`${listing.title} ${index + 1}`}
                                  className="w-full h-32 object-cover rounded-lg"
                                />
                              ))}
                            </div>
                          )}

                          {/* Details */}
                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Description</h4>
                                <p className="text-muted-foreground text-sm">{listing.description}</p>
                              </div>
                              <div className="flex items-center space-x-4 text-sm">
                                {listing.capacity && (
                                  <div className="flex items-center">
                                    <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                                    <span>{listing.capacity} guests</span>
                                  </div>
                                )}
                                {listing.starting_price && (
                                  <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                                    <span>₹{listing.starting_price}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Owner Information</h4>
                                <p className="text-sm text-muted-foreground">
                                  <strong>Name:</strong> {listing.profiles?.name || 'N/A'}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  <strong>Phone:</strong> {listing.profiles?.phone || 'N/A'}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Published Date</h4>
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  <span>{listing.published_at ? format(new Date(listing.published_at), 'PPP') : 'N/A'}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Admin Actions */}
                          <div className="space-y-4 border-t pt-4">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="destructive" className="w-full">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  De-list from Platform
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>De-list Listing</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <p className="text-sm text-muted-foreground">
                                    This will remove the listing from the platform. Please provide a reason.
                                  </p>
                                  <div>
                                    <label className="text-sm font-medium text-foreground mb-2 block">
                                      Reason for De-listing *
                                    </label>
                                    <Textarea
                                      placeholder="Please provide a clear reason for removing this listing..."
                                      value={delistReason}
                                      onChange={(e) => setDelistReason(e.target.value)}
                                      className="min-h-[100px]"
                                    />
                                  </div>
                                  <Button
                                    onClick={() => handleDelist(listing.id)}
                                    variant="destructive"
                                    disabled={!delistReason.trim()}
                                    className="w-full"
                                  >
                                    Confirm De-listing
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {listing.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      {listing.capacity && (
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{listing.capacity} guests</span>
                        </div>
                      )}
                      {listing.starting_price && (
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          <span>₹{listing.starting_price}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{listing.published_at ? format(new Date(listing.published_at), 'MMM d') : 'N/A'}</span>
                      </div>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedListing(listing);
                            setDelistReason('');
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          De-list
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>De-list Listing</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            This will remove "{listing.title}" from the platform. Please provide a reason.
                          </p>
                          <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                              Reason for De-listing *
                            </label>
                            <Textarea
                              placeholder="Please provide a clear reason for removing this listing..."
                              value={delistReason}
                              onChange={(e) => setDelistReason(e.target.value)}
                              className="min-h-[100px]"
                            />
                          </div>
                          <Button
                            onClick={() => handleDelist(listing.id)}
                            variant="destructive"
                            disabled={!delistReason.trim()}
                            className="w-full"
                          >
                            Confirm De-listing
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};