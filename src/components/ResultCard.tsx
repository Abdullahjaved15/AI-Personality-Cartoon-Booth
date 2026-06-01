"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Download, Share2, RefreshCw } from "lucide-react";
import confetti from "canvas-confetti";
import { toPng } from "html-to-image";
import type { UserData } from "@/app/page";

interface ResultCardProps {
  userData: UserData;
  onReset: () => void;
}

export default function ResultCard({ userData, onReset }: ResultCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const { result, photoUrl } = userData;

  // Apply the comic pop-art filter entirely client-side using a hidden canvas.
  // This avoids Cloudinary API limits and ensures html-to-image captures the styling perfectly!
  const [filteredImage, setFilteredImage] = useState<string | null>(null);

  useEffect(() => {
    if (!photoUrl) return;
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Apply the pop-art comic sketch filters
        ctx.filter = "grayscale(100%) contrast(200%) brightness(1.2)";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setFilteredImage(canvas.toDataURL("image/jpeg", 0.9));
      }
    };
    img.src = photoUrl;
  }, [photoUrl]);

  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff0055', '#00e5ff', '#ffeb3b']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff0055', '#00e5ff', '#ffeb3b']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `persona-${result.name.toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Error downloading card", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full flex flex-col items-center space-y-8"
    >
      {/* Comic Book Style Poster */}
      <div 
        ref={cardRef} 
        className="w-full max-w-lg bg-white border-[6px] border-black overflow-hidden relative shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]"
        style={{
          aspectRatio: "1/1.1",
        }}
      >
        {/* Sunburst Background */}
        <div 
          className="absolute inset-0"
          style={{
            background: `repeating-conic-gradient(
              from 0deg,
              #ffeb3b 0deg 15deg,
              #ff0055 15deg 30deg,
              #00e5ff 30deg 45deg
            )`,
            opacity: 0.8
          }}
        />

        {/* Halftone Dot Overlay */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage: "radial-gradient(#000 20%, transparent 20%)",
            backgroundSize: "8px 8px"
          }}
        />

        {/* Header Bar */}
        <div className="absolute top-0 left-0 right-0 h-12 bg-white border-b-[6px] border-black flex justify-between items-center px-4 z-20 font-black text-black uppercase text-xs tracking-tighter">
          <span>{result.reputation}</span>
          <span className="text-xl">❤️</span>
          <span>Power Lvl: {result.powerLevel}</span>
        </div>

        {/* Main Character Image */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[80%] h-[75%] z-10 flex items-end justify-center">
          <img 
            src={filteredImage || photoUrl || ""} 
            alt="Cartoon Avatar" 
            crossOrigin="anonymous"
            className="w-full h-full object-cover object-top drop-shadow-[5px_5px_0_rgba(0,0,0,1)] rounded-t-full border-[4px] border-black bg-white"
          />
        </div>

        {/* Comic Speech Bubble */}
        <div className="absolute top-20 right-4 z-30 bg-white border-[4px] border-black rounded-[50%] p-4 min-w-[150px] text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <p className="font-black text-black text-lg leading-tight">
            {result.quote}
          </p>
          <div className="absolute bottom-[-15px] left-8 w-6 h-6 bg-white border-b-[4px] border-r-[4px] border-black transform rotate-45"></div>
        </div>

        {/* Left Side Tagline Badge */}
        <div className="absolute top-12 left-4 z-30 bg-[#00e5ff] border-[4px] border-black rounded-lg p-2 rotate-[-12deg] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <p className="font-black text-black text-xl uppercase whitespace-pre-wrap text-center">
            {result.role}
          </p>
        </div>

        {/* Theme Song Badge */}
        {result.themeSong && (
          <div className="absolute top-1/2 left-4 z-30 bg-[#ff0055] border-[4px] border-black rounded-lg p-3 rotate-[-5deg] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] max-w-[180px]">
            <p className="font-black text-white text-xs uppercase mb-1 flex items-center gap-1">
              🎵 Theme Song
            </p>
            <p className="font-bold text-white text-sm leading-tight italic">
              {result.themeSong}
            </p>
          </div>
        )}

        {/* Bottom Title Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-white border-t-[6px] border-black flex flex-col justify-center items-center z-40">
          <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-1">
            {result.name} presents
          </p>
          <h2 
            className="text-4xl font-black uppercase tracking-tighter"
            style={{
              color: "#ffeb3b",
              WebkitTextStroke: "2px black",
              textShadow: "4px 4px 0px #ff0055, 6px 6px 0px #000000"
            }}
          >
            {result.nickname}
          </h2>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap justify-center gap-4 w-full max-w-lg">
        <button 
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-[#ff0055] to-[#ffeb3b] text-black border-4 border-black rounded-xl font-black uppercase hover:scale-[1.02] active:scale-95 transition-transform shadow-[4px_4px_0_rgba(0,0,0,1)]"
        >
          <Download className="w-6 h-6" />
          {isDownloading ? "Saving..." : "Save Poster"}
        </button>
        <button 
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-6 py-4 bg-white text-black border-4 border-black rounded-xl hover:bg-gray-200 transition-colors shadow-[4px_4px_0_rgba(0,0,0,1)] font-black"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>
    </motion.div>
  );
}
