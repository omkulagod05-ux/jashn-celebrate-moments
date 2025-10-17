"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // or your toast lib (react-toastify / filtered-toast)
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface WishlistButtonProps {
    venue: any; // Replace 'any' with your Venue type if available
}

export default function WishlistButton({ venue }: WishlistButtonProps) {
    const [loading, setLoading] = useState(false);
    const [added, setAdded] = useState(false);
    const { user } = useAuth();

    const handleWishlist = async () => {
        if (!user) {
            toast.error("Please log in to add to wishlist!");
            return;
        }

        if (added) {
            toast.info("Already added to wishlist!");
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.from("wishlists").insert({
                user_id: user.id,
                listing_id: venue.id,
            });

            if (error) throw error;

            setAdded(true);
            toast.success(`${venue.title || "Venue"} added to wishlist!`);
        } catch (error) {
            console.error("Wishlist error:", error);
            toast.error("Failed to add to wishlist. Try again!");
        } finally {
            setLoading(false);
        }
    };


    return (
        <Button
            variant="secondary"
            size="sm"
            disabled={loading}
            onClick={handleWishlist}
            className={`relative p-2 backdrop-blur-sm transition-all duration-300 hover:scale-110 ${added
                ? "bg-gradient-to-r from-pink-100 to-pink-50 shadow-[0_0_10px_rgba(255,105,180,0.5)]"
                : "bg-white/90 hover:bg-white"
                }`}
        >
            <Heart
                className={`w-4 h-4 transition-all duration-300 ${added
                    ? "text-pink-600 fill-pink-500 drop-shadow-[0_0_5px_rgba(255,20,147,0.7)] scale-110"
                    : "text-primary"
                    }`}
            />
            {added && (
                <span className="absolute inset-0 animate-ping rounded-full bg-pink-200 opacity-40" />
            )}
        </Button>
    );
}
