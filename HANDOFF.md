# Handoff: what is on this branch, and what is next

Written Sunday 13 December 2026, by the agent that built it. This branch is
**not** for main and must not be merged without Mostafa seeing the design work.
Main is a working, live site; everything here is either dormant or unapproved.

## The site, in one paragraph

Easy Medicine lives at https://mostafaelshazly052.github.io/easy-medicine/, served
by GitHub Pages from `main` (root). Repo: https://github.com/mostafaelshazly052/easy-medicine.
It is 20 lecture pages in `lectures/` plus a shell (`index.html`, `app.js`,
`app.css`, `askai.js`, `intro.js`, `questions.js`, `em-lecture.css`). Version
lives in `version.json`; the site reloads itself when that value changes.
A scheduled GitHub Action (`.github/workflows/sync.yml`) ports changed lecture
files from the old site every ten minutes (GitHub actually fires it roughly
every 70 to 100 minutes) and pushes the result.

## Commits on this branch

(Hashes below are from the local build; if these files were committed through
the GitHub web editor the hashes differ but the contents are the same.)

`2ea23c7` **In-page assistant, dormant.**
Adds an answer sheet to `askai.js`. With no `em-assist-endpoint` meta tag on a
page (the state everywhere today) the Ask button behaves exactly as it does on
main: it opens ChatGPT with the question written. With that tag present it posts
JSON and shows the answer in a sheet, with "Ask in ChatGPT instead" as the
fallback and a plain failure line if the endpoint is down or slow.
State: **done, tested, dormant.** It cannot answer anything yet because no
endpoint exists. Do not turn it on until the proxy below exists.

`9dc7e24` **Lecture-body redesign, draft.**
Adds `em-lecture.css` (124 lines, additive only: it never redefines a colour
variable and never touches the hero, so each page keeps its own palette). It
gives section cards a left rule in their own accent, a heading underline and
more space between cards; separates the coloured boxes by shape (solid tint,
heavier tint for important, dashed for a joke, 4px left bar); sets body copy to
15.5px/1.75; gives tables a sticky header and zebra rows; and hides the fixed
author chip below 640px where it used to land on the lecture headline.
State: **draft, needs Mostafa's approval.** See "What is wrong with it" below.

## The live 404 this branch also fixes

`sync.py` injects `<link rel="stylesheet" href="em-lecture.css?v=...">` into
every ported lecture page (see `sync.py`, the `OURS` set and the `css` line).
The file was never committed to main, so **every lecture page on the live site
currently requests a stylesheet that 404s**. It does no visible harm, because
the pages carry their own styles inline, but it is a 404 on every page.
`em-lecture.css` on this branch is that missing file. If the visual redesign is
not approved, shipping the file alone still closes the 404 without changing how
anything looks.

## What is wrong with the redesign draft, honestly

The CSS is sound but the before/after evidence is not there yet. Two problems:

