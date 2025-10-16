'use client';
import { motion } from "framer-motion";
import { Search, MapPin, Phone } from "lucide-react";

interface HowItWorksCardProps {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
  bgColor?: string;
  iconBg?: string;
}

const textContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const textItem = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const HowItWorksCard = ({ step, icon, title, description, bgColor = "bg-white", iconBg = "bg-warm-maroon/10" }: HowItWorksCardProps) => {
  return (
    <motion.div
      className={`relative ${bgColor} rounded-3xl p-6 md:p-8 shadow-soft hover:shadow-medium transition-elegant`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Step number */}
      <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-full ${step % 2 === 0 ? "bg-warm-orange" : "bg-warm-maroon"} text-white flex items-center justify-center font-bold text-lg shadow-medium`}>{step}</div>

      {/* Icon */}
      <div className="flex justify-center mb-6">
        <div className={`w-20 h-20 rounded-full ${iconBg} flex items-center justify-center`}>
          {icon}
        </div>
      </div>

      {/* Text */}
      <motion.div
        className="text-center"
        variants={textContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <motion.h3 variants={textItem} className="text-xl md:text-2xl font-display font-bold text-warm-maroon mb-3">
          {title}
        </motion.h3>
        <motion.p variants={textItem} className="text-warm-gray">
          {description}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default function HowItWorksSection() {
  const cards = [
    {
      step: 1,
      icon: <Search className="h-10 w-10 text-warm-maroon" />,
      title: "Select Date, Budget & Type",
      description: "Tell us your celebration date, preferred budget range, and type of function. Our smart filters will show you the best matches.",
    },
    {
      step: 2,
      icon: <MapPin className="h-10 w-10 text-warm-orange" />,
      title: "Explore Venues with Real-Time Availability",
      description: "Browse through verified venues with real photos, detailed amenities, and live availability for your chosen date.",
    },
    {
      step: 3,
      icon: <Phone className="h-10 w-10 text-warm-maroon" />,
      title: "Book or Contact Instantly",
      description: "Connect directly with venue owners, ask questions, or make instant bookings. No hidden fees, no stress.",
    },
  ];

  return (
    <section className="py-8 md:py-12 bg-warm-cream/50">
      <div className="container mx-auto px-4 md:px-6">
        {/* Section Heading */}
        <motion.div
          className="max-w-4xl mx-auto text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <motion.h2 variants={textItem} initial="hidden" whileInView="visible" className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-warm-maroon mb-4">
            How It Works
          </motion.h2>
          <motion.p variants={textItem} initial="hidden" whileInView="visible" className="text-base md:text-lg lg:text-xl text-warm-gray">
            From dream to reality in just three simple steps. We've made venue booking as easy as ordering your favorite meal.
          </motion.p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          {cards.map((card) => (
            <HowItWorksCard
              key={card.step}
              step={card.step}
              icon={card.icon}
              title={card.title}
              description={card.description}
            />
          ))}
        </div>

        {/* Bottom dots */}
        <motion.div
          className="flex justify-center items-center gap-3 mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <div className="w-3 h-3 rounded-full bg-warm-cream"></div>
          <div className="w-3 h-3 rounded-full bg-pink-400"></div>
          <div className="w-3 h-3 rounded-full bg-warm-cream"></div>
        </motion.div>
      </div>
    </section>
  );
}
