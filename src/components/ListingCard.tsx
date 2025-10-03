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
      <Card className="overflow-hidden transition-elegant hover:-translate-y-1 hover:shadow-warm bg-cream/30">
        <CardContent className="p-4 md:p-6 bg-cream/50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-semibold text-lg mb-2 text-warm-maroon">{listing.title}</h3>
              <div className="flex items-center text-warm-gray mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="text-sm">{listing.city}</span>
              </div>
            </div>
            <Badge 
              className={
                listing.status === 'published' ? 'bg-gradient-warm text-white' :
                listing.status === 'pending' ? 'bg-warm-orange/20 text-warm-orange' : 'bg-red-500/20 text-red-600'
              }
            >
              {listing.status === 'published' ? '✨ Published' :
               listing.status === 'pending' ? '⏳ Under Review' : '❌ Rejected'}
            </Badge>
          </div>

          <div className="space-y-2 text-sm text-warm-gray mb-4">
            <div className="flex items-center justify-between">
              <span>Type:</span>
              <span className="capitalize font-medium text-warm-maroon">{listing.type}</span>
            </div>
            {listing.capacity && (
              <div className="flex items-center justify-between">
                <span>Capacity:</span>
                <span className="font-medium text-warm-maroon">{listing.capacity} guests</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>Starting Price:</span>
              <span className="font-semibold text-warm-orange">₹{listing.starting_price?.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Views:</span>
              <span className="font-medium text-warm-maroon">{listing.analytics?.views || 0}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button size="sm" variant="outline" className="flex-1 h-11 touch-target transition-elegant hover:-translate-y-0.5 border-warm-maroon/20 text-warm-maroon hover:bg-warm-maroon/5">
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            {listing.status === 'published' && (
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1 h-11 touch-target transition-elegant hover:-translate-y-0.5 border-warm-orange/30 text-warm-orange hover:bg-warm-orange/10"
                onClick={() => setShowEditModal(true)}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            <Button size="sm" variant="gradient" className="flex-1 h-11 touch-target transition-elegant hover:-translate-y-0.5">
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