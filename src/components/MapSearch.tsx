import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Search, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MapSearchProps {
  venues: any[];
  onVenueSelect: (venue: any) => void;
  onLocationFilter: (location: { lat: number; lng: number; radius: number }) => void;
  className?: string;
}

interface UserLocation {
  lat: number;
  lng: number;
  address?: string;
}

const MapSearch: React.FC<MapSearchProps> = ({
  venues,
  onVenueSelect,
  onLocationFilter,
  className = ''
}) => {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [searchRadius, setSearchRadius] = useState(10); // km
  const [isLocating, setIsLocating] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [nearbyVenues, setNearbyVenues] = useState<any[]>([]);
  const { toast } = useToast();

  const getCurrentLocation = () => {
    setIsLocating(true);
    
    if (!navigator.geolocation) {
      toast({
        title: 'Location Not Supported',
        description: 'Geolocation is not supported by this browser.',
        variant: 'destructive',
      });
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = { lat: latitude, lng: longitude };
        
        try {
          // Reverse geocoding to get address
          const address = await reverseGeocode(latitude, longitude);
          setUserLocation({ ...location, address });
          
          // Filter venues by location
          onLocationFilter({ ...location, radius: searchRadius });
          
          toast({
            title: 'Location Found',
            description: address || `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          });
        } catch (error) {
          console.error('Error getting location details:', error);
          setUserLocation(location);
          onLocationFilter({ ...location, radius: searchRadius });
        }
        
        setIsLocating(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        let errorMessage = 'Could not get your location.';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        toast({
          title: 'Location Error',
          description: errorMessage,
          variant: 'destructive',
        });
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    // Using a simple geocoding service (in production, use a proper service like Google Maps)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const searchByLocationName = async (locationName: string) => {
    if (!locationName.trim()) return;
    
    try {
      // Simple geocoding (in production, use a proper service)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const location = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          address: data[0].display_name
        };
        
        setUserLocation(location);
        onLocationFilter({ ...location, radius: searchRadius });
        
        toast({
          title: 'Location Found',
          description: location.address,
        });
      } else {
        toast({
          title: 'Location Not Found',
          description: 'Could not find the specified location.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error searching location:', error);
      toast({
        title: 'Search Error',
        description: 'Error searching for location.',
        variant: 'destructive',
      });
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    if (userLocation && venues.length > 0) {
      // Calculate distances and filter nearby venues
      const venuesWithDistance = venues
        .map(venue => {
          // Mock coordinates for demonstration (in production, venues should have real coordinates)
          const venueCoords = getVenueCoordinates(venue);
          if (!venueCoords) return null;
          
          const distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            venueCoords.lat,
            venueCoords.lng
          );
          
          return { ...venue, distance: Math.round(distance * 10) / 10 };
        })
        .filter(venue => venue && venue.distance <= searchRadius)
        .sort((a, b) => a.distance - b.distance);
      
      setNearbyVenues(venuesWithDistance);
    }
  }, [userLocation, venues, searchRadius]);

  // Mock function to get venue coordinates (in production, this should come from the database)
  const getVenueCoordinates = (venue: any) => {
    // Mock coordinates based on city (in production, store real coordinates)
    const cityCoords: { [key: string]: { lat: number; lng: number } } = {
      'Mumbai': { lat: 19.0760, lng: 72.8777 },
      'Delhi': { lat: 28.7041, lng: 77.1025 },
      'Bangalore': { lat: 12.9716, lng: 77.5946 },
      'Chennai': { lat: 13.0827, lng: 80.2707 },
      'Pune': { lat: 18.5204, lng: 73.8567 },
      'Hyderabad': { lat: 17.3850, lng: 78.4867 },
    };
    
    const baseCoords = cityCoords[venue.city];
    if (!baseCoords) return null;
    
    // Add some random offset for different venues in the same city
    const offset = 0.05; // ~5km variation
    return {
      lat: baseCoords.lat + (Math.random() - 0.5) * offset,
      lng: baseCoords.lng + (Math.random() - 0.5) * offset,
    };
  };

  return (
    <div className={`map-search ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Location-Based Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location Controls */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Search by location name..."
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    searchByLocationName(selectedLocation);
                  }
                }}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => searchByLocationName(selectedLocation)}
              disabled={!selectedLocation.trim()}
            >
              <Search className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              onClick={getCurrentLocation}
              disabled={isLocating}
            >
              <Navigation className="w-4 h-4 mr-2" />
              {isLocating ? 'Locating...' : 'My Location'}
            </Button>
          </div>

          {/* Search Radius */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Search Radius:</span>
            <select
              value={searchRadius}
              onChange={(e) => {
                const radius = parseInt(e.target.value);
                setSearchRadius(radius);
                if (userLocation) {
                  onLocationFilter({ ...userLocation, radius });
                }
              }}
              className="px-2 py-1 border rounded text-sm"
            >
              <option value={5}>5 km</option>
              <option value={10}>10 km</option>
              <option value={20}>20 km</option>
              <option value={50}>50 km</option>
            </select>
          </div>

          {/* Current Location Display */}
          {userLocation && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <Navigation className="w-4 h-4 text-primary" />
                <span className="font-medium">Your Location:</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {userLocation.address || `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`}
              </p>
            </div>
          )}

          {/* Nearby Venues */}
          {nearbyVenues.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Nearby Venues ({nearbyVenues.length})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {nearbyVenues.slice(0, 10).map(venue => (
                  <div
                    key={venue.id}
                    className="p-2 border rounded-lg hover:bg-muted cursor-pointer transition-colors"
                    onClick={() => onVenueSelect(venue)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h5 className="font-medium text-sm">{venue.title}</h5>
                        <p className="text-xs text-muted-foreground">{venue.city}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {venue.distance} km
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {userLocation && nearbyVenues.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No venues found within {searchRadius} km</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MapSearch;