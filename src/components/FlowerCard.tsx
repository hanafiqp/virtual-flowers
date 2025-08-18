"use client";

import { motion } from "framer-motion";
import { Card } from "./ui/card";
import { Flower } from "@/data/flowers";

interface FlowerCardProps {
  flower: Flower;
  className?: string;
}

export default function FlowerCard({ flower, className = "" }: FlowerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      <Card className="p-6 bg-white/90 backdrop-blur-sm border-2 shadow-xl">
        <div className="text-center">
          <motion.div
            className="text-6xl mb-4"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0] 
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity 
            }}
          >
            {flower.emoji}
          </motion.div>
          
          <motion.h2 
            className="text-2xl font-bold mb-2 font-handwriting"
            style={{ color: flower.colors.primary }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {flower.name}
          </motion.h2>
          
          <motion.p 
            className="text-lg font-medium mb-4 font-handwriting"
            style={{ color: flower.colors.accent }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {flower.message}
          </motion.p>
          
          <motion.p 
            className="text-gray-600 text-sm leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            {flower.description}
          </motion.p>
        </div>
      </Card>
    </motion.div>
  );
}
