"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { flowers } from "@/data/flowers";
import AnimatedBackground from "@/components/AnimatedBackground";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Gift, Sparkles } from "lucide-react";
import Toast from "@/components/Toast";

export default function Home() {
  const [bouquetKey, setBouquetKey] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "error" as "error" | "success" | "info" });
  const router = useRouter();

  const defaultColors = {
    primary: "#e91e63",
    secondary: "#f48fb1", 
    accent: "#ad1457",
    background: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 25%, #f3e8ff 50%, #e0f2fe 75%, #ecfdf5 100%)"
  };

  const handleCheckBouquet = async () => {
    if (!bouquetKey.trim()) {
      setToast({ 
        show: true, 
        message: "Please enter a bouquet key! 🌸", 
        type: "error" 
      });
      return;
    }

    const flower = flowers[bouquetKey.toLowerCase().trim()];
    
    if (!flower) {
      setToast({ 
        show: true, 
        message: "Hmm, this bouquet key doesn&apos;t exist. Try a different one! 💕", 
        type: "error" 
      });
      return;
    }

    setIsChecking(true);
    setShowConfetti(true);
    setToast({ 
      show: true, 
      message: "Found your bouquet! Opening with love... 💖", 
      type: "success" 
    });

    // Wait for animation
    setTimeout(() => {
      router.push(`/for/${bouquetKey.toLowerCase().trim()}`);
    }, 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50">
      <AnimatedBackground colors={defaultColors} isHomePage={true} />
      
      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 z-50 pointer-events-none">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  backgroundColor: ['#FF69B4', '#FFD700', '#FF6347', '#9370DB', '#00CED1'][i % 5],
                  left: Math.random() * 100 + '%',
                  top: '-10px'
                }}
                initial={{ y: -20, rotate: 0, opacity: 1 }}
                animate={{ 
                  y: window.innerHeight + 20, 
                  rotate: 360,
                  opacity: 0 
                }}
                transition={{ 
                  duration: 3,
                  delay: i * 0.1,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast({ ...toast, show: false })}
      />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md mx-auto text-center w-full">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0] 
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              💐
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-5xl font-bold text-gray-800 mb-4 font-handwriting"
              animate={{ 
                color: ["#e91e63", "#ad1457", "#c2185b", "#e91e63"]
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              Digital Flowers
            </motion.h1>
            
            <motion.p 
              className="text-lg text-gray-600 mb-2 font-handwriting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Your lover sent you something special
            </motion.p>
            
            <motion.p 
              className="text-sm text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              Enter the secret key to unlock your bouquet
            </motion.p>
          </motion.div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <Card className="p-8 bg-white/95 backdrop-blur-sm border-2 border-pink-200 shadow-xl">
              <div className="space-y-6">
                {/* Gift Icon */}
                <motion.div
                  className="flex justify-center"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 2, -2, 0] 
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                    <Gift className="w-8 h-8 text-white" />
                  </div>
                </motion.div>

                {/* Input Field */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Secret Bouquet Key
                  </label>
                  <motion.input
                    type="text"
                    value={bouquetKey}
                    onChange={(e) => setBouquetKey(e.target.value)}
                    placeholder="e.g., shark-flower"
                    className="w-full px-4 py-3 rounded-lg border-2 border-pink-200 focus:border-pink-400 focus:outline-none transition-colors text-center text-lg font-medium"
                    whileFocus={{ scale: 1.02 }}
                    disabled={isChecking}
                  />
                </div>

                {/* Check Button */}
                <motion.div
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={handleCheckBouquet}
                    disabled={!bouquetKey.trim() || isChecking}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg shadow-lg transition-all duration-300"
                  >
                    {isChecking ? (
                      <motion.div 
                        className="flex items-center justify-center space-x-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Sparkles className="w-5 h-5" />
                        </motion.div>
                        <span>Opening your bouquet...</span>
                      </motion.div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <Heart className="w-5 h-5" />
                        <span>Check My Bouquet</span>
                      </div>
                    )}
                  </Button>
                </motion.div>

                {/* Available Keys Hint */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-xs text-gray-500 pt-4 border-t border-gray-200"
                >
                  <p className="mb-2">Available bouquets:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {Object.keys(flowers).map((key) => (
                      <motion.span
                        key={key}
                        className="px-2 py-1 bg-gray-100 rounded-md text-xs cursor-pointer hover:bg-pink-100 transition-colors"
                        onClick={() => setBouquetKey(key)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {key}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </Card>
          </motion.div>

          {/* Footer Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="mt-8"
          >
            <p className="text-sm text-gray-500">
              Made with 💖 for someone special
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
