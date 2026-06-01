"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "@/components/Landing";
import PhotoCapture from "@/components/PhotoCapture";
import Questionnaire from "@/components/Questionnaire";
import LoadingAnalysis from "@/components/LoadingAnalysis";
import ResultCard from "@/components/ResultCard";

export type Step = "landing" | "photo" | "questionnaire" | "loading" | "result";

export interface UserData {
  photoUrl: string | null;
  answers: Record<string, string>;
  result: any | null;
}

export default function Home() {
  const [step, setStep] = useState<Step>("landing");
  const [userData, setUserData] = useState<UserData>({
    photoUrl: null,
    answers: {},
    result: null,
  });

  const nextStep = (next: Step) => setStep(next);

  const updateUserData = (data: Partial<UserData>) => {
    setUserData((prev) => ({ ...prev, ...data }));
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 min-h-screen relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="z-10 w-full max-w-4xl flex flex-col items-center">
        <AnimatePresence mode="wait">
          {step === "landing" && <Landing key="landing" onNext={() => nextStep("photo")} />}
          
          {step === "photo" && (
            <PhotoCapture 
              key="photo" 
              onNext={(url) => {
                updateUserData({ photoUrl: url });
                nextStep("questionnaire");
              }} 
            />
          )}
          
          {step === "questionnaire" && (
            <Questionnaire 
              key="questionnaire" 
              onComplete={(answers) => {
                updateUserData({ answers });
                nextStep("loading");
              }} 
            />
          )}
          
          {step === "loading" && (
            <LoadingAnalysis 
              key="loading" 
              userData={userData}
              onComplete={(result) => {
                updateUserData({ result });
                nextStep("result");
              }}
              onError={() => nextStep("photo")} // simple fallback
            />
          )}
          
          {step === "result" && (
            <ResultCard 
              key="result" 
              userData={userData} 
              onReset={() => {
                setUserData({ photoUrl: null, answers: {}, result: null });
                nextStep("landing");
              }} 
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
