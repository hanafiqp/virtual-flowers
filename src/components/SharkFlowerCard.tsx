"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface SharkFlowerCardProps {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
}

export default function SharkFlowerCard({ colors }: SharkFlowerCardProps) {
  return (
    <motion.div
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 20,
        duration: 1.2 
      }}
      className="relative w-full h-full"
    >
      {/* Full size shark image - no borders, no cards */}
      <motion.div 
        className="relative w-full h-full flex items-center justify-center"
        animate={{ 
          y: [0, -8, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="relative w-full h-full max-w-sm max-h-sm aspect-square">
          <Image
            src="/images/shark-flower.png"
            alt="Cute shark with flowers"
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
