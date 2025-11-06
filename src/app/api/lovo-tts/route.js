export const runtime = 'nodejs';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { text, language = 'en' } = await req.json();

    if (!text) {
      return Response.json({ error: 'No text provided' }, { status: 400 });
    }

    // Normalize the text for clearer TTS output
    let cleanText;
    if (language === 'ta') {
      cleanText = text
        .replace(/[\r\n]+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/[^\u0B80-\u0BFF\u0020-\u007E\s]/gu, '')
        .trim();
    } else {
      cleanText = text
        .replace(/[\r\n]+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .trim();
    }

    if (!cleanText) {
      return Response.json({ error: 'Empty text after normalization' }, { status: 400 });
    }

    // Get credentials from environment variables (never hardcode secrets)
    const apiKey = process.env.IBM_TTS_API_KEY;
    const serviceUrl = process.env.IBM_TTS_URL;

    if (!apiKey || !serviceUrl) {
      return Response.json({ error: 'IBM Watson TTS not configured. Set IBM_TTS_API_KEY and IBM_TTS_URL environment variables.' }, { status: 500 });
    }

    // Lazy-load IBM SDK using ESM dynamic imports (compatible in Next.js API route)
    const { default: TextToSpeechV1 } = await import('ibm-watson/text-to-speech/v1');
    const { IamAuthenticator } = await import('ibm-watson/auth');

    const tts = new TextToSpeechV1({
      authenticator: new IamAuthenticator({ apikey: apiKey }),
      serviceUrl,
    });

    // Map languages to IBM Watson voices
    const defaultVoiceByLang = {
      en: 'en-US_AllisonV3Voice',
      ta: 'en-US_AllisonV3Voice',
    };

    const voice = defaultVoiceByLang[language] || 'en-US_AllisonV3Voice';

    const synthesizeParams = {
      text: cleanText,
      accept: 'audio/mp3',
      voice,
    };

    let response;
    try {
      response = await tts.synthesize(synthesizeParams);
    } catch (e) {
      // Retry once with a safe default English voice if the selected voice is unavailable
      if (voice !== 'en-US_AllisonV3Voice') {
        try {
          response = await tts.synthesize({
            text: cleanText,
            accept: 'audio/mp3',
            voice: 'en-US_AllisonV3Voice',
          });
        } catch (retryError) {
          throw e; // Throw original error if retry also fails
        }
      } else {
        throw e;
      }
    }

    // Convert the response stream to a buffer (matching reference code pattern)
    const audioBuffer = await new Promise((resolve, reject) => {
      const chunks = [];
      const stream = response.result;
      
      stream.on('data', (chunk) => {
        chunks.push(chunk);
      });
      
      stream.on('end', () => {
        resolve(Buffer.concat(chunks));
      });
      
      stream.on('error', (err) => {
        reject(err);
      });
    });

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBuffer.length),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    // Enhanced error handling matching reference code
    let errorMessage = 'Failed to generate speech';
    let errorDetails = error.message || String(error);
    
    if (error.response) {
      try {
        errorDetails = `Status: ${error.response.status} - ${error.response.statusText || errorDetails}`;
        if (error.response.result) {
          errorDetails += ` - ${JSON.stringify(error.response.result)}`;
        }
      } catch (_) {
        // Ignore JSON parsing errors
      }
    }
    
    if (error.code) {
      errorDetails += ` (Code: ${error.code})`;
    }
    
    console.error('IBM TTS Error:', errorDetails);
    return Response.json({ 
      error: errorMessage, 
      details: errorDetails,
      hint: 'Verify your API key and service URL are correct.'
    }, { status: 500 });
  }
}

export async function GET() {
  const configured = Boolean(process.env.IBM_TTS_API_KEY);
  return Response.json({ status: 'ok', ibmConfigured: configured });
}
