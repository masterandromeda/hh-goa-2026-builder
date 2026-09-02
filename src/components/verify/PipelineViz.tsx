"use client";

import { motion } from "framer-motion";
import { StageStatus } from "@/lib/verify/types";
import { CheckCircle2, AlertCircle, Loader2, Circle } from "lucide-react";

interface PipelineNodeProps {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  status: StageStatus;
  active?: boolean;
}

function PipelineNode({ icon, label, sublabel, status, active }: PipelineNodeProps) {
  const borderColor =
    status === "success"
      ? "border-[#00F5D4]"
      : status === "processing"
      ? "border-[#00B4F5]"
      : status === "error"
      ? "border-red-500"
      : "border-white/10";

  const bgColor =
    status === "success"
      ? "bg-[#00F5D4]/10"
      : status === "processing"
      ? "bg-[#00B4F5]/10"
      : status === "error"
      ? "bg-red-500/10"
      : "bg-white/[0.03]";

  const textColor =
    status === "success"
      ? "text-[#00F5D4]"
      : status === "processing"
      ? "text-[#00B4F5]"
      : status === "error"
      ? "text-red-400"
      : "text-white/30";

  return (
    <motion.div
      animate={active ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`relative flex flex-col items-center p-3 rounded border ${borderColor} ${bgColor} w-[110px] shrink-0`}
    >
      {active && status === "processing" && (
        <motion.div
          className="absolute inset-0 rounded border border-[#00B4F5]/40"
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}
      <div className={`text-xl mb-1 ${textColor}`}>{icon}</div>
      <div className={`font-mono text-[10px] font-bold tracking-widest uppercase ${textColor}`}>
        {label}
      </div>
      <div className="font-mono text-[9px] text-white/25 text-center mt-0.5">{sublabel}</div>

      <div className="mt-2">
        {status === "success" && <CheckCircle2 size={12} className="text-[#00F5D4]" />}
        {status === "processing" && (
          <Loader2 size={12} className="text-[#00B4F5] animate-spin" />
        )}
        {status === "error" && <AlertCircle size={12} className="text-red-400" />}
        {status === "idle" && <Circle size={12} className="text-white/20" />}
      </div>
    </motion.div>
  );
}

function Arrow({ active }: { active: boolean }) {
  return (
    <div className="flex items-center shrink-0 px-1">
      <motion.div
        className="h-px w-6 bg-gradient-to-r from-white/10 to-white/30"
        animate={active ? { opacity: [0.3, 1, 0.3] } : {}}
        transition={{ duration: 1, repeat: Infinity }}
      />
      <div className="w-0 h-0 border-l-4 border-l-white/30 border-y-2 border-y-transparent" />
    </div>
  );
}

interface PipelineProps {
  stages: {
    icon: React.ReactNode;
    label: string;
    sublabel: string;
    status: StageStatus;
  }[];
  activeIndex: number;
}

export function PipelineViz({ stages, activeIndex }: PipelineProps) {
  const topRow = stages.slice(0, 3);
  const bottomRow = stages.slice(3).reverse();

  return (
    <div className="w-full max-w-3xl mx-auto px-2 py-4">
      {/* Top row */}
      <div className="flex items-center justify-center gap-0">
        {topRow.map((s, i) => (
          <div key={i} className="flex items-center">
            <PipelineNode {...s} active={activeIndex === i} />
            {i < topRow.length - 1 && <Arrow active={activeIndex === i && s.status === "success"} />}
          </div>
        ))}
        {/* Down arrow */}
        <div className="flex flex-col items-center ml-1">
          <Arrow active={false} />
        </div>
      </div>

      {/* Down connector */}
      <div className="flex justify-end pr-[54px]">
        <motion.div
          className="w-px h-6 bg-gradient-to-b from-white/20 to-white/40"
          animate={activeIndex >= 3 ? { opacity: [0.3, 1, 0.3] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
        />
      </div>

      {/* Bottom row (right to left visually) */}
      <div className="flex items-center justify-end gap-0 pr-0">
        {bottomRow.map((s, i) => {
          const originalIndex = stages.length - 1 - i;
          return (
            <div key={i} className="flex items-center">
              {i > 0 && (
                <div className="flex items-center shrink-0 px-1">
                  <div className="w-0 h-0 border-r-4 border-r-white/30 border-y-2 border-y-transparent" />
                  <motion.div
                    className="h-px w-6 bg-gradient-to-l from-white/10 to-white/30"
                    animate={
                      activeIndex === originalIndex + 1 &&
                      stages[originalIndex + 1].status === "success"
                        ? { opacity: [0.3, 1, 0.3] }
                        : {}
                    }
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </div>
              )}
              <PipelineNode {...s} active={activeIndex === originalIndex} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
