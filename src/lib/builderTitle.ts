const TITLE_MAP: Record<string, string> = {
  'ai + cybersecurity': 'THE SECURITY SENTINEL',
  'ai + security': 'THE SECURITY SENTINEL',
  'ai cybersecurity': 'THE SECURITY SENTINEL',
  'blockchain': 'THE CHAIN ARCHITECT',
  'web3': 'THE CHAIN ARCHITECT',
  'solidity': 'THE CHAIN ARCHITECT',
  'smart contracts': 'THE CHAIN ARCHITECT',
  'defi': 'THE CHAIN ARCHITECT',
  'crypto': 'THE CHAIN ARCHITECT',
  'ai': 'THE INTELLIGENCE ARCHITECT',
  'ai engineer': 'THE INTELLIGENCE ARCHITECT',
  'machine learning': 'THE INTELLIGENCE ARCHITECT',
  'ml': 'THE INTELLIGENCE ARCHITECT',
  'ml engineer': 'THE INTELLIGENCE ARCHITECT',
  'deep learning': 'THE INTELLIGENCE ARCHITECT',
  'llm': 'THE INTELLIGENCE ARCHITECT',
  'gen ai': 'THE INTELLIGENCE ARCHITECT',
  'data': 'THE INTELLIGENCE ARCHITECT',
  'data science': 'THE INTELLIGENCE ARCHITECT',
  'data scientist': 'THE INTELLIGENCE ARCHITECT',
  'data engineer': 'THE INTELLIGENCE ARCHITECT',
  'frontend': 'THE EXPERIENCE CRAFTER',
  'frontend developer': 'THE EXPERIENCE CRAFTER',
  'front end': 'THE EXPERIENCE CRAFTER',
  'react': 'THE EXPERIENCE CRAFTER',
  'ui': 'THE EXPERIENCE CRAFTER',
  'ux': 'THE EXPERIENCE CRAFTER',
  'ui/ux': 'THE EXPERIENCE CRAFTER',
  'designer': 'THE EXPERIENCE CRAFTER',
  'design': 'THE EXPERIENCE CRAFTER',
  'backend': 'THE CODE SMITH',
  'backend developer': 'THE CODE SMITH',
  'back end': 'THE CODE SMITH',
  'devops': 'THE INFRA ENGINEER',
  'infrastructure': 'THE INFRA ENGINEER',
  'cloud': 'THE INFRA ENGINEER',
  'sre': 'THE INFRA ENGINEER',
  'aws': 'THE INFRA ENGINEER',
  'security': 'THE SECURITY SENTINEL',
  'cybersecurity': 'THE SECURITY SENTINEL',
  'cyber security': 'THE SECURITY SENTINEL',
  'infosec': 'THE SECURITY SENTINEL',
  'pentester': 'THE SECURITY SENTINEL',
  'full stack': 'THE CODE SMITH',
  'fullstack': 'THE CODE SMITH',
  'full-stack': 'THE CODE SMITH',
  'developer': 'THE CODE SMITH',
  'problem solver': 'THE FUTURE BUILDER',
};

const DEFAULT_TITLE = 'THE FUTURE BUILDER';

export function getBuilderTitle(stack: string): string {
  if (!stack || !stack.trim()) return DEFAULT_TITLE;
  
  const normalized = stack.toLowerCase().trim();
  
  if (TITLE_MAP[normalized]) return TITLE_MAP[normalized];
  
  const sortedKeys = Object.keys(TITLE_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (normalized.includes(key)) return TITLE_MAP[key];
  }
  
  for (const key of sortedKeys) {
    if (key.includes(normalized)) return TITLE_MAP[key];
  }
  
  return DEFAULT_TITLE;
}
