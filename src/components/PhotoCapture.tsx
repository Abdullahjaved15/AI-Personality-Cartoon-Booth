"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Camera, Image as ImageIcon, Loader2, ArrowRight, X } from "lucide-react";

interface PhotoCaptureProps {
  onNext: (url: string) => void;
}

export default function PhotoCapture({ onNext }: PhotoCaptureProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Webcam state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup camera stream when component unmounts or closes
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please allow camera permissions or use the upload file option.");
    }
  };

  const takeSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Draw video frame to canvas
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setPreview(dataUrl);
      
      // Convert Data URL to File object for uploading
      fetch(dataUrl)
        .then(res => res.blob())
        .then(blob => {
          const snapshotFile = new File([blob], "snapshot.jpg", { type: "image/jpeg" });
          setFile(snapshotFile);
        });
        
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const url = URL.createObjectURL(selected);
      setPreview(url);
    }
  };

  const uploadToCloudinary = async () => {
    if (!file) return;
    setIsUploading(true);

    try {
      const signRes = await fetch("/api/sign-cloudinary");
      const { signature, timestamp, apiKey, cloudName } = await signRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const uploadData = await uploadRes.json();
      if (uploadData.secure_url) {
        onNext(uploadData.secure_url);
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="w-full max-w-md glass-panel rounded-3xl p-8 flex flex-col items-center text-center space-y-6"
    >
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Let's see you!</h2>
        <p className="text-gray-400 text-sm">Snap a selfie or upload a photo</p>
      </div>

      <div className="w-full aspect-[3/4] sm:aspect-square relative rounded-2xl overflow-hidden bg-black border border-white/10 flex items-center justify-center">
        {isCameraOpen ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
              <button 
                onClick={stopCamera}
                className="p-4 bg-red-500 rounded-full text-white shadow-lg"
              >
                <X className="w-6 h-6" />
              </button>
              <button 
                onClick={takeSnapshot}
                className="p-4 bg-white rounded-full text-black shadow-lg"
              >
                <Camera className="w-6 h-6" />
              </button>
            </div>
          </>
        ) : preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center text-gray-500 space-y-4">
            <Camera className="w-12 h-12 opacity-50" />
            <span>No photo selected</span>
          </div>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {!isCameraOpen && (
        <div className="grid grid-cols-2 gap-4 w-full">
          <button
            onClick={openCamera}
            className="flex flex-col items-center justify-center space-y-2 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
          >
            <Camera className="w-6 h-6 text-primary" />
            <span className="text-xs font-medium">Use Camera</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center space-y-2 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
          >
            <ImageIcon className="w-6 h-6 text-secondary" />
            <span className="text-xs font-medium">Upload File</span>
          </button>
        </div>
      )}

      {preview && !isCameraOpen && (
        <button
          onClick={uploadToCloudinary}
          disabled={isUploading}
          className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      )}
    </motion.div>
  );
}
