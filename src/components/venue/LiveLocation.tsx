"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LocateFixed, MapPin } from "lucide-react";

interface LiveLocationButtonProps {
    onLocationFetched: (location: { lat: number; lng: number; address?: string }) => void;
}

export default function LiveLocationButton({ onLocationFetched }: LiveLocationButtonProps) {
    const [loading, setLoading] = useState(false);
    const [userLocation, setUserLocation] = useState<{
        lat: number;
        lng: number;
        address?: string;
    } | null>(null);

    const handleGetLocation = async () => {
        setLoading(true);
        try {
            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser");
                setLoading(false);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;

                    // Reverse geocode to get human-readable address
                    let address = "";
                    try {
                        const response = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
                        );
                        const data = await response.json();
                        address = data.display_name || "Unknown location";
                    } catch (err) {
                        console.warn("Address fetch failed", err);
                    }

                    const locationData = { lat, lng, address };
                    setUserLocation(locationData);
                    onLocationFetched(locationData);
                    setLoading(false);
                },
                (err) => {
                    console.error("Error getting location:", err);
                    alert("Unable to get location. Please allow location access.");
                    setLoading(false);
                }
            );
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                size="sm"
                onClick={handleGetLocation}
                disabled={loading}
                className="flex items-center gap-2"
            >
                <LocateFixed className="w-4 h-4" />
                {loading ? "Detecting..." : "Nearby"}
            </Button>

            {userLocation && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    <span className="truncate max-w-[200px]">{userLocation.address}</span>
                </div>
            )}
        </div>
    );
}
