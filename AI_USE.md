# AI use in FridgeChef

AI use is expected in this course and disclosed here. This file grows with every milestone.

## Tools
| Tool | What we used it for |
|------|---------------------|
| Claude Code (Claude Opus 5.5) | Main builder: wrote code from our SPEC.md, ran tests, prepared commits |
| Claude Code agents (`.claude/agents/`) | **architect** plans features, **tester** writes and runs tests, **reviewer** checks changes before commit |
| Microsoft Edge (headless) | Runs our browser tests and exports the pitch PDF |

Every member reviewed and approved their own part before it was committed under their name.

## Key prompts

| Milestone | Prompt (short) | Result |
|-----------|----------------|--------|
| M1 | "Create a description for a GitHub repository for the recipe finder from what is in your fridge" | README description; we asked for a better one and picked the problem-first version |
| M1 | Course requirements pasted, then "make sure that the commits are split between the four members" | Work split into 4 parts (README/CLAUDE.md, pitch, architect+tester agents, reviewer agent) |
| M2 | Milestone 2 requirements pasted | SPEC.md with R1–R7 and A1–A11, then the build loop below |

## Agent log

### M2: v1 build

**Architect** (prompt: "Plan FridgeChef v1: all requirements R1–R7 in SPEC.md … no Node, no Python … tests run in a browser … TheMealDB facts …")
- **Best moment:** it listed the risk that "contains" matching gives false positives ("egg" matches "Eggplant", "oil" matches "Boiled"). We changed R3 and A4 in SPEC.md to whole-word matching because of this.
- **Worst moment:** it accepted those false positives as fine for v1 instead of proposing the fix itself; we had to decide it.

**Tester** (prompt: "Write and run the tests for FridgeChef v1: one test per acceptance criterion A1–A11 …")
- **Best moment:** it made the A11 phone-width test fail on purpose when the browser window is wider than 600 px, so the test can't pass without the phone layout really being checked. All 11 tests passed (11/11).
- **Worst moment:** that same guard means opening `tests/index.html` in a normal desktop window shows A11 as FAIL, which would confuse anyone running the tests. It didn't mention this until its final report; we added instructions to the README.

**Reviewer** (prompt: "Review all uncommitted changes …")
- **Best moment:** caught two real bugs the 11 passing tests missed: (1) with 9+ ingredients, the 9th onward showed as "Missing" on every card because the 8-ingredient search limit was also applied to matching; (2) an unexpected API answer left the page stuck on "Searching..." with the button disabled. Both fixed before commit.
- **Worst moment:** it suggested changing the tests (A7 "exactly 12") although it is not allowed to edit and the spec says "at most 12"; we kept the test as the spec says.

## What we fixed by hand / changed from AI output
- R3 matching rule changed from "name contains" to whole-word matching (see architect log).
- Reviewer fixes: 8-ingredient limit now applies only to searching; try/catch/finally around the search; plurals like "peaches" → "peach"; "Kosher Salt" / "Boiling Water" count as staples; cards without a picture. Limits written into SPEC.md.
