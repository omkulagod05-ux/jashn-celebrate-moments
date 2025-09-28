import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Phone, 
  Mail, 
  Calendar, 
  Users, 
  MessageSquare, 
  Check, 
  X, 
  Clock,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import type { Inquiry } from "@/hooks/useInquiries";
import { useAuth } from "@/hooks/useAuth";

interface InquiryCardProps {
  inquiry: Inquiry;
  onMarkAsRead: (id: string) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onOpenChat?: () => void;
}

const statusColors: Record<string, string> = {
  new: "bg-blue-500",
  contacted: "bg-yellow-500", 
  booked: "bg-green-500",
  declined: "bg-red-500"
};

const statusLabels: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  booked: "Booked",
  declined: "Declined"
};

export function InquiryCard({ inquiry, onMarkAsRead, onUpdateStatus, onOpenChat }: InquiryCardProps) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const isOwner = user?.id === inquiry.listing?.owner_id;
  const isCustomer = user?.id === inquiry.customer_id;

  const handleMarkAsRead = () => {
    if (isOwner && !inquiry.owner_seen) {
      onMarkAsRead(inquiry.id);
    }
  };

  const handleExpandClick = () => {
    setIsExpanded(!isExpanded);
    handleMarkAsRead();
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className={`transition-all duration-200 ${
      isOwner && !inquiry.owner_seen 
        ? 'ring-2 ring-primary/20 bg-primary/5' 
        : 'hover:shadow-md'
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Avatar className="h-10 w-10">
              <AvatarImage src={inquiry.customer_profile?.avatar_url} />
              <AvatarFallback>
                {getInitials(inquiry.customer_profile?.name || 'U')}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">
                  {inquiry.customer_profile?.name || 'Unknown User'}
                </h3>
                {isOwner && !inquiry.owner_seen && (
                  <Badge variant="destructive" className="text-xs">New</Badge>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground truncate">
                Inquiry for: {inquiry.listing?.title}
              </p>
              
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(inquiry.created_at), 'MMM dd, yyyy')}
                </span>
                {inquiry.date_of_event && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Event: {format(new Date(inquiry.date_of_event), 'MMM dd')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge 
              variant="secondary" 
              className={`${statusColors[inquiry.status] || 'bg-gray-500'} text-white`}
            >
              {statusLabels[inquiry.status] || inquiry.status}
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExpandClick}
            >
              {isExpanded ? 'Less' : 'More'}
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-4">
            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${inquiry.phone}`} className="hover:underline">
                  {inquiry.phone}
                </a>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">Contact via app</span>
              </div>
            </div>

            {/* Event Details */}
            {(inquiry.occasion || inquiry.guest_count || inquiry.date_of_event) && (
              <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                <h4 className="font-medium text-sm">Event Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                  {inquiry.occasion && (
                    <div>
                      <span className="text-muted-foreground">Occasion:</span>
                      <p className="font-medium">{inquiry.occasion}</p>
                    </div>
                  )}
                  
                  {inquiry.guest_count && (
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{inquiry.guest_count} guests</span>
                    </div>
                  )}
                  
                  {inquiry.date_of_event && (
                    <div>
                      <span className="text-muted-foreground">Date:</span>
                      <p className="font-medium">
                        {format(new Date(inquiry.date_of_event), 'PPP')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Message */}
            {inquiry.message && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Message</span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{inquiry.message}</p>
              </div>
            )}

            {/* Actions for business owners */}
            {isOwner && inquiry.status === 'new' && (
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  onClick={() => onUpdateStatus(inquiry.id, 'contacted')}
                  className="flex-1"
                >
                  <Check className="h-4 w-4 mr-1" />
                  Mark as Contacted
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onUpdateStatus(inquiry.id, 'declined')}
                >
                  <X className="h-4 w-4 mr-1" />
                  Decline
                </Button>
              </div>
            )}

            {/* Additional actions for contacted inquiries */}
            {isOwner && inquiry.status === 'contacted' && (
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  onClick={() => onUpdateStatus(inquiry.id, 'booked')}
                  className="flex-1"
                >
                  <Check className="h-4 w-4 mr-1" />
                  Mark as Booked
                </Button>
              </div>
            )}

            {/* Chat button - available for all expanded inquiries */}
            {onOpenChat && (
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onOpenChat}
                  className="flex-1"
                >
                  <MessageSquare className="h-4 w-4 mr-1" />
                  Open Chat
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}