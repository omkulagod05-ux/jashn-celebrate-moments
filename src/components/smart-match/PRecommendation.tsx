'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, DollarSign, Heart, TrendingUp } from 'lucide-react';
import { MatchResult, RecommendedListing } from '@/lib/types';



interface SmartMatchResultsProps {
  results: MatchResult[];
  recommendations: RecommendedListing[];
  showRecommendations: boolean;
  loading: boolean;
  formOccasion: string;
  user?: any;
  trackView?: (id: string) => void;
}

const SmartMatchResults: React.FC<SmartMatchResultsProps> = ({
  results,
  recommendations,
  showRecommendations,
  loading,
  formOccasion,
  user,
  trackView,
}) => {
  // Open venue link & track view
  const handleCardClick = (id: string) => {
    if (user && trackView) trackView(id);
    window.open(`/venue/${id}`, '_blank');
  };

  return (
    <>
      {/* Recommendations Section */}
      {(showRecommendations || (results.length === 0 && !loading)) &&
        recommendations.length > 0 && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-semibold">Recommendations for You</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.slice(0, 6).map(rec => (
                <Card
                  key={rec.id}
                  className="overflow-hidden hover-scale cursor-pointer"
                  onClick={() => handleCardClick(rec.id)}
                >
                  <div className="relative">
                    {rec.images[0] && (
                      <img
                        src={rec.images[0]}
                        alt={rec.title}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant="outline" className="bg-background/80 text-xs">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Recommended
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{rec.title}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {rec.city}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Capacity: {rec.capacity}
                      </p>
                      <p className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Starting from ₹{rec.starting_price?.toLocaleString()}
                      </p>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-primary mb-1">Recommended because:</p>
                      <p className="text-xs text-muted-foreground">{rec.reason}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

      {/* No Results Message */}
      {results.length === 0 && formOccasion && !loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No matches found. Try adjusting your criteria.
          </p>
        </div>
      )}
    </>
  );
};

export default SmartMatchResults;
