import React, { useEffect, useState } from 'react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useUniversalPopup } from '@/hooks/useUniversalPopup';
import { SubCategorySelectionPopup } from '@/components/models/SubCategorySelection';
import { MobileVerifyPopup } from '@/components/models/InfoPopup';

const ListService = () => {
  const navigate = useNavigate();
  const { user, profile, updateMobile } = useAuth();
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
    starting_price: '',
    category: { title: "", subCate: [] },
    website_url: '',
    google_map_url: ''
  });
  const { openPopup, closePopup } = useUniversalPopup();

  const cities = [
    'Belagavi', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
    'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
    'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara',
    'Belgaum', 'Mumbai'
  ];

  const serviceCategories = [
    {
      title: "Makeup Artists",
      subCategories: [
        "Bridal Make-up",
        "HD/High Definition Make-up",
        "Airbrush Make-up",
        "Siders (Make-up)",
        "Groom Make-up",
        "Saree Draping",
        "Hairstyle",
        "Others",
      ],
    },
    {
      title: "Photographers",
      subCategories: [
        "Wedding Photography",
        "Pre-Wedding Shoot",
        "Birthday Shoot",
        "Anniversary Shoot",
        "Maternity Shoot",
        "Corporate Event Shoot",
        "Others",
      ],
    },
    {
      title: "Caterers",
      subCategories: [
        "Wedding Catering",
        "Birthday Party Catering",
        "Buffet Setup",
        "Live Food Counters",
        "Themed Menus (Desi, Continental, Fusion, etc.)",
        "Dessert & Sweet Tables",
        "Drinks & Cocktails",
        "Custom/Personalized Menus",
        "Outdoor/BBQ Catering",
        "Others",
      ],
    },
    {
      title: "Decoration",
      subCategories: [
        "Floral Decoration",
        "Lighting & Ambience (Fairy Lights, LED, Uplighting, Chandeliers)",
        "Stage & Backdrop Design",
        "Smoke & Fog Effects",
        "Sound & Music Setup (Background Music, DJ, Live Sound)",
        "Themed Decor",
        "Table & Chair Styling (Covers, Centerpieces, Table Runners)",
        "Balloon & Ribbon Decorations",
        "Entrance & Pathway Decor",
        "Props & Interactive Installations (Photo Booths)",
        "Others",
      ],
    },
    {
      title: "DJ & Music",
      subCategories: [
        "Wedding DJ",
        "Birthday DJ",
        "Anniversary DJ",
        "Corporate Event DJ",
        "Live Band / Live Music",
        "Karaoke Setup",
        "Classical / Instrumental Music",
        "Theme-based Music (Bollywood, Retro, Fusion, etc.)",
        "Others",
      ],
    },
    {
      title: "Choreographers",
      subCategories: [
        "Wedding Choreography (Bride & Groom, Sangeet, Baraat)",
        "Birthday / Anniversary Performances",
        "Corporate Event Dance Shows",
        "Bollywood Dance",
        "Contemporary / Modern Dance",
        "Hip-Hop / Street Dance",
        "Classical / Folk Dance",
        "Group / Flash Mob Performances",
      ],
    },
    {
      title: "Mehendi Artists",
      subCategories: [
        "Bridal Mehendi",
        "Simple / Casual Mehendi",
        "Arabic Mehendi",
        "Indian Traditional Mehendi",
        "Indo-Arabic Fusion Mehendi",
        "Groom Mehendi",
        "Custom / Themed Mehendi Designs",
      ],
    },
    {
      title: "Event Management",
      subCategories: [
        "Wedding Planning & Coordination",
        "Corporate Event Planning (Conferences, Seminars, Product Launches)",
        "Birthday & Private Party Planning",
        "Engagement & Pre-Wedding Event Planning",
        "Social / Cultural Event Planning (Festivals, Community Gatherings)",
        "Baby Shower / Naming Ceremony Planning",
        "College & School Event Management (Annual Day, Fests, Farewells)",
        "Exhibition / Expo Management",
        "Destination Event Planning",
        "Stage / Show / Concert Management",
      ],
    },
  ];


  const handleInputChange = (field: string, value: any) => {
    // 🧠 Case 1: Category selection

    if (field === "category") {
      const category = serviceCategories.find(c => c.title === value);
      if (!category) return;

      openPopup(
        <SubCategorySelectionPopup
          categoryTitle={category.title}
          subCategories={category.subCategories}
          onClose={closePopup}
          onConfirm={(selectedSubcategories) => {
            console.log(selectedSubcategories, "selectec subcategories")
            setFormData(prev => ({
              ...prev,
              category: { title: category.title, subCate: selectedSubcategories },
            }));
            closePopup();
          }}
        />
      );
      return; // stop here (don’t update below)
    }

    // 🧠 Case 2: Any other field (title, city, price, etc.)
    setFormData(prev => ({
      ...prev,
      [field]: value,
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


  console.log(profile, "this is a users dta")


  const handleSubmit = async () => {

    // console.log(formData, "this is a formdata")

    if (profile?.role === "venue_owner") {
      toast({
        title: "admin Error",
        description: "You already loggin in as another role please contact to the admin or use another email to onboard",
        variant: "destructive"
      });
      // navigate('/auth');
      return;
    }


    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to list your service",
        variant: "destructive"
      });
      navigate('/auth');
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

    setIsSubmitting(true);

    try {
      const slug = generateSlug(formData.title);

      toast({
        title: "Processing submission...",
        description: "Creating your service listing..."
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
          description: "A service with this title already exists. Please choose a different title.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        setCurrentStep(1);
        return;
      }


      const imageUrls = await uploadImages();

      if (!imageUrls) {
        toast({
          title: "Error uploading images",
          description: "Please try again.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }

      // Create listing
      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .insert({
          title: formData.title,
          slug,
          description: formData.description,
          city: formData.city,
          address: formData.address,
          starting_price: formData.starting_price ? parseFloat(formData.starting_price) : null,
          category: formData.category,
          website_url: formData.website_url || null,
          google_map_url: formData.google_map_url || null,
          owner_id: user.id,
          type: 'service',
          status: 'pending',
          images: imageUrls,
          amenities: formData.category.subCate,
        })
        .select()
        .single();

      if (listingError) throw listingError;

      const { data: sprfileData, error: profileError } = await supabase
        .from("profiles")
        .update({ role: "service_owner" })
        .eq("user_id", user.id);
      toast({
        title: "Venue Listed Successfully!",
        description: "Your service is under review. We'll notify you once it's approved. refresh the page"
      });

      if (sprfileData) {
        toast({ title: "Profile Updation Error", description: "Your Srvice uploaded successfully for profile update contact to the Admin" })
        return;
      }
      toast({
        title: "Service Listed Successfully!",
        description: "Your service is under review. We'll notify you once it's approved."
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error listing service:', error);
      toast({
        title: "Error",
        description: "Failed to list service. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    // console.log("next step completed")
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.title && formData.description && formData.city && formData.category;
      case 2:
        return true; // Optional step
      case 3:
        return termsAccepted;
      default:
        return false;
    }
  };


  async function updatingMObilefromPopup(mobile: string, code: string) {
    try {
      // Update mobile in Supabase and local profile via AuthContext
      const success = await updateMobile(mobile);
      if (success) {
        toast({title : "success",description : "OTP Verified Successfully"})
        closePopup()
      } else {
        toast({title :"error",description  : "Failed to update mobile number"});
      }
    } catch (err) {
      console.error("Verification error:", err);
      toast({title :"error",description  : "Something went wrong"})
    }
  }

  useEffect(() => {
    if (termsAccepted && !profile?.phone) {
      openPopup(
        <MobileVerifyPopup
          title="Hey!"
          message="Please verify your mobile number."
          onVerify={updatingMObilefromPopup}
        />
      );
    }
  }, [termsAccepted]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">Login Required</h2>
            <p className="text-muted-foreground mb-4">
              Please login to list your service on Jashn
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
            {[1, 2, 3].map((step) => (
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
              style={{ width: `${(currentStep / 3) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {currentStep === 1 && "Service Information"}
              {currentStep === 2 && "Photos & Links"}
              {currentStep === 3 && "Review & Submit"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Step 1: Service Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="title">Service Name *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter your service name"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="category">Service Category *</Label>
                  <Select onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service category" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceCategories.map((category) => (
                        <SelectItem key={category.title} value={category.title}>
                          {category.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Service Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe your services, experience, and what makes you unique..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">Service Area *</Label>
                    <Select onValueChange={(value) => handleInputChange('city', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Primary service city" />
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
                    <Label htmlFor="starting_price">Starting Price (₹)</Label>
                    <Input
                      id="starting_price"
                      type="number"
                      value={formData.starting_price}
                      onChange={(e) => handleInputChange('starting_price', e.target.value)}
                      placeholder="Base price for your service"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address/Location</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Your business address (optional)"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Photos & Links */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <Label>Portfolio Photos (Max 10)</Label>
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
                          Upload your work samples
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
                      placeholder="Your business location"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Review & Submit */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">Review Your Listing</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Service:</strong> {formData.title}</p>
                    <p><strong>Category:</strong> {formData.title}</p>
                    <p><strong>Service Area:</strong> {formData.city}</p>
                    {formData.starting_price && (
                      <p><strong>Starting Price:</strong> ₹{formData.starting_price}</p>
                    )}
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

              {currentStep < 3 ? (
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
            <p>By listing your service on Jashn, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Provide accurate and up-to-date information about your services</li>
              <li>Respond to customer inquiries within 24 hours</li>
              <li>Honor the pricing and availability shown on your listing</li>
              <li>Maintain professional communication with customers</li>
              <li>Deliver quality services as described in your listing</li>
              <li>Allow Jashn to display your listing and portfolio on our platform</li>
            </ul>
            <p>Jashn reserves the right to remove listings that violate our terms.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ListService;