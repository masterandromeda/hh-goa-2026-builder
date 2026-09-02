"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Globe, Search, CheckCircle2, Loader2, ExternalLink } from "lucide-react";
import { SearchData, StageStatus } from "@/lib/verify/types";

interface WebIntelligencePanelProps {
  data: SearchData | null;
  status: StageStatus;
}

export function WebIntelligencePanel({ data, status }: WebIntelligencePanelProps) {
  return (
    <div className="bg-[rgba(10,15,20,0.75)] border border-white/10 rounded-lg p-4 flex flex-col gap-4 backdrop-blur-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe size={14} className="text-[#00B4F5]" />
          <span className="font-mono text-[11px] text-[#00B4F5] tracking-widest uppercase">
            Web Intelligence
          </span>
        </div>
        {status === "processing" && <Loader2 size={12} className="text-[#00B4F5] animate-spin" />}
        {status === "success" && <CheckCircle2 size={12} className="text-[#00F5D4]" />}
      </div>

      <AnimatePresence mode="wait">
        {status === "processing" && (
          <motion.div
            key="searching"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-3 py-6"
          >
            <div className="relative">
              <Search size={24} className="text-[#00B4F5]" />
              <motion.div
                className="absolute -inset-3 rounded-full border border-[#00B4F5]/30"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <span className="font-mono text-[10px] text-[#00B4F5] uppercase tracking-widest">
              Searching public web...
            </span>
            <span className="font-mono text-[9px] text-white/20 text-center">
              Running genuine runtime search
              <br />
              Results are not pre-selected
            </span>
          </motion.div>
        )}

        {status === "success" && data && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={11} className="text-[#00F5D4] shrink-0" />
              <span className="font-mono text-[10px] text-[#00F5D4] uppercase tracking-wider">
                Result Discovered
              </span>
            </div>

            {/* Source badge */}
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#00B4F5]/30 bg-[#00B4F5]/5">
              <span className="font-mono text-[8px] text-[#00B4F5] uppercase tracking-widest">
                {data.source.replace(/_/g, " ")}
              </span>
            </div>

            {/* Image preview if available */}
            {data.imageUrl && (
              <div className="w-full rounded border border-white/10 overflow-hidden bg-black/30" style={{ maxHeight: 100 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.imageUrl}
                  alt="Discovered content"
                  className="w-full h-full object-cover"
                  style={{ maxHeight: 100 }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            )}

            {/* Title */}
            {data.title && (
              <div>
                <div className="font-mono text-[9px] text-white/30 uppercase mb-0.5">Title</div>
                <div className="font-mono text-[11px] text-white/80 leading-snug line-clamp-2">
                  {data.title}
                </div>
              </div>
            )}

            {/* Snippet */}
            {data.snippet && (
              <div>
                <div className="font-mono text-[9px] text-white/30 uppercase mb-0.5">Snippet</div>
                <div className="font-mono text-[10px] text-white/50 leading-snug line-clamp-3">
                  {data.snippet}
                </div>
              </div>
            )}

            {/* URL */}
            <div>
              <div className="font-mono text-[9px] text-white/30 uppercase mb-0.5">URL</div>
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[9px] text-[#00B4F5] hover:text-[#00F5D4] transition-colors break-all flex items-start gap-1 group"
              >
                <ExternalLink size={9} className="mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                {data.url.length > 70 ? data.url.slice(0, 70) + "…" : data.url}
              </a>
            </div>
          </motion.div>
        )}

        {status === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-[10px] text-white/15 uppercase tracking-wider text-center py-8"
          >
            Awaiting face encoding
          </motion.div>
        )}

        {status === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-[10px] text-red-400 text-center py-4"
          >
            Search failed — check SERPAPI_KEY
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
