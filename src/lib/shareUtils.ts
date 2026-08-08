const SHARE_TEXT = 'Just created my HH Goa 2026 Builder ID. See you in Goa! 🌴⚡ #FrameInGoa';

export function getXShareUrl(): string {
  const encodedText = encodeURIComponent(SHARE_TEXT);
  return `https://x.com/intent/tweet?text=${encodedText}`;
}

export function shareOnX(): void {
  window.open(getXShareUrl(), '_blank', 'noopener,noreferrer');
}
