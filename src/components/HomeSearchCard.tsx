import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Heart, Users, Search, Filter, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function HomeSearchCard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [functionType, setFunctionType] = useState("");
  const [guestCount, setGuestCount] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (selectedDate) params.append("date", format(selectedDate, "yyyy-MM-dd"));
    if (functionType) params.append("category", functionType);
    if (guestCount) params.append("capacity", guestCount);

    navigate(`/find-venues?${params.toString()}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2, // stagger each element
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <div className="glass-card rounded-3xl p-6 md:p-8 lg:p-10 shadow-premium max-w-5xl mx-auto backdrop-blur-xl bg-white/95 border border-warm-orange/20">
      <motion.div
        className="text-center mb-6 md:mb-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h2
          className="text-2xl md:text-3xl lg:text-4xl font-display font-bold text-warm-maroon mb-3 flex items-center justify-center gap-2"
          variants={itemVariants}
        >
          <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-warm-orange" />
          Start Your Perfect Celebration
          <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-warm-orange" />
        </motion.h2>

        <motion.p
          className="text-warm-gray text-sm md:text-base lg:text-lg"
          variants={itemVariants}
        >
          Tell us what you're planning, and we'll find the perfect venue
        </motion.p>
      </motion.div>

      <div className="space-y-4 md:space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Input
            type="text"
            placeholder="Search venues, locations, or event types..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 md:h-14 pl-12 pr-32 text-base border-2 border-warm-orange/30 focus:border-warm-orange rounded-2xl bg-white"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-warm-gray" />
          <Button
            variant="outline"
            size="sm"
            className="absolute right-2 top-1/2 -translate-y-1/2 border-warm-orange/50 text-warm-maroon hover:bg-warm-orange/10"
          >
            <Filter className="h-4 w-4 mr-1" />
            Venues
          </Button>
        </div>

        {/* Form Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Picker */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-warm-maroon">
              <Calendar className="h-4 w-4" />
              Date
            </label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-12 justify-start text-left font-normal border-2 border-warm-orange/30 hover:border-warm-orange rounded-xl",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>mm/dd/yyyy</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  initialFocus
                  className="pointer-events-auto"
                  disabled={(date) => date < new Date()}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Function Type */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-warm-maroon">
              <Heart className="h-4 w-4" />
              Function Type
            </label>
            <Select value={functionType} onValueChange={setFunctionType}>
              <SelectTrigger className="w-full h-12 border-2 border-warm-orange/30 focus:border-warm-orange rounded-xl">
                <SelectValue placeholder="What's the occasion?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wedding">Wedding</SelectItem>
                <SelectItem value="birthday">Birthday Party</SelectItem>
                <SelectItem value="corporate">Corporate Event</SelectItem>
                <SelectItem value="anniversary">Anniversary</SelectItem>
                <SelectItem value="engagement">Engagement</SelectItem>
                <SelectItem value="reception">Reception</SelectItem>
                <SelectItem value="social">Social Gathering</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Guest Count */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-warm-maroon">
              <Users className="h-4 w-4" />
              Guest Count
            </label>
            <Select value={guestCount} onValueChange={setGuestCount}>
              <SelectTrigger className="w-full h-12 border-2 border-warm-orange/30 focus:border-warm-orange rounded-xl">
                <SelectValue placeholder="How many guests?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-50">0 - 50 guests</SelectItem>
                <SelectItem value="50-100">50 - 100 guests</SelectItem>
                <SelectItem value="100-200">100 - 200 guests</SelectItem>
                <SelectItem value="200-500">200 - 500 guests</SelectItem>
                <SelectItem value="500-1000">500 - 1000 guests</SelectItem>
                <SelectItem value="1000+">1000+ guests</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Search Button */}
        <Button
          onClick={handleSearch}
          className="w-full h-14 md:h-16 text-base md:text-lg font-semibold bg-gradient-primary hover:opacity-90 transition-elegant rounded-2xl shadow-elegant"
        >
          <Search className="mr-2 h-5 w-5" />
          Find Perfect Venues
          <Sparkles className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
