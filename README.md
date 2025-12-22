# Text to Speech Web Interface

A modern web interface for text-to-speech conversion built with Next.js and shadcn/ui components.

## Features

- **Text Input**: Large textarea for entering text to convert
- **Model Selection**: Dropdown to choose from various TTS models
- **Credentials Input**: Secure input fields for API key and secret
- **Modern UI**: Built with shadcn/ui components for a beautiful interface

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

- `app/page.tsx` - Main text-to-speech interface
- `components/ui/` - shadcn/ui components (button, input, textarea, select, card, label)
- `lib/utils.ts` - Utility functions

## Next Steps

The interface is ready to use. You'll need to:

1. Implement the actual TTS API integration in the `handleGenerate` function in `app/page.tsx`
2. Connect to your preferred TTS service (OpenAI, Eleven Labs, Google, Azure, etc.)
3. Handle the audio response and display it in the audio player

## Available Models

The interface includes placeholder models:
- TTS-1 (Standard)
- TTS-1-HD (High Quality)
- Eleven Labs
- Google TTS
- Azure TTS

You can modify the `models` array in `app/page.tsx` to match your actual TTS providers.

