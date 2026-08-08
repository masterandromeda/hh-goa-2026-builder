'use client';

import { useEffect, useState } from 'react';
import { getBuilderTitle } from '../lib/builderTitle';

interface DetailsFormProps {
  name: string;
  stack: string;
  onNameChange: (name: string) => void;
  onStackChange: (stack: string) => void;
}

export default function DetailsForm({
  name,
  stack,
  onNameChange,
  onStackChange,
}: DetailsFormProps) {
  const [builderTitle, setBuilderTitle] = useState('THE FUTURE BUILDER');

  useEffect(() => {
    setBuilderTitle(getBuilderTitle(stack));
  }, [stack]);

  return (
    <div className="details-form-section">
      <h2 className="section-label">YOUR DETAILS</h2>

      <div className="form-group">
        <label htmlFor="name-input" className="form-label">Name</label>
        <input
          id="name-input"
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Enter your name"
          className="form-input"
          maxLength={30}
          autoComplete="off"
        />
      </div>

      <div className="form-group">
        <label htmlFor="stack-input" className="form-label">Stack / Role</label>
        <input
          id="stack-input"
          type="text"
          value={stack}
          onChange={(e) => onStackChange(e.target.value)}
          placeholder="e.g., AI Engineer, Blockchain Developer"
          className="form-input"
          maxLength={40}
          autoComplete="off"
        />
      </div>

      {stack && (
        <div className="builder-title-preview">
          <span className="title-label">Your Builder Title</span>
          <span className="title-value">{builderTitle}</span>
        </div>
      )}
    </div>
  );
}
