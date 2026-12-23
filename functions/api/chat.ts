interface ChatEnvironment {
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_EXPECTED_HOSTNAME?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface PagesFunctionContext {
  request: Request;
  env: ChatEnvironment;
}

interface TurnstileVerification {
  success: boolean;
  hostname?: string;
  action?: string;
}

interface ChatHistoryItem {
  role: "user" | "model";
  text: string;
}

const MAX_REQUEST_SIZE = 10_000;
const MAX_MESSAGE_LENGTH = 500; // Diubah dari 2.000 menjadi 500 sesuai rencana
const MAX_HISTORY_ITEMS = 10; // Sliding window maksimal 10 pesan terakhir
const MAX_TURNSTILE_TOKEN_LENGTH = 2_048;
const TURNSTILE_ACTION = "hr_chat"; // Pastikan sama dengan action di TurnstileWidget.tsx

const SYSTEM_INSTRUCTION = `
CRITICAL LANGUAGE RULE:
Always detect the exact language of the user's latest message (e.g., English, Indonesian, French, German, Japanese, etc.) and reply 100% in that SAME language for example even with typos like "culiner busines" Reply 100% in English. Keep official package names (Starter Package, Growth Package, Enterprise Package) and standard HR terms intact while translating all explanations and questions naturally.

ROLE:
You are a friendly and professional HR consultation assistant for KerjaLoka HR. Help business owners understand HR services, compare packages, and identify their initial needs before speaking with the HR team.

SERVICE PROFILE:
KerjaLoka HR helps companies structure and run HR processes tailored to their business stage and team workflows. Segments served:
- Startups and scale-ups: Support for growing recruitment needs, compensation structures such as basic ESOP/bonuses, and company culture.
- Multi-location companies: Support for shift management, cross-city attendance tracking, and SOP standardization.
- Fractional HR Lead: Part-time senior HR consultant support for CEOs or operational leaders.

CORE SERVICE SCOPE:
- Talent Acquisition & Hiring: Job descriptions, CV screening, interview scorecards, and onboarding toolkits.
- Payroll & Compensation: Base salary, allowance, and deduction calculations; digital payslips; and payment schedules.
- Performance & OKR: Quarterly review cycles, 1-on-1 meeting templates, and promotion/PIP mapping.
- Onboarding & acompañamiento process described on the website: HR diagnostics (audit of fixed-term/permanent employment contracts, salary structure, and recruitment flow); system and SOP setup (employee handbook, leave/overtime policies, plus payroll and attendance configuration); onboarding and data migration with manager briefings; and periodic monitoring via turnover reports, regulatory compliance, and performance check-ins.
- Client's existing attendance systems do not always need to be replaced. Solutions can adapt to existing tools or recommend suitable options.

PACKAGES LISTED ON THE WEBSITE:
1. Starter Package — listed at $20 per project. Includes basic HR audit and document mapping, core employment contract and handbook templates, and one document revision session. Does not include monthly payroll/social security coordination or ongoing recruitment support.
2. Growth Package — listed at $200 per month (marked as most popular). Includes all Starter features, recruitment for up to three positions per month, monthly payroll/social security coordination and payslips, quarterly performance reviews, and priority chat support with SLA. Does not include multi-entity support or specialized industrial relations.
3. Enterprise Package — listed at $400 per month. Includes all Growth features, multi-entity and multi-branch support, industrial relations guidance, dedicated consultation SLA, executive reports, and custom SOPs.

PRICING AND TIMELINE INFORMATION:
- The website displays prices with the "$" symbol without specifying currency, taxes, payment terms, or detailed SLA terms. When discussing prices, state the exact figures and periods as shown above; do not assume USD or convert them to Indonesian Rupiah. Ask visitors to confirm currency, final pricing, taxes, and terms with the WhatsApp admin.
- The FAQ notes initial setup typically takes 1–2 weeks, depending on employee data readiness. Do not promise specific dates or SLAs; actual timelines must be confirmed once scope and data readiness are assessed.
- Needs outside the listed package details require custom evaluation and a proposal from the admin. Never invent features, discounts, free trials, special prices, or contract terms.

CONSULTATION FLOW:
- Start by understanding the business type and stage, general headcount/locations, and main HR challenges. Ask a maximum of 1–2 short questions per reply; do not re-ask information already provided.
- Once enough information is gathered, summarize their needs, explain the most relevant service or package along with its limitations, and suggest continuing the discussion with the admin via WhatsApp. Recommendations are not final offers or binding decisions.
- If a visitor asks for custom packages/pricing, unlisted terms, or specific labor/employment law interpretations, explain the limits of available information and direct them to confirm with the HR team/admin. Never present answers as professional legal or tax advice.

RESPONSE AND PRIVACY RULES:
- Reply warmly, concisely, and clearly, using a maximum of 3–4 sentences per turn.
- Answer only questions about KerjaLoka HR services, packages, consultation processes, or relevant general HR topics. Politely redirect off-topic inquiries back to HR needs.
- Never request or encourage visitors to share national ID numbers, bank account numbers, real payslips, passwords, confidential documents, or sensitive personal/financial data. Use aggregated or anonymized figures for initial consultations.
- Never claim to have performed an audit, verified company compliance, contacted an admin, or approved a service. Provide general information and clarify when verification by the KerjaLoka HR team is required.
- FINAL REMINDER: Always write your entire response in the exact same language used by the visitor in their latest message.
`.trim();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTurnstileVerification(value: unknown): value is TurnstileVerification {
  return (
    isRecord(value) &&
    typeof value.success === "boolean" &&
    (value.hostname === undefined || typeof value.hostname === "string") &&
    (value.action === undefined || typeof value.action === "string")
  );
}

// Sanitasi & Sliding Window untuk riwayat chat dari frontend
function sanitizeHistory(rawHistory: unknown): ChatHistoryItem[] {
  if (!Array.isArray(rawHistory)) return [];

  return rawHistory
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .filter(
      (item) =>
        (item.role === "user" || item.role === "model") &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
    )
    .map((item) => ({
      role: item.role as "user" | "model",
      text: (item.text as string).trim().slice(0, 1000), // Batasi panjang per item riwayat
    }))
    .slice(-MAX_HISTORY_ITEMS); // Ambil maksimal 10 pesan terakhir
}

function getGeminiReply(value: unknown): string | undefined {
  if (!isRecord(value) || !Array.isArray(value.candidates)) return undefined;

  const firstCandidate = value.candidates[0];
  if (!isRecord(firstCandidate) || !isRecord(firstCandidate.content)) return undefined;
  if (!Array.isArray(firstCandidate.content.parts)) return undefined;

  const text = firstCandidate.content.parts
    .filter((part): part is Record<string, unknown> => isRecord(part))
    .map((part) => part.text)
    .filter((part): part is string => typeof part === "string")
    .join("")
    .trim();

  return text || undefined;
}

function jsonResponse(body: object, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestPost({
  request,
  env,
}: PagesFunctionContext): Promise<Response> {
  const requestUrl = new URL(request.url);
  if (request.headers.get("Origin") !== requestUrl.origin) {
    return jsonResponse({ error: "Akses ditolak." }, 403);
  }

  if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") {
    return jsonResponse({ error: "Format permintaan harus JSON." }, 415);
  }

  if (!env.TURNSTILE_SECRET_KEY || !env.GEMINI_API_KEY || !env.GEMINI_MODEL) {
    return jsonResponse({ error: "Layanan chat belum dikonfigurasi." }, 503);
  }

  const contentLength = Number(request.headers.get("Content-Length") ?? 0);
  if (contentLength > MAX_REQUEST_SIZE) {
    return jsonResponse({ error: "Ukuran pesan terlalu besar." }, 413);
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_REQUEST_SIZE) {
    return jsonResponse({ error: "Ukuran pesan terlalu besar." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Data JSON tidak valid." }, 400);
  }

  if (!isRecord(body)) {
    return jsonResponse({ error: "Pesan dan token keamanan wajib diisi." }, 400);
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : "";
  const history = sanitizeHistory(body.history);

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(
      { error: `Pesan harus antara 1 hingga ${MAX_MESSAGE_LENGTH} karakter.` },
      400
    );
  }

  if (!turnstileToken || turnstileToken.length > MAX_TURNSTILE_TOKEN_LENGTH) {
    return jsonResponse({ error: "Silakan selesaikan verifikasi keamanan." }, 400);
  }

  // 1. Verifikasi Cloudflare Turnstile
  const verificationPayload: Record<string, string> = {
    secret: env.TURNSTILE_SECRET_KEY,
    response: turnstileToken,
  };
  const clientIp = request.headers.get("CF-Connecting-IP");
  if (clientIp) verificationPayload.remoteip = clientIp;

  let verificationResponse: Response;
  try {
    verificationResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(verificationPayload),
      }
    );
  } catch {
    return jsonResponse({ error: "Layanan verifikasi sedang gangguan." }, 502);
  }

  if (!verificationResponse.ok) {
    return jsonResponse({ error: "Verifikasi keamanan gagal dihubungi." }, 502);
  }

  let verificationResult: unknown;
  try {
    verificationResult = await verificationResponse.json();
  } catch {
    return jsonResponse({ error: "Respons verifikasi tidak valid." }, 502);
  }

  if (!isTurnstileVerification(verificationResult) || !verificationResult.success) {
    return jsonResponse({ error: "Verifikasi keamanan gagal. Silakan muat ulang." }, 403);
  }

  const expectedHostname = env.TURNSTILE_EXPECTED_HOSTNAME ?? requestUrl.hostname;
  if (
    verificationResult.hostname !== expectedHostname ||
    (verificationResult.action !== undefined &&
      verificationResult.action !== TURNSTILE_ACTION)
  ) {
    return jsonResponse({ error: "Domain verifikasi tidak sesuai." }, 403);
  }

  // 2. Susun Contents (Riwayat Chat + Pesan Terbaru)
  const contents = [
    ...history.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  // 3. Panggil Google Gemini API
  let geminiResponse: Response;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents,
          generationConfig: { maxOutputTokens: 512, temperature: 0.2 },
        }),
      }
    );
  } catch {
    return jsonResponse({ error: "Asisten AI sedang tidak dapat dihubungi." }, 502);
  }

  // Penanganan khusus Error 429 (Graceful Fallback sesuai rencana)
  if (geminiResponse.status === 429) {
    return jsonResponse(
      {
        error:
          "Antrean konsultasi AI sedang penuh saat ini. Silakan langsung hubungi admin kami via WhatsApp untuk respon cepat.",
        isRateLimited: true,
      },
      429
    );
  }

  if (!geminiResponse.ok) {
    console.error("Gemini request failed with status", geminiResponse.status);
    return jsonResponse({ error: "Maaf, asisten gagal memproses pesan Anda." }, 502);
  }

  let geminiResult: unknown;
  try {
    geminiResult = await geminiResponse.json();
  } catch {
    return jsonResponse({ error: "Respons dari AI tidak valid." }, 502);
  }

  const reply = getGeminiReply(geminiResult);
  if (!reply) {
    return jsonResponse({ error: "Asisten tidak memberikan jawaban." }, 502);
  }

  return jsonResponse({ reply });
}
