# SENTINEL VERIFY
### HH GOA 2026 — Task 3: Face Identification & Blockchain Verification

> A cybersecurity-grade prototype that detects a face in an image, performs a genuine runtime reverse-image search to find matching public content, fingerprints that content with SHA-256, records the fingerprint on the Polygon Amoy blockchain, and cryptographically verifies the on-chain record.

---

## What It Does

| Step | What happens |
|------|-------------|
| **1. Face Scan** | InsightFace detects and encodes the face into a 512-dim embedding |
| **2. Web Search** | SerpAPI performs a genuine runtime Google Reverse Image Search |
| **3. Match Found** | The top public matching result is extracted (URL, title, image) |
| **4. SHA-256 Fingerprint** | Raw image bytes (or canonicalized metadata) are hashed |
| **5. Blockchain Record** | The hash is submitted to ContentVerifier.sol on Polygon Amoy |
| **6. Verification** | The hash is re-fetched from the chain and compared locally |

---

## Architecture

```
Face Image
    ↓
Face Detection (InsightFace / buffalo_sc)
    ↓
Face Encoding (512-dim embedding)
    ↓
Genuine Runtime Web Search (SerpAPI Google Reverse Image)
    ↓
Matching Public Content (URL + title + image URL)
    ↓
SHA-256 Fingerprint (image bytes or canonicalized metadata)
    ↓
ContentVerifier.sol → Polygon Amoy Testnet
    ↓
On-chain Verification (hash comparison)
    ↓
✓ VERIFIED
```

```
FRONTEND (Next.js / React / Framer Motion)
         │
         ↓  SSE stream
BACKEND  (FastAPI / Python)
         │
    ┌────┼────────────┐
    ↓    ↓            ↓
  InsightFace  SerpAPI  web3.py
    (face)    (search)  (blockchain)
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Face AI | InsightFace + ONNX Runtime | Face detection + 512-dim embedding |
| Web Search | SerpAPI (Google Reverse Image) | Runtime, non-hardcoded web search |
| Hashing | Python `hashlib` SHA-256 | Deterministic content fingerprinting |
| Smart Contract | Solidity 0.8.20 | On-chain fingerprint registry |
| Blockchain | web3.py + Polygon Amoy | Testnet submission + verification |
| Backend API | FastAPI + Server-Sent Events | Real-time streaming pipeline |
| Frontend | Next.js 16 + TypeScript + Tailwind CSS | Cybersecurity SOC dashboard |
| Animations | Framer Motion | Subtle pipeline transitions |
| Icons | Lucide React | Clean UI icons |

---

## Project Structure

```
HHGOA-Task3/
│
├── main.py              ← CLI entry point
├── backend.py           ← FastAPI backend (for frontend)
├── requirements.txt
├── README.md
├── .env.example
│
├── face/
│   └── face_engine.py   ← InsightFace detection + encoding
│
├── search/
│   └── web_search.py    ← SerpAPI reverse image + text search
│
├── blockchain/
│   ├── contract.py      ← ABI + Web3 helpers
│   └── verifier.py      ← Submit + verify fingerprint
│
├── utils/
│   └── hashing.py       ← SHA-256 fingerprinting
│
├── contracts/
│   └── ContentVerifier.sol
│
├── data/                ← Temporary uploads (gitignored)
└── tests/
    └── test_hashing.py
```

---

## Installation (Windows)

```powershell
# 1. Clone / enter the project
cd HHGOA-Task3

# 2. Create virtual environment
python -m venv venv
venv\Scripts\activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Copy environment file
copy .env.example .env
# Edit .env with your keys (see below)
```

---

## Environment Variables

Edit `.env` (never commit this file):

```env
# SerpAPI — https://serpapi.com/ (free tier: 100 searches/month)
SERPAPI_KEY=your_key_here

# Polygon Amoy testnet RPC
RPC_URL=https://rpc-amoy.polygon.technology

