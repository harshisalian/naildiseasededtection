import { GoogleGenerativeAI } from '@google/generative-ai';

const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
  : [];

const isOriginAllowed = (origin) => {
  if (!origin || ALLOWED_ORIGINS.length === 0) return true;
  return ALLOWED_ORIGINS.includes(origin);
};

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed. Use POST.' }),
    };
  }

  const origin = event.headers?.origin;
  if (!isOriginAllowed(origin)) {
    return {
      statusCode: 403,
      body: JSON.stringify({ error: 'Origin not allowed.' }),
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Gemini API key not configured.' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { prompt, imageData } = body;

    if (!prompt || !imageData) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing `prompt` or `imageData` in request body.' }),
      };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: 'image/jpeg',
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': origin || '*',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify({ text }),
    };
  } catch (error) {
    console.error('Gemini proxy error:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': origin || '*',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify({ error: error.message || 'Gemini proxy failed.' }),
    };
  }
};
