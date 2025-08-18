"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Flower } from "@/data/flowers";
import SharkFlowerCard from "./SharkFlowerCard";
import FlowerCard from "./FlowerCard";

interface FlowerCard3DProps {
  flower: Flower;
  isSharkFlower: boolean;
}

export default function FlowerCard3D({ flower, isSharkFlower }: FlowerCard3DProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="perspective-1000 w-full h-96" style={{ perspective: "1000px" }}>
      <motion.div
        className="relative w-full h-full cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        {/* Front Side */}
        <motion.div
          className="absolute inset-0 w-full h-full"
          style={{ backfaceVisibility: "hidden" }}
        >
          <motion.div
            className="w-full h-full bg-gradient-to-br from-white/20 via-white/15 to-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-2xl flex flex-col items-center justify-center"
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
            }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="text-8xl mb-4"
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0] 
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              {flower.emoji}
            </motion.div>
            
            <motion.h2 
              className="text-2xl font-handwriting font-bold text-white text-center mb-4"
              style={{ textShadow: "0 0 20px rgba(255,255,255,0.5)" }}
            >
              {flower.name}
            </motion.h2>
            
            <motion.p 
              className="text-white/80 text-center text-sm mb-6 font-handwriting"
            >
              Click to reveal the magic ✨
            </motion.p>
            
            <motion.div
              className="w-full h-2 bg-white/20 rounded-full overflow-hidden"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                className="h-full bg-gradient-to-r from-pink-400 to-purple-400 rounded-full"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Back Side */}
        <motion.div
          className="absolute inset-0 w-full h-full"
          style={{ 
            backfaceVisibility: "hidden", 
            transform: "rotateY(180deg)" 
          }}
        >
          <motion.div
            className="w-full h-full bg-gradient-to-br from-white/25 via-white/20 to-white/15 backdrop-blur-xl rounded-3xl border border-white/30 shadow-2xl overflow-hidden"
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0 25px 50px rgba(0,0,0,0.25)" 
            }}
          >
            {isSharkFlower ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="w-64 h-64">
                  <SharkFlowerCard colors={flower.colors} />
                </div>
                <motion.div
                  className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-2xl p-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <p className="text-gray-800 text-sm text-center font-handwriting">
                    {flower.message}
                  </p>
                </motion.div>
              </div>
            ) : (
              <div className="p-6 h-full flex flex-col justify-center">
                <FlowerCard flower={flower} className="h-full" />
              </div>
            )}
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
