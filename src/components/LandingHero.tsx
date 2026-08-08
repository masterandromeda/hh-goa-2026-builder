'use client';

interface LandingHeroProps {
  onStart: () => void;
}

export default function LandingHero({ onStart }: LandingHeroProps) {
  return (
    <section className="landing-hero">
      <div className="landing-content">
        {/* Floating particles */}
        <div className="particles">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        <div className="badge-pill">
          <span className="badge-dot" />
          HH GOA 2026
        </div>

        <h1 className="hero-title">
          Build Your
          <br />
          <span className="gradient-text">Builder ID</span>
        </h1>

        <p className="hero-subtitle">
          Create your HH Goa 2026 identity card and share it with the world.
        </p>

        <button onClick={onStart} className="cta-button" id="create-id-btn">
          <span className="cta-text">Create My ID</span>
          <span className="cta-arrow">→</span>
        </button>

        <div className="hero-tags">
          <span className="tag">AI</span>
          <span className="tag-separator">×</span>
          <span className="tag">Crypto</span>
          <span className="tag-separator">×</span>
          <span className="tag">Builders</span>
        </div>
      </div>
    </section>
  );
}
