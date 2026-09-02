// src/lib/verify/types.ts
// Shared types for the Sentinel Verify pipeline

export type PipelineStage =
  | "idle"
  | "face_detect"
  | "face_encode"
  | "web_search"
  | "content_found"
  | "fingerprint"
  | "blockchain"
  | "verify"
  | "done"
  | "error";

export type StageStatus = "idle" | "processing" | "success" | "error";

export interface StageState {
  status: StageStatus;
  detail?: string;
}

export interface FaceData {
  detected: boolean;
  faceCount: number;
  confidence: number;
  bbox: [number, number, number, number];
  embeddingPreview: string;
}

export interface SearchData {
  url: string;
  title: string;
  snippet: string;
  imageUrl?: string;
  source: string;
}

export interface FingerprintData {
  sha256: string;
  method: string;
  contentLength: number;
  sourceUrl: string;
}

export interface BlockchainData {
  txHash: string;
  blockNumber: number;
  gasUsed: number;
  network: string;
  contractAddress: string;
}

export interface VerifyData {
  localHash: string;
  onchainHash: string | null;
  onChainTimestamp: number;
  submitter: string;
  verified: boolean;
  error?: string;
}

export interface PipelineResult {
  stage: PipelineStage;
  error?: string;
  face?: FaceData;
  search?: SearchData;
  fingerprint?: FingerprintData;
  blockchain?: BlockchainData;
  verify?: VerifyData;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "error" | "warn";
}
