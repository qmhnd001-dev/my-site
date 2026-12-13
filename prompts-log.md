# Prompts used so far

## Prompt 1 (prompt1.txt)

Act as an expert Senior Frontend Engineer and UI/UX Product Designer specializing in Arabic EdTech SaaS platforms.
We are building a competitive, production-grade Saudi Qudurat & Tahsili study platform named "رَكْز" (RAKZ).

Strict Technical & Design Requirements for Phase 1:
1. Tech Stack: Next.js (App Router), TypeScript, Tailwind CSS, and Lucide React icons.
2. Localization & RTL: 100% Arabic interface with strict Right-to-Left layout (`dir="rtl"` and `lang="ar"`). Mobile-first responsive design featuring a thumb-friendly bottom navigation bar on mobile and a clean top header on desktop.
3. Eye-Care Color Palette & Typography (CRITICAL for long study sessions - avoid harsh pure white #FFFFFF or pure black #000000):
   - Font: `IBM Plex Sans Arabic` (weights 400, 500, 600, 700) via `next/font/google`.
   - Light Mode (Warm Kindle-like Paper): Main background `#F5F3EE`, card surfaces `#FAF9F6`, subtle borders `#E6E2D8`, primary text `#1E242B`, muted text `#57606A`, primary brand accent `#1F4E5B` (Calm Deep Teal), success/mastery `#2E7D6B`, distraction warning `#D97706`.
   - Include a smooth Dark Mode toggle (Eye-Care Dark: background `#14171A`, cards `#1E2227`, text `#E6E8EB`).
   - Layout style: Clean Bento Grid with generous whitespace, rounded-2xl cards, and zero flashy gradients.
4. Structured Curriculum Knowledge Base (`src/data/curriculum.ts`):
   - Create rich, realistic Saudi Qudurat & Tahsili data divided into 3 tracks:
     1) الكمي - منهجية المعاصر (Quantitative - Al-Moasser method)
     2) اللفظي - منهجية إيهاب (Verbal - Ehab method)
     3) التحصيلي - تجميعات غشام وعبدالكريم (Tahsili - Ghasham & Abdulkareem)
   - Include at least 3 core skills per track. Each skill object must contain:
     * `id`, `trackId`, `title`, `description`, `estimatedMinutes`
     * `summary30s`: "الزبدة في 30 ثانية" (concise rule/shortcut in Arabic)
     * `qiyasTrap`: "فخ قياس" (common student mistake to avoid in Arabic)
     * `teacherName`: e.g., "أ. إيهاب عبدالعظيم" or "أ. عماد الجزيري"
     * `youtubeUrl` & `timestampNote`: real/reference YouTube explanation link with specific timestamp note
     * `questions`: array of 4 authentic Qiyas-style MCQs (`id`, `questionText`, `options` [4 Arabic choices], `correctIndex`, `explanation` [detailed step-by-step Arabic solution]).
5. Core Pages for Phase 1:
   - `/` (Dashboard): Displays Exam Readiness score (%), Focus Battery level, Today's Micro-Mission card, and quick access to the 3 tracks.
   - `/library` (Smart Library & Tracks): Filterable view of the 3 tracks and their skills. Clicking a skill opens `/library/[skillId]` showing the 30s summary, Qiyas trap, embedded/linked teacher video card, and an interactive Skill Quiz with instant grading, step-by-step explanations, and progress persistence in `localStorage`.

Build the project structure, rich Arabic dataset, and core pages cleanly with zero TypeScript or runtime errors.

## Prompt 2 (prompt2.txt)

Act as an expert Senior Full-Stack Engineer and EdTech Product Designer.
We are upgrading "رَكْز" (RAKZ) to deliver an authentic split-screen Interactive E-Book & Scratchpad experience backed by a 9-chapter Tahsili Math curriculum, non-repeating Qudurat/Tahsili question banks, direct integration with the `@daralharf-CH` YouTube channel for math explanations, a fast-paced Play-and-Solve game, and Phase 2 core features. Maintain our Eye-Care Warm Paper & Soft Dark Mode theme, `IBM Plex Sans Arabic` font, and strict RTL layout (`dir="rtl"`).

