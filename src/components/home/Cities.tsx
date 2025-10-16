'use client';
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";

interface AvailableCitiesProps {
  cities: string[];
}

export default function AvailableCities({ cities }: AvailableCitiesProps) {
  return (
    <section className="py-8 md:py-12 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <motion.h2
          className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-center mb-12 text-warm-maroon"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          Available Cities
        </motion.h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
          {cities.map((city, index) => (
            <motion.div
              key={city}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-soft hover:shadow-medium transition-elegant"
            >
              <Link
                to={`/find-venues?city=${city}`}
                className="group p-4 md:p-6 text-center block"
              >
                <MapPin className="h-8 w-8 mx-auto mb-2 text-warm-orange group-hover:scale-110 transition-transform" />
                <p className="font-medium text-warm-maroon group-hover:text-warm-orange transition-colors">
                  {city}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
