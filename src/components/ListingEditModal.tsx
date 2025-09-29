import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Upload, X } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

interface ListingEditModalProps {
  listing: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
  'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
  'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara',
  'Belgaum', 'Belagavi'
];

const venueCategories = [
  'Banquet Hall', 'Hotel', 'Resort', 'Farm House', 'Garden Venue',
  'Restaurant', 'Club', 'Heritage Property', 'Destination Wedding'
];

const serviceCategories = [
  'Event Management', 'Catering', 'Photography', 'Videography',
  'DJ & Music', 'Decoration', 'Mehendi Artist', 'Makeup Artist',
  'Transportation', 'Entertainment', 'Florist', 'Wedding Planning',
  'Sound & Lighting', 'Security Services', 'Cleaning Services'
];

const amenitiesList = [
  'Parking', 'Air Conditioning', 'Sound System', 'Lighting', 'Stage',
  'Kitchen Facilities', 'Bridal Room', 'Garden Area', 'Swimming Pool',
  'Decoration Services', 'Catering Available', 'Security', 'WiFi',
  'Power Backup', 'Wheelchair Accessible'
];

export const ListingEditModal = ({ listing, isOpen, onClose, onUpdate }: ListingEditModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { images, addImages, removeImage, uploadImages, resetImages } = useImageUpload();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    city: '',
    address: '',
    capacity: '',
    starting_price: '',
    category: '',
    amenities: [] as string[],
    website_url: '',
    google_map_url: ''
  });

  useEffect(() => {
    if (listing) {
      setFormData({
        title: listing.title || '',
        description: listing.description || '',
        city: listing.city || '',
        address: listing.address || '',
        capacity: listing.capacity?.toString() || '',
        starting_price: listing.starting_price?.toString() || '',
        category: listing.category || '',
        amenities: listing.amenities || [],
        website_url: listing.website_url || '',
        google_map_url: listing.google_map_url || ''
      });
      resetImages();
    }
  }, [listing, resetImages]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const currentImagesCount = (listing.images?.length || 0) + images.length;
    if (currentImagesCount + files.length > 10) {
      toast({
        title: "Too many images",
        description: "You can have a maximum of 10 images",
        variant: "destructive"
      });
      return;
    }
    addImages(files);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      let updateData: any = {
        title: formData.title,
        description: formData.description,
        city: formData.city,
        address: formData.address,
        starting_price: formData.starting_price ? parseFloat(formData.starting_price) : null,
        category: formData.category,
        website_url: formData.website_url || null,
        google_map_url: formData.google_map_url || null,
      };

      if (listing.type === 'venue') {
        updateData.capacity = formData.capacity ? parseInt(formData.capacity) : null;
        updateData.amenities = formData.amenities;
      }

      // Upload new images if any
      let newImageUrls: string[] = [];
      if (images.length > 0) {
        newImageUrls = await uploadImages();
      }

      // Combine existing and new images
      const existingImages = listing.images || [];
      const allImages = [...existingImages, ...newImageUrls];
      updateData.images = allImages;

      const { error } = await supabase
        .from('listings')
        .update(updateData)
        .eq('id', listing.id);

      if (error) throw error;

      toast({
        title: "Listing Updated",
        description: "Your listing has been successfully updated."
      });

      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating listing:', error);
      toast({
        title: "Error",
        description: "Failed to update listing. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeExistingImage = async (imageUrl: string) => {
    try {
      const updatedImages = (listing.images || []).filter((img: string) => img !== imageUrl);
      
      await supabase
        .from('listings')
        .update({ images: updatedImages })
        .eq('id', listing.id);

      toast({
        title: "Image Removed",
        description: "Image has been removed from your listing."
      });

      onUpdate();
    } catch (error) {
      console.error('Error removing image:', error);
      toast({
        title: "Error",
        description: "Failed to remove image.",
        variant: "destructive"
      });
    }
  };

  if (!listing) return null;

  const categories = listing.type === 'venue' ? venueCategories : serviceCategories;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {listing.type === 'venue' ? 'Venue' : 'Service'}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">{listing.type === 'venue' ? 'Venue' : 'Service'} Name *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder={`Enter ${listing.type} name`}
              />
            </div>
            
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))
                  }
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe your listing..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Select value={formData.city} onValueChange={(value) => handleInputChange('city', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))
                  }
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Full address"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {listing.type === 'venue' && (
              <div>
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => handleInputChange('capacity', e.target.value)}
                  placeholder="Maximum guests"
                />
              </div>
            )}

            <div>
              <Label htmlFor="starting_price">Starting Price (₹)</Label>
              <Input
                id="starting_price"
                type="number"
                value={formData.starting_price}
                onChange={(e) => handleInputChange('starting_price', e.target.value)}
                placeholder="Base price"
              />
            </div>
          </div>

          {listing.type === 'venue' && (
            <div>
              <Label>Amenities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                {amenitiesList.map((amenity) => (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Checkbox
                      id={amenity}
                      checked={formData.amenities.includes(amenity)}
                      onCheckedChange={() => handleAmenityToggle(amenity)}
                    />
                    <Label htmlFor={amenity} className="text-sm">
                      {amenity}
                    </Label>
                  </div>
                ))
                }
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="website_url">Website URL</Label>
              <Input
                id="website_url"
                type="url"
                value={formData.website_url}
                onChange={(e) => handleInputChange('website_url', e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>

            <div>
              <Label htmlFor="google_map_url">Google Maps URL</Label>
              <Input
                id="google_map_url"
                type="url"
                value={formData.google_map_url}
                onChange={(e) => handleInputChange('google_map_url', e.target.value)}
                placeholder="Google Maps link"
              />
            </div>
          </div>

          {/* Existing Images */}
          {listing.images && listing.images.length > 0 && (
            <div>
              <Label>Current Images</Label>
              <div className="grid grid-cols-3 gap-4 mt-2">
                {listing.images.map((image: string, index: number) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt={`Current ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={() => removeExistingImage(image)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))
                }
              </div>
            </div>
          )}

          {/* Add New Images */}
          <div>
            <Label>Add New Images</Label>
            <div className="mt-2">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="new-images"
              />
              <Label
                htmlFor="new-images"
                className="flex items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground rounded-lg cursor-pointer hover:border-primary"
              >
                <div className="text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload new images
                  </p>
                </div>
              </Label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-4 mt-4">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image.preview}
                      alt={`New ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))
                }
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update Listing'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
