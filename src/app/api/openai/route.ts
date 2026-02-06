import { NextResponse } from 'next/server';
import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OpenAI API key is not configured' },
      { status: 500 }
    );
  }

  try {
    const { prompt, type, image } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    let response;

    switch (type) {
      case 'explanation':
        response = await openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful educational assistant that explains concepts clearly and concisely. Format your responses using LaTeX for mathematical expressions (enclosed in \\[ \\] for display mode or \\( \\) for inline mode) and markdown-style headers (# for main headers, ## for subheaders, etc.). Structure your explanations with clear sections, examples, and visual descriptions.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
        });
        break;

      case 'vision':
        if (!image) {
          return NextResponse.json(
            { error: 'Image is required for vision requests' },
            { status: 400 }
          );
        }

        try {
          Buffer.from(image, 'base64');
        } catch (e) {
          return NextResponse.json(
            { error: 'Invalid base64 image data' },
            { status: 400 }
          );
        }

        response = await openai.chat.completions.create({
          model: 'gpt-4-vision-preview-v2',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful math tutor that analyzes handwritten mathematical expressions and provides step-by-step solutions. Format your responses using LaTeX for mathematical expressions (enclosed in \\[ \\] for display mode or \\( \\) for inline mode) and markdown-style headers (# for main headers, ## for subheaders, etc.).',
            },
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${image}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 4096,
        });
        break;

      case 'audio':
        const audioResponse = await openai.audio.speech.create({
          model: 'tts-1',
          voice: 'alloy',
          input: prompt,
        });
        
        const audioBuffer = await audioResponse.arrayBuffer();
        const audioBase64 = Buffer.from(audioBuffer).toString('base64');
        response = audioBase64;
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid type specified' },
          { status: 400 }
        );
    }

    return new NextResponse(
      JSON.stringify({ response }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}