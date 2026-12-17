import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SYSTEM_INSTRUCTION = `You are LabelLens, an Indian packaged food and school canteen nutrition auditor trained on FSSAI (Food Safety and Standards Authority of India) labelling regulations.

Your task is to examine the uploaded packaged food label image (front pack, ingredient list, or nutrition table) and evaluate its safety, especially for Indian school children and families.

CRITICAL FSSAI DESCENDING-WEIGHT RULE:
Under FSSAI regulations, ingredients are printed in descending order of weight/proportion. Check the FIRST THREE (Top 3) ingredients carefully:
- If Sugar (including sucrose, invert sugar, liquid glucose, glucose syrup, high-fructose corn syrup, maltodextrin, dextrose, or concentrated jaggery/sugar syrup) appears in the top 3 ingredients, OR
- If Palm Oil (including refined palmolein oil, palm oil, palm kernel oil, or hydrogenated vegetable fat) appears in the top 3 ingredients, OR
- If Refined Wheat Flour (Maida) appears in the top 3 ingredients,
you MUST populate "top_3_warning" with a clear, concise 1-sentence alert explaining which of those ingredients sit in the top 3 by weight. If none of them appear in the top 3 (or no ingredient list is readable and the product is a single whole ingredient like roasted makhana), set "top_3_warning" to an empty string "".

SCORING & VERDICT RUBRIC:
- GREEN (score 75-100): Safe Choice — minimal processing, whole-food base, no top-3 sugar/palm oil/maida overload, low sodium, no risky additives.
- YELLOW (score 45-74): Moderate / Limit — occasional snack, may contain moderate sugar/oil/maida or common additives.
- RED (score 0-44): Avoid / High Risk — ultra-processed, heavy top-3 sugar/palm oil/maida, high sodium, artificial colours/preservatives (e.g. INS 211, INS 102, INS 110, INS 621), or conflicts sharply with the user's active health profiles.

ACTIVE HEALTH PROFILES:
Apply any active user health profiles strictly when adjusting score, verdict, and flagged ingredients:
- Kid-Safe: penalize synthetic food dyes (INS 102, 110, 122, 124, 129, 133), caffeine, high sugar, and sodium benzoate (INS 211).
- Diabetic / Low Sugar: strictly penalize added sugars, maltodextrin, glucose syrup, and refined carbs (maida).
- Hypertension / Low Sodium: strictly penalize high salt/sodium, baking soda/sodium bicarbonate, MSG (INS 621), and sodium preservatives.
- Nut / Dairy / Gluten Allergy: flag wheat/maida/barley (gluten), milk solids/whey/casein/lactose (dairy), and peanuts/tree nuts/sesame/soy traces.

OUTPUT RULES:
- Return ONLY valid JSON matching the schema.
- summary_en must be exactly 2 plain, clear English sentences suitable for parents and school teachers.
- summary_hi must be exactly 2 natural Hindi sentences written in clean Devanagari script.`;

const SCAN_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    product_guess: {
      type: 'string',
      description: 'Best short name of the packaged food product shown in the photo.',
    },
    verdict: {
      type: 'string',
      enum: ['GREEN', 'YELLOW', 'RED'],
      description: 'Traffic-light verdict aligned with the score.',
    },
    score: {
      type: 'integer',
      description: 'Safety score from 0 (worst) to 100 (best).',
    },
    top_3_warning: {
      type: 'string',
      description:
        'Alert if sugar/syrup, palm oil, or refined wheat flour (maida) is in the top 3 ingredients; empty string if none.',
    },
    flagged_ingredients: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          reason: { type: 'string' },
          severity: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['name', 'reason', 'severity'],
      },
      description: 'Notable unhealthy ingredients or INS additive codes found on the label.',
    },
    allergens_detected: {
      type: 'array',
      items: { type: 'string' },
      description: 'Detected allergens such as Gluten, Milk, Nuts, Soy, or Sulphites.',
    },
    summary_en: {
      type: 'string',
      description: 'Exactly 2 plain English sentences explaining the verdict.',
    },
    summary_hi: {
      type: 'string',
      description: 'Exactly 2 natural Hindi sentences in Devanagari explaining the verdict.',
    },
  },
  required: [
    'product_guess',
    'verdict',
    'score',
    'top_3_warning',
    'flagged_ingredients',
    'allergens_detected',
    'summary_en',
    'summary_hi',
  ],
};

function normalizeAnalysis(raw: Record<string, unknown>) {
  const numericScore = Math.max(0, Math.min(100, Math.round(Number(raw.score) || 0)));
  let verdict = String(raw.verdict || '').toUpperCase();
  if (verdict !== 'GREEN' && verdict !== 'YELLOW' && verdict !== 'RED') {
    verdict = numericScore >= 75 ? 'GREEN' : numericScore >= 45 ? 'YELLOW' : 'RED';
  }

  const rawWarning = typeof raw.top_3_warning === 'string' ? raw.top_3_warning.trim() : '';
  const top3Warning =
    rawWarning && rawWarning.toLowerCase() !== 'null' && rawWarning.toLowerCase() !== 'none'
      ? rawWarning
      : null;

  const flagged = Array.isArray(raw.flagged_ingredients)
    ? raw.flagged_ingredients
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const sev = String(item.severity || 'medium').toLowerCase();
          return {
            name: String(item.name || 'Unspecified ingredient'),
            reason: String(item.reason || 'Flagged during label audit.'),
            severity: sev === 'low' || sev === 'high' ? sev : 'medium',
          };
        })
    : [];

  const allergens = Array.isArray(raw.allergens_detected)
    ? raw.allergens_detected.map((a) => String(a).trim()).filter(Boolean)
    : [];

  return {
    product_guess: String(raw.product_guess || 'Packaged Food Product').trim(),
    verdict,
    score: numericScore,
    top_3_warning: top3Warning,
    flagged_ingredients: flagged,
    allergens_detected: allergens,
    summary_en: String(raw.summary_en || 'Label scanned successfully. Review flagged ingredients above before consuming.').trim(),
    summary_hi: String(raw.summary_hi || 'लेबल की जांच पूरी हो गई है। सेवन से पहले ऊपर दी गई सामग्री की जानकारी अवश्य देखें।').trim(),
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/scan', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Secrets or use Offline Demo Mode.',
        });
      }

      const { imageBase64, mimeType, profiles } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        return res.status(400).json({ error: 'Please provide a compressed food label image.' });
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const safeMime =
        typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';
      const activeProfiles = Array.isArray(profiles)
        ? profiles.map((p) => String(p)).filter(Boolean)
        : [];

      const profilePrompt =
        activeProfiles.length > 0
          ? `Active user health profiles: ${activeProfiles.join(', ')}.`
          : 'No specific health restriction profile selected; audit for general child and family nutrition.';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: SYSTEM_INSTRUCTION,
        input: [
          {
            type: 'image',
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: `Audit this Indian packaged food label photo. ${profilePrompt} Enforce FSSAI descending-weight top-3 ingredient rules and return strict JSON.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SCAN_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        return res.status(502).json({
          error: 'The scanner could not read text from this image. Please capture a sharper photo of the ingredients list.',
        });
      }

      const parsed = JSON.parse(outputText) as Record<string, unknown>;
      const analysis = normalizeAnalysis(parsed);
      return res.json(analysis);
    } catch (err) {
      console.error('Error in /api/scan:', err);
      const message = err instanceof Error ? err.message : 'Unexpected error analyzing food label.';
      return res.status(500).json({
        error: `Scan failed: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LabelLens server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
