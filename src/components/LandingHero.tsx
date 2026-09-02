'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Cpu, Zap, Shield, Globe } from 'lucide-react';

const Scene3D = dynamic(() => import('./Scene3D'), { ssr: false });

interface LandingHeroProps {
  onStart: () => void;
}

const STATS = [
  { icon: Cpu, label: '247 Builders', sub: 'Selected' },
  { icon: Zap, label: 'AI × Crypto', sub: 'Focus' },
  { icon: Shield, label: 'Verified', sub: 'Identity' },
  { icon: Globe, label: 'Goa 2026', sub: 'Edition' },
];

export default function LandingHero({ onStart }: LandingHeroProps) {
  return (
    <>
      {/* 3D scene behind everything */}
      <Scene3D />

      {/* Cyber grid overlay */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(0,245,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,245,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '44px 44px',
        }}
      />

      {/* Ambient radial glows */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background: `
            radial-gradient(ellipse 60% 50% at 20% 60%, rgba(138,46,255,0.08) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 80% 30%, rgba(0,245,255,0.06) 0%, transparent 70%)
          `,
        }}
      />

      {/* Top nav */}
      <nav className="site-nav">
        <div className="nav-logo">
          <div className="nav-dot" />
          HH GOA
        </div>
        <span className="nav-badge" style={{ display: 'none' }}>2026</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              color: 'rgba(200,220,255,0.3)',
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            AI × CRYPTO × BUILDERS
          </span>
        </div>
      </nav>

      <section className="landing-hero" style={{ position: 'relative', zIndex: 1 }}>
        {/* Floating particles */}
        <div className="particles">
          {Array.from({ length: 28 }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${5 + (i * 3.4) % 90}%`,
                top: `${10 + (i * 7.3) % 80}%`,
                // @ts-expect-error CSS custom properties
                '--dur': `${4 + (i % 4)}s`,
                '--delay': `${(i * 0.4) % 5}s`,
                background: i % 3 === 0 ? '#8A2EFF' : i % 3 === 1 ? '#FF00AA' : '#00F5FF',
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {/* Status badge */}
          <div className="badge-pill">
            <span className="badge-dot" />
            Applications Open · 2026
          </div>

          {/* Floating card preview */}
          <div className="card-float-container">
            <div className="card-float">
              <div className="card-float-scan" />
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 7,
                  letterSpacing: 3,
                  color: 'rgba(0,245,255,0.4)',
                  textTransform: 'uppercase',
                  position: 'relative',
                  zIndex: 1,
                  marginBottom: 2,
                }}
              >
                HACKER HOUSE GOA
              </div>
              <div className="card-float-label">Builder ID</div>
              <div className="card-float-photo-placeholder">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(0,245,255,0.35)" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="card-float-line" />
              <div
                style={{
                  fontFamily: 'var(--font-orbitron), monospace',
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  color: 'rgba(240,244,255,0.7)',
                  textTransform: 'uppercase',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                YOUR NAME
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 8,
                  color: 'rgba(138,46,255,0.8)',
                  letterSpacing: 1,
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                AI BUILDER
              </div>
              <div className="card-float-chip">
                <svg width="8" height="8" viewBox="0 0 16 16" fill="#00FFAA"><circle cx="8" cy="8" r="4" /></svg>
                VERIFIED
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 7,
                  color: 'rgba(200,220,255,0.2)',
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  position: 'relative',
                  zIndex: 1,
                  marginTop: 2,
                }}
              >
                HHG-2026-XXXX
              </div>
            </div>
          </div>

          {/* Main title */}
          <h1 className="hero-title">
            HACKER HOUSE
            <br />
            <span className="gradient-text">GOA 2026</span>
          </h1>

          <p className="hero-subtitle">
            247 Builders.
            <br />
            AI × Crypto.
            <br />
            One House. Infinite Possibilities.
          </p>

          {/* CTA */}
          <motion.button
            onClick={onStart}
            className="cta-button"
            id="create-id-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="cta-text">Create My Builder ID</span>
            <span className="cta-arrow">→</span>
          </motion.button>

          {/* Tags */}
          <div className="hero-tags">
            <span className="tag">AI</span>
            <span className="tag-separator">×</span>
            <span className="tag">Crypto</span>
            <span className="tag-separator">×</span>
            <span className="tag">Web3</span>
            <span className="tag-separator">×</span>
            <span className="tag">Builders</span>
          </div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            style={{
              display: 'flex',
              gap: 20,
              marginTop: 40,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {STATS.map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  minWidth: 70,
                }}
              >
                <Icon size={16} color="var(--c-primary)" style={{ opacity: 0.6 }} />
                <span
                  style={{
                    fontFamily: 'var(--font-orbitron), monospace',
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--c-text)',
                    letterSpacing: 0.5,
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 9,
                    color: 'var(--c-muted)',
                    letterSpacing: 1.5,
                    textTransform: 'uppercase',
                  }}
                >
                  {sub}
                </span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>
    </>
  );
}
