// Small fake TheMealDB data for the tests. The real API is never called.
window.Fixtures = (function () {
  // Builds a full TheMealDB-style meal with strIngredient1..20.
  function fullMeal(id, name, ingredients) {
    const meal = {
      idMeal: String(id),
      strMeal: name,
      strMealThumb: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      strInstructions: "Step 1. Mix.\nStep 2. Cook."
    };
    for (let i = 1; i <= 20; i++) meal["strIngredient" + i] = ingredients[i - 1] || "";
    return meal;
  }

  // Fake response object like the one fetch returns.
  function respond(data) {
    return { ok: true, json: async function () { return data; } };
  }

  // byIngredient: { "egg": [meal, ...] } keyed by the filter.php query value.
  // meals: { "52001": fullMeal } keyed by id.
  // Returns a fake fetch that also records every URL it was called with in fakeFetch.calls.
  function fakeFetch(byIngredient, meals) {
    const fn = async function (url) {
      fn.calls.push(url);
      const filter = url.match(/filter\.php\?i=([^&]*)/);
      if (filter) {
        const key = decodeURIComponent(filter[1]);
        const list = byIngredient[key];
        if (!list || list.length === 0) return respond({ meals: null });
        return respond({
          meals: list.map(function (m) {
            return { idMeal: m.idMeal, strMeal: m.strMeal, strMealThumb: m.strMealThumb };
          })
        });
      }
      const lookup = url.match(/lookup\.php\?i=([^&]*)/);
      if (lookup) {
        const meal = meals[decodeURIComponent(lookup[1])];
        return respond({ meals: meal ? [meal] : null });
      }
      return respond({ meals: null });
    };
    fn.calls = [];
    return fn;
  }

  // 20 meals that all use eggs, for the "at most 12" test.
  function twentyEggMeals() {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      list.push(fullMeal(52000 + i, "Test Egg Dish " + i, ["Eggs", "Cheese", "Milk"].slice(0, 1 + (i % 3))));
    }
    return list;
  }

  return { fullMeal: fullMeal, fakeFetch: fakeFetch, twentyEggMeals: twentyEggMeals };
})();