# Your wallet private key (testnet only — never use a mainnet key)
PRIVATE_KEY=your_private_key_here

# Deployed ContentVerifier contract address
CONTRACT_ADDRESS=0xYourContractAddress

# Chain ID (Polygon Amoy = 80002)
CHAIN_ID=80002
```

---

## Blockchain Setup

### 1. Testnet used

**Polygon Amoy** — the official Polygon PoS testnet since Q2 2024 (Mumbai was deprecated).

### 2. Wallet setup

1. Install [MetaMask](https://metamask.io/)
2. Add Polygon Amoy network:
   - **RPC:** `https://rpc-amoy.polygon.technology`
   - **Chain ID:** `80002`
   - **Currency:** `MATIC`
   - **Explorer:** `https://amoy.polygonscan.com`

### 3. Get testnet MATIC

Visit the [Polygon Faucet](https://faucet.polygon.technology/) and request Amoy MATIC.

### 4. Deploy ContentVerifier.sol

Option A — [Remix IDE](https://remix.ethereum.org/) (easiest for demo):

1. Open Remix → paste `contracts/ContentVerifier.sol`
2. Compile with Solidity 0.8.20
3. Deploy to **Injected Provider (MetaMask)** → select Amoy
4. Copy the deployed contract address → paste into `.env`

Option B — Hardhat/Foundry: standard deployment workflow.

### 5. RPC configuration

Free public RPC: `https://rpc-amoy.polygon.technology`

For higher reliability: [Alchemy](https://www.alchemy.com/) or [Infura](https://www.infura.io/) Amoy endpoint.

---

## Running

### CLI (Python only)

```bash
# Activate venv first
venv\Scripts\activate

python main.py --image path/to/face.jpg
```

With skip-submit (if fingerprint is already stored):

```bash
python main.py --image path/to/face.jpg --skip-submit
```

### Full Stack (Frontend + Backend)

Terminal 1 — Python backend:

```bash
cd HHGOA-Task3
venv\Scripts\activate
python backend.py
# → http://localhost:8000
```

Terminal 2 — Next.js frontend (from repo root):

```bash
npm run dev
# → http://localhost:3000/verify
```

Open `http://localhost:3000/verify` in your browser.

---

## Demo Flow (Screen Recording)

1. Open `http://localhost:3000/verify`
2. Click **Select Image** → choose a test face image
3. Click **Start Verification**
4. Watch the pipeline animate through all 6 stages
5. The Activity Log shows real-time events
6. The Verification Result shows the final ✓ VERIFIED card

---

## Limitations

| Area | Limitation |
|------|-----------|
| Reverse Image Search | SerpAPI free tier: 100 searches/month. Results depend on Google's index. |
| Social Media | Instagram, Facebook, TikTok require login. We do NOT bypass this. |
| Face Recognition | Works best with clear, front-facing photos. Low-res or occluded faces may fail. |
| InsightFace models | First run downloads ~150MB model (buffalo_sc). Requires internet. |
| Blockchain | Polygon Amoy is a testnet. Never use mainnet keys. |
| AlreadyRecorded | Same content submitted twice triggers a contract revert — use `--skip-submit`. |

---

## Ethical & Privacy Notice

This prototype must only be demonstrated using:
- Your own photos
- Images you have explicit consent to use
- Publicly available test images (e.g., Creative Commons)

**This tool must NOT be used for:**
- Identifying private individuals without consent
- Stalking or harassment
- Surveillance
- Bypassing privacy controls
- Any purpose that violates GDPR, CCPA, or local privacy law

The face embedding is used only as a search query hint. No biometric database is maintained. No personal data is stored by this application.

---

## Tests

```bash
# From HHGOA-Task3 directory with venv active
pytest tests/ -v
```

The unit tests cover SHA-256 determinism and the metadata canonicalization logic. All tests use mock data — no network calls.

---

*Built for HH GOA 2026 · Task 3 · SENTINEL VERIFY*
