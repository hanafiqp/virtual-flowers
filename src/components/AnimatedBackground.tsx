"use client";

import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface AnimatedBackgroundProps {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  isHomePage?: boolean;
}

export default function AnimatedBackground({ colors, isHomePage = false }: AnimatedBackgroundProps) {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateWindowSize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Set initial size
    updateWindowSize();

    // Add event listener for window resize
    window.addEventListener('resize', updateWindowSize);

    // Cleanup
    return () => window.removeEventListener('resize', updateWindowSize);
  }, []);

  // Don't render animations until we have window dimensions
  if (windowSize.width === 0) {
    return (
      <div 
        className="fixed inset-0 -z-10 overflow-hidden"
        style={{ 
          background: isHomePage 
            ? "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 25%, #f3e8ff 50%, #e0f2fe 75%, #ecfdf5 100%)"
            : colors.background 
        }}
      />
    );
  }
  return (
    <div 
      className="fixed inset-0 -z-10 overflow-hidden"
      style={{ 
        background: isHomePage 
          ? "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 25%, #f3e8ff 50%, #e0f2fe 75%, #ecfdf5 100%)"
          : colors.background 
      }}
    >
      {/* Floral SVG Background for home page */}
      {isHomePage && (
        <>
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "url('/art/floral-pattern.svg')",
              backgroundRepeat: "repeat",
              backgroundSize: "200px 200px"
            }}
          />
          <div 
            className="absolute top-10 right-10 w-96 h-96 opacity-5"
            style={{
              backgroundImage: "url('/art/romantic-flower.svg')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "contain"
            }}
          />
          <div 
            className="absolute bottom-10 left-10 w-96 h-96 opacity-5"
            style={{
              backgroundImage: "url('/art/romantic-flower.svg')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "contain",
              transform: "rotate(180deg)"
            }}
          />
        </>
      )}

      {/* Floating bubbles */}
      {[...Array(isHomePage ? 8 : 15)].map((_, i) => (
        <motion.div
          key={`bubble-${i}`}
          className="absolute rounded-full opacity-20"
          style={{
            background: i % 3 === 0 ? colors.primary : i % 3 === 1 ? colors.secondary : colors.accent,
            width: Math.random() * 60 + 20,
            height: Math.random() * 60 + 20,
          }}
          initial={{
            x: Math.random() * windowSize.width,
            y: windowSize.height + 100,
          }}
          animate={{
            y: -100,
            x: Math.random() * windowSize.width,
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 5,
          }}
        />
      ))}

      {/* Floating hearts */}
      {[...Array(isHomePage ? 5 : 8)].map((_, i) => (
        <motion.div
          key={`heart-${i}`}
          className="absolute text-pink-300"
          style={{
            fontSize: Math.random() * 20 + 15,
            left: Math.random() * 100 + "%",
          }}
          initial={{ y: "100vh", opacity: 0.7 }}
          animate={{ 
            y: "-10vh", 
            opacity: 0,
            rotate: 360 
          }}
          transition={{
            duration: Math.random() * 8 + 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 3,
          }}
        >
          <Heart fill="currentColor" />
        </motion.div>
      ))}

      {/* Sparkle effects */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`sparkle-${i}`}
          className="absolute text-yellow-200"
          style={{
            fontSize: Math.random() * 15 + 10,
            left: Math.random() * 100 + "%",
            top: Math.random() * 100 + "%",
          }}
          animate={{
            scale: [0, 1, 0],
            rotate: [0, 180, 360],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: Math.random() * 4,
          }}
        >
          <Sparkles />
        </motion.div>
      ))}

      {/* Gentle wave effect */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-32 opacity-30"
        style={{
          background: `linear-gradient(to top, ${colors.primary}40, transparent)`,
        }}
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
