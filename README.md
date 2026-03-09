# Portfolio

A developer portfolio inspired by [gm-dev](https://gm-dev-rho.vercel.app/), built with **Next.js**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Terminal-style hero** — Code-block intro with your name and status
- **About** — Short bio + stats (years experience, projects)
- **Expertise** — Four focus areas (Front-End, UI/UX, State Management, Performance)
- **Career** — Timeline of roles and companies
- **Selected Works** — Project cards with tech tags
- **Tech marquee** — Scrolling list of technologies
- **Contact** — Links (email, phone, GitHub, LinkedIn) + contact form

## Requirements

- **Node.js >= 20.9.0** (Next.js 16 requirement). If you use Node 18, upgrade with `nvm install 20` or install from [nodejs.org](https://nodejs.org/).

## Getting started

```bash
cd portfolio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Customize

1. **Hero** — Edit `src/components/Hero.tsx`: change name, tagline, and the terminal code block.
2. **About** — Edit `src/components/About.tsx`: bio text and stats (e.g. years, project count).
3. **Career** — Edit `src/components/Career.tsx`: replace the `jobs` array with your roles.
4. **Projects** — Edit `src/components/Projects.tsx`: replace the `projects` array with your work.
5. **Contact** — Edit `src/components/Contact.tsx`: update email, phone, GitHub, LinkedIn in the `links` array.  
   The form is client-side only; hook it up to an API (e.g. Formspree, Resend) to send emails.
6. **Metadata** — Edit `src/app/layout.tsx`: update `title` and `description`.

## Deploy

Deploy on [Vercel](https://vercel.com) (recommended) or any Node-compatible host. Ensure the environment uses Node 20+.
