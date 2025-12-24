import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text, model, apiKey, apiSecret } = await request.json();

    console.log('TTS API called with:', {
      model,
      textLength: text?.length,
      hasApiKey: !!apiKey,
      hasApiSecret: !!apiSecret,
    });

    if (!text || !model || !apiKey) {
      return NextResponse.json(
        { error: 'Missing required fields: text, model, or apiKey' },
        { status: 400 }
      );
    }

    let audioData: ArrayBuffer;
    let contentType: string;

    switch (model) {
      case 'tts-1':
      case 'tts-1-hd': {
        // OpenAI TTS API
        console.log('Generating speech with OpenAI TTS:', model);
        const response = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: model,
            input: text,
            voice: 'alloy', // Default voice, could be made configurable
          }),
        });

        if (!response.ok) {
          const error = await response.text();
          console.error('OpenAI TTS error:', error);
          throw new Error(`OpenAI TTS API error: ${response.status} ${error}`);
        }

        audioData = await response.arrayBuffer();
        contentType = 'audio/mpeg';
        console.log('OpenAI TTS generation successful');
        break;
      }

      case 'eleven-labs': {
        // Eleven Labs TTS API
        console.log('Generating speech with Eleven Labs');
        const voiceId = apiSecret || '21m00Tcm4TlvDq8ikWAM'; // Default voice, or use apiSecret as voiceId
        const response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
          {
            method: 'POST',
            headers: {
              'Accept': 'audio/mpeg',
              'Content-Type': 'application/json',
              'xi-api-key': apiKey,
            },
            body: JSON.stringify({
              text: text,
              model_id: 'eleven_turbo_v2_5', // Updated to newer model compatible with free tier
              voice_settings: {
                stability: 0.5,
                similarity_boost: 0.5,
              },
            }),
          }
        );

        if (!response.ok) {
          const error = await response.text();
          console.error('Eleven Labs TTS error:', error);
          throw new Error(`Eleven Labs API error: ${response.status} ${error}`);
        }

        audioData = await response.arrayBuffer();
        contentType = 'audio/mpeg';
        console.log('Eleven Labs TTS generation successful');
        break;
      }

      case 'google-tts': {
        // Google Cloud TTS API
        console.log('Generating speech with Google TTS');
        const response = await fetch(
          `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              input: { text: text },
              voice: {
                languageCode: 'en-US',
                name: 'en-US-Standard-D',
                ssmlGender: 'NEUTRAL',
              },
              audioConfig: {
                audioEncoding: 'MP3',
              },
            }),
          }
        );

        if (!response.ok) {
          const error = await response.text();
          console.error('Google TTS error:', error);
          throw new Error(`Google TTS API error: ${response.status} ${error}`);
        }

        const result = await response.json();
        audioData = Buffer.from(result.audioContent, 'base64');
        contentType = 'audio/mp3';
        console.log('Google TTS generation successful');
        break;
      }

      case 'azure-tts': {
        // Azure TTS API
        console.log('Generating speech with Azure TTS');
        const region = apiSecret || 'eastus'; // Use apiSecret as region, or default
        const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
        
        const ssml = `
          <speak version='1.0' xml:lang='en-US'>
            <voice xml:lang='en-US' xml:gender='Female' name='en-US-JennyNeural'>
              ${text}
            </voice>
          </speak>
        `;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': apiKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
          },
          body: ssml,
        });

        if (!response.ok) {
          const error = await response.text();
          console.error('Azure TTS error:', error);
          throw new Error(`Azure TTS API error: ${response.status} ${error}`);
        }

        audioData = await response.arrayBuffer();
        contentType = 'audio/mpeg';
        console.log('Azure TTS generation successful');
        break;
      }

      default:
        throw new Error(`Unsupported model: ${model}`);
    }

    // Convert ArrayBuffer to base64 for client
    const base64Audio = Buffer.from(audioData).toString('base64');
    const dataUrl = `data:${contentType};base64,${base64Audio}`;

    return NextResponse.json({
      audioUrl: dataUrl,
      contentType,
    });
  } catch (error: any) {
    console.error('TTS generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate speech' },
      { status: 500 }
    );
  }
}

