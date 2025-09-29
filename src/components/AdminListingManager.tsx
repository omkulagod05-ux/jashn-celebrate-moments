import { useEffect, useState } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle, XCircle, Eye, MapPin, Users, DollarSign, Calendar } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/optimized-image';
import { format } from 'date-fns';

export const AdminListingManager = () => {
  const { pendingListings, fetchPendingListings, approveListing, rejectListing, isAdmin, loading } = useAdmin();
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    console.log('🏗️ AdminListingManager mounted');
    console.log('📊 Current state:', { 
      isAdmin, 
      loading, 
      pendingListingsCount: pendingListings.length 
    });
    
    if (isAdmin && !loading) {
      console.log('🔄 Fetching pending listings...');
      fetchPendingListings();
    }
  }, [isAdmin, loading, fetchPendingListings]);

  // Auto-refresh every 30 seconds to catch any missed updates
  useEffect(() => {
    if (!isAdmin || loading) return;

    const interval = setInterval(() => {
      console.log('⏰ Auto-refreshing pending listings');
      fetchPendingListings();
    }, 30000);

    return () => clearInterval(interval);
  }, [isAdmin, loading, fetchPendingListings]);

  const handleApprove = async (listingId: string) => {
    await approveListing(listingId, adminNotes);
    setAdminNotes('');
    setSelectedListing(null);
  };

  const handleReject = async (listingId: string) => {
    if (!rejectionReason.trim()) return;
    await rejectListing(listingId, rejectionReason, adminNotes);
    setRejectionReason('');
    setAdminNotes('');
    setSelectedListing(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Pending Listings</h2>
          <Badge variant="secondary">Loading...</Badge>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading pending listings...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Pending Listings</h2>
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
        <h2 className="text-2xl font-bold text-foreground">Pending Listings</h2>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              console.log('🔄 Manual refresh triggered');
              fetchPendingListings();
            }}
          >
            Refresh
          </Button>
          <Badge variant="secondary">{pendingListings.length} pending</Badge>
        </div>
      </div>

      {pendingListings.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">All caught up!</h3>
            <p className="text-muted-foreground">No pending listings to review.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {pendingListings.map((listing) => (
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
                  <Badge className="absolute top-2 left-2" variant="destructive">
                    Pending Review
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
                                <div className="flex items-center">
                                  <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                                  <span>{listing.capacity} guests</span>
                                </div>
                                <div className="flex items-center">
                                  <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                                  <span>₹{listing.starting_price}</span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Owner Information</h4>
                                <p className="text-sm text-muted-foreground">
                                  <strong>Name:</strong> {listing.owner_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  <strong>Email:</strong> {listing.owner_email}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Submission Date</h4>
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  <span>{format(new Date(listing.created_at), 'PPP')}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Admin Actions */}
                          <div className="space-y-4 border-t pt-4">
                            <div>
                              <label className="text-sm font-medium text-foreground mb-2 block">
                                Admin Notes (Optional)
                              </label>
                              <Textarea
                                placeholder="Add internal notes about this listing..."
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                className="min-h-[80px]"
                              />
                            </div>

                            <div className="flex space-x-3">
                              <Button
                                onClick={() => handleApprove(listing.id)}
                                className="flex-1"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve & Publish
                              </Button>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="destructive" className="flex-1">
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Reject
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Reject Listing</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <label className="text-sm font-medium text-foreground mb-2 block">
                                        Rejection Reason *
                                      </label>
                                      <Textarea
                                        placeholder="Please provide a clear reason for rejection..."
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        className="min-h-[100px]"
                                      />
                                    </div>
                                    <Button
                                      onClick={() => handleReject(listing.id)}
                                      variant="destructive"
                                      disabled={!rejectionReason.trim()}
                                      className="w-full"
                                    >
                                      Confirm Rejection
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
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
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        <span>{listing.capacity} guests</span>
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        <span>₹{listing.starting_price}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{format(new Date(listing.created_at), 'MMM d')}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(listing.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedListing(listing);
                          setRejectionReason('');
                        }}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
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