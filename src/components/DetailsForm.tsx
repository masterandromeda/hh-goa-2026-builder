'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getBuilderTitle } from '../lib/builderTitle';

const ROLES = [
  'AI Engineer',
  'Blockchain Developer',
  'Smart Contract Dev',
  'Full Stack Builder',
  'Cybersecurity Expert',
  'DeFi Architect',
  'ML Engineer',
  'Web3 Developer',
  'Product Builder',
  'Protocol Engineer',
  'ZK Researcher',
  'Infrastructure Dev',
  'Data Scientist',
  'Growth Hacker',
  'DevRel',
];

const SKILLS_LIST = [
  'AI', 'Machine Learning', 'Deep Learning', 'LLMs', 'RAG',
  'Blockchain', 'Solidity', 'Rust', 'Web3', 'DeFi',
  'NFTs', 'Smart Contracts', 'ZK Proofs', 'L2 / Rollups',
  'Cybersecurity', 'Pen Testing', 'OSINT',
  'React', 'Next.js', 'TypeScript', 'Go', 'Python',
  'DevOps', 'Cloud', 'Infra', 'Open Source',
];

export interface FormData {
  name: string;
  role: string;
  teamName: string;
  skills: string[];
}

interface DetailsFormProps extends FormData {
  onNameChange: (v: string) => void;
  onRoleChange: (v: string) => void;
  onTeamNameChange: (v: string) => void;
  onSkillsChange: (v: string[]) => void;
}

export default function DetailsForm({
  name,
  role,
  teamName,
  skills,
  onNameChange,
  onRoleChange,
  onTeamNameChange,
  onSkillsChange,
}: DetailsFormProps) {
  const [builderTitle, setBuilderTitle] = useState('THE FUTURE BUILDER');

  useEffect(() => {
    setBuilderTitle(getBuilderTitle(role || skills.join(', ')));
  }, [role, skills]);

  function toggleSkill(s: string) {
    onSkillsChange(
      skills.includes(s) ? skills.filter((x) => x !== s) : [...skills, s]
    );
  }

  return (
    <motion.div
      className="details-form-section"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="section-label">// BUILDER IDENTITY DATA</h2>

      {/* Name */}
      <div className="form-group">
        <label htmlFor="name-input" className="form-label">Full Name *</label>
        <input
          id="name-input"
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="ROHIT DUBEY"
          className="form-input"
          maxLength={30}
          autoComplete="off"
          spellCheck={false}
          style={{ fontWeight: 700, letterSpacing: 1 }}
        />
      </div>

      {/* Role */}
      <div className="form-group">
        <label htmlFor="role-input" className="form-label">Role / Specialization *</label>
        <input
          id="role-input"
          type="text"
          value={role}
          onChange={(e) => onRoleChange(e.target.value)}
          placeholder="e.g. AI Engineer, Blockchain Developer"
          className="form-input"
          maxLength={40}
          autoComplete="off"
          list="roles-list"
        />
        <datalist id="roles-list">
          {ROLES.map((r) => <option key={r} value={r} />)}
        </datalist>
      </div>

      {/* Team Name */}
      <div className="form-group">
        <label htmlFor="team-input" className="form-label">Team Name (optional)</label>
        <input
          id="team-input"
          type="text"
          value={teamName}
          onChange={(e) => onTeamNameChange(e.target.value)}
          placeholder="e.g. Team Sentinel, Solo Builder"
          className="form-input"
          maxLength={35}
          autoComplete="off"
        />
      </div>

      {/* Skills */}
      <div className="form-group">
        <label className="form-label">
          Skills
          <span style={{ color: 'rgba(200,220,255,0.25)', marginLeft: 6, fontFamily: "'JetBrains Mono', monospace", fontSize: 9 }}>
            ({skills.length} selected)
          </span>
        </label>
        <div className="skills-grid">
          {SKILLS_LIST.map((s) => (
            <button
              key={s}
              type="button"
              className={`skill-chip ${skills.includes(s) ? 'selected' : ''}`}
              onClick={() => toggleSkill(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Builder title preview */}
      {(role || skills.length > 0) && (
        <div className="builder-title-preview">
          <div>
            <span className="title-label">Builder Title</span>
            <span className="title-value">{builderTitle}</span>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-accent)" strokeWidth="1.5" strokeLinecap="round">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}
