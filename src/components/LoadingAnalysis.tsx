"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, BrainCircuit, Wand2 } from "lucide-react";
import type { UserData } from "@/app/page";

interface LoadingAnalysisProps {
  userData: UserData;
  onComplete: (result: any) => void;
  onError: () => void;
}

const LOADING_STEPS = [
  "Analyzing facial expressions...",
  "Processing personality traits...",
  "Consulting the AI Oracle...",
  "Generating unique superpowers...",
  "Finalizing your cartoon persona..."
];

export default function LoadingAnalysis({ userData, onComplete, onError }: LoadingAnalysisProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    // Cycle through loading steps purely for visuals
    const interval = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const analyzeData = async () => {
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrl: userData.photoUrl,
            answers: userData.answers
          }),
        });

        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || "Analysis failed");
        }

        onComplete(data);
      } catch (error: any) {
        console.error(error);
        alert(error.message || "Failed to analyze. Please try again.");
        onError();
      }
    };

    analyzeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex flex-col items-center justify-center space-y-12 py-12"
    >
      <div className="relative">
        <div className="absolute inset-0 bg-primary/30 blur-[50px] rounded-full" />
        
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="relative z-10 w-32 h-32 rounded-full border-4 border-dashed border-primary/50 flex items-center justify-center bg-white/5 backdrop-blur-sm"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <BrainCircuit className="w-12 h-12 text-white" />
          </motion.div>
        </motion.div>

        {/* Orbiting particles */}
        <motion.div 
          animate={{ rotate: -360 }} 
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[-20px] rounded-full"
        >
          <div className="absolute top-0 left-1/2 w-4 h-4 bg-secondary rounded-full shadow-[0_0_15px_#ec4899]" />
          <div className="absolute bottom-0 right-1/4 w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_#8b5cf6]" />
        </motion.div>
      </div>

      <div className="h-12 flex items-center justify-center">
        <motion.p
          key={stepIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-400 text-center"
        >
          {LOADING_STEPS[stepIdx]}
        </motion.p>
      </div>
    </motion.div>
  );
}
