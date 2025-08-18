"use client";

import { use, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { notFound } from "next/navigation";
import { getFlowerById } from "@/data/flowers";
import AnimatedBackground from "@/components/AnimatedBackground";
import SharkFlowerCard from "@/components/SharkFlowerCard";
import FlowerCard from "@/components/FlowerCard";
import { Button } from "@/components/ui/button";
import { Heart, Gift, X, Sparkles } from "lucide-react";
import Image from "next/image";

interface PageProps {
  params: Promise<{ receiver: string }>;
}

export default function ReceiverPage({ params }: PageProps) {
  const { receiver } = use(params);
  const flower = getFlowerById(receiver);
  const [showModal, setShowModal] = useState(false);

  if (!flower) {
    notFound();
  }

  const isSharkFlower = receiver === "shark-flower";

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatedBackground colors={flower.colors} />
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md mx-auto text-center w-full">
          {/* Initial Surprise Message */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0] 
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🎁
            </motion.div>
            
            <motion.h1 
              className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg font-handwriting"
              animate={{ 
                textShadow: [
                  "0 0 20px rgba(255,255,255,0.8)",
                  "0 0 40px rgba(255,255,255,1)",
                  "0 0 20px rgba(255,255,255,0.8)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              You&apos;ve Got a New Flower! 💐
            </motion.h1>
            
            <motion.p 
              className="text-lg text-white/90 drop-shadow-md mb-6 font-handwriting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Someone special sent this just for you...
            </motion.p>
          </motion.div>

          {/* Flower Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="mb-8"
          >
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-white/30">
              {/* Flower Icon/Preview */}
              <motion.div
                className="relative mx-auto w-32 h-32 mb-6 cursor-pointer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowModal(true)}
              >
                <div className="w-full h-full bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center shadow-lg relative overflow-hidden">
                    <div className="relative w-24 h-24">
                      <Image
                        src="/art/bouquet.svg"
                        alt="Shark with flowers"
                        fill
                        className="object-contain"
                      />
                    </div>
                  
                  {/* Sparkle overlay */}
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-8 h-8 text-yellow-400 absolute top-2 right-2" />
                    <Sparkles className="w-6 h-6 text-pink-400 absolute bottom-3 left-3" />
                    <Sparkles className="w-4 h-4 text-purple-400 absolute top-1/2 left-1" />
                  </motion.div>
                </div>
                
                {/* Tap to open hint */}
                <motion.div
                  className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-pink-500 text-white text-xs px-3 py-1 rounded-full shadow-lg"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Tap to open
                </motion.div>
              </motion.div>

              {/* Flower Name */}
              <motion.h2 
                className="text-2xl font-bold mb-3"
                style={{ color: flower.colors.primary }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                {flower.name}
              </motion.h2>

              {/* Love Message */}
              <motion.p 
                className="text-lg font-medium mb-4"
                style={{ color: flower.colors.accent }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
              >
                {flower.message}
              </motion.p>
            </div>
          </motion.div>

          {/* Description Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.8 }}
            className="mb-8"
          >
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/30">
              <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
                The Story Behind Your Flower
              </h3>
              
              <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-4">
                <p className="text-gray-700 leading-relaxed text-sm text-center">
                  {flower.description}
                </p>
              </div>

              {/* Heart Animation */}
              <motion.div
                className="flex justify-center mt-4"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="text-3xl">💕</div>
              </motion.div>

              <p className="text-center text-lg font-medium text-pink-600 mt-3 font-handwriting">
                &ldquo;Every flower tells a story, and this one is yours.&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="text-center"
          >
            <p className="text-white/80 text-sm drop-shadow-md">
              Made with 💖 by someone who loves you
            </p>
          </motion.div>
        </div>
      </div>

      {/* Image Modal with Flip Animation */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            {/* Blurred Backdrop */}
            <div 
              className="absolute inset-0 backdrop-blur-xl"
              style={{ 
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                backdropFilter: 'blur(20px)'
              }}
            />
            
            {/* Close Button */}
            <motion.button
              onClick={() => setShowModal(false)}
              className="absolute top-8 right-8 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors z-10 border border-white/30"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <X className="w-6 h-6" />
            </motion.button>

            {/* Flipping Image Card */}
            <motion.div
              className="relative w-full max-w-md mx-auto"
              initial={{ 
                scale: 0.3, 
                rotateY: -90,
                opacity: 0 
              }}
              animate={{ 
                scale: 1, 
                rotateY: 0,
                opacity: 1 
              }}
              exit={{ 
                scale: 0.3, 
                rotateY: 90,
                opacity: 0 
              }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 25,
                duration: 0.6 
              }}
              style={{ 
                perspective: "1000px",
                transformStyle: "preserve-3d" 
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Image Container */}
              <div className="bg-white rounded-3xl p-4 shadow-2xl border border-white/20 overflow-hidden">
                {isSharkFlower ? (
                  <div className="relative w-full aspect-square max-w-sm mx-auto">
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                    >
                      <SharkFlowerCard colors={flower.colors} />
                    </motion.div>
                  </div>
                ) : (
                  <div className="relative w-full aspect-square max-w-sm mx-auto flex items-center justify-center">
                    <motion.div
                      className="text-8xl"
                      initial={{ scale: 0.8, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                    >
                      {flower.emoji}
                    </motion.div>
                  </div>
                )}
                
                {/* Simple flower name at bottom */}
                <motion.div
                  className="text-center mt-4 pb-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <h3 
                    className="text-xl font-bold"
                    style={{ color: flower.colors.primary }}
                  >
                    {flower.name}
                  </h3>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
