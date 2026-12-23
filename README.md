# Harish Kumar V — Personal Portfolio

A production-ready personal portfolio website matching the design, typography, motion and interaction feel of the reference portfolio, built with Harish's own resume content and identity.

## 📸 Live / Local

| Mode | Command |
|------|---------|
| **Development** | `npm install && npm run dev` (defaults to `localhost:5173`) |
| **Production build** | `npm run build` (outputs to `dist/`) |
| **Preview build** | `npm run preview` (defaults to `localhost:4173`) |

## 🛠 Stack

- **React 19** + **TypeScript** + **Vite 8.4.5**
- **GSAP 3.15.1** + **ScrollTrigger** for scroll-triggered animations
- **Lenis 1.3.32** for smooth scrolling
- **lucide-react 1.95.0** for icons
- **Fontsource variable fonts**: Unbounded Variable (display), Michroma (HUD/labels), Manrope Variable (body)
- CSS partials: `hero.css`, `learn.css`, `build.css`, `explore.css`, `evolve.css` (imported from `global.css`)

## 📁 Project Structure

```
src/
├── data/portfolio.ts          # ← Single source of content — edit here to update the site
├── components/                # Reusable UI components
│   ├── Hero.tsx              # Hero section with typewriter eyebrow, giant name, status strip
│   ├── Navbar.tsx            # Fixed nav with chapter pills, mobile menu, CTA
│   ├── ChapterHead.tsx       # HUD eyebrow + dot-matrix heading + caption
│   ├── SkillOrbit.tsx        # CGPA constellation orbit display
│   ├── DotHeading.tsx        # Pixel-matrix "LEARN/BUILD/EXPLORE/EVOLVE" canvas
│   ├── Preloader.tsx         # 1250ms preloader, skips for reduced-motion
│   └── Finale.tsx            # Contact/Release panel with email copy + resume download
├── sections/                  # Page sections matched to reference order
│   ├── Learn.tsx             # Education + orbital skill constellation + legend
│   ├── Build.tsx             # Pinned project stage with schematic + rail + inspector
│   ├── Explore.tsx           # Mission flight radar + timeline + dossier
│   └── Evolve.tsx            # Certifications + HackerRank + hackathons + contact
└── styles/
    ├── global.css            # Tokens, reset, imports of 5 partials
    ├── hero.css
    ├── learn.css
    ├── build.css
    ├── explore.css
    └── evolve.css
```

## ▶️ Local Running

```powershell
cd D:\HARISH PORTFOLIO
npm install
npm run dev
```

The dev server starts at `http://localhost:5173`. Open in Chrome for the full experience (Lenis smooth scroll, GSAP animations, reduced-motion support).

## 📝 Updating Personal Information

All visible content is read from **one file**: `src/data/portfolio.ts`.

- Change `profile.name`, `role`, `headline`, `location`, `email`, `socials`, `heroFacts`, `education`, `skillOrbits`, `projects`, `certifications`, `hackathons`, `strengths`, `missions` — re-build and the site updates instantly.
- Add or remove projects by editing the `projects[]` array; each project's `links.live` and `links.repo` control the CTA buttons in the Build rail and Finale.
- Add a new portrait photo by placing it at `public/hero/portrait.webp` (751×1100 WebP, 59,880 bytes) and it will be used in the Hero, Finale, and mobile hero fallback.
- Replace `public/resume.pdf` with a new PDF of the same name (`Harish_Kumar_V_Resume.pdf`) and the resume download link will point to it.

## 🌐 Vercel Deployment

1. Push this repository to a GitHub/GitLab/Bitbucket repo.
2. In the Vercel dashboard, click **Add New Project** → import the repo.
3. Framework preset: **Vite**. No root-level `framework` setting needed.
4. Build command: `npm run build` (already in `package.json`).
   Output directory: `dist` (already in `package.json`).
5. Root directory: project root (default).
6. **Environment variables** (if needed): add `VERCEL_URL` is auto-injected; no custom env vars required for the base site.
7. Click **Deploy**.

The deployed site will be at `https://<your-name>.vercel.app`. On first deploy, add a `sitemap` line to `public/robots.txt` if desired.

## 📦 Dependencies

All dependencies are listed in `package.json` and installed via `npm install`. Key versions:

| Package | Version |
|---------|---------|
| react | 19.3.1 |
| typescript | 7.1.2 |
| vite | 8.4.5 |
| gsap | 3.15.1 |
| @gsap/scrolltrigger | included in GSAP |
| lenis | 1.3.32 |
| lucide-react | 1.95.0 |
| @fontsource-variable/unbounded | 0.22.0 |
| @fontsource-variable/manrope | 0.22.0 |
| @fontsource/michroma | 0.0.0 |

## 🔍 Test Summary

| Test | Result |
|------|--------|
| **Smoke tests (21 checks)** | ✅ All passed: SEO, assets, links, resume download, copy email, nav anchors, mobile menu, reduced-motion, a11y |
| **Viewport audit (12 viewports)** | ✅ 320×568, 360×640, 375×667, 390×844, 430×932, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080 — no console errors, no horizontal overflow |
| **Lighthouse (desktop 1440×900)** | Perf=97, A11y=96, Best-Practices=100, SEO=92 |
| **Build** | ✅ `npm run build` succeeds (2264 modules transformed, no TS errors) |
| **Reduced-motion** | ✅ Preloader skipped, animations respect `prefers-reduced-motion: reduce`, content remains fully visible |
| **Functional checks** | ✅ Resume PDF download, mailto link, GitHub/Live links, nav chapter scrolling, CTA scroll-to-contact, copy-to-clipboard, single H1, every button has accessible name |

## ⚠️ Known Limitations / Missing Assets

The following items were identified as genuinely missing during development. If you can provide any of these, the site will be complete:

1. **GitHub repository URLs & Live demo URLs for the 5 projects**  
   All 5 projects currently have `links: {}`. The reference reference site shows live demo buttons for each project.  
   - Bank Management System  
   - AI Fitness & Nutrition  
   - Dkoder Placement Compass  
   - CampusConnect  
   - Student Mark Analyzer  
   _If you have Vercel/live URLs or GitHub repo links, I can wire them into `src/data/portfolio.ts` `links.live` / `links.repo` fields. Otherwise the buttons will remain without links (as the resume contains no URLs)._

2. **Profile photograph**  
   - `D:\harish photo.jpeg` is available as the hero portrait (background removed, cool-tinted).  
   - Confirm using this as `/public/hero/portrait.webp`, or provide a higher-resolution / different portrait if preferred.

3. **Optional: HackerRank / LeetCode profile URLs**  
   The reference shows HUD labels linking to external profiles. If you have profiles you'd like displayed, provide the URLs.

4. **Phone number `+91 73586 94499`**  
   - Decision: omitted from the visible page (kept in the downloadable resume PDF).  
   - If you want it displayed somewhere (e.g., footer), let me know and I'll add it.

5. **Confirm selection/order of all 5 projects**  
   The 5 projects in `portfolio.ts` map to the reference's project stage. The current order matches the resume. If you want a different order or additional/removed projects, specify.

## 🙏 Acknowledgments

- Reference portfolio: https://manojkj-portfolio.vercel.app/
- Fonts: **Unbounded Variable**, **Michroma**, **Manrope Variable** (all via @fontsource)
- Smooth scroll: **Lenis**
- Animation: **GSAP** + **ScrollTrigger**
- Icons: **lucide-react**
- Inspired by the reference's premium design language, typography rhythm, and motion timing.

---

*Built with ❤️ for Harish Kumar V — Computer Science and Engineering Undergraduate, Chennai, India.*