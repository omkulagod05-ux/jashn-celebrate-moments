'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { TrendingUp } from 'lucide-react';

interface UserBehavior {
  preferredCities: string[];
  preferredOccasions: string[];
  capacityTrend: number;
}

interface UserPreferencesCardProps {
  userBehavior: UserBehavior;
  user?: any;
}

const UserPreferencesCard: React.FC<UserPreferencesCardProps> = ({ userBehavior, user }) => {
  if (!userBehavior || !user) return null;

  return (
    <Card className="max-w-4xl mx-auto mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Your Preferences
        </CardTitle>
        <CardDescription>
          Based on your search and browsing history
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-sm font-medium">Preferred Cities</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {userBehavior.preferredCities.slice(0, 3).map(city => (
                <Badge key={city} variant="secondary" className="text-xs">{city}</Badge>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Occasions</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {userBehavior.preferredOccasions.slice(0, 2).map(occasion => (
                <Badge key={occasion} variant="secondary" className="text-xs">{occasion}</Badge>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Typical Guest Count</Label>
            <p className="text-sm text-muted-foreground mt-1">
              Around {userBehavior.capacityTrend} guests
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserPreferencesCard;
