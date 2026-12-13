// FridgeChef v1 tests: one test per acceptance criterion A1-A11 in SPEC.md.
// Test data only; the real recipe API is never called (see fixtures.js).
(function () {
  const FC = window.FridgeChef;
  const F = window.Fixtures;

  // Fresh results container and status element inside #sandbox.
  function makeOutput() {
    const sandbox = document.getElementById("sandbox");
    const status = document.createElement("p");
    status.className = "status";
    const container = document.createElement("section");
    container.className = "results";
    sandbox.appendChild(status);
    sandbox.appendChild(container);
    return { status: status, container: container };
  }

  // A1 (R1): Clean ingredient list
  // Given the input " Eggs, tomato,eggs , ,Cheese"
  // When the input is parsed
  // Then the ingredient list is ["egg", "tomato", "cheese"]
  test("A1", "clean ingredient list", function () {
    assertEqual(FC.parseIngredients(" Eggs, tomato,eggs , ,Cheese"), ["egg", "tomato", "cheese"]);
  });

  // A2 (R6): Empty search
  // Given the input is empty or only commas and spaces
  // When the user searches
  // Then the message "Add at least one ingredient." is shown and the recipe service is not called
  test("A2", "empty search", async function () {
    const inputs = ["", " , ,  ,", "   "];
    for (const text of inputs) {
      let calls = 0;
      const spy = async function () { calls++; return { ok: true, json: async function () { return { meals: null }; } }; };
      const out = makeOutput();
      const result = await FC.searchRecipes(text, spy);
      FC.renderResults(result, out.container, out.status);
      assertEqual(calls, 0, "fetch calls for " + JSON.stringify(text));
      assertEqual(out.status.textContent, FC.MESSAGES.empty, "message for " + JSON.stringify(text));
      assertEqual(FC.MESSAGES.empty, "Add at least one ingredient.", "MESSAGES.empty text");
      assertEqual(out.container.children.length, 0, "cards shown");
    }
  });

  // A3 (R3): Have and missing lists
  // Given the user has egg, tomato and a recipe needs Eggs, Tomatoes, Cheese, Milk
  // When the recipe is matched
  // Then have is Eggs, Tomatoes and missing is Cheese, Milk
  test("A3", "have and missing lists", function () {
    const m = FC.matchRecipe(["egg", "tomato"], ["Eggs", "Tomatoes", "Cheese", "Milk"]);
    assertEqual(m.have, ["Eggs", "Tomatoes"], "have");
    assertEqual(m.missing, ["Cheese", "Milk"], "missing");
  });

  // A4 (R3): Partial name match
  // Given the user has chicken, egg and a recipe needs Chicken Breast, Eggplant
  // When the recipe is matched
  // Then Chicken Breast is in the have list and Eggplant is in the missing list
  test("A4", "partial name match", function () {
    const m = FC.matchRecipe(["chicken", "egg"], ["Chicken Breast", "Eggplant"]);
    assert(m.have.includes("Chicken Breast"), "Chicken Breast not in have: " + JSON.stringify(m.have));
    assert(m.missing.includes("Eggplant"), "Eggplant not in missing: " + JSON.stringify(m.missing));
  });

  // A5 (R3): Staples count as had
  // Given the user has rice and a recipe needs Rice, Salt, Black Pepper, Water
  // When the recipe is matched
  // Then the missing list is empty
  test("A5", "staples count as had", function () {
    const m = FC.matchRecipe(["rice"], ["Rice", "Salt", "Black Pepper", "Water"]);
    assertEqual(m.missing, [], "missing");
  });

  // A6 (R4): Ranking
  // Given recipes A (2 missing, 1 have), B (0 missing, 2 have), C (1 missing, 1 have) and D (1 missing, 3 have)
  // When they are ranked
  // Then the order is B, D, C, A
  test("A6", "ranking", function () {
    const recipes = [
      { name: "A", missing: ["x", "y"], have: ["a"] },
      { name: "B", missing: [], have: ["a", "b"] },
      { name: "C", missing: ["x"], have: ["a"] },
      { name: "D", missing: ["x"], have: ["a", "b", "c"] }
    ];
    const order = FC.rankRecipes(recipes).map(function (r) { return r.name; });
    assertEqual(order, ["B", "D", "C", "A"], "order");
  });

  // A7 (R2): At most 12 results
  // Given the recipe service returns 20 recipes for the user's ingredients
  // When the user searches
  // Then at most 12 recipes are shown
  test("A7", "at most 12 results", async function () {
    const meals = F.twentyEggMeals();
    const byId = {};
    meals.forEach(function (m) { byId[m.idMeal] = m; });
    const fetchFn = F.fakeFetch({ egg: meals, eggs: meals }, byId);
    const out = makeOutput();
    const result = await FC.searchRecipes("eggs", fetchFn);
    FC.renderResults(result, out.container, out.status);
    assertEqual(result.status, "ok", "status");
    const cards = out.container.querySelectorAll(".card").length;
    assert(cards > 0, "no cards rendered");
    assert(cards <= 12, "expected at most 12 cards but got " + cards);
    assertEqual(FC.MAX_RESULTS, 12, "MAX_RESULTS");
  });

  // A8 (R6): No match
  // Given the recipe service finds no recipe for any of the user's ingredients
  // When the user searches
  // Then the message "No recipes found. Try fewer or more common ingredients." is shown
  test("A8", "no match", async function () {
    const fetchFn = F.fakeFetch({}, {});
    const out = makeOutput();
    const result = await FC.searchRecipes("eggs, tomato, cheese", fetchFn);
    FC.renderResults(result, out.container, out.status);
    assertEqual(out.status.textContent, "No recipes found. Try fewer or more common ingredients.", "message");
    assertEqual(out.container.children.length, 0, "cards shown");
    assert(fetchFn.calls.every(function (u) { return u.indexOf("filter.php") !== -1; }), "unexpected lookup call");
  });

  // A9 (R6): Service down
  // Given the recipe service cannot be reached
  // When the user searches
  // Then the message "Couldn't reach the recipe service. Check your connection and try again." is shown
  test("A9", "service down", async function () {
    const failing = async function () { throw new TypeError("Failed to fetch"); };
    const out = makeOutput();
    const result = await FC.searchRecipes("eggs, tomato", failing);
    FC.renderResults(result, out.container, out.status);
    assertEqual(out.status.textContent,
      "Couldn't reach the recipe service. Check your connection and try again.", "message");
    assertEqual(out.container.children.length, 0, "cards shown");
  });

  // A10 (R5): Recipe card content
  // Given a matched recipe
  // When it is shown
  // Then its card contains the name, the picture, a "You have" list, a "Missing" list and expandable steps
  test("A10", "recipe card content", function () {
    const m = FC.matchRecipe(["egg", "tomato"], ["Eggs", "Tomatoes", "Cheese"]);
    const card = FC.renderCard({
      id: "1", name: "Test Omelette", image: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      instructions: "Beat the eggs. Cook.", have: m.have, missing: m.missing
    });
    const h2 = card.querySelector("h2");
    assert(h2 && h2.textContent === "Test Omelette", "h2 with recipe name missing");
    const img = card.querySelector("img");
    assert(img && img.getAttribute("src"), "img with src missing");
    const titles = Array.from(card.querySelectorAll(".list-title")).map(function (p) { return p.textContent; });
    assert(titles.includes("You have"), "'You have' title missing: " + JSON.stringify(titles));
    assert(titles.includes("Missing"), "'Missing' title missing: " + JSON.stringify(titles));
    const haveItems = Array.from(card.querySelectorAll("ul.have li")).map(function (li) { return li.textContent; });
    const missingItems = Array.from(card.querySelectorAll("ul.missing li")).map(function (li) { return li.textContent; });
    assertEqual(haveItems, ["Eggs", "Tomatoes"], "You have list");
    assertEqual(missingItems, ["Cheese"], "Missing list");
    const details = card.querySelector("details");
    assert(details && details.querySelector("summary"), "details/summary missing");
    assert(details.textContent.indexOf("Beat the eggs. Cook.") !== -1, "steps not inside details");
  });

  // A11 (R7): Phone width
  // Given results are shown in a 375 px wide screen
  // When the page is laid out
  // Then nothing is wider than the screen (no horizontal scrolling)
  test("A11", "phone width", function () {
    const frame = document.createElement("div");
    frame.style.width = "375px";
    const container = document.createElement("section");
    container.className = "results";
    frame.appendChild(container);
    document.getElementById("sandbox").appendChild(frame);

    const longNames = [
      "Supercalifragilisticexpialidocious Slow Roasted Mediterranean Vegetable Lasagne",
      "Pneumonoultramicroscopicsilicovolcanoconiosisstyle Spicy Chicken Tikka Masala",
      "Test Egg Tomato Cheese Bake With An Extremely Long Name That Keeps Going And Going"
    ];
    longNames.forEach(function (name, i) {
      container.appendChild(FC.renderCard({
        id: String(i), name: name,
        image: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        instructions: "Step 1. Mix everything.\nStep 2. Cook it.",
        have: ["Eggs", "Tomatoes", "Extra Virgin Olive Oil From A Very Specific Region"],
        missing: ["Cheese", "Milk", "Parmigiano-Reggiano-Stravecchio-Aged-Thirty-Six-Months"]
      }));
    });

    const viewport = window.innerWidth;
    assert(viewport <= 600,
      "viewport is " + viewport + "px; run the browser with --window-size=375,800 so the phone CSS applies");
    assert(frame.scrollWidth <= frame.clientWidth,
      "horizontal overflow: scrollWidth " + frame.scrollWidth + " > clientWidth " + frame.clientWidth);
    container.querySelectorAll(".card").forEach(function (card, i) {
      const w = card.getBoundingClientRect().width;
      assert(w <= 375, "card " + i + " is " + w + "px wide");
    });
  });
})();
