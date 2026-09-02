"use client";

import { motion, AnimatePresence } from "framer-motion";
import { VerifyData } from "@/lib/verify/types";
import { ShieldCheck, ShieldX } from "lucide-react";

interface VerificationResultProps {
  verify: VerifyData | null;
  visible: boolean;
}

export function VerificationResult({ verify, visible }: VerificationResultProps) {
  return (
    <AnimatePresence>
      {visible && verify && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.5 }}
          className={`w-full max-w-2xl mx-auto rounded-lg border p-6 ${
            verify.verified
              ? "border-[#00F5D4]/40 bg-[#00F5D4]/5"
              : "border-red-500/40 bg-red-500/5"
          }`}
          style={{
            boxShadow: verify.verified
              ? "0 0 40px rgba(0,245,212,0.1), inset 0 0 40px rgba(0,245,212,0.03)"
              : "0 0 40px rgba(239,68,68,0.1)",
          }}
        >
          {/* Icon + status */}
          <div className="flex flex-col items-center gap-3 mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              {verify.verified ? (
                <ShieldCheck size={48} className="text-[#00F5D4]" />
              ) : (
                <ShieldX size={48} className="text-red-400" />
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className={`font-mono text-2xl font-bold tracking-widest uppercase text-center ${
                verify.verified ? "text-[#00F5D4]" : "text-red-400"
              }`}
            >
              {verify.verified ? "✓ VERIFIED" : "✗ FAILED"}
            </motion.div>

            <div
              className={`font-mono text-[11px] uppercase tracking-widest ${
                verify.verified ? "text-white/50" : "text-red-400/50"
              }`}
            >
              {verify.verified
                ? "Content Integrity Confirmed"
                : verify.error ?? "Hash Mismatch Detected"}
            </div>
          </div>

          {/* Hash comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="font-mono text-[9px] text-white/30 uppercase tracking-widest mb-2">
                Local Fingerprint
              </div>
              <div className="bg-black/40 rounded border border-white/5 p-3">
                <div className="font-mono text-[10px] text-yellow-400/80 break-all leading-relaxed">
                  {verify.localHash.slice(0, 32)}
                  <br />
                  {verify.localHash.slice(32)}
                </div>
              </div>
            </div>

            <div>
              <div className="font-mono text-[9px] text-white/30 uppercase tracking-widest mb-2">
                On-Chain Fingerprint
              </div>
              <div className={`bg-black/40 rounded border p-3 ${
                verify.verified ? "border-[#00F5D4]/20" : "border-red-500/20"
              }`}>
                {verify.onchainHash ? (
                  <div className={`font-mono text-[10px] break-all leading-relaxed ${
                    verify.verified ? "text-[#00F5D4]/80" : "text-red-400/80"
                  }`}>
                    {verify.onchainHash.slice(0, 32)}
                    <br />
                    {verify.onchainHash.slice(32)}
                  </div>
                ) : (
                  <div className="font-mono text-[10px] text-red-400/60">
                    Not found on-chain
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Match indicator */}
          {verify.verified && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-4 flex items-center justify-center gap-2"
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#00F5D4]/30" />
              <span className="font-mono text-[10px] text-[#00F5D4] uppercase tracking-widest px-3">
                Hash Match
              </span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#00F5D4]/30" />
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
