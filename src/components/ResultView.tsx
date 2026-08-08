'use client';

import { downloadCardAsPng } from '../lib/generateCard';
import { shareOnX } from '../lib/shareUtils';

interface ResultViewProps {
  cardDataUrl: string;
  userName: string;
  onCreateAnother: () => void;
}

export default function ResultView({ cardDataUrl, userName, onCreateAnother }: ResultViewProps) {
  return (
    <section className="result-section">
      <div className="result-header">
        <div className="badge-pill">
          <span className="badge-dot success" />
          CARD GENERATED
        </div>
        <h2 className="result-title">Your Builder ID is Ready</h2>
      </div>

      <div className="card-display">
        <img src={cardDataUrl} alt="Your HH Goa 2026 Builder ID" className="generated-card" id="generated-card-img" />
      </div>

      <div className="result-actions">
        <button
          onClick={() => downloadCardAsPng(cardDataUrl, userName)}
          className="action-btn primary"
          id="download-btn"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 3V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M6 10L10 14L14 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 15V16C3 16.5523 3.44772 17 4 17H16C16.5523 17 17 16.5523 17 16V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Download PNG
        </button>

        <button
          onClick={shareOnX}
          className="action-btn secondary"
          id="share-x-btn"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.27 1.61h2.97l-6.49 7.41 7.63 10.09h-5.98l-4.68-6.12-5.35 6.12H.4l6.94-7.93L.12 1.61h6.13l4.23 5.59 4.79-5.59Zm-1.04 15.7h1.64L5.88 3.29H4.12l10.11 14.02Z" transform="scale(0.85) translate(1.5, 1.5)" />
          </svg>
          Share on X
        </button>

        <button
          onClick={onCreateAnother}
          className="action-btn ghost"
          id="create-another-btn"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10C17 13.866 13.866 17 10 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M3 7L3 10L6 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Create Another
        </button>
      </div>
    </section>
  );
}
