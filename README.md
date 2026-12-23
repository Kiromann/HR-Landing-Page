# KerjaLoka HR — AI-Powered HR Consulting Landing Page

Built with [Shadcn UI](https://shadcn.com) + [React](https://react.dev) + [TypeScript](https://typescriptlang.org) + [Tailwind CSS](https://tailwindcss.com), powered by **Cloudflare Pages Functions**, **Cloudflare Turnstile**, and **Google Gemini API**, complete with **Docker container hardening**, **Playwright QA Automation**, and **DevSecOps CI/CD pipelines**.

A responsive, conversion-focused landing page for **KerjaLoka HR**, featuring a multilingual AI consultation assistant and a privacy-safe hybrid WhatsApp lead handoff.

## Key Features & Architecture

- [x] **Responsive Landing Page & Theme Support:** Mobile-first sections (Navbar, Hero, Workflow, Services, Pricing, FAQ, Testimonials, Team) with seamless Light/Dark mode (`375px`–`1440px`).
- [x] **Asset Optimization:** Converted primary visual assets to lazy-loaded **WebP** (~88.8% size reduction) for faster Core Web Vitals.
- [x] **Multilingual AI HR Consultant:** Server-side integration with **Google Gemini (`Flash-Lite`)** using structured `systemInstruction` guardrails, automatic language matching, and a 10-message sliding window.
- [x] **Multi-Layered Endpoint Security (`/api/chat`):**
  - Server-side **Cloudflare Turnstile** (Managed mode) single-use token verification on every request.
  - Strict `Origin` header validation, JSON content-type checks, and a `500`-character input cap.
  - Graceful `429` rate-limit fallback directing visitors to WhatsApp.
- [x] **Privacy-Safe WhatsApp Handoff:** Copies the AI consultation summary to the user's local clipboard while opening `wa.me` with a generic greeting—preventing sensitive business details from leaking into browser history or URL logs.
- [x] **Hardened Containerization (Docker):** Multi-stage build running Nginx as a non-root user (`uid=101`) on port `8080`, read-only root filesystem, `no-new-privileges`, and an active `/health` endpoint.
- [x] **DevSecOps & QA Automation CI/CD:** Automated GitHub Actions workflow running TypeScript/ESLint gates, **Gitleaks** secret scanning, **Playwright** E2E & API security tests, **Trivy** container vulnerability scanning, and immutable image delivery to **GitHub Container Registry (GHCR)**.

## Tech Stack

- **Frontend:** React.js, TypeScript, Vite, Tailwind CSS, Shadcn UI, Lucide React
- **Backend & Edge:** Cloudflare Pages Functions (`/api/chat`), Wrangler CLI
- **AI & AppSec:** Google Gemini API (`Flash-Lite`), Cloudflare Turnstile
- **Containers, QA & DevSecOps:** Docker, Docker Compose, Nginx (Alpine), GitHub Actions, GitHub Container Registry (GHCR), Playwright, Gitleaks, Trivy

## Local Development (Cloudflare Pages Runtime)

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
   Open `http://localhost:8788` in your browser.

## Containerization & Local Docker Verification

Build and run the hardened Nginx static container locally:

```bash
# Build and start container in detached mode
docker compose up -d --build

# Verify container health and non-root execution
docker compose ps
curl -i http://127.0.0.1:8080/health
curl -i http://127.0.0.1:8080/
docker compose exec web id
```

## QA Automation & DevSecOps Pipeline

Run automated E2E UI and API security tests locally against the Wrangler runtime:

```bash
npx playwright test
```

On every Pull Request and push to `main`, `.github/workflows/devsecops-pipeline.yml` automatically enforces:
1. **Static & Build Gate:** `tsc --noEmit`, ESLint, and Vite production build.
2. **Secret Scanning:** Full-history credential check with **Gitleaks**.
3. **QA Automation:** Headless **Playwright** tests validating mobile viewport (`375px`) overflow, chat privacy disclaimers, and `/api/chat` security rules (`403` foreign Origin, `400` >500-char payload & missing token, `415` invalid Content-Type).
4. **Container Security & Smoke Test:** **Trivy** vulnerability scan (`HIGH`/`CRITICAL` blocking gate) and live `/health` + non-root UID verification.
5. **GHCR Delivery:** Publishes verified images to `ghcr.io/<owner>/kerjaloka-hr-web` tagged with `:<commit-sha>` and `:latest`.

## Cloudflare Pages Deployment

1. Connect the repository to **Cloudflare Pages** using the **React (Vite)** preset (`Build command: npm run build`, `Build output directory: dist`).
2. Configure **Environment Variables** (**Settings > Environment Variables**):
   - `VITE_TURNSTILE_SITE_KEY` *(Build variable)*
   - `TURNSTILE_SECRET_KEY` *(Encrypted secret)*
   - `GEMINI_API_KEY` *(Encrypted secret)*
   - `GEMINI_MODEL` *(e.g., `gemini-3.5-flash-lite`)*
   - `TURNSTILE_EXPECTED_HOSTNAME` *(Production domain without `https://`, e.g., `hr-landing-page.pages.dev`)*
3. Register the production hostname in the **Cloudflare Turnstile** widget settings and trigger a deployment.

## License & Attribution

This project is licensed under the MIT License (see the [LICENSE](./LICENSE) file for details). Base UI template originally adapted from [leoMirandaa/shadcn-landing-page](https://github.com).