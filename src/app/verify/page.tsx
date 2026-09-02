"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scan, Globe, Hash, Link2, ShieldCheck, Play, AlertCircle,
  Zap, Radio
} from "lucide-react";

import { PipelineViz } from "@/components/verify/PipelineViz";
import { FacePanel } from "@/components/verify/FacePanel";
import { WebIntelligencePanel } from "@/components/verify/WebIntelligencePanel";
import { BlockchainPanel } from "@/components/verify/BlockchainPanel";
import { VerificationResult } from "@/components/verify/VerificationResult";
import { ActivityLog } from "@/components/verify/ActivityLog";

import type {
  FaceData,
  SearchData,
  FingerprintData,
  BlockchainData,
  VerifyData,
  LogEntry,
  StageStatus,
  PipelineResult,
} from "@/lib/verify/types";

type RunState = "idle" | "running" | "done" | "error";

function now() {
  return new Date().toTimeString().slice(0, 8);
}

export default function VerifyPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [skipSubmit, setSkipSubmit] = useState(false);
  const [runState, setRunState] = useState<RunState>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // pipeline data
  const [face, setFace] = useState<FaceData | null>(null);
  const [search, setSearch] = useState<SearchData | null>(null);
  const [fingerprint, setFingerprint] = useState<FingerprintData | null>(null);
  const [blockchain, setBlockchain] = useState<BlockchainData | null>(null);
  const [verify, setVerify] = useState<VerifyData | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Stage statuses
  const [faceStatus, setFaceStatus] = useState<StageStatus>("idle");
  const [searchStatus, setSearchStatus] = useState<StageStatus>("idle");
  const [fpStatus, setFpStatus] = useState<StageStatus>("idle");
  const [bcStatus, setBcStatus] = useState<StageStatus>("idle");
  const [verifyStatus, setVerifyStatus] = useState<StageStatus>("idle");

  const abortRef = useRef<AbortController | null>(null);

  const addLog = useCallback((message: string, type: LogEntry["type"] = "info") => {
    setLogs((prev) => [...prev, { timestamp: now(), message, type }]);
  }, []);

  const handleImageSelect = useCallback((file: File) => {
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    // Reset state
    setFace(null); setSearch(null); setFingerprint(null);
    setBlockchain(null); setVerify(null);
    setFaceStatus("idle"); setSearchStatus("idle");
    setFpStatus("idle"); setBcStatus("idle"); setVerifyStatus("idle");
    setRunState("idle"); setErrorMsg("");
    setLogs([]);
    addLog(`Image selected: ${file.name}`, "info");
  }, [addLog]);

  const handleStart = useCallback(async () => {
    if (!imageFile || runState === "running") return;

    // reset
    setFace(null); setSearch(null); setFingerprint(null);
    setBlockchain(null); setVerify(null);
    setFaceStatus("idle"); setSearchStatus("idle");
    setFpStatus("idle"); setBcStatus("idle"); setVerifyStatus("idle");
    setErrorMsg("");
    setLogs([]);
    setRunState("running");

    addLog("Initializing pipeline...", "info");

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const fd = new FormData();
    fd.append("image", imageFile);
    fd.append("skip_submit", String(skipSubmit));

    try {
      const resp = await fetch("/api/verify", {
        method: "POST",
        body: fd,
        signal: ctrl.signal,
      });

      if (!resp.body) {
        throw new Error("No streaming body from API");
      }

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          let event: PipelineResult;
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }

          // Handle each pipeline stage event
          switch (event.stage) {
            case "face_detect":
              setFaceStatus("processing");
              addLog("Detecting face...", "info");
              break;

            case "face_encode":
              if (event.face) {
                setFace(event.face);
                setFaceStatus("success");
                addLog(`Face detected — confidence ${(event.face.confidence * 100).toFixed(1)}%`, "success");
                addLog("Face encoding generated", "success");
              }
              break;

            case "web_search":
              setSearchStatus("processing");
              addLog("Starting genuine web search...", "info");
              break;

            case "content_found":
              if (event.search) {
                setSearch(event.search);
                setSearchStatus("success");
                addLog(`Result discovered: ${event.search.title || event.search.url}`, "success");
              }
              break;

            case "fingerprint":
              setFpStatus("processing");
              addLog("Generating SHA-256 fingerprint...", "info");
              if (event.fingerprint) {
                setFingerprint(event.fingerprint);
                setFpStatus("success");
                addLog(`SHA-256: ${event.fingerprint.sha256.slice(0, 16)}...`, "success");
              }
              break;

            case "blockchain":
              setBcStatus("processing");
              addLog("Connecting to Polygon Amoy...", "info");
              if (event.blockchain) {
                setBlockchain(event.blockchain);
                setBcStatus("success");
                addLog(`TX confirmed: ${event.blockchain.txHash.slice(0, 20)}...`, "success");
              }
              break;

            case "verify":
              setVerifyStatus("processing");
              addLog("Re-fetching on-chain record...", "info");
              if (event.verify) {
                setVerify(event.verify);
                setVerifyStatus("success");
                if (event.verify.verified) {
                  addLog("✓ HASH MATCH — VERIFIED", "success");
                  setRunState("done");
                } else {
                  addLog("✗ Verification failed: " + (event.verify.error ?? "hash mismatch"), "error");
                  setRunState("done");
                }
              }
              break;

            case "done":
              setRunState("done");
              break;

            case "error":
              setErrorMsg(event.error ?? "Unknown error");
              setRunState("error");
              addLog(event.error ?? "Unknown error", "error");
              // Set processing stages to error
              if (faceStatus === "processing") setFaceStatus("error");
              if (searchStatus === "processing") setSearchStatus("error");
              if (fpStatus === "processing") setFpStatus("error");
              if (bcStatus === "processing") setBcStatus("error");
              if (verifyStatus === "processing") setVerifyStatus("error");
              break;
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      const msg = err instanceof Error ? err.message : "Connection failed";
      setErrorMsg(msg);
      setRunState("error");
      addLog(msg, "error");
    }
  }, [imageFile, skipSubmit, runState, addLog, faceStatus, searchStatus, fpStatus, bcStatus, verifyStatus]);

  // Pipeline stages config for PipelineViz
  const pipelineStages = [
    { icon: <Scan size={14} />, label: "Face Scan", sublabel: "Detect & Encode", status: faceStatus },
    { icon: <Globe size={14} />, label: "Web Search", sublabel: "Reverse Image", status: searchStatus },
    { icon: <Hash size={14} />, label: "Fingerprint", sublabel: "SHA-256", status: fpStatus },
    { icon: <Link2 size={14} />, label: "Blockchain", sublabel: "Polygon Amoy", status: bcStatus },
    { icon: <ShieldCheck size={14} />, label: "Verified", sublabel: "Hash Match", status: verifyStatus },
  ];

  const activeIndex = pipelineStages.findIndex((s) => s.status === "processing");

  return (
    <div className="min-h-screen bg-[#05070A] text-white relative overflow-x-hidden">
      {/* Grid bg */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,245,212,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,245,212,0.025) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
      {/* Ambient glows */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `
            radial-gradient(circle at 15% 50%, rgba(124,58,237,0.06) 0%, transparent 40%),
            radial-gradient(circle at 85% 30%, rgba(0,245,212,0.04) 0%, transparent 50%)
          `,
        }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* ── Topnav ── */}
        <nav className="border-b border-white/5 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full bg-[#00F5D4]"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="font-mono text-[11px] text-[#00F5D4] tracking-widest uppercase">
              Sentinel Verify
            </span>
          </div>
          <span className="font-mono text-[10px] text-white/20 uppercase tracking-widest hidden sm:block">
            HH GOA 2026
          </span>
          <div className="flex items-center gap-2">
            <Radio size={10} className="text-[#00F5D4]" />
            <span className="font-mono text-[9px] text-[#00F5D4] uppercase tracking-widest">
              Online
            </span>
          </div>
        </nav>

        {/* ── Hero ── */}
        <div className="px-6 pt-8 pb-4 text-center">
          <div className="font-mono text-[9px] text-white/20 uppercase tracking-[0.3em] mb-3">
            Task 3 · Face Identification &amp; Blockchain Verification
          </div>
          <h1 className="font-mono text-3xl md:text-4xl font-bold tracking-tight uppercase mb-2">
            <span className="text-white">Face Intelligence</span>
            <br />
            <span className="text-[#00F5D4]">&amp; Blockchain Verification</span>
          </h1>
          <p className="font-mono text-[11px] text-white/30 uppercase tracking-widest">
            Discover → Fingerprint → Verify
          </p>
        </div>

        {/* ── Pipeline viz ── */}
        <div className="px-6">
          <PipelineViz stages={pipelineStages} activeIndex={activeIndex} />
        </div>

        {/* ── Control bar ── */}
        <div className="px-6 py-4 flex flex-wrap items-center justify-center gap-4">
          <motion.button
            onClick={handleStart}
            disabled={!imageFile || runState === "running"}
            whileHover={imageFile && runState !== "running" ? { scale: 1.02 } : {}}
            whileTap={imageFile && runState !== "running" ? { scale: 0.98 } : {}}
            className={`flex items-center gap-2 px-8 py-3 rounded border font-mono text-[11px] uppercase tracking-widest transition-all ${
              !imageFile || runState === "running"
                ? "border-white/10 text-white/20 cursor-not-allowed"
                : "border-[#00F5D4] text-[#00F5D4] bg-[#00F5D4]/5 hover:bg-[#00F5D4]/15 hover:shadow-[0_0_20px_rgba(0,245,212,0.2)]"
            }`}
          >
            {runState === "running" ? (
              <>
                <Zap size={12} className="animate-pulse" />
                Running...
              </>
            ) : (
              <>
                <Play size={12} />
                Start Verification
              </>
            )}
          </motion.button>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={skipSubmit}
              onChange={(e) => setSkipSubmit(e.target.checked)}
              className="accent-[#7C3AED] w-3 h-3"
            />
            <span className="font-mono text-[9px] text-white/30 uppercase tracking-widest">
              Skip TX (already stored)
            </span>
          </label>
        </div>

        {/* ── Error banner ── */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-6 mb-4 flex items-start gap-2 rounded border border-red-500/30 bg-red-500/5 px-4 py-3"
            >
              <AlertCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-mono text-[10px] text-red-400 font-bold mb-1">
                  Pipeline Error
                </div>
                <div className="font-mono text-[10px] text-red-400/70 whitespace-pre-wrap">
                  {errorMsg}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Three panel grid ── */}
        <div className="px-6 pb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <FacePanel
            imageUrl={imageUrl}
            face={face}
            status={faceStatus}
            onImageSelect={handleImageSelect}
          />
          <WebIntelligencePanel data={search} status={searchStatus} />
          <BlockchainPanel
            fingerprint={fingerprint}
            blockchain={blockchain}
            verify={verify}
            fpStatus={fpStatus}
            bcStatus={bcStatus}
            verifyStatus={verifyStatus}
          />
        </div>

        {/* ── Verification result ── */}
        <div className="px-6 pb-6">
          <VerificationResult verify={verify} visible={verifyStatus === "success"} />
        </div>

        {/* ── Activity log ── */}
        <div className="px-6 pb-8">
          <ActivityLog entries={logs} />
        </div>
      </div>
    </div>
  );
}
