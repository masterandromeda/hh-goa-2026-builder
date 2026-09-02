"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, ChevronDown, ChevronUp } from "lucide-react";
import { LogEntry } from "@/lib/verify/types";

interface ActivityLogProps {
  entries: LogEntry[];
}

const TYPE_COLORS: Record<LogEntry["type"], string> = {
  info: "text-white/50",
  success: "text-[#00F5D4]",
  error: "text-red-400",
  warn: "text-yellow-400",
};

const TYPE_PREFIX: Record<LogEntry["type"], string> = {
  info: "  ",
  success: "✓ ",
  error: "✗ ",
  warn: "⚠ ",
};

export function ActivityLog({ entries }: ActivityLogProps) {
  const [collapsed, setCollapsed] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!collapsed) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [entries, collapsed]);

  return (
    <div className="w-full bg-[rgba(5,7,10,0.9)] border border-white/10 rounded-lg overflow-hidden backdrop-blur-md">
      {/* Header */}
      <button
        className="w-full flex items-center justify-between px-4 py-2 border-b border-white/5 hover:bg-white/[0.02] transition-colors"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-[#00F5D4]" />
          <span className="font-mono text-[10px] text-[#00F5D4] uppercase tracking-widest">
            Live Activity Log
          </span>
          <span className="font-mono text-[9px] text-white/20">
            ({entries.length} events)
          </span>
        </div>
        {collapsed ? (
          <ChevronDown size={12} className="text-white/30" />
        ) : (
          <ChevronUp size={12} className="text-white/30" />
        )}
      </button>

      {/* Log body */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 200 }}
            exit={{ height: 0 }}
            className="overflow-y-auto"
          >
            <div className="px-4 py-3 space-y-0.5">
              {entries.length === 0 ? (
                <span className="font-mono text-[10px] text-white/15">
                  Awaiting pipeline start...
                </span>
              ) : (
                entries.map((e, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-baseline gap-2"
                  >
                    <span className="font-mono text-[9px] text-white/20 shrink-0">
                      [{e.timestamp}]
                    </span>
                    <span className={`font-mono text-[10px] ${TYPE_COLORS[e.type]}`}>
                      {TYPE_PREFIX[e.type]}{e.message}
                    </span>
                  </motion.div>
                ))
              )}
              <div ref={bottomRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
