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
