import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, MapPin, Users, DollarSign, Camera } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

const ListVenue = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const { images, isUploading, addImages, removeImage, uploadImages, resetImages } = useImageUpload();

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

  const amenitiesList = [
    'Parking', 'Air Conditioning', 'Sound System', 'Lighting', 'Stage',
    'Kitchen Facilities', 'Bridal Room', 'Garden Area', 'Swimming Pool',
    'Decoration Services', 'Catering Available', 'Security', 'WiFi',
    'Power Backup', 'Wheelchair Accessible'
  ];

  const cities = [
    'Belagavi', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
    'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
    'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara',
    'Belgaum'
  ];

  const categories = [
    'Banquet Hall', 'Hotel', 'Resort', 'Farm House', 'Garden Venue',
    'Restaurant', 'Club', 'Heritage Property', 'Destination Wedding'
  ];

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

    if (images.length + files.length > 10) {
      toast({
        title: "Too many images",
        description: "You can upload a maximum of 10 images",
        variant: "destructive"
      });
      return;
    }
    addImages(files);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };


  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to list your venue",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }

    if (profile?.role === "service_owner") {
      toast({
        title: "admin Error",
        description: "You already loggin in as another role please contact to the admin or use another email to onboard",
        variant: "destructive"
      });
      // navigate('/auth');
      return;
    }

    if (!termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions",
        variant: "destructive"
      });
      return;
    }
    console.log(user, "user")



    try {
      setIsSubmitting(true)
      const slug = generateSlug(formData.title);
      // Show progress toast
      toast({
        title: "Processing submission...",
        description: "Creating your listing, please wait..."
      });

      // Check if slug already exists
      const { data: existingListing } = await supabase
        .from('listings')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();

      if (existingListing) {
        toast({
          title: "Duplicate Title",
          description: "A venue with this title already exists. Please choose a different title.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        setCurrentStep(1);
        return;
      }
      const imageUrls = await uploadImages();
      console.log(imageUrls, "is here all image urlf from getting after daved on datbase")
      if (!imageUrls) {
        toast({
          title: "Error uploading images",
          description: "Please try again.",
          variant: "destructive"
        });
        return;
      }
      // // Create listing first
      const { data, error: listingError } = await supabase
        .from('listings')
        .insert({
          title: formData.title,
          slug,
          description: formData.description,
          city: formData.city,
          address: formData.address,
          capacity: formData.capacity ? parseInt(formData.capacity) : null,
          starting_price: formData.starting_price ? parseFloat(formData.starting_price) : null,
          category: formData.category,
          amenities: formData.amenities,
          website_url: formData.website_url || null,
          google_map_url: formData.google_map_url || null,
          owner_id: user.id,
          type: 'venue',
          status: 'pending',
          images: imageUrls,
        })
        .select()
        .single();

      if (listingError) throw listingError;

      // Upload images in background if any

      // Note: Role updates handled automatically by database triggers
      const { data: sprfileData, error: profileError } = await supabase
        .from("profiles")
        .update({ role: "venue_owner" })
        .eq("user_id", user.id);
      toast({
        title: "Venue Listed Successfully!",
        description: "Your venue is under review. We'll notify you once it's approved."
      });

      if (profileError) throw profileError;
      // Navigate to dashboard - will now show venue owner dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Error listing venue:', error);
      toast({
        title: "Error",
        description: "Failed to list venue. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.title && formData.description && formData.city;
      case 2:
        return formData.capacity && formData.starting_price && formData.category;
      case 3:
        return true; // Optional step
      case 4:
        return termsAccepted;
      default:
        return false;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">Login Required</h2>
            <p className="text-muted-foreground mb-4">
              Please login to list your venue on Jashn
            </p>
            <Button onClick={() => navigate('/auth')}>
              Login / Sign Up
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${step <= currentStep
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'border-muted-foreground text-muted-foreground'
                  }`}
              >
                {step}
              </div>
            ))}
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {currentStep === 1 && "Basic Information"}
              {currentStep === 2 && "Venue Details"}
              {currentStep === 3 && "Photos & Links"}
              {currentStep === 4 && "Review & Submit"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="title">Venue Name *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter your venue name"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe your venue, facilities, and what makes it special..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Select onValueChange={(value) => handleInputChange('city', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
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
              </div>
            )}

            {/* Step 2: Venue Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="capacity">Capacity *</Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => handleInputChange('capacity', e.target.value)}
                      placeholder="Maximum guests"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="starting_price">Starting Price (₹) *</Label>
                    <Input
                      id="starting_price"
                      type="number"
                      value={formData.starting_price}
                      onChange={(e) => handleInputChange('starting_price', e.target.value)}
                      placeholder="Minimum price"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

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
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Photos & Links */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <Label>Photos (Max 10)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="images"
                    />
                    <Label
                      htmlFor="images"
                      className="flex items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground rounded-lg cursor-pointer hover:border-primary"
                    >
                      <div className="text-center">
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Click to upload photos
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
                            alt={`Upload ${index + 1}`}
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
                          {image.uploaded && (
                            <div className="absolute top-2 left-2">
                              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                                ✓
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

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
              </div>
            )}

            {/* Step 4: Review & Submit */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">Review Your Listing</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Venue:</strong> {formData.title}</p>
                    <p><strong>City:</strong> {formData.city}</p>
                    <p><strong>Capacity:</strong> {formData.capacity} guests</p>
                    <p><strong>Starting Price:</strong> ₹{formData.starting_price}</p>
                    <p><strong>Category:</strong> {formData.category}</p>
                    <p><strong>Images:</strong> {images.length} uploaded</p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                  />
                  <div className="text-sm">
                    <Label htmlFor="terms">
                      I agree to the{' '}
                      <button
                        type="button"
                        className="text-primary underline"
                        onClick={() => setShowTerms(true)}
                      >
                        Terms and Conditions
                      </button>
                    </Label>
                  </div>
                </div>
              </div>
            )}

            <Separator className="my-6" />

            {/* Navigation Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                Previous
              </Button>

              {currentStep < 4 ? (
                <Button
                  onClick={nextStep}
                  disabled={!isStepValid()}
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!isStepValid() || isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Terms and Conditions Modal */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Terms and Conditions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <p>By listing your venue on Jashn, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Provide accurate and up-to-date information about your venue</li>
              <li>Respond to customer inquiries within 24 hours</li>
              <li>Honor the pricing and availability shown on your listing</li>
              <li>Maintain professional communication with customers</li>
              <li>Allow Jashn to display your listing and photos on our platform</li>
            </ul>
            <p>Jashn reserves the right to remove listings that violate our terms.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ListVenue;