import { NextResponse } from 'next/server';

if (!process.env.ELEVENLABS_API_KEY) {
  throw new Error('Missing ELEVENLABS_API_KEY environment variable');
}

export async function POST(request: Request) {
  if (!process.env.ELEVENLABS_API_KEY) {
    console.error('ElevenLabs API key is not configured');
    return NextResponse.json(
      { error: 'ElevenLabs API key is not configured' },
      { status: 500 }
    );
  }

  try {
    const { prompt } = await request.json();

    if (!prompt) {
      console.error('Missing prompt in request body');
      return NextResponse.json(
        { error: 'Text prompt is required' },
        { status: 400 }
      );
    }

    if (typeof prompt !== 'string') {
      console.error('Invalid prompt type:', typeof prompt);
      return NextResponse.json(
        { error: 'Text prompt must be a string' },
        { status: 400 }
      );
    }

    if (prompt.trim().length === 0) {
      console.error('Empty prompt after trimming');
      return NextResponse.json(
        { error: 'Text prompt cannot be empty' },
        { status: 400 }
      );
    }

    // Ensure the text is properly formatted for the API
    const sanitizedText = prompt.trim();
    console.log('Sending request to ElevenLabs with text:', sanitizedText);

    const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM', {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text: sanitizedText,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', response.status, errorText);
      
      // Handle rate limiting specifically
      if (response.status === 429) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again in a few moments.' },
          { status: 429 }
        );
      }
      
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.status} - ${errorText}` },
        { status: response.status }
      );
    }

    const audioBuffer = await response.arrayBuffer();
    if (!audioBuffer || audioBuffer.byteLength === 0) {
      console.error('Empty audio buffer received from ElevenLabs API');
      return NextResponse.json(
        { error: 'Empty audio response received' },
        { status: 500 }
      );
    }

    const audioBase64 = Buffer.from(audioBuffer).toString('base64');

    return new NextResponse(
      JSON.stringify({ response: audioBase64 }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('ElevenLabs API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}