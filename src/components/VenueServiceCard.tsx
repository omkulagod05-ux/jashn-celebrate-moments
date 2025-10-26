import { useState } from "react";
import { MapPin, Users, Heart, Phone, Eye } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { getRandomVenueBadge } from "@/utils/helper";


// venueBadges.ts

export const venueBadges = [
  // 🏛️ Venue Types
  "Banquet",
  "Resort",
  "Hotel",
  "Farmhouse",
  "Clubhouse",
  "Garden",
  "Conference Hall",
  "Event Space",

  // 💎 Styles / Themes
  "Luxury",
  "Classic",
  "Modern",
  "Minimal",
  "Grand",
];

// 🔀 Function to get a random badge



interface VenueServiceCardProps {
  listing: {
    id: string;
    title: string;
    type: string;
    city: string;
    capacity?: number;
    starting_price?: number;
    images?: any;
    slug: string;
  };
  onInquiryClick: () => void;
}

export default function VenueServiceCard({ listing, onInquiryClick }: VenueServiceCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const imageUrl = listing.images && Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images[0]
    : "/placeholder.svg";

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Please login to add to wishlist");
      navigate("/auth");
      return;
    }

    setIsToggling(true);
    try {
      if (isWishlisted) {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listing.id);

        if (error) throw error;
        setIsWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        const { error } = await supabase
          .from("wishlists")
          .insert({
            user_id: user.id,
            listing_id: listing.id,
          });

        if (error) throw error;
        setIsWishlisted(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error("Failed to update wishlist");
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="group border-2 relative bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-elegant transition-all duration-300 h-full flex flex-col">
      {/* Image with Wishlist */}
      <div className="relative block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <button
            onClick={handleWishlistToggle}
            disabled={isToggling}
            className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-white transition-colors touch-target"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`h-5 w-5 transition-colors ${isWishlisted ? "fill-red-500 text-red-500" : "text-warm-maroon"
                }`}
            />
          </button>
          <Badge className="absolute bottom-1 left-2 w-fit text-sm h-6 rounded-md">{getRandomVenueBadge(venueBadges)}</Badge>
        </div>
      </div>
      {/* Content */}
      <div className="p-2 md:p-5 flex-1 flex flex-col">
      
          <h3 className="text-lg md:text-xl font-bold text-warm-maroon mb-2 line-clamp-2 hover:text-warm-orange transition-colors">
            {listing.title}
          </h3>

        <div className="space-y-1.5 mb-4 flex-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.city)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="line-clamp-1 underline-offset-1 underline hover:text-blue-600 transition-colors"
            >
              {listing.city}
            </a>
          </div>

          {listing.capacity && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Users className="h-4 w-4 flex-shrink-0" />
              <span>Up to {listing.capacity} guests</span>
            </div>
          )}
        </div>

        {listing.starting_price && (
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">Starting from</p>
            <p className="text-xl md:text-2xl font-bold text-warm-orange">
              ₹{listing.starting_price.toLocaleString('en-IN')}
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex md:flex-col flex-row sm:flex-row gap-1 md:gap-2 mt-auto">
          <Button
            variant="outline"
            className="flex-1 border-warm-maroon text-warm-maroon hover:bg-warm-maroon hover:text-white touch-target"
            onClick={() => navigate(`/${listing?.type?.toLowerCase()}/${listing.slug}`)}
          >
            <Eye className="h-4 w-4 mr-2 hidden md:block" />
            View Details
          </Button>
          <Button
            className="flex-1 bg-gradient-to-r from-warm-maroon to-warm-orange hover:from-warm-maroon/90 hover:to-warm-orange/90 text-white touch-target"
            onClick={onInquiryClick}
          >
            <Phone className="h-4 w-4 mr-2" />
            <span className="hidden md:block">Send </span>
            Inquiry
          </Button>
        </div>
      </div>
    </div>
  );
}
