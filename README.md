# KerjaLoka HR — AI-Powered HR Consulting Landing Page

Built with [Shadcn UI](https://shadcn.com) + [React](https://react.dev) + [TypeScript](https://typescriptlang.org) + [Tailwind CSS](https://tailwindcss.com), powered by **Cloudflare Pages Functions**, **Cloudflare Turnstile**, and **Google Gemini API**.

A responsive, conversion-focused landing page for **KerjaLoka HR**, featuring a multilingual AI consultation assistant and a privacy-safe hybrid WhatsApp lead handoff.

View Demo: https://hr-landing-page.pages.dev/

## Key Features & Architecture

- [x] **Responsive Landing Page & Theme Support:** Mobile-first sections (Navbar, Hero, Workflow, Services, Pricing, FAQ, Testimonials, Team) with seamless Light/Dark mode.
- [x] **Asset Optimization:** Converted primary visual assets to lazy-loaded **WebP** (~88.8% size reduction) for faster Core Web Vitals.
- [x] **Multilingual AI HR Consultant:** Server-side integration with **Google Gemini (`Flash-Lite`)** using structured `systemInstruction` guardrails, automatic language matching, and a 10-message sliding window.
- [x] **Multi-Layered Endpoint Security (`/api/chat`):**
  - Server-side **Cloudflare Turnstile** (Managed mode) token verification on every request.
  - Strict `Origin` header validation, JSON payload validation, and a `500`-character input cap.
  - Graceful `429` rate-limit fallback directing visitors to WhatsApp.
- [x] **Privacy-Safe WhatsApp Handoff:** Copies the AI consultation summary to the user's local clipboard while opening `wa.me` with a generic greeting—preventing sensitive business details from leaking into browser history or URL logs.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Shadcn UI, Lucide React
- **Backend & Edge:** Cloudflare Pages Functions (`/api/chat`), Wrangler CLI
- **AI & Security:** Google Gemini API (`Flash-Lite`), Cloudflare Turnstile

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Copy `.env.example` to `.env` and set your public Turnstile site key:
     ```env
     VITE_TURNSTILE_SITE_KEY=your_turnstile_site_key
     ```
   - Copy `.dev.vars.example` to `.dev.vars` and set your server-side secrets:
     ```env
     TURNSTILE_SECRET_KEY=your_turnstile_secret_key
     TURNSTILE_EXPECTED_HOSTNAME=localhost
     GEMINI_API_KEY=your_gemini_api_key
     GEMINI_MODEL=gemini-3.5-flash-lite
     ```

3. **Run the local Cloudflare Pages runtime:**
   ```bash
   npm run cf:dev
   ```
   Open `http://localhost:8788` in your browser. *(Use `localhost` instead of `127.0.0.1` so Turnstile hostname verification matches).*

## Cloudflare Pages Deployment

1. Connect the repository to **Cloudflare Pages** using the **React (Vite)** preset:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
2. Configure **Environment Variables** in Cloudflare Pages (**Settings > Environment Variables**):
   - `VITE_TURNSTILE_SITE_KEY` *(Build variable)*
   - `TURNSTILE_SECRET_KEY` *(Encrypted secret)*
   - `GEMINI_API_KEY` *(Encrypted secret)*
   - `GEMINI_MODEL` *(e.g., `gemini-3.5-flash-lite`)*
   - `TURNSTILE_EXPECTED_HOSTNAME` *(Your production domain without `https://`, e.g., `hr-landing-page.pages.dev`)*
3. Add your production hostname to the **Turnstile** widget settings in the Cloudflare Dashboard and trigger a deployment.

## License & Attribution

This project is licensed under the MIT License (see the [LICENSE](./LICENSE) file for details). Base UI template originally adapted from [leoMirandaa/shadcn-landing-page](https://github.com).