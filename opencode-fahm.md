# OpenCode task: rename the site to "فهم" (Fahm) and ship the new hall build

Work inside `rakz-platform`. Do not change routes or the static-export setup that already works.

1. Branding. Replace every visible "نبع" / "Nabaa" with "فهم" (header, titles, metadata, footer, home page, welcome step, prompts text shown in the UI). Keep route paths and localStorage keys unchanged so saved progress still works.

2. Hall build. I replaced the folder `public/hall/` with a new version (index.html, assets/, data/, sounds/). Do not edit anything inside `public/hall/`. It now has two modes: a computer-based exam and a paper-based exam (question booklet plus a bubble answer sheet). Update the home card and nav label "قاعة الاختبار" to say "قاعة الاختبار (محوسب وورقي)". The link stays `withBase('/hall/')`.

3. Prompts log. Append this request verbatim to `prompts-log.md` under a heading with today's date. Do not rewrite older entries.

4. Verify: `GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/my-site npm run build` finishes with zero TypeScript and lint errors; `out/hall/index.html` and `out/hall/assets/desk.webp` exist; serve `out` under `/my-site` and confirm `/my-site/`, `/my-site/hall/` and `/my-site/hall/assets/desk.webp` return 200. Report the commands and results.

5. End with the git commands: `git add -A`, `git commit -m "Rename to Fahm, add paper exam mode"`, `git push origin main`.
