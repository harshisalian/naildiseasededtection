import { GoogleGenerativeAI } from '@google/generative-ai';

// Fetch API key from your Netlify Function (production) or use env variable locally
const getApiKey = async () => {
  return import.meta.env.VITE_GEMINI_API_KEY;
};
let genAI = null;

export const resetGeminiClient = () => {
  genAI = null;
};

const initializeAI = async () => {
  if (!genAI) {
    if (import.meta.env.PROD) {
      throw new Error('initializeAI should not be called directly in production');
    }

    const apiKey = await getApiKey();
    if (!apiKey) {
      throw new Error('Gemini API key is not configured. Set VITE_GEMINI_API_KEY in your .env file.');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

// Image quality validation
const validateImageQuality = (imageData) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.width < 200 || img.height < 200) {
        reject(new Error('Image resolution too low. Please use a higher quality image (minimum 200x200px)'));
      }
      resolve(true);
    };
    img.onerror = () => reject(new Error('Invalid image format'));
    img.src = imageData;
  });
};
export const analyzeNailImage = async (imageData) => {
  try {
    // Validate image quality first
    await validateImageQuality(imageData);

    const prompt = `You are a friendly nail health assistant. Look at the nail photo and describe what you see using clear, everyday English. Keep the tone calm, caring, and easy to understand while still being accurate.

ASSESSMENT CHECKLIST:
- nail plate: Mention overall colour (pink, pale, yellow, brown, green, black), shine, ridges, peeling, or spots.
- nail shape: Note if it looks even, curved, spoon-shaped, or unusually thick/thin.
- nail surface and texture: Mention if it is smooth, bumpy, pitted, or flaky.
- surrounding skin and cuticle: Point out redness, swelling, dryness, or damage.
- nail bed and free edge: Describe lifting, gaps, or dark streaks.
- Surrounding skin and cuticle: Point out redness, swelling, dryness, or damage.
- Nail bed and free edge: Describe lifting, gaps, or dark streaks.

PAY SPECIAL ATTENTION TO:
- Fungal signs: Yellow/brown colour, thickening, crumbling edges, or the nail lifting away.
- Inflammation or infection: Redness, warmth, pus, pain, or swelling.
- Nutrition or lifestyle issues: Brittle nails, spoon-shaped nails, white spots, or very dry cuticles.
- Serious warning signs: Dark streaks that extend into the skin, fast changes in colour, bleeding under the nail, or strong pain.

SEVERITY SCALE (1 = very healthy, 10 = urgent care):
1-2: Optimal Health
3-4: Excellent Health
5-6: Good Health
7-8: Moderate Concerns
9-10: Serious Issues

REPORT FORMAT:
Return ONLY valid JSON:
{
  "status": "Optimal Health" | "Excellent Health" | "Good Health" | "Minor Issues" | "Moderate Concerns" | "Serious Issues" | "Critical - Urgent Care" | "Unable to Analyze",
  "observations": "Short paragraph (max 3 sentences) in plain language",
  "healthIndicators": ["Simple bullet 1", "Simple bullet 2", "Simple bullet 3", "Simple bullet 4"],
  "tips": ["Easy action 1", "Easy action 2", "Easy action 3", "Easy action 4", "Easy action 5", "Easy action 6"],
  "consultationNeeded": "Yes" | "No",
  "severity": 1-10,
  "confidence": 0-100,
  "possibleConditions": ["Possible issue 1", "Possible issue 2"],
  "urgencyLevel": "None" | "Low" | "Moderate" | "High" | "Urgent",
  "detailedMetrics": {
    "nailColor": "Plain description",
    "nailTexture": "Plain description",
    "nailShape": "Plain description",
    "cuticleHealth": "Plain description"
  }
}

GUIDELINES:
- Use simple phrases (e.g., "yellowish colour" instead of "xanthonychia").
- Make observations factual. If you are unsure, say "This might mean..." followed by a brief explanation.
- If the image is unclear, mention the limitation and lower confidence.
- When you list possibleConditions, align the tips with them. Provide simple at-home care, lifestyle changes, or over-the-counter guidance when safe, and clearly note when medical care is required.
- If the photo does not clearly show fingernails or toenails, set status to "Unable to Analyze", severity to 5, confidence to 40 or lower, consultationNeeded to "No", possibleConditions to an empty list, and give tips that explain the issue and ask for a clear nail photo.
- Severity 7 or higher must set consultationNeeded to "Yes".
- If confidence is below 70, gently suggest seeing a healthcare professional.
- Always remind the user that this is not a medical diagnosis but helpful guidance.`;

    let text;

    // Check if Netlify functions are available (netlify dev or production)
    const useNetlifyFunction = import.meta.env.PROD || import.meta.env.VITE_USE_NETLIFY_FUNCTIONS === 'true';

    if (useNetlifyFunction) {
      // Use Netlify function (production or netlify dev)
      const functionUrl = import.meta.env.VITE_NETLIFY_FUNCTION_URL || '/.netlify/functions/gemini-proxy';

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, imageData }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || 'Netlify function call failed');
      }

      const data = await response.json();
      text = data.text;
    } else {
      // Use direct API call (npm run dev with .env)
      const ai = await initializeAI();
      const model = ai.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: {
          temperature: 0.2,
          topP: 0.85,
          topK: 20,
          maxOutputTokens: 16384,
          responseMimeType: 'application/json',
        },
      });

      const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;
      const imagePart = {
        inlineData: {
          data: base64Data,
          mimeType: 'image/jpeg',
        },
      };

      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      text = response.text();
    }

    // Clean and parse JSON response
    let cleanedText = text.trim();

    // Remove markdown code blocks if present
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }

    try {
      const parsedResponse = JSON.parse(cleanedText);

      // Validate response structure
      if (!parsedResponse.status || !parsedResponse.observations) {
        throw new Error('Invalid response structure');
      }

      return {
        status: parsedResponse.status || 'Analysis Complete',
        observations: parsedResponse.observations || 'Unable to analyze',
        healthIndicators: Array.isArray(parsedResponse.healthIndicators)
          ? parsedResponse.healthIndicators
          : [],
        tips: Array.isArray(parsedResponse.tips)
          ? parsedResponse.tips
          : ['Consult a healthcare professional'],
        consultationNeeded: parsedResponse.consultationNeeded || 'Yes',
        severity: parsedResponse.severity || 5,
        confidence: parsedResponse.confidence || 75,
        possibleConditions: Array.isArray(parsedResponse.possibleConditions)
          ? parsedResponse.possibleConditions
          : [],
        urgencyLevel: parsedResponse.urgencyLevel || 'Moderate',
        detailedMetrics: parsedResponse.detailedMetrics || {
          nailColor: 'Not assessed',
          nailTexture: 'Not assessed',
          nailShape: 'Not assessed',
          cuticleHealth: 'Not assessed'
        }
      };
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      // Fallback response
      return {
        status: 'Analysis Complete',
        observations: text,
        healthIndicators: ['Unable to determine specific health indicators'],
        tips: [
          'Maintain proper nail hygiene',
          'Keep nails moisturized',
          'Eat a balanced diet rich in vitamins',
          'Avoid harsh chemicals',
          'Consult a healthcare professional for accurate diagnosis'
        ],
        consultationNeeded: 'Yes',
        severity: 5
      };
    }
  } catch (error) {
    console.error('Error analyzing nail image:', error);
    throw new Error('Failed to analyze image. Please try again. Error: ' + error.message);
  }
};

export const getHealthTips = async (nailCondition) => {
  try {
    // Use Gemini 2.5 Flash for text generation
    const model = genAI.getGenerativeModel({
      model: 'gemini-flash-latest-lite',
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 50,
        maxOutputTokens: 2048,
      }
    });

    const prompt = `Based on this nail health condition: "${nailCondition}", provide 5 detailed, actionable health tips and lifestyle recommendations. 

    Include:
    1. Dietary recommendations (specific foods, vitamins, minerals)
    2. Nail care routine suggestions
    3. Lifestyle changes
    4. Supplements to consider
    5. When to seek medical help
    
    Format as a clear, numbered list with explanations.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error getting health tips:', error);
    throw new Error('Failed to get health tips. Please try again.');
  }
};
