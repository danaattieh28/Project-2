# FridgeChef 🥕🍳
**Cook from what you have.**

Stop wasting food and stop wondering what's for dinner. Tell FridgeChef what's in your
fridge and it finds recipes you can cook right now, ranked by how many ingredients
you already have, with the missing ones listed.

🔗 **Live app:** https://danaattieh28.github.io/Project-2/

## The problem
People throw away food because they don't know what to cook with the odds and ends
they have. Recipe sites start from a dish you choose, not from your fridge.

## Core feature
Type the ingredients you have and get recipes you can make right now. Each recipe shows
which ingredients you have ✓ and which are missing ✗.

## How it is built
Built for **CCE 395 / MTE 395, Project 2: Idea to Launch** (AUST, Fall 2026–2027) with a
team of 3 Claude Code agents in [`.claude/agents/`](.claude/agents/):

| Agent     | Job                                                        |
|-----------|------------------------------------------------------------|
| Architect | Reads `SPEC.md` and plans each feature in small steps      |
| Tester    | Writes and runs one test per acceptance criterion          |
| Reviewer  | Checks every change for bugs, secrets and spec mismatches  |

- [`pitch/pitch.pdf`](pitch/pitch.pdf): the one-page pitch (M1)
- [`SPEC.md`](SPEC.md): requirements R1–R7 and acceptance criteria A1–A11
- [`tests/`](tests/): one test per acceptance criterion
- [`AI_USE.md`](AI_USE.md): tools, key prompts and the agent log

## Project structure
```
index.html        the page
css/style.css     layout (mobile first)
js/parse.js       cleans the ingredient list (R1)
js/match.js       have / missing lists and ranking (R3, R4)
js/api.js         TheMealDB search (R2, R6)
js/app.js         shows the results (R5, R6)
tests/            browser tests for A1–A11
```

## Run it locally
No install needed: it is plain HTML, CSS and JavaScript.

1. Clone the repo: `git clone https://github.com/danaattieh28/Project-2.git`
2. Open `index.html` in any browser.

Recipes come from the free [TheMealDB](https://www.themealdb.com/api.php) API, so you need an internet
connection. No API key or `.env` is needed.

## Run the tests
Open `tests/index.html` in a browser. Each acceptance criterion shows **PASS** or **FAIL**,
and the last line says how many passed. The tests use saved sample data, not the real API.
A11 (phone width) only runs at phone size: open DevTools (F12), turn on device mode (Ctrl+Shift+M),
pick a 375 px phone and reload. In a full-size window A11 fails on purpose and says the screen is too wide.

From the command line (Windows, headless Edge):
```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --window-size=375,800 --virtual-time-budget=10000 --user-data-dir="$env:TEMP\fridgechef-edge" --dump-dom "$PWD\tests\index.html" | Select-String "PASS|FAIL|DONE"
```

## Deploy
Hosted on GitHub Pages: **Settings → Pages → Deploy from branch `main`, folder `/ (root)`**.
Every push to `main` updates the live site in about a minute.

## Team
Mohammad Alaaedine · Dana Attieh · Sara · Lara
