import { NextRequest, NextResponse } from 'next/server';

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

/* ─── Helpers ────────────────────────────────────────────── */
function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const FALLBACK_RESPONSE: AnalyzeResponse = {
  seo: ["Missing meta description", "Improve keyword usage"],
  ux: ["Improve layout clarity", "Better navigation"],
  conversion: ["Add strong CTA", "Improve trust signals"]
};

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

  /* 3. Call OpenRouter API */
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          {
            role: "user",
            content: `You are an expert in SEO, UX, and conversion optimization.\n\nAnalyze this website URL and return ONLY valid JSON:\n\n{\n  "seo": [],\n  "ux": [],\n  "conversion": []\n}\n\nRules:\n- Be specific and practical\n- Keep each point short\n- No text outside JSON\n\nWebsite URL: ${url.trim()}`
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API failed with status: ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '{}';
    
    /* Extract and Parse JSON */
    const parsed = JSON.parse(rawContent);

    const result: AnalyzeResponse = {
      seo: Array.isArray(parsed.seo) ? parsed.seo : FALLBACK_RESPONSE.seo,
      ux: Array.isArray(parsed.ux) ? parsed.ux : FALLBACK_RESPONSE.ux,
      conversion: Array.isArray(parsed.conversion) ? parsed.conversion : FALLBACK_RESPONSE.conversion,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("OpenRouter or Parsing Error:", error);
    /* Guarantee fallback response to prevent crashes */
    return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
  }
}

/* ─── Block unsupported methods ──────────────────────────── */
export async function GET(): Promise<NextResponse<ErrorResponse>> {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}
