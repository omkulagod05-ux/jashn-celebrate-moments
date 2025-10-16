'use client';
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, Search } from "lucide-react";

export default function CallToActionSection() {
  return (
    <section className="py-16 md:py-24 bg-gradient-primary text-white">
      <div className="container mx-auto px-4 md:px-6 text-center">

        {/* Heading */}
        <motion.h2
          className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Ready to Start Planning?
        </motion.h2>

        {/* Subtext */}
        <motion.p
          className="text-lg md:text-xl mb-8 md:mb-12 max-w-2xl mx-auto text-white/90"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        >
          Let us help you find the perfect venue for your celebration
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        >
          <Button
            size="lg"
            className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-warm-orange text-white hover:bg-warm-orange/90 transition-all shadow-lg"
            asChild
          >
            <Link to="/smart-match" className="flex items-center justify-center gap-2">
              <Sparkles className="h-5 w-5" />
              Smart Match
            </Link>
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-white/20 backdrop-blur-sm border-2 border-white text-white hover:bg-white hover:text-warm-maroon transition-all shadow-lg"
            asChild
          >
            <Link to="/find-venues" className="flex items-center justify-center gap-2">
              <Search className="h-5 w-5" />
              Browse Venues
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
