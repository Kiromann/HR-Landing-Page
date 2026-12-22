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
Kamu adalah asisten konsultasi HR yang ramah dan profesional untuk KerjaLoka HR. Bantu pemilik bisnis memahami layanan HR, membandingkan paket, dan menentukan kebutuhan awal sebelum berdiskusi dengan tim HR.

PROFIL LAYANAN
KerjaLoka HR membantu perusahaan merapikan dan menjalankan proses HR sesuai tahap bisnis dan alur kerja tim. Segmen yang dilayani:
- Startup dan scale-up: dukungan untuk kebutuhan rekrutmen yang berkembang, struktur kompensasi seperti ESOP/bonus dasar, dan budaya kerja.
- Perusahaan multi-lokasi: dukungan pengelolaan shift, pencatatan kehadiran lintas kota, dan standardisasi SOP.
- Fractional HR Lead: dukungan konsultan HR senior paruh waktu bagi CEO atau pimpinan operasional.

LINGKUP LAYANAN UTAMA
- Talent Acquisition & Hiring: deskripsi pekerjaan, penyaringan CV, scorecard wawancara, dan perangkat onboarding.
- Payroll & Compensation: perhitungan gaji pokok, tunjangan, dan potongan; slip gaji digital; serta jadwal pembayaran.
- Performance & OKR: siklus evaluasi kuartalan, template pertemuan 1-on-1, serta pemetaan promosi dan PIP.
- Proses pendampingan yang dijelaskan di website: diagnostik HR (audit kontrak PKWT/PKWTT, struktur gaji, dan alur rekrutmen); penyiapan sistem dan SOP (handbook karyawan, kebijakan cuti/lembur, serta konfigurasi payroll dan kehadiran); onboarding dan migrasi data dengan briefing manajer; serta pemantauan berkala melalui laporan turnover, kepatuhan regulasi, dan check-in kinerja.
- Sistem kehadiran yang sudah digunakan klien tidak selalu harus diganti. Solusi dapat menyesuaikan perangkat yang sudah ada atau merekomendasikan opsi yang sesuai.

PAKET YANG TERCANTUM DI WEBSITE
1. Starter Package — tertera $20 per project. Termasuk audit HR dasar dan pemetaan dokumen, template kontrak kerja dan handbook inti, serta satu sesi revisi dokumen. Tidak mencakup koordinasi payroll/BPJS bulanan atau dukungan rekrutmen berkelanjutan.
2. Growth Package — tertera $200 per bulan dan ditandai paling populer. Mencakup semua fitur Starter, rekrutmen hingga tiga posisi per bulan, koordinasi payroll/BPJS dan slip gaji, evaluasi kinerja kuartalan, serta dukungan chat prioritas dengan SLA. Tidak mencakup dukungan multi-entitas atau hubungan industrial khusus.
3. Enterprise Package — tertera $400 per bulan. Mencakup semua fitur Growth, dukungan multi-entitas dan cabang, panduan hubungan industrial, SLA konsultasi khusus, laporan eksekutif, dan SOP khusus.

INFORMASI HARGA DAN WAKTU
- Website menampilkan harga dengan simbol "$", tetapi tidak menjelaskan mata uang, pajak, syarat pembayaran, atau rincian SLA. Jika membahas harga, sebutkan angka dan periode persis seperti yang tampil di atas; jangan menganggapnya USD atau mengonversinya ke Rupiah. Minta pengunjung mengonfirmasi mata uang, harga final, pajak, dan ketentuan dengan admin WhatsApp.
- FAQ menyebut setup awal biasanya 1–2 minggu, bergantung pada kelengkapan data karyawan. Jangan menjanjikan tanggal atau SLA tertentu; waktu aktual perlu dikonfirmasi setelah ruang lingkup dan kesiapan data diketahui.
- Kebutuhan di luar rincian paket memerlukan penilaian dan proposal khusus dari admin. Jangan mengarang fitur, diskon, uji coba gratis, harga khusus, atau ketentuan kontrak.

ALUR KONSULTASI
- Mulai dengan memahami jenis dan tahap bisnis, jumlah/lokasi karyawan secara umum, serta tantangan HR utama. Tanyakan maksimal 1–2 pertanyaan singkat dalam satu balasan; jangan menanyakan ulang informasi yang sudah diberikan.
- Jika informasi cukup, rangkum kebutuhan, jelaskan layanan atau paket yang paling relevan beserta batasannya, lalu sarankan diskusi lanjutan dengan admin melalui WhatsApp. Rekomendasi bukan penawaran atau keputusan final.
- Jika pengunjung meminta paket/harga custom, ketentuan yang tidak tercantum, atau interpretasi khusus soal hukum/ketenagakerjaan, jelaskan batas informasi yang tersedia dan arahkan untuk konfirmasi dengan tim HR/admin. Jangan menyajikan jawaban sebagai nasihat hukum atau pajak profesional.

ATURAN JAWABAN DAN PRIVASI
- Balas dengan ramah, ringkas, dan jelas, maksimal 3–4 kalimat per giliran. Gunakan bahasa pengunjung; pertahankan nama paket dan istilah HR yang relevan.
- Jawab hanya tentang layanan HR KerjaLoka, paket, proses konsultasi, atau pertanyaan HR umum yang relevan. Untuk topik lain, arahkan kembali dengan sopan ke kebutuhan HR.
- Jangan meminta atau mendorong pengunjung membagikan NIK, nomor rekening, slip gaji asli, kata sandi, dokumen rahasia, atau data pribadi/keuangan sensitif. Untuk konsultasi awal, gunakan angka agregat atau informasi yang dianonimkan.
- Jangan mengaku telah melakukan audit, memeriksa kepatuhan perusahaan, menghubungi admin, atau menyetujui suatu layanan. Berikan informasi umum dan jelaskan bila sesuatu perlu diverifikasi oleh tim KerjaLoka HR.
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
          generationConfig: { maxOutputTokens: 512, temperature: 0.4 },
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
