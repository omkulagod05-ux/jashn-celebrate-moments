import { useFeaturedListings } from "@/hooks/useFeaturedListings";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ListingCard } from "@/components/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles } from "lucide-react";

export default function FeaturedVenuesCarousel() {
  const { data: venues, isLoading } = useFeaturedListings('venue', 10);

  if (isLoading) {
    return (
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-12 text-warm-maroon flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-warm-orange" />
            Featured Venues
            <Sparkles className="h-8 w-8 text-warm-orange" />
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!venues || venues.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-12 text-warm-maroon flex items-center justify-center gap-3">
          <Sparkles className="h-8 w-8 text-warm-orange" />
          Featured Venues
          <Sparkles className="h-8 w-8 text-warm-orange" />
        </h2>
        
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {venues.map((venue) => (
              <CarouselItem key={venue.id} className="pl-2 md:pl-4 basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <div className="h-full">
                  <ListingCard listing={venue} onUpdate={() => {}} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-4 lg:-left-12 h-12 w-12 bg-white shadow-lg border-warm-orange/30" />
          <CarouselNext className="hidden md:flex -right-4 lg:-right-12 h-12 w-12 bg-white shadow-lg border-warm-orange/30" />
        </Carousel>
      </div>
    </section>
  );
}
