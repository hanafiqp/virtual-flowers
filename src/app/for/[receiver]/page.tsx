"use client";

import { use, useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { notFound } from "next/navigation";
import { getFlowerById } from "@/data/flowers";
import SharkFlowerCard from "@/components/SharkFlowerCard";
import { Heart, Star, ArrowDown, Sparkles, Flower2, Home, ArrowUp } from "lucide-react";

interface PageProps {
  params: Promise<{ receiver: string }>;
}

export default function ReceiverPage({ params }: PageProps) {
  const { receiver } = use(params);
  const flower = getFlowerById(receiver);
  const [currentSection, setCurrentSection] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [heroFloatingPositions, setHeroFloatingPositions] = useState<Array<{left: number, top: number, duration: number, delay: number}>>([]);
  const [sparklePositions, setSparklePositions] = useState<Array<{top: number, left: number, delay: number}>>([]);
  const { scrollY } = useScroll();
  
  // Smooth parallax transforms
  const heroY = useTransform(scrollY, [0, 1000], [0, -200]);
  const textY = useTransform(scrollY, [0, 1000], [0, -100]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 2000);
    
    // Generate stable random positions for hero floating elements
    const heroPositions = Array.from({ length: 8 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 2,
    }));
    setHeroFloatingPositions(heroPositions);
    
    // Generate stable random positions for sparkles
    const sparklePos = Array.from({ length: 8 }, () => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
      delay: Math.random() * 3,
    }));
    setSparklePositions(sparklePos);
    
    return () => clearTimeout(timer);
  }, []);

  if (!flower) {
    notFound();
  }

  const isSharkFlower = receiver === "shark-flower";

  const sections = ["hero", "flower", "story"];

  const scrollToSection = (index: number) => {
    setCurrentSection(index);
    const element = document.getElementById(`section-${index}`);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div lang="en" className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-rose-50 overflow-x-hidden">
      {/* Elegant Navigation */}
      <motion.nav 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-white/70 border-b border-gray-200/50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ delay: 1, type: "spring", stiffness: 100 }}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center px-2 py-2">
          <motion.div 
            className="flex items-center space-x-3 text-rose-600"
            whileHover={{ scale: 1.05 }}
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Flower2 size={32} />
            </motion.div>
            <motion.span className="text-2xl font-handwriting font-bold bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent">
              Digital Flowers
            </motion.span>
          </motion.div>
          
          <div className="flex items-center space-x-6">
            <motion.button
              onClick={() => window.location.href = '/'}
              className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Home size={20} />
            </motion.button>
            
            <motion.div className="flex space-x-2">
              {sections.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => scrollToSection(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-500 ${
                    currentSection === index 
                      ? 'bg-rose-500 w-10' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  whileHover={{ scale: 1.2 }}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section - Full Screen Impact */}
      <motion.section 
        id="section-0"
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{ y: heroY }}
      >
        {/* Gradient Background */}
        <div 
          className="absolute inset-0 opacity-60"
          style={{
            background: `linear-gradient(135deg, ${flower.colors.primary}15, ${flower.colors.secondary}10, ${flower.colors.accent}05)`
          }}
        />

        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          {heroFloatingPositions.map((position, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: position.left + "%",
                top: position.top + "%",
              }}
              animate={{
                y: [0, -30, 0],
                rotate: [0, 360],
                scale: [0.5, 1, 0.5],
                opacity: [0.2, 0.6, 0.2]
              }}
              transition={{
                duration: position.duration,
                repeat: Infinity,
                delay: position.delay,
              }}
            >
              <div className="text-4xl opacity-30">
                {['🌸', '✨', '💖', '🌺', '🦋', '💫', '🌷', '🌻'][i]}
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="relative z-10 text-center max-w-6xl mx-auto px-8">
          {/* Main Flower Display */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5, type: "spring", stiffness: 80 }}
            className="mb-12"
          >
            <motion.div
              className="text-[12rem] md:text-[16rem] leading-none filter drop-shadow-2xl"
              animate={{ 
                rotate: [0, 3, -3, 0],
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 6, repeat: Infinity }}
            >
              {flower.emoji}
            </motion.div>
          </motion.div>

          {/* Typography Hierarchy */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            style={{ y: textY }}
            className="space-y-8"
          >
            {/* Flower Name - Large Typography */}
            <motion.h1 
              className="text-7xl md:text-9xl font-handwriting font-bold leading-none"
              style={{ 
                background: `linear-gradient(135deg, ${flower.colors.primary}, ${flower.colors.secondary}, ${flower.colors.accent})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              {flower.name}
            </motion.h1>
            
            {/* Subtitle */}
            <motion.p 
              className="text-2xl md:text-4xl font-handwriting text-gray-600 max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.8 }}
            >
              A beautiful surprise crafted with love, just for you
            </motion.p>

            {/* Call to Action */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="pt-8"
            >
              <motion.button
                onClick={() => scrollToSection(1)}
                className="group relative px-12 py-6 bg-white text-gray-800 font-handwriting text-2xl rounded-full shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-200"
                whileHover={{ 
                  scale: 1.05, 
                  y: -3,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(135deg, ${flower.colors.primary}10, ${flower.colors.secondary}10)`
                  }}
                />
                <span className="relative z-10 flex items-center space-x-3">
                  <span>Discover Your Flower</span>
                  <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <ArrowDown size={24} />
                  </motion.div>
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Flower Showcase Section */}
      <motion.section 
        id="section-1"
        className="min-h-screen flex items-center justify-center py-24 bg-white"
      >
        <div className="max-w-7xl mx-auto px-8">
          {/* Section Header */}
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <motion.h2 
              className="text-6xl md:text-8xl font-handwriting font-bold mb-8 text-gray-800"
              whileInView={{ scale: [0.8, 1] }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
            >
              Your Flower
            </motion.h2>
            <motion.div 
              className="w-24 h-1 bg-gradient-to-r from-rose-400 to-purple-400 mx-auto rounded-full"
              initial={{ width: 0 }}
              whileInView={{ width: 96 }}
              transition={{ duration: 1, delay: 0.5 }}
              viewport={{ once: true }}
            />
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-20 items-center">
            {/* Flower Display */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="relative"
            >
              <motion.div
                className="relative bg-gradient-to-br from-white to-gray-50 rounded-[3rem] p-12 shadow-2xl border border-gray-100 overflow-hidden"
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: "0 30px 60px rgba(0,0,0,0.12)",
                  rotateY: 5,
                  rotateX: 5
                }}
                transition={{ duration: 0.4 }}
                style={{ perspective: "1000px" }}
              >
                {/* Background Pattern */}
                <div 
                  className="absolute inset-0 opacity-5"
                  style={{
                    backgroundImage: `radial-gradient(circle at 30% 30%, ${flower.colors.primary}40 0%, transparent 60%), radial-gradient(circle at 70% 70%, ${flower.colors.accent}30 0%, transparent 60%)`,
                  }}
                />

                <div className="relative z-10">
                  {isSharkFlower ? (
                    <motion.div 
                      className="aspect-square max-w-lg mx-auto"
                      initial={{ scale: 0.8, rotate: -5 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                      viewport={{ once: true }}
                    >
                      <SharkFlowerCard colors={flower.colors} />
                    </motion.div>
                  ) : (
                    <motion.div 
                      className="text-center py-20"
                      initial={{ scale: 0.5, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                      viewport={{ once: true }}
                    >
                      <motion.div
                        className="text-[10rem] mb-8 filter drop-shadow-lg"
                        animate={{ 
                          rotate: [0, 5, -5, 0],
                          scale: [1, 1.05, 1],
                        }}
                        transition={{ duration: 8, repeat: Infinity }}
                      >
                        {flower.emoji}
                      </motion.div>
                    </motion.div>
                  )}
                </div>

                {/* Floating Sparkles */}
                {sparklePositions.map((position, i) => (
                  <motion.div
                    key={i}
                    className="absolute text-yellow-400"
                    style={{
                      top: position.top + "%",
                      left: position.left + "%",
                    }}
                    animate={{
                      scale: [0, 1, 0],
                      rotate: [0, 180, 360],
                      opacity: [0, 0.8, 0],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      delay: position.delay,
                    }}
                  >
                    <Sparkles size={20} />
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Flower Details */}
            <motion.div
              initial={{ x: 100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              {/* Type */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                viewport={{ once: true }}
              >
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider font-sans">
                  Flower Type
                </h3>
                <motion.p 
                  className="text-5xl font-handwriting font-bold"
                  style={{ color: flower.colors.primary }}
                  whileInView={{ 
                    scale: [0.9, 1],
                  }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  viewport={{ once: true }}
                >
                  {flower.name}
                </motion.p>
              </motion.div>

              {/* Message */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                viewport={{ once: true }}
              >
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider font-sans">
                  Special Message
                </h3>
                <motion.p 
                  className="text-3xl font-handwriting leading-relaxed text-gray-700 relative"
                  whileInView={{ 
                    backgroundSize: ["0% 100%", "100% 100%"],
                  }}
                  transition={{ duration: 1.5, delay: 1 }}
                  viewport={{ once: true }}
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${flower.colors.accent}15 0%, ${flower.colors.accent}15 100%)`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "0 100%",
                  }}
                >
                  {flower.message}
                </motion.p>
              </motion.div>

              {/* CTA */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.4 }}
                viewport={{ once: true }}
              >
                <motion.button
                  onClick={() => scrollToSection(2)}
                  className="group relative px-8 py-4 bg-gray-900 text-white font-handwriting text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="relative z-10 flex items-center space-x-3">
                    <span>Read the Story</span>
                    <Heart size={20} />
                  </span>
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Story Section */}
      <motion.section 
        id="section-2"
        className="min-h-screen flex items-center justify-center py-24 bg-gradient-to-b from-gray-50 to-rose-50"
      >
        <div className="max-w-5xl mx-auto px-8">
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <motion.h2 
              className="text-6xl md:text-8xl font-handwriting font-bold mb-8 bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent"
              whileInView={{ scale: [0.8, 1] }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
            >
              The Story
            </motion.h2>
            <motion.div 
              className="w-24 h-1 bg-gradient-to-r from-rose-400 to-purple-400 mx-auto rounded-full"
              initial={{ width: 0 }}
              whileInView={{ width: 96 }}
              transition={{ duration: 1, delay: 0.5 }}
              viewport={{ once: true }}
            />
          </motion.div>

          <motion.div
            className="bg-white/90 backdrop-blur-sm rounded-[3rem] p-16 shadow-2xl border border-white/50 relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {/* Background decoration */}
            <div 
              className="absolute top-0 right-0 w-64 h-64 opacity-5 rounded-full"
              style={{
                background: `radial-gradient(circle, ${flower.colors.primary} 0%, transparent 70%)`
              }}
            />
            
            <motion.p 
              className="text-2xl md:text-3xl font-handwriting leading-relaxed text-gray-700 text-center relative z-10"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              viewport={{ once: true }}
            >
              {flower.description}
            </motion.p>

            <motion.div
              className="flex justify-center mt-16"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              viewport={{ once: true }}
            >
              <motion.div
                className="text-7xl"
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                💕
              </motion.div>
            </motion.div>

            <motion.p 
              className="text-center text-3xl font-handwriting font-medium text-rose-600 mt-12 italic relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              viewport={{ once: true }}
            >
              &ldquo;Every flower tells a story, and this one is uniquely yours.&rdquo;
            </motion.p>
          </motion.div>
        </div>
      </motion.section>

      {/* Floating Return Button */}
      <motion.button
        onClick={() => scrollToSection(0)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-rose-500 to-purple-600 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 z-40 flex items-center justify-center"
        whileHover={{ scale: 1.1, rotate: 360 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: isLoaded ? 1 : 0, opacity: isLoaded ? 1 : 0 }}
        transition={{ delay: 3, type: "spring", stiffness: 200 }}
      >
        <ArrowUp size={24} />
      </motion.button>
    </div>
  );
}
