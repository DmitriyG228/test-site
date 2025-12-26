import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const model = searchParams.get('model');

  // Map models to their corresponding env variable names
  const envKeyMap: Record<string, string> = {
    'tts-1': 'OPENAI_API_KEY',
    'tts-1-hd': 'OPENAI_API_KEY',
    'eleven-labs': 'ELEVEN_LABS_API_KEY',
    'google-tts': 'GOOGLE_TTS_API_KEY',
    'azure-tts': 'AZURE_TTS_API_KEY',
  };

  if (!model || !envKeyMap[model]) {
    return NextResponse.json({ apiKey: null });
  }

  const envKey = envKeyMap[model];
  const apiKey = process.env[envKey] || null;

  return NextResponse.json({ apiKey });
}

