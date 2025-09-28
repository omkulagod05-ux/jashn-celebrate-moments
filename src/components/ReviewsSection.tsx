import { Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";
import { useReviews } from "@/hooks/useReviews";
import { useTranslation } from 'react-i18next';

interface ReviewsSectionProps {
  listingId: string;
}

export const ReviewsSection = ({ listingId }: ReviewsSectionProps) => {
  const { t } = useTranslation();
  const { reviews, stats, isLoading, refetch } = useReviews(listingId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-32 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) ? 'fill-accent text-accent' : 'text-muted-foreground'
        }`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t('reviews.title')}</h2>
      </div>

      {stats.totalReviews > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('reviews.overallRating')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-foreground mb-2">
                  {stats.averageRating}
                </div>
                <div className="flex justify-center mb-2">
                  {renderStars(stats.averageRating)}
                </div>
                <p className="text-muted-foreground">
                  {t('reviews.basedOn', { count: stats.totalReviews })}
                </p>
              </div>
              
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="flex items-center space-x-3">
                    <span className="text-sm w-3">{rating}</span>
                    <Star className="h-3 w-3 fill-accent text-accent" />
                    <Progress 
                      value={(stats.ratingBreakdown[rating] / stats.totalReviews) * 100} 
                      className="flex-1 h-2"
                    />
                    <span className="text-sm text-muted-foreground w-8">
                      {stats.ratingBreakdown[rating]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {reviews.length > 0 ? (
            <div>
              <h3 className="text-lg font-semibold mb-4">
                {t('reviews.allReviews', { count: reviews.length })}
              </h3>
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">
                  {t('reviews.noReviews')}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
        
        <div>
          <ReviewForm 
            listingId={listingId} 
            onReviewSubmitted={refetch}
          />
        </div>
      </div>
    </div>
  );
};