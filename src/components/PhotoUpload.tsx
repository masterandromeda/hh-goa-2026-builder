'use client';

import { useCallback, useRef, useState } from 'react';

interface PhotoUploadProps {
  photoPreview: string | null;
  onPhotoSelected: (dataUrl: string) => void;
}

export default function PhotoUpload({ photoPreview, onPhotoSelected }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file) return;
      setIsProcessing(true);
      try {
        const { processImage } = await import('../lib/imageUtils');
        const dataUrl = await processImage(file);
        onPhotoSelected(dataUrl);
      } catch (err) {
        console.error('Failed to process image:', err);
        alert('Failed to process image. Please try another photo.');
      } finally {
        setIsProcessing(false);
      }
    },
    [onPhotoSelected]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  return (
    <div className="photo-upload-section">
      <h2 className="section-label">YOUR PHOTO</h2>
      <div
        className={`upload-zone ${isDragging ? 'dragging' : ''} ${photoPreview ? 'has-photo' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        id="photo-upload-zone"
      >
        {isProcessing ? (
          <div className="upload-processing">
            <div className="spinner" />
            <span>Processing...</span>
          </div>
        ) : photoPreview ? (
          <div className="photo-preview-container">
            <img src={photoPreview} alt="Preview" className="photo-preview" />
            <div className="photo-overlay">
              <span>Tap to change</span>
            </div>
          </div>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 8L24 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M16 16L24 8L32 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 32L8 36C8 38.2091 9.79086 40 12 40L36 40C38.2091 40 40 38.2091 40 36L40 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <span className="upload-text">Upload your photo</span>
            <span className="upload-hint">JPG, PNG, or HEIC • Tap or drag</span>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif"
          onChange={handleInputChange}
          className="file-input"
          id="photo-file-input"
        />
      </div>
    </div>
  );
}
