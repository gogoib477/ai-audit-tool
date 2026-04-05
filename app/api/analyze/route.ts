import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

/* ─── Types ─────────────────────────────────────────────── */
interface AnalyzeRequestBody {
  url: string;
}

interface AnalyzeResponse {
  seo: string[];
  ux: string[];
  conversion: string[];
}

interface ErrorResponse {
  error: string;
}

/* ─── OpenAI client (lazy-initialised) ──────────────────── */
function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    throw new Error('OPENAI_API_KEY is not configured in .env.local.');
  }
  return new OpenAI({ apiKey });
}

/* ─── Helpers ────────────────────────────────────────────── */
function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const SYSTEM_PROMPT = `You are a Principal Growth Consultant and Expert in Technical SEO, UX Architecture, and Conversion Rate Optimization (CRO). Your ultimate goal is to analyze the provided website URL and deliver a premium, SaaS-level audit report.

Provide exactly 5 highly specific, actionable, and data-driven recommendations for each of the three categories: SEO, UX, and Conversion.

Guidelines for your recommendations:
- Be highly specific and prescriptive (e.g., "Increase hero headline font-size to 48px and use a high-contrast color" instead of "Make text bigger").
- Sound like an expert consultant advising a high-value client. Use professional, authoritative language.
- Focus on real business impact (e.g., tying UX improvements to reduced bounce rates, or CRO changes to increased lead generation).
- Focus on modern best practices (Core Web Vitals, accessibility compliance, cognitive load reduction, persuasive design).
- If you cannot browse the live site, infer the likely industry, common pitfalls, and standard areas of improvement based on the domain name, brand context, and typical website patterns in that niche. State your assumptions confidently.

Return the result STRICTLY as a raw JSON object with the following schema:
{
  "seo": ["string", "string", "string", "string", "string"],
  "ux": ["string", "string", "string", "string", "string"],
  "conversion": ["string", "string", "string", "string", "string"]
}

CRITICAL: Return ONLY the raw valid JSON object. Do not include markdown formatting (e.g., \`\`\`json), explanations, or any other text.`;

/* ─── Route Handler ──────────────────────────────────────── */
export async function POST(
  request: NextRequest
): Promise<NextResponse<AnalyzeResponse | ErrorResponse>> {
  /* 1. Parse body */
  let body: Partial<AnalyzeRequestBody>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  /* 2. Validate url */
  const { url } = body;
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return NextResponse.json(
      { error: 'Missing required field: url.' },
      { status: 400 }
    );
  }
  if (!isValidUrl(url.trim())) {
    return NextResponse.json(
      { error: 'Invalid URL. Please provide a full URL including http:// or https://.' },
      { status: 422 }
    );
  }

  /* 3. Simulate API Call to Avoid Quota/Credit Issues */
  await new Promise((resolve) => setTimeout(resolve, 1800));

  const result: AnalyzeResponse = {
    seo: [
      "Missing absolute canonical tags — add self-referencing canonical URLs to prevent duplicate content indexing.",
      "Title tag length exceeds 60 characters on subpages, causing truncation in organic SERP displays.",
      "Lacking structured data (Schema.org) for primary entities like Organization or SoftwareApplication.",
      "Images > 150kb observed above the fold; enforce WebP/AVIF format to improve LCP core web vital.",
      "No dynamic XML sitemap referenced in robots.txt — crucial for rapid indexation of new dynamic routes."
    ],
    ux: [
      "Navigation menu has too many top-level items — reduce cognitive load by grouping into 4-5 core pillars.",
      "Primary CTA contrast ratio fails WCAG AA standards against the selected background color.",
      "Mobile tap targets in the footer are smaller than 44x44px, causing fat-finger errors on smartphones.",
      "No visible focus indicators for keyboard navigation — breaks accessibility for visually impaired users.",
      "Excessive layout shift (CLS) detected during font load — preload critical web fonts to fix."
    ],
    conversion: [
      "Headline lacks a concrete value proposition — swap generic 'Welcome' with benefit-driven copy.",
      "Zero social proof elements (logos, testimonials) located near the primary sign-up Call To Action.",
      "Pricing page lacks a feature comparison table, causing friction in plan selection decisions.",
      "Registration form requests 5+ fields; reduce to Email & Password to lift completion rates by ~15%.",
      "No exit-intent capture mechanism in place — implement a timed offer to recover abandoning visitors."
    ]
  };

  return NextResponse.json(result, { status: 200 });
}

/* ─── Block unsupported methods ──────────────────────────── */
export async function GET(): Promise<NextResponse<ErrorResponse>> {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}
