import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMarketing } from '@/hooks/useMarketing';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';
import { 
  Plus, 
  TrendingUp, 
  Share2, 
  Target, 
  DollarSign, 
  Calendar as CalendarIcon,
  Gift,
  Star,
  BarChart3,
  Eye,
  MousePointer,
  Users,
  Facebook,
  Twitter,
  MessageCircle,
  Linkedin,
  Mail
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface MarketingDashboardProps {
  listings: Array<{ id: string; title: string; type: string }>;
}

const MarketingDashboard: React.FC<MarketingDashboardProps> = ({ listings }) => {
  const { user } = useAuth();
  const { 
    campaigns, 
    discountCodes, 
    featuredListings, 
    loading, 
    createCampaign, 
    createDiscountCode, 
    createFeaturedListing,
    getShareUrl,
    trackSocialShare
  } = useMarketing();

  const [campaignForm, setCampaignForm] = useState({
    title: '',
    description: '',
    type: 'featured_listing',
    budget: 0,
    start_date: new Date(),
    end_date: new Date(),
    target_listings: []
  });

  const [discountForm, setDiscountForm] = useState({
    code: '',
    title: '',
    description: '',
    type: 'percentage',
    value: 0,
    min_booking_amount: 0,
    usage_limit: undefined,
    start_date: new Date(),
    end_date: new Date(),
    applicable_listings: []
  });

  const [showCampaignDialog, setShowCampaignDialog] = useState(false);
  const [showDiscountDialog, setShowDiscountDialog] = useState(false);

  const handleCreateCampaign = async () => {
    const campaign = await createCampaign({
      ...campaignForm,
      start_date: campaignForm.start_date.toISOString(),
      end_date: campaignForm.end_date.toISOString(),
      target_listings: campaignForm.target_listings,
      settings: {},
      metrics: {}
    });

    if (campaign) {
      setShowCampaignDialog(false);
      setCampaignForm({
        title: '',
        description: '',
        type: 'featured_listing',
        budget: 0,
        start_date: new Date(),
        end_date: new Date(),
        target_listings: []
      });
    }
  };

  const handleCreateDiscount = async () => {
    const discount = await createDiscountCode({
      ...discountForm,
      start_date: discountForm.start_date.toISOString(),
      end_date: discountForm.end_date.toISOString(),
      applicable_listings: discountForm.applicable_listings
    });

    if (discount) {
      setShowDiscountDialog(false);
      setDiscountForm({
        code: '',
        title: '',
        description: '',
        type: 'percentage',
        value: 0,
        min_booking_amount: 0,
        usage_limit: undefined,
        start_date: new Date(),
        end_date: new Date(),
        applicable_listings: []
      });
    }
  };

  const handleSocialShare = async (listingId: string, platform: string) => {
    const shareUrl = getShareUrl(listingId, platform);
    await trackSocialShare(listingId, platform, shareUrl);
    window.open(shareUrl, '_blank', 'width=600,height=400');
    toast.success(`Shared on ${platform}`);
  };

  const getSocialIcon = (platform: string) => {
    const icons = {
      facebook: Facebook,
      twitter: Twitter,
      whatsapp: MessageCircle,
      linkedin: Linkedin,
      email: Mail
    };
    const Icon = icons[platform as keyof typeof icons];
    return Icon ? <Icon className="h-4 w-4" /> : <Share2 className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-8 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalSpent = campaigns.reduce((acc, c) => acc + c.spent, 0);
  const activeDiscounts = discountCodes.filter(d => d.active).length;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Campaigns</p>
                <p className="text-2xl font-bold">{activeCampaigns}</p>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
                <p className="text-2xl font-bold">₹{totalBudget.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Amount Spent</p>
                <p className="text-2xl font-bold">₹{totalSpent.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Discounts</p>
                <p className="text-2xl font-bold">{activeDiscounts}</p>
              </div>
              <Gift className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="discounts">Discount Codes</TabsTrigger>
          <TabsTrigger value="featured">Featured Listings</TabsTrigger>
          <TabsTrigger value="social">Social Sharing</TabsTrigger>
        </TabsList>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Marketing Campaigns</h3>
            <Dialog open={showCampaignDialog} onOpenChange={setShowCampaignDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Marketing Campaign</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Campaign Title</Label>
                    <Input
                      id="title"
                      value={campaignForm.title}
                      onChange={(e) => setCampaignForm({...campaignForm, title: e.target.value})}
                      placeholder="Enter campaign title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={campaignForm.description}
                      onChange={(e) => setCampaignForm({...campaignForm, description: e.target.value})}
                      placeholder="Describe your campaign"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Campaign Type</Label>
                    <Select value={campaignForm.type} onValueChange={(value) => setCampaignForm({...campaignForm, type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="featured_listing">Featured Listing</SelectItem>
                        <SelectItem value="discount">Discount Promotion</SelectItem>
                        <SelectItem value="social_boost">Social Media Boost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="budget">Budget (₹)</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={campaignForm.budget}
                      onChange={(e) => setCampaignForm({...campaignForm, budget: Number(e.target.value)})}
                      placeholder="Enter budget"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {campaignForm.start_date ? format(campaignForm.start_date, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={campaignForm.start_date}
                            onSelect={(date) => date && setCampaignForm({...campaignForm, start_date: date})}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label>End Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {campaignForm.end_date ? format(campaignForm.end_date, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={campaignForm.end_date}
                            onSelect={(date) => date && setCampaignForm({...campaignForm, end_date: date})}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowCampaignDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateCampaign}>
                      Create Campaign
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {campaigns.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first marketing campaign to boost your listings
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign) => (
                <Card key={campaign.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold">{campaign.title}</h3>
                        <p className="text-sm text-muted-foreground">{campaign.description}</p>
                      </div>
                      <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                        {campaign.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Budget</p>
                        <p className="font-medium">₹{campaign.budget.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Spent</p>
                        <p className="font-medium">₹{campaign.spent.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Duration</p>
                        <p className="font-medium">
                          {format(new Date(campaign.start_date), 'MMM dd')} - {format(new Date(campaign.end_date), 'MMM dd')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Discount Codes Tab */}
        <TabsContent value="discounts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Discount Codes</h3>
            <Dialog open={showDiscountDialog} onOpenChange={setShowDiscountDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Discount
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Discount Code</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="code">Discount Code</Label>
                    <Input
                      id="code"
                      value={discountForm.code}
                      onChange={(e) => setDiscountForm({...discountForm, code: e.target.value.toUpperCase()})}
                      placeholder="e.g., SUMMER20"
                    />
                  </div>
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={discountForm.title}
                      onChange={(e) => setDiscountForm({...discountForm, title: e.target.value})}
                      placeholder="Discount title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Discount Type</Label>
                    <Select value={discountForm.type} onValueChange={(value) => setDiscountForm({...discountForm, type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="value">Discount Value</Label>
                    <Input
                      id="value"
                      type="number"
                      value={discountForm.value}
                      onChange={(e) => setDiscountForm({...discountForm, value: Number(e.target.value)})}
                      placeholder={discountForm.type === 'percentage' ? 'e.g., 20' : 'e.g., 1000'}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowDiscountDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateDiscount}>
                      Create Discount
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {discountCodes.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Gift className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No discount codes yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create discount codes to attract more customers
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {discountCodes.map((discount) => (
                <Card key={discount.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{discount.code}</h3>
                        <p className="text-sm text-muted-foreground">{discount.title}</p>
                      </div>
                      <Badge variant={discount.active ? 'default' : 'secondary'}>
                        {discount.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Discount</p>
                        <p className="font-medium">
                          {discount.type === 'percentage' ? `${discount.value}%` : `₹${discount.value}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Used</p>
                        <p className="font-medium">
                          {discount.usage_count} / {discount.usage_limit || '∞'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Social Sharing Tab */}
        <TabsContent value="social" className="space-y-4">
          <h3 className="text-lg font-semibold">Social Media Sharing</h3>
          
          {listings.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Share2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No listings to share</h3>
                <p className="text-muted-foreground mb-4">
                  Create listings first to share them on social media
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => (
                <Card key={listing.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold">{listing.title}</h3>
                        <p className="text-sm text-muted-foreground">{listing.type}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['facebook', 'twitter', 'whatsapp', 'linkedin', 'email'].map((platform) => (
                        <Button
                          key={platform}
                          variant="outline"
                          size="sm"
                          onClick={() => handleSocialShare(listing.id, platform)}
                          className="flex items-center gap-2"
                        >
                          {getSocialIcon(platform)}
                          Share on {platform.charAt(0).toUpperCase() + platform.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MarketingDashboard;