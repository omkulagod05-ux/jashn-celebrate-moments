import { Star, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ReviewCardProps {
  review: {
    id: string;
    rating: number;
    comment: string;
    created_at: string;
    user_id: string;
    owner_reply?: string;
    profiles: {
      name: string;
      avatar_url?: string;
    };
  };
}

export const ReviewCard = ({ review }: ReviewCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'fill-accent text-accent' : 'text-muted-foreground'
        }`}
      />
    ));
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar>
            <AvatarImage src={review.profiles.avatar_url} />
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-foreground">
                  {review.profiles.name || 'Anonymous'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {formatDate(review.created_at)}
                </p>
              </div>
              <div className="flex items-center space-x-1">
                {renderStars(review.rating)}
                <span className="ml-2 text-sm font-medium">
                  {review.rating}/5
                </span>
              </div>
            </div>
            
            {review.comment && (
              <p className="text-foreground leading-relaxed">
                {review.comment}
              </p>
            )}
            
            {review.owner_reply && (
              <div className="mt-4 pl-4 border-l-2 border-primary/20 bg-secondary/50 rounded-r-lg p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Badge variant="secondary" className="text-xs">
                    Owner Response
                  </Badge>
                </div>
                <p className="text-sm text-foreground">
                  {review.owner_reply}
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};