PART 1 — Split-Screen Interactive Book, Scratchpad & Popup Video ("الكتاب التفاعلي + سبورة الحل + فيديو الشرح المنبثق") at `/library/[skillId]`:
1. Two-Page Open Book Layout (Desktop Split-Screen / Mobile Tabbed Toggle):
   - **Right Page (صفحة الشرح والقوانين):** Displays structured lesson explanations with highlighted key rules ("الزبدة في 30 ثانية"), highlighted amber callouts for "فخ قياس" (Qiyas traps), step-by-step solving strategies, and a prominent **"فيديو الشرح" (Watch Lesson Video)** button directly beneath each rule/example card.
   - **Left Page (صفحة الأسئلة التفاعلية):** Displays numbered Qiyas/Tahsili-style MCQ cards with 4 clickable options (`أ`, `ب`, `ج`, `د`), instant grading, detailed step-by-step solution reveal, bookmark button, and report-question icon.
   - **Top Book Toolbar:** Includes "التالي" (Next Lesson), "السابق" (Previous Lesson), and a prominent **"سبورة الحل" (Scratchpad Whiteboard)** toggle button.
2. In-App Lightbox Video Modal + `@daralharf-CH` Channel Fetcher (`/api/youtube-daralharf`):
   - Build a backend route `/api/youtube-daralharf?topic=...` that fetches matching lesson videos from the official YouTube channel `https://www.youtube.com/@daralharf-CH/videos` (using YouTube channel RSS feed / search API fallback with curated Dar Al-Harf video IDs) so students get real math explanation videos from `@daralharf-CH` inside the app.
   - Clicking **"فيديو الشرح"** opens a centered dark-backdrop modal overlay (`z-50`) above the book page with an embedded `youtube-nocookie.com/embed` player (plus channel video selector & custom URL input) and a clear close button (`X`).
3. Interactive Drawing Scratchpad Overlay ("سبورة الحل"):
   - Clicking "سبورة الحل" activates a smooth HTML5 Canvas overlay directly on top of the split-screen book (touch, stylus, and mouse support) so the student can write equations and draw geometry right over the questions! Include floating controls: Pen colors (dark ink, teal, red, yellow highlighter), stroke thickness, Eraser, Clear Board, and Close button.

PART 2 — Comprehensive 9-Chapter Tahsili Math + Non-Repeating Qudurat Banks:
4. Structured Curriculum & Modular Banks (`public/banks/` + `src/lib/questionBank.ts`):
   - Build all 9 core Tahsili Math chapters with original, newly authored practice problems (do NOT copy copyrighted PDF text verbatim; author fresh problems covering the exact same mathematical rules and patterns):
     1) المنطق الرياضي والهندسة (Mathematical Logic & Geometry)
     2) المثلثات والمضلعات (Triangles & Polygons)
     3) الأشكال الرباعية والتشابه والتحويلات (Quadrilaterals, Similarity & Transformations)
     4) الدائرة (Circles)
     5) الدوال والمتباينات والمصفوفات (Functions, Inequalities & Matrices)
     6) كثيرات الحدود ودوالها (Polynomials & Their Functions)
     7) الدوال العكسية والجذرية والنسبية (Inverse, Radical & Rational Functions)
     8) المتتابعات والمتسلسلات (Sequences & Series)
     9) الاحتمالات والإحصاء (Probability & Statistics)
   - Also maintain modular JSON banks for Qudurat (`public/banks/einstein-quant.json` and `public/banks/leaks-verbal.json`) with 180+ total starter questions across all tracks, engineered to scale to 5,000+ questions.
5. Strict Zero-Repeat Student Engine + Bulk Importer:
   - Track solved `questionId`s in `localStorage` so questions NEVER repeat unless reset. Show progress counters and include a Bulk Importer modal to paste/upload JSON or CSV question sets.

PART 3 — Play-and-Solve Qiyas Game ("تحدي البرق - العب وحل") at `/game`:
6. Fast-Paced Gamified Arena:
   - 60-second & 3-Hearts (❤️❤️❤️) speed-solving game pulling rapid math, quant, and verbal questions.
   - Features: Streak Combo Multiplier (`x2`, `x3`, `x4`), `+3s` time bonus for consecutive correct answers, toggleable Web Audio sound effects, High Score persistence in `localStorage`, and Focus Battery charge rewards.

PART 4 — Smart Tutor, Deep Focus & Plan:
7. "المدرس الخاص AI" at `/tutor`: Connected to our curriculum, Dar Al-Harf video fetcher (`/api/youtube-daralharf`), and question banks (`/api/tutor`), rendering a Tutor Card with popup/embedded video, rule summary, Qiyas trap, and an unrepeated practice question.
8. "غرفة التركيز ومكافحة التشتت" at `/focus`: Fullscreen focus timer (25m, 45m, or Qiyas Sprint) using `Page Visibility API` & `window.blur` to detect tab-switching, trigger a "مخالفة تشتت" alert + Web Audio tone, deduct from "بطارية التركيز", and log escape attempts.
9. "مسار الجرعات اليومية وصندوق الطوارئ" at `/plan`: Generates daily micro-missions from unrepeated questions and auto-activates **72-Hour Emergency Mode ("صندوق الطوارئ")** when exam <= 3 days away (serving only previously missed questions + rule flashcards).
10. Navigation:
    - Update mobile bottom nav and desktop header cleanly: الرئيسية (`/`), الكتاب والبنوك (`/library`), العب وحل (`/game`), المدرس الخاص (`/tutor`), التركيز (`/focus`), الخطة (`/plan`).

