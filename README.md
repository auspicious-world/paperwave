# Paperwave

AI-powered greeting card generator. Upload a photo, write a short personal note, pick an occasion, and Paperwave uses Claude to craft a beautiful card message — then lets you download the finished card as a PDF.

## Features

- Upload a photo via Uploadthing (drag-and-drop or click to browse)
- Pick an occasion: Birthday, Thank You, Congratulations, or Just Because
- AI-generated card message via Claude (`claude-sonnet-4-20250514`)
- Live card preview with occasion-themed colors
- Download the card as a PDF (A5 format)

## Setup

### 1. Get API keys

**Uploadthing** (for image uploads):
1. Go to [uploadthing.com](https://uploadthing.com) and create an account
2. Create a new app
3. Copy your **Token** from the API Keys page

**Anthropic** (for card text generation):
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key under API Keys

### 2. Configure environment variables

Copy `.env.local` and fill in your keys:

```
UPLOADTHING_TOKEN=your_token_here
ANTHROPIC_API_KEY=sk-ant-...
```

> Note: Uploadthing v7+ uses a single `UPLOADTHING_TOKEN` instead of separate `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID`.

### 3. Install dependencies

```bash
npm install
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** for styling
- **Uploadthing** (`uploadthing`, `@uploadthing/react`) for image uploads
- **Anthropic SDK** for AI card text generation
- **html2canvas** + **jsPDF** for PDF export
