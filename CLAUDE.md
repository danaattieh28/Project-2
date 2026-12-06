# FridgeChef: rules for Claude

## What this project is
A web app where a user types the ingredients they have and gets recipes they can make now,
ranked by how many ingredients they already have, with missing ingredients listed.
One core feature only. CCE/MTE 395 Project 2 (AUST).

## How we work
- SPEC.md is the source of truth. Build only what has a requirement (R…) there.
- One feature at a time: **architect** plans → Claude builds → **tester** tests → **reviewer** checks the diff.
- Every acceptance criterion (A…) gets exactly one test in `tests/`.
- Agents never commit or push. Team members commit their own work.
- Log each agent's best and worst moment, with the prompt, in AI_USE.md.

## Rules
- No secrets in the repo. API keys go in `.env` (ignored by git) and are read from environment variables.
- No real passwords, payments or personal data. Use test data like "eggs, tomato, cheese".
- Collect no user data beyond what the feature needs. No accounts.
- Must work on a phone and a laptop.
- Keep code simple and readable: every team member must be able to explain every line.
