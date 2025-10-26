"use client";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useState } from "react";

interface HeroTextProps {
  title?: string;
  rotatingWords?: string[];
  afterHighlight?: string;
  subtitle?: string;
  highlightWord?: string;
  interval?: number; // time (ms) to rotate words
}

export default function HeroText({
  title = "Celebrate Without Stress",
  rotatingWords = ["Discover Venues", "Explore Services", "Organize Events"],
  afterHighlight = "You'll Love",
  subtitle = "Find your perfect jagah for magical moments ✨",
  highlightWord = "jagah",
  interval = 2500,
}: HeroTextProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % rotatingWords.length);
    }, interval);
    return () => clearInterval(timer);
  }, [rotatingWords.length, interval]);

  const textVariants = {
    enter: { opacity: 0, y: 20 },
    center: { opacity: 1, y: 0, transition: { duration: 0.6 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      className="max-w-5xl mx-auto animate-fade-in text-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.4, ease: "easeInOut" },
      }}
    >
      {/* Title */}
      <motion.h1
        className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-black text-white mb-6 leading-tight tracking-tight"
        whileHover={{
          textShadow: "0px 0px 20px rgba(255,255,255,0.3)",
          transition: { duration: 0.5 },
        }}
      >
        <span className="font-bold inline-block">{title}</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={rotatingWords[index]}
            variants={textVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="inline-block text-gradient-animated mx-2"
          >
            {rotatingWords[index]}
          </motion.span>
        </AnimatePresence>{" "}
        {afterHighlight}
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 mb-8 md:mb-12 font-light text-balance"
        whileHover={{
          color: "rgba(255,255,255,1)",
          textShadow: "0px 0px 12px rgba(255,255,255,0.4)",
          transition: { duration: 0.4 },
        }}
      >
        {subtitle.split(" ").map((word, i) =>
          word.toLowerCase() === highlightWord.toLowerCase() ? (
            <em
              key={i}
              className="font-serif not-italic font-semibold text-white"
            >
              {word}{" "}
            </em>
          ) : (
            `${word} `
          )
        )}
      </motion.p>
    </motion.div>
  );
}
