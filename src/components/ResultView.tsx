'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { downloadCardAsPng, downloadCardHD } from '../lib/generateCard';
import {
  shareOnLinkedIn, shareOnX, shareOnTelegram,
  getLinkedInShareText, getXShareText, copyToClipboard
} from '../lib/shareUtils';

interface ResultViewProps {
  cardDataUrl: string;
  userName: string;
  userRole: string;
  onCreateAnother: () => void;
}

export default function ResultView({ cardDataUrl, userName, userRole, onCreateAnother }: ResultViewProps) {
  const [copiedLI, setCopiedLI] = useState(false);
  const [copiedX, setCopiedX] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  async function handleCopyLI() {
    await copyToClipboard(getLinkedInShareText(userName, userRole));
    setCopiedLI(true);
    setTimeout(() => setCopiedLI(false), 2500);
  }

  async function handleCopyX() {
    await copyToClipboard(getXShareText(userName, userRole));
    setCopiedX(true);
    setTimeout(() => setCopiedX(false), 2500);
  }

  return (
    <section className="result-section">
      {/* Success badge */}
      <motion.div
        className="verify-badge"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
      >
        <span className="verify-icon">✦</span>
        <span className="verify-text">Builder ID Generated</span>
        <span className="verify-icon">✦</span>
      </motion.div>

      <div className="result-header">
        <h2 className="result-title gradient-text">Your Builder ID is Ready</h2>
        <p style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
          color: 'rgba(200,220,255,0.4)',
          marginTop: 6,
          letterSpacing: 1,
          textTransform: 'uppercase',
        }}>
          Share it. Own it. Build with it.
        </p>
      </div>

      {/* Card display with tilt effect */}
      <motion.div
        ref={cardRef}
        className="card-display"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ scale: 1.01 }}
        style={{ cursor: 'pointer' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cardDataUrl} alt={`${userName} HH Goa 2026 Builder ID`} className="generated-card" id="generated-card-img" />
      </motion.div>

      {/* Downloads */}
      <div className="result-actions">
        {/* Download row */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => downloadCardAsPng(cardDataUrl, userName)}
            className="action-btn primary"
            id="download-btn"
            style={{ flex: 1 }}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 3V13M6 10l4 4 4-4M3 15v1a1 1 0 001 1h12a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download PNG
          </button>
          <button
            onClick={() => downloadCardHD(cardDataUrl, userName)}
            className="action-btn primary-alt"
            id="download-hd-btn"
            style={{ flex: 1 }}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 3V13M6 10l4 4 4-4M3 15v1a1 1 0 001 1h12a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download HD
          </button>
        </div>

        {/* Share divider */}
        <div className="share-divider" style={{ margin: '4px 0' }}>
          <span>Share Your Identity</span>
        </div>

        {/* Share buttons */}
        <button
          onClick={() => shareOnLinkedIn(userName, userRole)}
          className="action-btn secondary"
          id="share-linkedin-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          Share on LinkedIn
        </button>

        <button
          onClick={() => shareOnX(userName, userRole)}
          className="action-btn accent"
          id="share-x-btn"
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
            <path d="M15.27 1.61h2.97l-6.49 7.41 7.63 10.09h-5.98l-4.68-6.12-5.35 6.12H.4l6.94-7.93L.12 1.61h6.13l4.23 5.59 4.79-5.59Zm-1.04 15.7h1.64L5.88 3.29H4.12l10.11 14.02Z" />
          </svg>
          Share on X (Twitter)
        </button>

        <button
          onClick={() => shareOnTelegram(userName, userRole)}
          className="action-btn secondary"
          id="share-telegram-btn"
          style={{ background: 'rgba(0,136,204,0.08)', borderColor: 'rgba(0,136,204,0.4)', color: '#60CDFF' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.96 6.504-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
          Share on Telegram
        </button>

        {/* Caption generator */}
        <button
          onClick={() => setShowCaptions(!showCaptions)}
          className="action-btn ghost"
        >
          {showCaptions ? '↑ Hide' : '↓ Generate'} Social Captions
        </button>

        <AnimatePresence>
          {showCaptions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
            >
              {/* LinkedIn caption */}
              <div className="caption-box" style={{ marginBottom: 10 }}>
                <div className="caption-label">
                  LinkedIn Caption
                  <button className="caption-copy-btn" onClick={handleCopyLI}>
                    {copiedLI ? '✓ Copied!' : 'Copy'}
                  </button>
                </div>
                <div className="caption-text">{getLinkedInShareText(userName, userRole)}</div>
              </div>

              {/* X caption */}
              <div className="caption-box">
                <div className="caption-label">
                  X / Twitter Caption
                  <button className="caption-copy-btn" onClick={handleCopyX}>
                    {copiedX ? '✓ Copied!' : 'Copy'}
                  </button>
                </div>
                <div className="caption-text">{getXShareText(userName, userRole)}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create another */}
        <button onClick={onCreateAnother} className="action-btn ghost" id="create-another-btn">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M3 10C3 6.134 6.134 3 10 3s7 3.134 7 7-3.134 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M3 7v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Create Another ID
        </button>
      </div>
    </section>
  );
}
