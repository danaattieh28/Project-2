# FridgeChef: Specification (v1)

**Core feature:** the user types the ingredients they have and gets recipes they can make now,
ranked by how many ingredients they already have, with the missing ones listed.

**Recipe data:** [TheMealDB](https://www.themealdb.com/api.php) free public API (no secret key).
**Platform:** static website (HTML, CSS, JavaScript). Works on a phone and a laptop. No accounts, no stored user data.

---

## Requirements

| ID | Requirement |
|----|-------------|
| R1 | The user can enter ingredients as a comma-separated list. The app trims spaces, ignores case, removes duplicates and empty entries, and treats simple plurals as the same ingredient ("eggs" = "egg"). |
| R2 | When the user searches, the app finds recipes that use at least one of their ingredients and shows at most 12. |
| R3 | For each recipe the app lists which ingredients the user **has** and which are **missing**. A user ingredient matches a recipe ingredient if all the words of one name appear in the other, ignoring case and plurals ("chicken" matches "Chicken Breast", but "egg" does not match "Eggplant"). Basic staples (salt, pepper, water) always count as had. |
| R4 | Recipes are ranked by fewest missing ingredients first; ties are broken by more matched ingredients first. |
| R5 | Each recipe card shows the recipe name, picture, the have/missing lists and the cooking steps (expandable). |
| R6 | The app shows a clear message instead of results when: no ingredient was entered, no recipe matches, or the recipe service cannot be reached. |
| R7 | The page is usable on a phone (375 px wide) without horizontal scrolling. |

---

## Acceptance criteria

**A1 (R1): Clean ingredient list**
- **Given** the input `" Eggs, tomato,eggs , ,Cheese"`
- **When** the input is parsed
- **Then** the ingredient list is `["egg", "tomato", "cheese"]`

**A2 (R6): Empty search**
- **Given** the input is empty or only commas and spaces
- **When** the user searches
- **Then** the message "Add at least one ingredient." is shown and the recipe service is not called

**A3 (R3): Have and missing lists**
- **Given** the user has `egg, tomato` and a recipe needs `Eggs, Tomatoes, Cheese, Milk`
- **When** the recipe is matched
- **Then** have is `Eggs, Tomatoes` and missing is `Cheese, Milk`

**A4 (R3): Partial name match**
- **Given** the user has `chicken, egg` and a recipe needs `Chicken Breast, Eggplant`
- **When** the recipe is matched
- **Then** `Chicken Breast` is in the have list and `Eggplant` is in the missing list

**A5 (R3): Staples count as had**
- **Given** the user has `rice` and a recipe needs `Rice, Salt, Black Pepper, Water`
- **When** the recipe is matched
- **Then** the missing list is empty

**A6 (R4): Ranking**
- **Given** recipes A (2 missing, 1 have), B (0 missing, 2 have), C (1 missing, 1 have) and D (1 missing, 3 have)
- **When** they are ranked
- **Then** the order is B, D, C, A

**A7 (R2): At most 12 results**
- **Given** the recipe service returns 20 recipes for the user's ingredients
- **When** the user searches
- **Then** at most 12 recipes are shown

**A8 (R6): No match**
- **Given** the recipe service finds no recipe for any of the user's ingredients
- **When** the user searches
- **Then** the message "No recipes found. Try fewer or more common ingredients." is shown

**A9 (R6): Service down**
- **Given** the recipe service cannot be reached
- **When** the user searches
- **Then** the message "Couldn't reach the recipe service. Check your connection and try again." is shown

**A10 (R5): Recipe card content**
- **Given** a matched recipe
- **When** it is shown
- **Then** its card contains the name, the picture, a "You have" list, a "Missing" list and expandable steps

**A11 (R7): Phone width**
- **Given** results are shown in a 375 px wide screen
- **When** the page is laid out
- **Then** nothing is wider than the screen (no horizontal scrolling)

---

## Limits (deliberate, v1)
- Only the first 8 ingredients are sent to the recipe service, to keep searches fast. All ingredients are still used for the have/missing lists.
- Full details are fetched for the 20 candidates found by the most of the user's ingredients; ranking (R4) is applied to those.
- Staples are salt and water of any kind ("Kosher Salt", "Boiling Water") and plain salt/pepper/water; "Red Pepper" is a vegetable, not a staple.

## Out of scope for v1
Accounts, favourites, filters (diet, time), shopping list, saving searches. Added only if real users ask for them.
