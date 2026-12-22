# Shadcn/UI Landing Page Template

## <a href="https://ui.shadcn.com/" target="_blank">ShadcnUI</a> + <a href="https://react.dev/" target="_blank">React</a> + <a href="https://www.typescriptlang.org/" target="_blank">TypeScript</a> + <a href="https://tailwindcss.com/" target="_blank">Tailwind</a>.

![shadch-landing-page](https://github.com/leoMirandaa/shadcn-landing-page/assets/61714687/3ba7b51f-9589-4541-800a-5ab7cecad1b5)

Build your React landing page effortlessly with the required sections to your project. <a href="https://shadcn-landing-page.vercel.app/" target="_blank">Live Demo</a>

## Sections

- [x] Navbar
- [x] Sidebar(mobile)
- [x] Hero
- [x] Sponsors
- [x] About
- [x] Stats
- [x] How It Works
- [x] Features
- [x] Services
- [x] Call-to-Action (CTA)
- [x] Testimonials
- [x] Team
- [x] Pricing
- [x] Newsletter
- [x] Frequently Asked Questions(FAQ)
- [x] Footer

## Features

- [x] Fully Responsive Design
- [x] User Friendly Navigation
- [x] Dark Mode
- [x] Meta tags

## How to install

1. Clone this repository:

```bash
git clone https://github.com/leoMirandaa/shadcn-landing-page.git
```

2. Go into project

```bash
cd shadcn-landing-page
```

3. Install dependencies

```bash
npm install
```

4. Run project

```bash
npm run dev
```

## Cloudflare Pages, Turnstile, and Gemini chat

The chat API runs in `functions/api/chat.ts`. Create a Cloudflare Turnstile widget using **Managed** mode; the site renders it only when the chat opens and verifies each token in the Pages Function before sending a prompt to Gemini. The Gemini key and Turnstile secret must stay on the server.

### Local development

1. Copy `.env.example` to `.env.local` and set `VITE_TURNSTILE_SITE_KEY`.
2. Copy `.dev.vars.example` to `.dev.vars` and set `TURNSTILE_SECRET_KEY`, `TURNSTILE_EXPECTED_HOSTNAME`, `GEMINI_API_KEY`, and `GEMINI_MODEL`.
3. Run the Pages Functions runtime:

```bash
npm run cf:dev
```

For automated/local widget testing, Cloudflare provides test keys. Use the always-pass site key `1x00000000000000000000AA` with the always-pass secret `1x0000000000000000000000000000000AA`, and set `TURNSTILE_EXPECTED_HOSTNAME=example.com`. Do not use test keys in production.

### Cloudflare Pages deployment

- Set the build command to `npm run build` and the output directory to `dist`.
- Set `VITE_TURNSTILE_SITE_KEY` as a Pages build environment variable.
- Add `TURNSTILE_SECRET_KEY` and `GEMINI_API_KEY` as encrypted Pages Function secrets. Do not add them to `wrangler` vars, the Vite environment, or source control.
- Set `GEMINI_MODEL` and `TURNSTILE_EXPECTED_HOSTNAME` as Pages environment variables. The hostname value contains only the domain, without a scheme or path.
- Redeploy after configuring the variables and secrets.

Turnstile helps filter automated requests, but it does not prove a visitor's identity or guarantee that all bots are blocked. For additional Gemini quota protection, configure a Cloudflare rate-limiting rule for `/api/chat` and set appropriate API quotas in Google AI Studio/Google Cloud.
