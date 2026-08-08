# HH Goa 2026 Builder ID Generator

A mobile-first web app that lets you create a stunning **Hacker House Goa 2026** branded digital Builder ID Card. Upload your photo, enter your name and stack/role, and instantly generate a professional identity graphic you can download as PNG and share on X.

![HH Goa 2026](https://img.shields.io/badge/Hacker_House-Goa_2026-00f5d4?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTMgMkw0LjA5IDE0SDExTDEwIDIyTDE4LjkxIDEwSDEyTDEzIDJaIiBmaWxsPSIjMDBmNWQ0Ii8+PC9zdmc+&labelColor=07060b)

## Features

- **Photo Upload** — Supports JPG, PNG, and HEIC formats. Auto-resizes and smart-crops photos to fit the card perfectly
- **Builder Title Generator** — Automatically generates a fun builder title based on your stack/role (e.g., "THE AGENT BUILDER" for AI, "THE CHAIN ARCHITECT" for Blockchain)
- **Canvas Card Generation** — Creates a polished 1080×1350px identity card using HTML Canvas with:
  - Dark gradient background with noise texture
  - Circular photo with gradient glow ring
  - Hacker House Goa 2026 branding
  - Strong visual hierarchy and professional typography
  - Goa-inspired decorative elements
  - AI × Crypto builder aesthetic
- **PNG Download** — Export the card as a real PNG file
- **X (Twitter) Share** — One-tap sharing with pre-filled caption and hashtag
- **Mobile-First** — Fully responsive, touch-friendly interface
- **Instant** — All processing happens client-side, no server uploads

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Next.js 15](https://nextjs.org/) | React framework (App Router) |
| [React 19](https://react.dev/) | UI library |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first CSS |
| HTML Canvas | Card image generation |
| [heic2any](https://github.com/nicolo-ribaudo/heic2any) | HEIC photo conversion |

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata
│   ├── page.tsx            # Main single-page app with step flow
│   └── globals.css         # Global styles & design system
├── components/
│   ├── LandingHero.tsx     # Landing page with CTA
│   ├── PhotoUpload.tsx     # Drag-drop & file picker with preview
│   ├── DetailsForm.tsx     # Name & Stack/Role inputs
│   └── ResultView.tsx      # Generated card display & actions
└── lib/
    ├── generateCard.ts     # Canvas rendering (card design)
    ├── builderTitle.ts     # Stack → builder title mapping
    ├── imageUtils.ts       # Client-side image processing
    └── shareUtils.ts       # X share URL builder
```

## Run Locally

```bash
# Clone the repo
git clone <repo-url>
cd hh-goa-2026

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy to Vercel

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and click **"New Project"**
3. Import your GitHub repo
4. Vercel auto-detects Next.js — click **"Deploy"**
5. Your app is live! 🚀

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## User Flow

1. **Landing** — Hero page with "Create My ID" button
2. **Upload + Details** — Upload photo → Enter name + stack/role → See auto-generated builder title
3. **Generate** — Click "Generate Builder ID" → Canvas renders the card
4. **Result** — View card → Download PNG / Share on X / Create Another

## License

MIT
