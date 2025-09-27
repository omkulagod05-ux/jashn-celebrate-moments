import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  MapPin, 
  Users, 
  Star, 
  Phone, 
  Globe, 
  Calendar,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Verified
} from 'lucide-react';

interface Listing {
  id: string;
  title: string;
  description: string;
  city: string;
  address: string;
  capacity: number;
  starting_price: number;
  images: any;
  amenities: any;
  verified_by_jashn: boolean;
  website_url: string;
  google_map_url: string;
  owner_id: string;
  profiles?: {
    name: string;
    phone: string;
  };
}

const VenueDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const [inquiryForm, setInquiryForm] = useState({
    occasion: '',
    date_of_event: '',
    guest_count: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    if (slug) {
      fetchListing();
      if (user) {
        checkWishlistStatus();
      }
    }
  }, [slug, user]);

  const fetchListing = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      setListing(data);
      
      // Track view analytics
      if (data) {
        await supabase.from('analytics_events').insert({
          event_type: 'listing_view',
          listing_id: data.id,
          user_id: user?.id || null
        });
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      toast({
        title: "Error",
        description: "Venue not found",
        variant: "destructive"
      });
      navigate('/find-venues');
    } finally {
      setLoading(false);
    }
  };

  const checkWishlistStatus = async () => {
    if (!user || !listing) return;
    
    const { data } = await supabase
      .from('wishlists')
      .select('id')
      .eq('user_id', user.id)
      .eq('listing_id', listing.id)
      .maybeSingle();
      
    setIsWishlisted(!!data);
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to save venues to your wishlist"
      });
      return;
    }

    try {
      if (isWishlisted) {
        await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listing!.id);
        setIsWishlisted(false);
        toast({ title: "Removed from wishlist" });
      } else {
        await supabase
          .from('wishlists')
          .insert({
            user_id: user.id,
            listing_id: listing!.id
          });
        setIsWishlisted(true);
        toast({ title: "Added to wishlist" });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update wishlist",
        variant: "destructive"
      });
    }
  };

  const handleCallNow = async () => {
    if (listing?.profiles?.phone) {
      // Track call analytics
      await supabase.from('analytics_events').insert({
        event_type: 'call_initiated',
        listing_id: listing.id,
        user_id: user?.id || null
      });
      
      window.open(`tel:${listing.profiles.phone}`, '_self');
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to send inquiries"
      });
      return;
    }

    try {
      await supabase.from('inquiries').insert({
        listing_id: listing!.id,
        customer_id: user.id,
        occasion: inquiryForm.occasion,
        date_of_event: inquiryForm.date_of_event || null,
        guest_count: inquiryForm.guest_count ? parseInt(inquiryForm.guest_count) : null,
        phone: inquiryForm.phone,
        message: inquiryForm.message
      });

      // Track inquiry analytics
      await supabase.from('analytics_events').insert({
        event_type: 'inquiry_sent',
        listing_id: listing!.id,
        user_id: user.id
      });

      toast({
        title: "Inquiry Sent!",
        description: "The venue owner will contact you soon."
      });
      
      setIsInquiryOpen(false);
      setInquiryForm({
        occasion: '',
        date_of_event: '',
        guest_count: '',
        phone: '',
        message: ''
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send inquiry",
        variant: "destructive"
      });
    }
  };

  const nextImage = () => {
    if (listing?.images) {
      setCurrentImageIndex((prev) => 
        prev === listing.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (listing?.images) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? listing.images.length - 1 : prev - 1
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Venue Not Found</h1>
          <Button onClick={() => navigate('/find-venues')}>
            Browse Venues
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Image Gallery */}
      <div className="relative h-96 bg-muted">
        {listing.images && listing.images.length > 0 ? (
          <>
            <img
              src={listing.images[currentImageIndex]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            {listing.images.length > 1 && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-background/80"
                  onClick={prevImage}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-background/80"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {listing.images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No images available
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold">{listing.title}</h1>
                {listing.verified_by_jashn && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Verified className="h-3 w-3" />
                    Verified
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-4 text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{listing.city}</span>
                </div>
                {listing.capacity && (
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>Up to {listing.capacity} guests</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleWishlist}
                  className={isWishlisted ? 'text-red-500' : ''}
                >
                  <Heart className={`h-4 w-4 mr-1 ${isWishlisted ? 'fill-current' : ''}`} />
                  {isWishlisted ? 'Saved' : 'Save'}
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold mb-3">About This Venue</h2>
              <p className="text-muted-foreground leading-relaxed">
                {listing.description || 'No description available.'}
              </p>
            </div>

            <Separator />

            {/* Amenities */}
            {listing.amenities && listing.amenities.length > 0 && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-3">Amenities</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {listing.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        <span className="text-sm">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Location */}
            <div>
              <h2 className="text-xl font-semibold mb-3">Location</h2>
              <p className="text-muted-foreground mb-3">{listing.address}</p>
              {listing.google_map_url && (
                <Button variant="outline" asChild>
                  <a href={listing.google_map_url} target="_blank" rel="noopener noreferrer">
                    <MapPin className="h-4 w-4 mr-2" />
                    View on Google Maps
                  </a>
                </Button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="text-2xl font-bold">
                    ₹{listing.starting_price?.toLocaleString()} 
                    <span className="text-sm font-normal text-muted-foreground">onwards</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Dialog open={isInquiryOpen} onOpenChange={setIsInquiryOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full" size="lg">
                        Send Inquiry
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Send Inquiry to {listing.title}</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleInquirySubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="occasion">Occasion</Label>
                          <Input
                            id="occasion"
                            value={inquiryForm.occasion}
                            onChange={(e) => setInquiryForm(prev => ({...prev, occasion: e.target.value}))}
                            placeholder="Wedding, Birthday, Corporate Event..."
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="date">Event Date</Label>
                          <Input
                            id="date"
                            type="date"
                            value={inquiryForm.date_of_event}
                            onChange={(e) => setInquiryForm(prev => ({...prev, date_of_event: e.target.value}))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="guests">Number of Guests</Label>
                          <Input
                            id="guests"
                            type="number"
                            value={inquiryForm.guest_count}
                            onChange={(e) => setInquiryForm(prev => ({...prev, guest_count: e.target.value}))}
                            placeholder="100"
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={inquiryForm.phone}
                            onChange={(e) => setInquiryForm(prev => ({...prev, phone: e.target.value}))}
                            placeholder="+91 98765 43210"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="message">Message</Label>
                          <Textarea
                            id="message"
                            value={inquiryForm.message}
                            onChange={(e) => setInquiryForm(prev => ({...prev, message: e.target.value}))}
                            placeholder="Tell us about your event requirements..."
                            rows={3}
                          />
                        </div>
                        <Button type="submit" className="w-full">
                          Send Inquiry
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>

                  {listing.profiles?.phone && (
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      size="lg"
                      onClick={handleCallNow}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call Now
                    </Button>
                  )}

                  {listing.website_url && (
                    <Button variant="outline" className="w-full" size="lg" asChild>
                      <a href={listing.website_url} target="_blank" rel="noopener noreferrer">
                        <Globe className="h-4 w-4 mr-2" />
                        Visit Website
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Owner Info */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2">Contact</h3>
                <p className="text-sm text-muted-foreground">
                  Hosted by {listing.profiles?.name || 'Venue Owner'}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenueDetail;