'use client';

import { useState, useCallback } from 'react';
import LandingHero from '../components/LandingHero';
import PhotoUpload from '../components/PhotoUpload';
import DetailsForm from '../components/DetailsForm';
import ResultView from '../components/ResultView';
import { generateCard } from '../lib/generateCard';
import { getBuilderTitle } from '../lib/builderTitle';

type Step = 'landing' | 'form' | 'result';

export default function Home() {
  const [step, setStep] = useState<Step>('landing');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [stack, setStack] = useState('');
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStart = useCallback(() => {
    setStep('form');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!photoDataUrl || !name.trim() || !stack.trim()) return;

    setIsGenerating(true);
    try {
      const builderTitle = getBuilderTitle(stack);
      const dataUrl = await generateCard({
        name: name.trim(),
        stack: stack.trim(),
        builderTitle,
        photoDataUrl,
      });
      setCardDataUrl(dataUrl);
      setStep('result');
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      console.error('Card generation failed:', err);
      alert('Failed to generate card. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [photoDataUrl, name, stack]);

  const handleCreateAnother = useCallback(() => {
    setPhotoDataUrl(null);
    setName('');
    setStack('');
    setCardDataUrl(null);
    setStep('form');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const isFormValid = !!photoDataUrl && name.trim().length > 0 && stack.trim().length > 0;

  return (
    <main className="app-container">
      {step === 'landing' && (
        <div className="step-container" key="landing">
          <LandingHero onStart={handleStart} />
        </div>
      )}

      {step === 'form' && (
        <div className="step-container" key="form">
          <div className="form-step">
            <button className="back-btn" onClick={() => setStep('landing')}>
              ← Back
            </button>

            <div className="step-header">
              <h1 className="step-title">
                Create Your <span className="gradient-text">Builder ID</span>
              </h1>
              <p className="step-subtitle">
                Upload your photo and fill in your details
              </p>
            </div>

            <PhotoUpload
              photoPreview={photoDataUrl}
              onPhotoSelected={setPhotoDataUrl}
            />

            <DetailsForm
              name={name}
              stack={stack}
              onNameChange={setName}
              onStackChange={setStack}
            />

            <button
              className={`generate-btn ${
                isGenerating ? 'generating' : isFormValid ? 'ready' : 'disabled'
              }`}
              onClick={handleGenerate}
              disabled={!isFormValid || isGenerating}
              id="generate-btn"
            >
              {isGenerating ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <span className="spinner" style={{ width: '20px', height: '20px' }} />
                  Generating...
                </span>
              ) : (
                '⚡ Generate Builder ID'
              )}
            </button>
          </div>
        </div>
      )}

      {step === 'result' && cardDataUrl && (
        <div className="step-container" key="result">
          <ResultView
            cardDataUrl={cardDataUrl}
            userName={name}
            onCreateAnother={handleCreateAnother}
          />
        </div>
      )}
    </main>
  );
}
