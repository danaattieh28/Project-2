// Talks to TheMealDB and turns the user's text into ranked recipes (R2, R6).
window.FridgeChef = window.FridgeChef || {};

(function (FC) {
  // "1" is TheMealDB's public test key; it is not a secret.
  FC.API_BASE = "https://www.themealdb.com/api/json/v1/1/";
  FC.MAX_RESULTS = 12;
  FC.MAX_INGREDIENTS = 8;
  FC.MAX_LOOKUPS = 20;

  FC.MESSAGES = {
    empty: "Add at least one ingredient.",
    none: "No recipes found. Try fewer or more common ingredients.",
    error: "Couldn't reach the recipe service. Check your connection and try again."
  };

  // TheMealDB gives different results for "egg" and "eggs", so ask for both forms.
  // "egg" -> ["egg", "eggs"]; "tomato" -> ["tomato", "tomatoes"]; "chicken breast" -> ["chicken_breast", "chicken_breasts"]
  FC.queryVariants = function (ingredient) {
    let plural = ingredient + "s";
    if (/(s|x|ch|sh|o)$/.test(ingredient)) plural = ingredient + "es";
    else if (/[^aeiou]y$/.test(ingredient)) plural = ingredient.slice(0, -1) + "ies";
    return [ingredient, plural].map(function (v) { return v.replace(/ /g, "_"); });
  };

  // Calls fetchFn(url) and returns the JSON, or null if the request failed.
  async function getJson(fetchFn, url) {
    try {
      const response = await fetchFn(url);
      if (!response.ok) return null;
      return await response.json();
    } catch (e) {
      return null;
    }
  }

  // Full search. fetchFn is window.fetch in the app and a fake in the tests.
  // Returns { status: "ok" | "empty" | "none" | "error", message?, recipes? }
  FC.searchRecipes = async function (text, fetchFn) {
    const ingredients = FC.parseIngredients(text);
    if (ingredients.length === 0) return { status: "empty", message: FC.MESSAGES.empty };

    // 1. Find candidate recipes (in parallel). Only the first 8 ingredients are searched to keep
    //    the number of requests small, but every ingredient is used for matching in step 3.
    const queries = [];
    ingredients.slice(0, FC.MAX_INGREDIENTS).forEach(function (ing) {
      FC.queryVariants(ing).forEach(function (v) {
        queries.push({ ing: ing, url: FC.API_BASE + "filter.php?i=" + encodeURIComponent(v) });
      });
    });
    const answers = await Promise.all(queries.map(function (q) { return getJson(fetchFn, q.url); }));
    if (answers.every(function (a) { return a === null; })) return { status: "error", message: FC.MESSAGES.error };

    // 2. Count how many of the user's ingredients found each recipe.
    const candidates = {};
    answers.forEach(function (answer, i) {
      if (!answer || !Array.isArray(answer.meals)) return;
      answer.meals.forEach(function (meal) {
        if (!meal || !meal.idMeal) return;
        const c = candidates[meal.idMeal] || (candidates[meal.idMeal] = { id: meal.idMeal, found: [] });
        if (!c.found.includes(queries[i].ing)) c.found.push(queries[i].ing);
      });
    });
    const ids = Object.keys(candidates)
      .map(function (id) { return candidates[id]; })
      .sort(function (a, b) { return b.found.length - a.found.length; })
      .slice(0, FC.MAX_LOOKUPS)
      .map(function (c) { return c.id; });
    if (ids.length === 0) return { status: "none", message: FC.MESSAGES.none };

    // 3. Get the full recipes, match them against the user's list and rank them.
    const details = await Promise.all(ids.map(function (id) {
      return getJson(fetchFn, FC.API_BASE + "lookup.php?i=" + encodeURIComponent(id));
    }));
    const recipes = [];
    details.forEach(function (d) {
      if (!d || !Array.isArray(d.meals) || !d.meals[0]) return;
      const meal = d.meals[0];
      const match = FC.matchRecipe(ingredients, FC.extractIngredients(meal));
      recipes.push({
        id: meal.idMeal,
        name: meal.strMeal,
        image: meal.strMealThumb,
        instructions: meal.strInstructions || "",
        have: match.have,
        missing: match.missing
      });
    });
    if (recipes.length === 0) return { status: "error", message: FC.MESSAGES.error };

    return { status: "ok", recipes: FC.rankRecipes(recipes).slice(0, FC.MAX_RESULTS) };
  };
})(window.FridgeChef);
