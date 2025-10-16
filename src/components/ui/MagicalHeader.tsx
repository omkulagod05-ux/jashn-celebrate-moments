'use client';
import React from 'react';
import { motion } from 'framer-motion';

interface MaggicalHeaderProps {
  title: string;
  subtitle: string;
  className? : string;
  star? : boolean
}

// Title animation: slide from top
const titleVariants = {
  hidden: { opacity: 0, y: -20 }, // move up
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', stiffness: 120, damping: 12 }
  }
};

// Subtitle animation: slide from bottom
const subtitleVariants = {
  hidden: { opacity: 0, y: 20 }, // move up from bottom
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: 'easeOut', delay: 0.3 }
  }
};

const MaggicalHeader: React.FC<MaggicalHeaderProps> = ({ title, subtitle,className,star=false }) => {
  return (
    <div className="text-center mb-8">
      {/* Title slides from top */}
      <motion.h1
        className={`${className ? className : "text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4"}`}
        variants={titleVariants}
        initial="hidden"
        animate="visible"
      >
        {title} { star && <span className='text-yellow-500'>✨</span>}
      </motion.h1>

      {/* Subtitle slides from bottom */}
      <motion.p
        className="text-muted-foreground text-lg max-w-2xl mx-auto"
        variants={subtitleVariants}
        initial="hidden"
        animate="visible"
      >
        {subtitle}
      </motion.p>
    </div>
  );
};

export default MaggicalHeader;
