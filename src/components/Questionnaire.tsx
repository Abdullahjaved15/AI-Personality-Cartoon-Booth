"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface QuestionnaireProps {
  onComplete: (answers: Record<string, string>) => void;
}

const QUESTIONS = [
  {
    id: "identity",
    question: "Who are you?",
    type: "identity"
  },
  {
    id: "activity",
    question: "What is your favorite activity?",
    options: ["Coding", "Gaming", "Sleeping", "Socializing", "Watching Anime"]
  },
  {
    id: "deadline",
    question: "When do you start assignments?",
    options: ["A week before", "A day before", "Night before", "An hour before", "After the deadline"]
  },
  {
    id: "role",
    question: "What role do you play in group projects?",
    options: ["Leader", "Comedian", "Sleeper", "Coder", "Helper"]
  }
];

export default function Questionnaire({ onComplete }: QuestionnaireProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Temporary state for identity question
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");

  const handleSelect = (option: string) => {
    const newAnswers = { ...answers, [QUESTIONS[currentQ].id]: option };
    setAnswers(newAnswers);

    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(curr => curr + 1), 300);
    } else {
      setTimeout(() => onComplete(newAnswers), 300);
    }
  };

  const handleIdentitySubmit = () => {
    if (!name || !gender) return;
    const newAnswers = { ...answers, name, gender };
    setAnswers(newAnswers);
    setCurrentQ(curr => curr + 1);
  };

  const q = QUESTIONS[currentQ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-lg glass-panel rounded-3xl p-8 min-h-[400px] flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-center mb-8">
          <button 
            onClick={() => setCurrentQ(c => Math.max(0, c - 1))}
            className={`p-2 bg-white/5 rounded-full transition-opacity ${currentQ === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100 hover:bg-white/10'}`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-gray-400 tracking-widest">
            {currentQ + 1} / {QUESTIONS.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-white text-center leading-tight">
              {q.question}
            </h2>
            
            {q.type === "identity" ? (
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Enter your name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
                />
                <div className="grid grid-cols-2 gap-4">
                  {["He/Him", "She/Her"].map(g => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`p-4 rounded-xl font-medium transition-all duration-200 border ${
                        gender === g 
                          ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]' 
                          : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleIdentitySubmit}
                  disabled={!name || !gender}
                  className="w-full mt-4 py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold disabled:opacity-50 transition-opacity flex justify-center items-center gap-2"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {q.options?.map((opt) => {
                  const isSelected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelect(opt)}
                      className={`w-full p-4 rounded-xl text-left font-medium transition-all duration-200 border
                        ${isSelected 
                          ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]' 
                          : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
