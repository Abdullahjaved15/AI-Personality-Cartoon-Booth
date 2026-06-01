"use client";

import { motion } from "framer-motion";
import { Camera, Sparkles, Wand2 } from "lucide-react";

interface LandingProps {
  onNext: () => void;
}

export default function Landing({ onNext }: LandingProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center space-y-8 w-full"
    >
      <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 backdrop-blur-md">
        <Sparkles className="w-4 h-4 text-secondary" />
        <span className="text-sm font-medium tracking-wide text-gray-300 uppercase">Batch Lunch 2026</span>
      </div>

      <h1 className="text-5xl sm:text-7xl font-bold tracking-tight">
        AI Personality <br />
        <span className="text-gradient animated-bg">Cartoon Booth</span>
      </h1>

      <p className="text-lg sm:text-xl text-gray-400 max-w-2xl leading-relaxed">
        Discover your unique class persona! Snap a photo, answer a few fun questions, and let AI transform you into a custom cartoon character based on your true self.
      </p>

      <div className="pt-8 w-full max-w-sm flex flex-col sm:flex-row gap-4">
        <button 
          onClick={onNext}
          className="group relative flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-full font-semibold text-lg overflow-hidden transition-transform hover:scale-105 active:scale-95"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <Camera className="w-5 h-5 relative z-10 group-hover:text-white transition-colors" />
          <span className="relative z-10 group-hover:text-white transition-colors">Get Started</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-16 w-full opacity-80">
        {[
          { icon: Camera, title: "1. Take a Photo", desc: "Upload a selfie" },
          { icon: Wand2, title: "2. Answer Questions", desc: "Tell us your habits" },
          { icon: Sparkles, title: "3. Get Cartoonified", desc: "AI creates your avatar" }
        ].map((feature, idx) => (
          <div key={idx} className="glass-panel rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
            <div className="p-3 bg-white/5 rounded-xl">
              <feature.icon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-white">{feature.title}</h3>
            <p className="text-sm text-gray-400">{feature.desc}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
