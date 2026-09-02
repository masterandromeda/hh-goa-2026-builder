// src/lib/builderID.ts
// Generates a deterministic Builder ID from the builder's name

export function generateBuilderID(name: string): string {
  const cleaned = name.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Simple hash-like number from string
  let h = 0;
  for (let i = 0; i < cleaned.length; i++) {
    h = ((h << 5) - h) + cleaned.charCodeAt(i);
    h |= 0;
  }
  const num = (Math.abs(h) % 9000) + 1000;
  return `HHG-2026-${String(num).padStart(4, '0')}`;
}
