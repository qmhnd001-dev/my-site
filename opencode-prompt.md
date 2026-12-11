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
