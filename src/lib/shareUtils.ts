// src/lib/shareUtils.ts

export function getLinkedInShareText(name: string, role: string): string {
  return `🚀 Excited to announce — I've been selected as a verified Builder for Hacker House Goa 2026!

Building at the intersection of AI, Blockchain & Web3.

Role: ${role || 'Builder'}
Event: Hacker House Goa 2026
Status: ✅ VERIFIED BUILDER

247 builders. One house. Infinite possibilities.

#HHGoa2026 #AI #Web3 #Blockchain #Crypto #Builders #HackerHouse #AIxCrypto`;
}

export function getXShareText(name: string, role: string): string {
  return `Just got my @HHGoa2026 Verified Builder ID 🔥

${role || 'Building'} at the intersection of AI × Crypto × Web3

247 builders. 1 house. ∞ possibilities.

#HHGoa2026 #AI #Web3 #Builders`;
}

export function shareOnLinkedIn(name: string, role: string): void {
  const text = encodeURIComponent(getLinkedInShareText(name, role));
  window.open(`https://www.linkedin.com/sharing/share-offsite/?text=${text}`, '_blank', 'noopener,noreferrer');
}

export function shareOnX(name: string, role: string): void {
  const text = encodeURIComponent(getXShareText(name, role));
  window.open(`https://x.com/intent/tweet?text=${text}`, '_blank', 'noopener,noreferrer');
}

export function shareOnTelegram(name: string, role: string): void {
  const text = encodeURIComponent(getXShareText(name, role));
  window.open(`https://t.me/share/url?text=${text}`, '_blank', 'noopener,noreferrer');
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