Verify zero TypeScript errors and ensure `npm run build` succeeds cleanly.

## Prompt 3 (opencode-prompt.md — this prompt)

# Prompt for OpenCode: RAKZ -> "Nabaa" (نبع), static export + exam-hall integration

You are a senior Next.js engineer. Work inside `rakz-platform`. The project must deploy on GitHub Pages at `https://qmhnd001-dev.github.io/my-site/` (repo `qmhnd001-dev/my-site`) and keep `npm run dev` working at `http://localhost:3000/`.

IMPORTANT CONTEXT: the repo's Pages site currently serves a standalone static exam-hall game at its root. Deploying the Next export will replace it, so the game must be carried inside the export (task 5). Do not delete it from the repo before task 5 is done.

Keep: warm paper theme + dark mode, IBM Plex Sans Arabic, RTL, the split-screen book at /library/[skillId], the scratchpad overlay, banks in public/banks, zero-repeat tracking, /game, /focus, /plan.

Tasks, in order:

1. Branding. The competition brand is "نبع" (Nabaa). Replace every visible "رَكْز" / "RAKZ" with "نبع" (titles, header, metadata, footer). Keep route paths unchanged.

2. next.config.mjs. When `process.env.GITHUB_PAGES === 'true'`: `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, `basePath: '/my-site'`. Do NOT set `assetPrefix` separately (basePath already sets it). Otherwise leave dev config clean. Create `src/lib/basePath.ts` exporting `withBase(path)` using `process.env.NEXT_PUBLIC_BASE_PATH || ''`, and use it for every `fetch('/banks/...')`, `<img>`, `<audio>` and plain `<a href>` to a public file. Add `public/.nojekyll`.

3. Static-export compatibility. Remove `src/app/api`. Move the tutor matching into `src/lib/clientServices.ts`. Browsers cannot read YouTube's RSS feed (CORS), so do NOT fetch the @daralharf-CH channel at runtime. Instead create `public/data/videos.json` (chapter id -> list of {title, videoId}); leave the lists EMPTY, I will fill real IDs. The video modal embeds `youtube-nocookie.com/embed/<id>` when an id exists, supports pasting a custom YouTube URL, and otherwise shows a button linking to https://www.youtube.com/@daralharf-CH/videos. Never invent video IDs. Add `generateStaticParams()` to `/library/[skillId]`.

4. Honesty fixes in content.
   - Delete every invented `timestampNote` and the real teachers' names / "منهجية ..." / "تجميعات ..." labels in `src/data/curriculum.ts` (we have no verified timestamps and no permission to attribute). Keep the lesson text. Track titles become plain: "الكمي", "اللفظي", "التحصيلي".
   - "/tutor" is rule matching, not AI. Rename it "مرشد الدرس" and remove any "AI" wording.
   - Terminology: 90° pairs are "متتامتان" (complementary) and 180° pairs are "متكاملتان" (supplementary). Fix in mathChapters.ts, banks and generator.
   - `tahsili-functions-q2` asks for the domain but the answer is the excluded value. Reword to "ما القيمة المستبعدة من مجال الدالة ...؟".
   - In `scripts/generate-banks.mjs` and the banks: never output placeholder options ("خيار مساعد N"); when fewer than 4 distinct options exist, generate real distractors. Round numbers (no float artifacts like 4.8999999 or 110.00000001). Fix text bugs: "العاشر الثاني عشر", "مصفوفة مصفوفة", "الصينات" -> "الصادات", the stray "M =" in a circle explanation, "نتربيع" -> "نربّع". Rename bank files/ids: `leaks-verbal` -> `verbal`, `einstein-quant` -> `quant` (update all imports). Regenerate banks and verify with a script that no option equals another and none contains "خيار مساعد".

5. Exam hall integration. I will provide a folder `hall/` (index.html, assets/, data/, sounds/). Copy it to `public/hall/` unchanged. Add a nav item and a home card "قاعة الاختبار (محاكاة)" linking with a plain `<a href={withBase('/hall/')}>` (not next/link). Add a welcome step on first visit (and on `/`): name, optional email, target exam (القدرات/التحصيلي), exam date; save in localStorage only; NO password or account. Then offer two big choices: "ادرس" (library + plan) and "جرّب محاكاة الاختبار" (hall). The exam date feeds /plan.

6. `.github/workflows/deploy.yml`: on push to main and manual dispatch; permissions contents:read, pages:write, id-token:write; steps checkout, setup-node 20 with npm cache, `npm ci`, `GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/my-site npm run build`, `actions/upload-pages-artifact` path `./out`, `actions/deploy-pages`.

7. `prompts-log.md` in the project root: append, verbatim and in order, the real prompts used so far (prompt1.txt, prompt2.txt, and this prompt), each with a short heading. Do not rewrite or polish them.

8. Verify: `GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/my-site npm run build` has zero TypeScript and lint errors; `out/hall/index.html` exists; serve `out` under the `/my-site` prefix and confirm /my-site/, /my-site/library/<an id>/ and /my-site/hall/ all load, with banks and sounds returning 200. Report the exact commands and results. If something fails, fix it, do not skip it.

9. Finish with the exact git commands to push to `qmhnd001-dev/my-site` and the click path to set Settings > Pages > Source = "GitHub Actions".

## Prompt 4 (2026-12-13 — opencode-fahm.md)

# OpenCode task: rename the site to "فهم" (Fahm) and ship the new hall build

Work inside `rakz-platform`. Do not change routes or the static-export setup that already works.

1. Branding. Replace every visible "نبع" / "Nabaa" with "فهم" (header, titles, metadata, footer, home page, welcome step, prompts text shown in the UI). Keep route paths and localStorage keys unchanged so saved progress still works.

2. Hall build. I replaced the folder `public/hall/` with a new version (index.html, assets/, data/, sounds/). Do not edit anything inside `public/hall/`. It now has two modes: a computer-based exam and a paper-based exam (question booklet plus a bubble answer sheet). Update the home card and nav label "قاعة الاختبار" to say "قاعة الاختبار (محوسب وورقي)". The link stays `withBase('/hall/')`.

3. Prompts log. Append this request verbatim to `prompts-log.md` under a heading with today's date. Do not rewrite older entries.

4. Verify: `GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/my-site npm run build` finishes with zero TypeScript and lint errors; `out/hall/index.html` and `out/hall/assets/desk.webp` exist; serve `out` under `/my-site` and confirm `/my-site/`, `/my-site/hall/` and `/my-site/hall/assets/desk.webp` return 200. Report the commands and results.

5. End with the git commands: `git add -A`, `git commit -m "Rename to Fahm, add paper exam mode"`, `git push origin main`.

## Prompt 5 (2026-12-13 — opencode-fahm2.md)

# OpenCode task: fresh start on every visit, real lesson videos, log

Work inside `rakz-platform`. Keep the static export and `/my-site` base path working.

1. Fresh start. The site must feel new to every visitor, so progress and profile data live only for the browser session.
   - Replace `localStorage` with `sessionStorage` for the profile (name, target exam, exam date), progress, streaks, zero-repeat tracking and focus state. Keep the same keys, and wrap reads and writes in try/catch.
   - Remove every "welcome back" wording ("مرحبًا بعودتك"). Show the welcome step first for a new session, and after it use the neutral greeting "أهلاً بك في فهم".
   - Remove seeded or demo numbers from the dashboard: with no saved data show 0 / empty states ("لم تبدأ بعد"), never percentages or counts that were not earned in this session.
   - Add a small "ابدأ من جديد" button that clears the session data and returns to the welcome step.

2. Lesson videos. The file `videos-found.json` (in this folder) has candidate YouTube videos per chapter id, found by search; they have not been watched.
   - Merge them into `public/data/videos.json` using the schema the video modal already reads. Keep each video's title exactly as given. Do not add any id that is not in that file.
   - Under each lesson video show a "تدرّب على الدرس" block with 3 questions taken from the existing question banks for that chapter, with instant feedback. Do not label them as questions from the video.
   - Keep the "ابحث عن الدرس في يوتيوب" fallback link when a chapter has no video or the embed fails to load.

3. Prompts log. Append this request verbatim to `prompts-log.md` under a heading with today's date.

4. Verify: `GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/my-site npm run build` finishes with zero TypeScript and lint errors; serve `out` under `/my-site` and confirm `/my-site/`, a `/my-site/library/<chapter>/` page and `/my-site/hall/` return 200. Open the library page in a fresh browser profile and confirm the dashboard shows empty states. Report the commands and results.

5. End with: `git add -A`, `git commit -m "Fresh session start, lesson videos"`, `git push origin main`.
