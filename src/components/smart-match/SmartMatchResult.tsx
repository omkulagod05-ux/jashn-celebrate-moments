'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, DollarSign, Sparkles } from 'lucide-react';

interface MatchResult {
  id: string;
  title: string;
  type: string;
  city: string;
  starting_price: number;
  capacity: number;
  images: string[];
  matchPercentage: number;
  matchReasons: string[];
}

interface SmartMatchListProps {
  results: MatchResult[];
  user?: any;
  handleResultClick: (result: MatchResult) => void;
}

const SmartMatchList: React.FC<SmartMatchListProps> = ({ results, user, handleResultClick }) => {
  if (results.length === 0) return null;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">
          Your Smart Matches ({results.length} found)
        </h2>
        {user && (
          <Badge variant="outline" className="text-sm">
            <Sparkles className="w-3 h-3 mr-1" />
            Personalized for you
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map(result => (
          <Card
            key={result.id}
            className="overflow-hidden hover-scale cursor-pointer"
            onClick={() => handleResultClick(result)}
          >
            <div className="relative">
              {result.images[0] && (
                <img
                  src={result.images[0]}
                  alt={result.title}
                  className="w-full h-56 object-cover"
                />
              )}
              <div className="absolute top-2 right-2">
                <Badge
                  variant={result.matchPercentage >= 80 ? "default" : "secondary"}
                  className="text-sm font-semibold"
                >
                  {result.matchPercentage}% Match
                </Badge>
              </div>
              {result.matchPercentage >= 90 && (
                <div className="absolute top-2 left-2">
                  <Badge variant="default" className="bg-gradient-primary text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Perfect Match
                  </Badge>
                </div>
              )}
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg">{result.title}</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {result.city}
                </p>
                <p className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Capacity: {result.capacity}
                </p>
                <p className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Starting from ₹{result.starting_price?.toLocaleString()}
                </p>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-primary mb-1">Why it's a great match:</p>
                <ul className="text-xs text-muted-foreground">
                  {result.matchReasons.map((reason, idx) => (
                    <li key={idx}>• {reason}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SmartMatchList;
