# Who Counts?

Three draws give the same answer. Only one gives everyone equal odds.

[Open the live web demo](https://bote8122-spec.github.io/who-counts/) · [Open the offline-ready lesson](index.html) · [GitHub repository](https://github.com/bote8122-spec/who-counts) · [Demo video](#demo-video) · [Read the project write-up](DEVPOST.md) · [Review the study plan](study/STUDY.md) · [English captions](demo.en.srt)

**Quick start** — Open the live web demo at [https://bote8122-spec.github.io/who-counts/](https://bote8122-spec.github.io/who-counts/), or download or unzip the folder and open `index.html` in a browser that runs JavaScript. No sign-in, server, build or API key is needed. A source viewer will show HTML instead of executing it. The demo is a static page served from this repository's `main` branch by GitHub Pages.

## The question

Suppose 8 of 10 people at one store used a coupon, compared with 18 of 90 at another. How can 26% and 50% both be correct? First try the lesson, then change the lottery. Finish by selecting a draw where all 60 people at three stores have the same chance.

All people, stores and campaign numbers in this lesson are fictional. This is a single-topic prototype for introductory statistics, not a validated assessment. It never makes a definitive diagnosis of a learner’s internal state.

## Running the source

The checked-in HTML bundles React and the app locally. To rebuild it with Node 20+ and npm:

```sh
npm ci
npm run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in your browser. The bundled file can also run offline. Use a local server if your browser restricts storage for local files.

## Try the paths

- Enter 50 for the opening example. For the next three questions enter 50, 40, 60 and choose “I averaged the two rates” each time. The lesson points to the two questions about people.
- For a conflicting trace, enter 50 on the first unequal-store question and choose “I pooled all the people”. The app withholds classification.
- For correct switching, use 26 with pooling and 40 with equal store weights. The third diagnostic item is skipped.
- For the opposite pattern, use 26, 52, 68 and pool each time.
- A draw uses 10 tickets. Try 5 for A, then 1 for A. The two transfer items appear in shuffled order. Clear practice state with Restart. Study records use separate keys.

## Demo video

The submitted demo (`Who_Counts_Demo_90s.mov`, kept outside this folder until it is uploaded) is a 90-second screen-recorded walkthrough of the English app: 1920×1080, H.264 (High, yuv420p), 24 fps, no audio track. Add the public video URL here once it is uploaded (for example to YouTube or Devpost).

The 12 cues in `demo.en.srt` match the 90-second timeline (00:00–01:30) and the script on page 14 of the design document. The video is intentionally silent: English captions and the key numbers are already burned into the frame, so it reads without sound. If a narration is added later, keep this silent file as the master and render a narrated copy; the script is 207 words (about 138 words per minute overall), and cues 1, 6, 7, 8 and 12 are the tight ones (for example 18 words in 7 s, 25 words in 10 s and 14 words in 5 s). Record or synthesise each cue separately and fit it to its window instead of speaking the whole script in one pass. For the web player, remux/export to MP4 (H.264 + AAC) or upload to a video host, since `.mov` is not reliably playable in every browser.

## Reproduce the checks

```sh
node --test test.mjs          # 6 tests: input bounds, diagnostic paths, transfer keys
python3 verify.py             # 684 two-store tables: 144 same / 540 different; 91 three-store splits: 7 give 50%, 1 is fair
python3 study/test_pilot.py   # 5 tests for the optional pilot tooling
```

Python 3.10+ is recommended. The numerical and analysis checks use the standard library. The UI tests additionally use Playwright and Chromium in a test environment:

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 browser_test.py
```

You can point CHROMIUM_PATH at an existing Chromium executable. Synthetic exports for UI tests stay in a temporary directory and are discarded. The demo video uses a scripted practice run and a fixed order of transfer questions for editing. No participant outcomes have been collected. `npm ci && npm run build` reproduces the checked-in `index.html` and `THIRD_PARTY.txt` byte for byte (verified with Node 22.14 and npm 10.9).

## Public repository and pilot materials

The public repository is [https://github.com/bote8122-spec/who-counts](https://github.com/bote8122-spec/who-counts) and the live web demo is [https://bote8122-spec.github.io/who-counts/](https://bote8122-spec.github.io/who-counts/).

The public lesson is self-contained: `index.html` works by itself, and the source (`app.jsx`, `style.css`, `engine.mjs`), build script, tests and these documents are enough to review and rebuild it. Nothing in the lesson UI requires the pilot code.

`pilot.py` and `test_pilot.py` are optional research tooling, not part of the lesson experience, so they are kept separate from the public app in the `study/` folder together with the study protocol (`study/STUDY.md`). Never commit participant material — assignment rosters (`*.csv`), `receipts/`, `private/`, `.env*`, or exported JSON receipts. The `.gitignore` covers those patterns; keep it in the public repository. Pilot and practice sessions write to separate browser storage keys, so publishing the practice app does not expose pilot data.

Pilot links use `?arm=A&code=AB1234` (or `arm=B`) and add `&visit=2` for the delayed visit. Practice mode is the plain URL.

## Files

- `engine.mjs` holds the item bank, deterministic routing and probability rules. `app.jsx` holds UI, local storage and export logic. `style.css` contains responsive styles.
- `verify.py` enumerates 684 synthetic campaigns, 11 two-store splits and all 91 three-store splits. Exactly seven three-store draws give 50%, one gives equal individual odds.
- `study/pilot.py` prepares a private assignment list or aggregates voluntarily shared results. Never commit rosters, contact information or raw data.
- `THIRD_PARTY.txt` covers bundled dependencies. The browser uses no external analytics, fonts or AI API.

## Design references

Pollatsek, Lima and Well (1981), [Concept or Computation](https://srri.umass.edu/sites/srri/files/PollatsekLimaWell1981/index.pdf), and the [IES practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informed the lesson. Neither evaluated this app. AI support is described in the [submission draft](DEVPOST.md).
