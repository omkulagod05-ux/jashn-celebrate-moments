import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, BarChart3, MapPin, Edit } from 'lucide-react';
import { ListingEditModal } from './ListingEditModal';

interface ListingCardProps {
  listing: any;
  onUpdate: () => void;
}

export const ListingCard = ({ listing, onUpdate }: ListingCardProps) => {
  const [showEditModal, setShowEditModal] = useState(false);

  return (
    <>
      <Card className="card-hover overflow-hidden">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-semibold text-lg mb-2">{listing.title}</h3>
              <div className="flex items-center text-muted-foreground mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="text-sm">{listing.city}</span>
              </div>
            </div>
            <Badge 
              variant={
                listing.status === 'published' ? 'default' :
                listing.status === 'pending' ? 'secondary' : 'destructive'
              }
            >
              {listing.status === 'published' ? 'Published' :
               listing.status === 'pending' ? 'Under Review' : 'Rejected'}
            </Badge>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground mb-4">
            <div className="flex items-center justify-between">
              <span>Type:</span>
              <span className="capitalize">{listing.type}</span>
            </div>
            {listing.capacity && (
              <div className="flex items-center justify-between">
                <span>Capacity:</span>
                <span>{listing.capacity} guests</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>Starting Price:</span>
              <span>₹{listing.starting_price?.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Views:</span>
              <span>{listing.analytics?.views || 0}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="flex-1 transition-elegant hover:-translate-y-0.5">
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            {listing.status === 'published' && (
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1 transition-elegant hover:-translate-y-0.5"
                onClick={() => setShowEditModal(true)}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            <Button size="sm" variant="outline" className="flex-1 transition-elegant hover:-translate-y-0.5">
              <BarChart3 className="h-4 w-4 mr-1" />
              Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <ListingEditModal
        listing={listing}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onUpdate={onUpdate}
      />
    </>
  );
};