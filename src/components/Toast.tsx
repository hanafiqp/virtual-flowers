"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle, CheckCircle, Heart } from "lucide-react";
import { useEffect } from "react";

interface ToastProps {
  message: string;
  type: "error" | "success" | "info";
  isVisible: boolean;
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
}

export default function Toast({ 
  message, 
  type, 
  isVisible, 
  onClose, 
  autoClose = true,
  duration = 3000 
}: ToastProps) {
  useEffect(() => {
    if (isVisible && autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, autoClose, duration, onClose]);

  const icons = {
    error: <AlertCircle className="w-5 h-5" />,
    success: <CheckCircle className="w-5 h-5" />,
    info: <Heart className="w-5 h-5" />
  };

  const colors = {
    error: "from-red-500 to-pink-500",
    success: "from-green-500 to-emerald-500", 
    info: "from-pink-500 to-purple-500"
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-sm"
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className={`bg-gradient-to-r ${colors[type]} text-white p-4 rounded-2xl shadow-2xl backdrop-blur-sm border border-white/20`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {icons[type]}
                </motion.div>
                <p className="font-medium text-sm">{message}</p>
              </div>
              <motion.button
                onClick={onClose}
                className="ml-2 text-white/80 hover:text-white transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
