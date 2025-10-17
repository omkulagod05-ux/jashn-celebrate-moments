import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Phone, Mail, MessageSquare, AlertTriangle } from "lucide-react";
import { AvailabilityChecker } from "@/components/AvailabilityChecker";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: {
    id: string;
    title: string;
    type: 'service' | 'venue';
    owner_id: string;
  };
  ownerProfile?: {
    name?: string;
    email?: string;
  };
}

const occasions = [
  "Wedding", "Birthday Party", "Anniversary", "Corporate Event", 
  "Baby Shower", "Engagement", "Graduation", "Religious Ceremony",
  "Festival Celebration", "Other"
];

export function InquiryModal({ isOpen, onClose, listing, ownerProfile }: InquiryModalProps) {
  const { t } = useTranslation();
  const { user, profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [date, setDate] = useState<Date>();
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  
  const [formData, setFormData] = useState({
    phone: profile?.phone || "",
    occasion: "",
    message: "",
    guestCount: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !profile) {
      toast.error(t("inquiry.loginRequired"));
      return;
    }

    if (!formData.phone) {
      toast.error(t("inquiry.phoneRequired"));
      return;
    }

    // Check if date is selected and available
    if (date && !availabilityChecked) {
      toast.error(t("inquiry.verifyDate"));
      return;
    }

    setIsSubmitting(true);

    try {
      // Insert inquiry into database
      const { data: inquiry, error: inquiryError } = await supabase
        .from('inquiries')
        .insert({
          customer_id: user.id,
          listing_id: listing.id,
          phone: formData.phone,
          occasion: formData.occasion || null,
          message: formData.message || null,
          date_of_event: date ? format(date, 'yyyy-MM-dd') : null,
          guest_count: formData.guestCount ? parseInt(formData.guestCount) : null,
        })
        .select()
        .single();

      if (inquiryError) throw inquiryError;

      // Send email notifications
      if (ownerProfile.email) {
        const { error: emailError } = await supabase.functions.invoke('send-inquiry-notification', {
          body: {
            inquiry_id: inquiry.id,
            owner_email: ownerProfile.email,
            owner_name: ownerProfile.name,
            customer_name: profile.name || user.email,
            customer_email: user.email,
            customer_phone: formData.phone,
            listing_title: listing.title,
            listing_type: listing.type,
            message: formData.message,
            occasion: formData.occasion,
            date_of_event: date ? format(date, 'MMM dd, yyyy') : undefined,
            guest_count: formData.guestCount ? parseInt(formData.guestCount) : undefined,
          },
        });

        if (emailError) {
          console.error("Email notification error:", emailError);
          // Don't fail the whole process if email fails
        }
      }

      toast.success(t("inquiry.sentSuccess"));
      onClose();
      
      // Reset form
      setFormData({
        phone: profile?.phone || "",
        occasion: "",
        message: "",
        guestCount: "",
      });
      setDate(undefined);

    } catch (error: any) {
      console.error("Error sending inquiry:", error);
      toast.error(t("inquiry.sendError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t("inquiry.loginRequiredTitle")}</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">
              {t("inquiry.loginRequiredMessage", { name: ownerProfile.name })}
            </p>
            <Button onClick={onClose}>{t("common.close")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Send Inquiry to {ownerProfile.name}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Inquiring about:</h4>
            <p className="font-semibold">{listing.title}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                value={profile?.name || user.email}
                disabled
                className="bg-muted"
              />
            </div>
            <div>
              <Label htmlFor="email">Your Email</Label>
              <Input
                id="email"
                value={user.email}
                disabled
                className="bg-muted"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number *
            </Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Your phone number"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="occasion">Occasion</Label>
              <Select value={formData.occasion} onValueChange={(value) => handleInputChange('occasion', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select occasion" />
                </SelectTrigger>
                <SelectContent>
                  {occasions.map((occasion) => (
                    <SelectItem key={occasion} value={occasion}>
                      {occasion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="guestCount">Guest Count</Label>
              <Input
                id="guestCount"
                type="number"
                value={formData.guestCount}
                onChange={(e) => handleInputChange('guestCount', e.target.value)}
                placeholder="Number of guests"
                min="1"
              />
            </div>
          </div>

          <div>
            <Label>Event Date</Label>
            <div className="space-y-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick an event date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <AvailabilityChecker
                    listingId={listing.id}
                    selectedDate={date}
                    onDateSelect={(selectedDate) => {
                      setDate(selectedDate);
                      setAvailabilityChecked(!!selectedDate);
                    }}
                  />
                </PopoverContent>
              </Popover>
              
              {date && !availabilityChecked && (
                <div className="flex items-center gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm text-yellow-700">
                    Please check availability for your selected date
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="message" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Message
            </Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              placeholder="Tell us more about your event requirements..."
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Sending..." : "Send Inquiry"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}