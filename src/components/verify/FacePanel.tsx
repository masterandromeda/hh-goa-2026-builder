"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Scan, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { FaceData, StageStatus } from "@/lib/verify/types";

interface FacePanelProps {
  imageUrl: string | null;
  face: FaceData | null;
  status: StageStatus;
  onImageSelect: (file: File) => void;
}

export function FacePanel({ imageUrl, face, status, onImageSelect }: FacePanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) onImageSelect(f);
  }

  return (
    <div className="bg-[rgba(10,15,20,0.75)] border border-white/10 rounded-lg p-4 flex flex-col gap-4 backdrop-blur-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scan size={14} className="text-[#00F5D4]" />
          <span className="font-mono text-[11px] text-[#00F5D4] tracking-widest uppercase">
            Face Input
          </span>
        </div>
        {status === "processing" && (
          <Loader2 size={12} className="text-[#00B4F5] animate-spin" />
        )}
        {status === "success" && (
          <CheckCircle2 size={12} className="text-[#00F5D4]" />
        )}
        {status === "error" && (
          <AlertTriangle size={12} className="text-red-400" />
        )}
      </div>

      {/* Image preview */}
      <div
        className="relative w-full aspect-square rounded border border-white/10 bg-black/40 overflow-hidden cursor-pointer group"
        style={{ maxWidth: 200, margin: "0 auto" }}
        onClick={() => inputRef.current?.click()}
      >
        {imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Face input"
              className="w-full h-full object-cover"
              style={{ filter: "contrast(1.05) saturate(1.1)" }}
            />
            {/* scan overlay */}
            {status === "processing" && (
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(transparent 0%, rgba(0,245,212,0.15) 50%, transparent 100%)",
                  backgroundSize: "100% 40px",
                }}
                animate={{ backgroundPositionY: ["0px", "200px"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            )}
            {/* face bbox overlay */}
            {face && status === "success" && (
              <div
                className="absolute border border-[#00F5D4] pointer-events-none"
                style={{
                  left: `${(face.bbox[0] / 300) * 100}%`,
                  top: `${(face.bbox[1] / 300) * 100}%`,
                  width: `${((face.bbox[2] - face.bbox[0]) / 300) * 100}%`,
                  height: `${((face.bbox[3] - face.bbox[1]) / 300) * 100}%`,
                  boxShadow: "0 0 8px rgba(0,245,212,0.5)",
                }}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-2">
            <Upload size={24} className="text-white/20 group-hover:text-white/40 transition-colors" />
            <span className="font-mono text-[10px] text-white/20 group-hover:text-white/40 transition-colors uppercase tracking-wider">
              Click to select
            </span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      {/* Status rows */}
      <AnimatePresence mode="wait">
        {face ? (
          <motion.div
            key="detected"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={11} className="text-[#00F5D4] shrink-0" />
              <span className="font-mono text-[10px] text-[#00F5D4] uppercase tracking-wider">
                Face Detected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={11} className="text-[#00F5D4] shrink-0" />
              <span className="font-mono text-[10px] text-[#00F5D4] uppercase tracking-wider">
                Encoding Generated
              </span>
            </div>
            {face.faceCount > 1 && (
              <div className="flex items-center gap-2">
                <AlertTriangle size={11} className="text-yellow-400 shrink-0" />
                <span className="font-mono text-[10px] text-yellow-400">
                  {face.faceCount} faces — using largest
                </span>
              </div>
            )}
            {/* Confidence bar */}
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-mono text-[9px] text-white/30 uppercase">Confidence</span>
                <span className="font-mono text-[9px] text-[#00F5D4]">
                  {(face.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#00F5D4] rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${face.confidence * 100}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
            {/* Embedding preview */}
            <div className="bg-black/40 rounded p-2 border border-white/5">
              <div className="font-mono text-[8px] text-white/20 uppercase mb-1">Embedding</div>
              <div className="font-mono text-[9px] text-white/40 break-all leading-relaxed">
                {face.embeddingPreview}
              </div>
            </div>
          </motion.div>
        ) : status === "processing" ? (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-[10px] text-[#00B4F5] uppercase tracking-wider text-center"
          >
            Analyzing...
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-[10px] text-white/20 uppercase tracking-wider text-center"
          >
            Select an image to begin
          </motion.div>
        )}
      </AnimatePresence>

      {/* Select button */}
      <button
        onClick={() => inputRef.current?.click()}
        className="mt-auto w-full py-2 border border-[#00F5D4]/30 bg-[#00F5D4]/5 rounded font-mono text-[10px] text-[#00F5D4] uppercase tracking-widest hover:bg-[#00F5D4]/15 hover:border-[#00F5D4]/60 transition-all"
      >
        Select Image
      </button>
    </div>
  );
}
