import { HealthProfileOption, ScanAnalysis } from '../types';

export const HEALTH_PROFILES: HealthProfileOption[] = [
  {
    id: 'kid-safe',
    label: 'Kid-Safe',
    shortLabel: 'Kid-Safe',
    promptHint: 'Flag synthetic dyes, excess sugar, caffeine, and child-unfriendly preservatives.',
  },
  {
    id: 'diabetic',
    label: 'Diabetic / Low Sugar',
    shortLabel: 'Low Sugar',
    promptHint: 'Strictly penalize added sugars, glucose syrup, maltodextrin, and refined maida.',
  },
  {
    id: 'hypertension',
    label: 'Hypertension / Low Sodium',
    shortLabel: 'Low Sodium',
    promptHint: 'Strictly flag high sodium, baking soda, MSG (INS 621), and sodium preservatives.',
  },
  {
    id: 'allergy',
    label: 'Nut / Dairy / Gluten Allergy',
    shortLabel: 'Allergy Guard',
    promptHint: 'Highlight wheat/maida gluten, milk solids/whey dairy, and nut or soy allergens.',
  },
];

export interface DemoPreset {
  id: string;
  label: string;
  packContext: string;
  analysis: ScanAnalysis;
}

export const OFFLINE_DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'mixed-fruit-beverage',
    label: 'Packaged Mixed Fruit Beverage',
    packContext: '200ml Tetra Pack · Canteen Counter',
    analysis: {
      product_guess: 'Packaged Mixed Fruit Beverage',
      verdict: 'RED',
      score: 28,
      top_3_warning:
        'FSSAI Top-3 Alert: Sugar is the 2nd ingredient by weight right after water, making added sugar a primary component.',
      flagged_ingredients: [
        {
          name: 'Refined Sugar (2nd Ingredient)',
          reason: 'Exceeds recommended daily added sugar limit for school-age children in a single 200ml pack.',
          severity: 'high',
        },
        {
          name: 'INS 211 (Sodium Benzoate)',
          reason: 'Synthetic preservative associated with hyperactivity sensitivity when paired with acidic drinks.',
          severity: 'high',
        },
        {
          name: 'INS 330 (Citric Acid) & Added Flavour',
          reason: 'Acidity regulator and artificial flavouring masking low real fruit pulp content.',
          severity: 'medium',
        },
      ],
      allergens_detected: [],
      summary_en:
        'This packaged fruit drink lists sugar among its top three ingredients and uses preservative INS 211. It is unsuitable for regular school canteen consumption and spikes blood glucose quickly.',
      summary_hi:
        'इस पैकेज्ड फ्रूट ड्रिंक की शुरुआती तीन सामग्रियों में चीनी शामिल है और इसमें प्रिजर्वेटिव INS 211 का उपयोग किया गया है। यह स्कूल कैंटीन में नियमित सेवन के लिए उपयुक्त नहीं है और ब्लड शुगर को तेजी से बढ़ाता है।',
    },
  },
  {
    id: 'digestive-biscuits',
    label: 'Whole Wheat Digestive Biscuits',
    packContext: '100g Family Pack · Snack Shelf',
    analysis: {
      product_guess: 'Whole Wheat Digestive Biscuits',
      verdict: 'YELLOW',
      score: 54,
      top_3_warning:
        'FSSAI Top-3 Alert: Refined Wheat Flour (Maida) and Edible Vegetable Oil (Palm Oil) appear in the top 3 ingredients alongside sugar.',
      flagged_ingredients: [
        {
          name: 'Refined Wheat Flour (Maida)',
          reason: 'Listed ahead of whole wheat proportion on many commercial packs, lowering natural fibre density.',
          severity: 'medium',
        },
        {
          name: 'Refined Palmolein Oil',
          reason: 'High in saturated fats when consumed daily as a tea-time or tiffin staple.',
          severity: 'medium',
        },
        {
          name: 'Invert Sugar Syrup & Malt Extract',
          reason: 'Contributes hidden free sugars despite a savoury-sounding digestive positioning.',
          severity: 'medium',
        },
        {
          name: 'INS 500(ii) & INS 503(ii)',
          reason: 'Standard baking raising agents; adds modest sodium per serving.',
          severity: 'low',
        },
      ],
      allergens_detected: ['Gluten (Wheat)', 'Milk Solids'],
      summary_en:
        'Despite whole wheat claims, refined maida and palm oil sit in the top three ingredients by weight. Limit portion size to occasional snacks and check for wheat or dairy allergies.',
      summary_hi:
        'होल व्हीट के दावे के बावजूद इसकी शुरुआती तीन सामग्रियों में मैदा और पाम ऑयल वजन के हिसाब से प्रमुख हैं। इसे केवल कभी-कभार सीमित मात्रा में लें और ग्लूटेन या दूध की एलर्जी का ध्यान रखें।',
    },
  },
  {
    id: 'roasted-makhana',
    label: 'Lightly Salted Roasted Makhana',
    packContext: '30g Pouch · Smart Tiffin Pick',
    analysis: {
      product_guess: 'Lightly Salted Roasted Makhana',
      verdict: 'GREEN',
      score: 88,
      top_3_warning: null,
      flagged_ingredients: [
        {
          name: 'Rock Salt (Sendha Namak)',
          reason: 'Moderate sodium seasoning; check portion if strictly managing hypertension.',
          severity: 'low',
        },
      ],
      allergens_detected: [],
      summary_en:
        'Made primarily from popped fox nuts roasted in minimal cold-pressed oil with no sugar, palm oil, or maida in the top three ingredients. A clean, child-friendly school canteen choice.',
      summary_hi:
        'यह मुख्य रूप से भुने हुए मखाने और सीमित तेल से बना है, और शुरुआती तीन सामग्रियों में चीनी, पाम ऑयल या मैदा नहीं है। यह बच्चों के टिफिन और स्कूल कैंटीन के लिए एक सुरक्षित और बेहतर विकल्प है।',
    },
  },
];

export interface SaasPlan {
  id: string;
  name: string;
  price: string;
  cadence: string;
  audience: string;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
}

export const SAAS_PLANS: SaasPlan[] = [
  {
    id: 'free-family',
    name: 'Free Family',
    price: '₹0',
    cadence: 'forever',
    audience: 'Everyday grocery & tiffin checks for parents',
    ctaLabel: 'Active Local Mode',
    features: [
      'On-device canvas compression (<250 KB)',
      'Instant EN & हिन्दी traffic-light verdict',
      'Browser-only private scan history',
    ],
  },
  {
    id: 'family-pro',
    name: 'Family Pro',
    price: '₹49',
    cadence: '/month',
    audience: 'Multi-member households managing allergies & diabetes',
    highlighted: true,
    ctaLabel: 'Select Family Pro',
    features: [
      'Unlimited family allergen profiles',
      'Healthier Indian snack swap suggestions',
      'Monthly family nutrition PDF report',
    ],
  },
  {
    id: 'school-canteen-auditor',
    name: 'School Canteen Auditor',
    price: '₹999',
    cadence: '/month',
    audience: 'CBSE/ICSE & State schools running Eat Right Campus audits',
    ctaLabel: 'Select School Auditor',
    features: [
      'Live FSSAI top-3 compliance dashboard',
      'Vendor-wise batch audit logs',
      'Printable NCERT / FSSAI inspection sheets',
    ],
  },
];