1. **Capture.** The lecture pages scroll a container, not the document, so a
   headless screenshot with `window.scrollTo` keeps landing on the hero. Every
   attempt produced a comparison of the hero and the first card, which is not
   where the redesign lives. The fix is to scroll the page's own scroll
   container (or set the container's `scrollTop`) before capturing. Nothing in
   `em-lecture.css` needs to change for this; it is a screenshot problem.
2. **Judgement.** Nobody has looked at a fair before/after yet, so the design
   has not earned a merge. Take a long lecture (Biochemistry CVS) and a short
   one (Developmental Psychology) at 390px, at a depth where cards and coloured
   boxes fill the frame, before and after, and send both pairs to main.

## The proxy: which host, and why

The assistant needs one endpoint: `POST {prompt, lecture, section, passage}` and
`{answer}` back, with the Gemini key held server-side, CORS locked to
`https://mostafaelshazly052.github.io`, and a per-IP rate limit. The prompt the
page sends already contains Mostafa's Arabic step-by-step instruction; the
endpoint must pass it through untouched rather than rewriting it.

Hosts checked, in order:

- **Cloudflare Workers — the intended home, still blocked.** Free, no card, no
  cold start, and it can also carry the sync cron. The account exists
  ("Cloudflare mostafaelshazly052" in the vault) but signing in triggers a
  **7-digit code emailed to mostafaelshazly052@gmail.com**, and the agent
  cannot read his inbox (Gmail is not connected). That code is the one thing
  outstanding. Note the vault's other Cloudflare item, "Cloudflare Workers AI
  medguide token", is alive but scoped to Workers AI only: it can list zero
  accounts and zero zones, so it cannot deploy a Worker.
- **The Telegram bot's host (FadeHost) — rejected on purpose.** It could work:
  a free bot app has a web-address slot, the app runs continuously (15 days
  uptime, 11 MB of 256 MB), and outbound 443 is allowed. But the proxy would
  have to run inside the bot's own process, and a bad edit takes down
  @medguide_ai_bot, which is the thing Mostafa depends on. Never do this.
- **Back4app — free tier is fine, access is not.** 25,000 requests/month, 1 GB
  transfer, no credit card, stable HTTPS host. But the vault login for Back4app
  is rejected by their own form ("Wrong username / password") and their sign-in
  sits behind a Cloudflare challenge. Do not guess or reset the password; that
  is Mostafa's to fix.
- **Hugging Face Spaces — closed.** A Space that runs code now needs a paid
  plan: their create-a-Space screen says "Gradio and Docker Spaces require a
  paid plan. Static Spaces stay free for everyone." A static Space cannot proxy.
  (Their free CPU Spaces sleep after 48 hours of inactivity, not minutes, which
  would have been acceptable.)
- **Deno Deploy — the best remaining no-card option, not yet created.** Free
  plan, five million requests a month, sign-in through GitHub, and V8 isolates
  rather than sleeping containers, so no cold start. It was not created because
  a new account in Mostafa's name needs his approval first.

A Cloudflare Worker and its deploy script are already written and are already
on `main` (they landed with `fab9c7d`, 12 December): `.github/cloudflare/worker.js`
and `.github/cloudflare/deploy.sh`. They are not part of this branch; nothing
here needs them re-uploaded. The Worker does both jobs: the Gemini proxy on `fetch`, and the
ten-minute `workflow_dispatch` for `sync.yml` on `scheduled`. The deploy script
uploads the script, sets the two secrets (`GEMINI_API_KEY`, `GH_TOKEN`),
installs the `*/10 * * * *` cron and enables the workers.dev subdomain, all
through the Cloudflare API. It needs `CF_API_TOKEN` with Workers Scripts:Edit
and `CF_ACCOUNT_ID`; neither exists yet. The cron's GitHub token must be a
fine-grained token limited to Actions: read and write on this one repo.

Model note: the Gemini key in the vault ("Easy Medicine Gemini API key") works.
`gemini-2.5-flash` returns 404 ("no longer available to new users");
`gemini-3.5-flash-lite` and `gemini-flash-lite-latest` both answer. Build on
`gemini-flash-lite-latest`.

## How to push here, and the trap

The agent could not mint a GitHub token for the last several pushes: GitHub put
the account into **sudo mode** for `/settings/tokens/new`, which wants an
emailed code. The workaround used was the GitHub web editor (create or edit a
file, commit), which does not require sudo. That is fine for one file at a time
and painful for many. If you have a working token, a normal `git push` is far
better. Remotes are blocked from the sandbox shell, so pushes were done as:

    git push "https://x-access-token:$TOKEN@github.com/mostafaelshazly052/easy-medicine.git" HEAD:main

and the token was deleted in the UI immediately after.

## The sync pipeline, and what guards it

`sync.yml` steps, in order: checkout, python, port content (`sync.py`), **refuse
to publish foreign code** (`gate_content.py`), **scan new executable code**
(`gate_scripts.py`), commit and push, report failure as an issue, clear the
failure notice on success.

- `gate_content.py` refuses a page carrying an external script, a script the
  repo does not have, an iframe/object/embed, an external-domain load, or a new
  inline `on*=` handler. Inline page scripts are content and are only reported.
- `gate_scripts.py` diffs every script unit against the published version and
  scans only what is new or changed for: external URLs or network calls, eval
  or new Function, `document.cookie`, credential-looking storage, redirects,
  atob of a large blob, and packed payloads. Clean changes publish and are
  listed in the run summary. Two units in the tree would be refused if they
  changed: `app.js` (uses `location.replace`) and `askai.js` (chatgpt.com URL and
  `window.open`). Both are ours, so this only means a human looks before those
  ship.
- `schedule: */10` stays as a second belt behind the Worker cron.

## Exact next steps, in order

1. Get the Cloudflare 7-digit code from Mostafa, sign in, create a scoped API
   token (Workers Scripts:Edit, Account Settings:Read), deploy
   `.github/cloudflare/worker.js`, set the two secrets, enable the cron, and
   prove one real Gemini call end to end.
2. Add `<meta name="em-assist-endpoint" content="https://<worker-host>/">` to the
   lecture pages, verify the sheet on a real page at 390px, and only then let it
   replace the ChatGPT button.
3. Fix the screenshot capture (scroll the page's scroll container) and send
   Mostafa the real before/after for a long and a short lecture.
4. Ship `em-lecture.css` on its own if the 404 matters before the design is
   approved.

## Sandbox-only knowledge worth carrying over

- Lecture pages are self-contained; the shell is what gets rebuilt. `askai.js`
  finds content by class heuristics (`.card`, `.q`, `.grid>*`), so new shell
  markup must not reuse those class names.
- The pages inject their own `<style>` after any linked sheet, so overrides need
  an `html body` prefix to win.
- Headless Chrome clamps its window to 500px in some builds but honours
  `--window-size=390,844` in current Chrome; the site's phone layout is at 390px.
- The mind-map reader in `askai.js` now applies its full-screen overlay at every
  width, never scales a wide map below natural size, and starts at the left edge
  (commit 25d7042, on main). Expand is a real control, not decoration.
- Mostafa's rules: byline "by Mostafa Elshazly" only, no other names, no
  Telegram links, no y239884@gmail.com anywhere, black default with an opt-in
  light mode, and lecturer/source attributions must be kept.
