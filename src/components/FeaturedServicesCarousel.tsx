import { useState } from "react";
import { useFeaturedListings } from "@/hooks/useFeaturedListings";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import VenueServiceCard from "@/components/VenueServiceCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function FeaturedServicesCarousel() {
  const { data: services, isLoading } = useFeaturedListings('service', 10);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<any>(null);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);

  const handleInquiryClick = (service: any) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setSelectedService(service);
    setIsInquiryOpen(true);
  };

  if (isLoading) {
    return (
      <section className="py-8 md:py-12 bg-warm-cream/30">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-8 md:mb-12 text-warm-maroon">
            Featured Services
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

  if (!services || services.length === 0) {
    return null;
  }

  console.log(services,"services inromfaotn k")

  return (
    <>
      <section className="py-8 md:py-12 bg-warm-cream/30">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-8 md:mb-12 text-warm-maroon">
            Featured Services
          </h2>
        
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {services.map((service) => (
              <CarouselItem key={service.id} className="pl-2 md:pl-4 basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <VenueServiceCard 
                  listing={service} 
                  onInquiryClick={() => handleInquiryClick(service)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-4 lg:-left-12 h-12 w-12 bg-white shadow-lg border-warm-orange/30" />
          <CarouselNext className="hidden md:flex -right-4 lg:-right-12 h-12 w-12 bg-white shadow-lg border-warm-orange/30" />
        </Carousel>
        </div>
      </section>

      {/* Inquiry Dialog */}
      <Dialog open={isInquiryOpen} onOpenChange={setIsInquiryOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Inquiry</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Please use the full inquiry form on the service detail page for complete functionality.
          </p>
          <Button 
            onClick={() => {
              setIsInquiryOpen(false);
              if (selectedService) {
                navigate(`/service-detail/${selectedService.slug}`);
              }
            }}
            className="w-full"
          >
            Go to Service Details
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
