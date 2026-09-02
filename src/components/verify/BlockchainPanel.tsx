"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Link2, Hash, ExternalLink, CheckCircle2, Loader2, Shield } from "lucide-react";
import { FingerprintData, BlockchainData, VerifyData, StageStatus } from "@/lib/verify/types";
import { useMemo } from "react";

interface BlockchainPanelProps {
  fingerprint: FingerprintData | null;
  blockchain: BlockchainData | null;
  verify: VerifyData | null;
  fpStatus: StageStatus;
  bcStatus: StageStatus;
  verifyStatus: StageStatus;
}

function BlockTag({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-mono text-[9px] text-white/25 uppercase tracking-widest">{label}</span>
      <span
        className={`text-[10px] text-white/70 break-all ${mono ? "font-mono" : "font-sans"}`}
        style={{ wordBreak: "break-all" }}
      >
        {value}
      </span>
    </div>
  );
}

function BlockChainAnimation({ active }: { active: boolean }) {
  const blocks = useMemo(() => Array.from({ length: 4 }, (_, i) => i), []);
  return (
    <div className="flex flex-col items-center gap-1 py-2">
      {blocks.map((i) => (
        <div key={i} className="flex flex-col items-center gap-0.5">
          <motion.div
            className={`px-3 py-1 border rounded font-mono text-[9px] ${
              i === blocks.length - 1 && active
                ? "border-[#00F5D4] text-[#00F5D4] bg-[#00F5D4]/5"
                : "border-white/10 text-white/20"
            }`}
            animate={i === blocks.length - 1 && active ? { opacity: [0.6, 1, 0.6] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            BLOCK #{String(1200 + i * 31).padStart(6, "0")}
          </motion.div>
          {i < blocks.length - 1 && (
            <div className="w-px h-2 bg-white/10" />
          )}
        </div>
      ))}
      {active && (
        <motion.div
          className="font-mono text-[9px] text-[#00F5D4] mt-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          ✓ RECORD CONFIRMED
        </motion.div>
      )}
    </div>
  );
}

export function BlockchainPanel({
  fingerprint,
  blockchain,
  verify,
  fpStatus,
  bcStatus,
  verifyStatus,
}: BlockchainPanelProps) {
  return (
    <div className="bg-[rgba(10,15,20,0.75)] border border-white/10 rounded-lg p-4 flex flex-col gap-4 backdrop-blur-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link2 size={14} className="text-[#7C3AED]" />
          <span className="font-mono text-[11px] text-[#7C3AED] tracking-widest uppercase">
            ⛓ Blockchain Verification
          </span>
        </div>
        {bcStatus === "processing" && <Loader2 size={12} className="text-[#7C3AED] animate-spin" />}
        {bcStatus === "success" && <CheckCircle2 size={12} className="text-[#00F5D4]" />}
      </div>

      {/* Fingerprint section */}
      <AnimatePresence>
        {fingerprint && fpStatus === "success" && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-1 mb-1">
              <Hash size={10} className="text-yellow-400" />
              <span className="font-mono text-[9px] text-yellow-400 uppercase tracking-widest">
                Content Fingerprint
              </span>
            </div>
            <div className="bg-black/40 rounded border border-yellow-400/10 p-2">
              <div className="font-mono text-[9px] text-yellow-400/80 break-all leading-relaxed">
                {fingerprint.sha256.slice(0, 32)}
                <br />
                {fingerprint.sha256.slice(32)}
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-[8px] text-white/20 uppercase">SHA-256</span>
              <span className="font-mono text-[8px] text-white/20">
                Method: {fingerprint.method}
              </span>
              <span className="font-mono text-[8px] text-white/20">
                {fingerprint.contentLength.toLocaleString()} bytes
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      {fingerprint && <div className="border-t border-white/5" />}

      {/* Blockchain data */}
      <AnimatePresence>
        {blockchain && bcStatus === "success" ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <BlockTag label="Network" value="Polygon Amoy Testnet" />
            <BlockTag label="Contract" value={blockchain.contractAddress} />
            <BlockTag
              label="Transaction"
              value={blockchain.txHash.length > 32
                ? blockchain.txHash.slice(0, 20) + "…" + blockchain.txHash.slice(-10)
                : blockchain.txHash}
            />
            <BlockTag label="Block" value={`#${blockchain.blockNumber.toLocaleString()}`} />
            <BlockTag label="Gas Used" value={blockchain.gasUsed.toLocaleString()} />
            <div className="flex items-center gap-2">
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-[#00F5D4]"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="font-mono text-[9px] text-[#00F5D4] uppercase tracking-widest">
                Confirmed
              </span>
              {blockchain.txHash && (
                <a
                  href={`https://amoy.polygonscan.com/tx/${blockchain.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto"
                >
                  <ExternalLink size={9} className="text-[#00B4F5] hover:text-[#00F5D4] transition-colors" />
                </a>
              )}
            </div>
            <BlockChainAnimation active />
          </motion.div>
        ) : bcStatus === "processing" ? (
          <motion.div
            key="submitting"
            className="flex flex-col items-center gap-2 py-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Shield size={20} className="text-[#7C3AED]" />
            <span className="font-mono text-[10px] text-[#7C3AED] uppercase tracking-wider">
              Recording on-chain...
            </span>
            <BlockChainAnimation active={false} />
          </motion.div>
        ) : (
          <div className="font-mono text-[10px] text-white/15 uppercase tracking-wider text-center py-4">
            Awaiting fingerprint
          </div>
        )}
      </AnimatePresence>

      {/* Verification result */}
      <AnimatePresence>
        {verify && verifyStatus === "success" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mt-auto rounded border p-3 ${
              verify.verified
                ? "border-[#00F5D4]/40 bg-[#00F5D4]/5"
                : "border-red-500/40 bg-red-500/5"
            }`}
          >
            <div
              className={`font-mono text-[11px] text-center font-bold tracking-widest uppercase ${
                verify.verified ? "text-[#00F5D4]" : "text-red-400"
              }`}
            >
              {verify.verified ? "✓ Hash Match" : "✗ Hash Mismatch"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
