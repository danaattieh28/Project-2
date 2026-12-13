// Decides which recipe ingredients the user has or is missing (R3) and ranks recipes (R4).
window.FridgeChef = window.FridgeChef || {};

(function (FC) {
  // Ingredients everyone is assumed to have at home.
  FC.STAPLES = ["salt", "sea salt", "pepper", "black pepper", "white pepper", "water"];

  // Staple if it is in the list, or any kind of salt or water ("Kosher Salt", "Boiling Water").
  // Pepper only counts from the list, so "Red Pepper" (the vegetable) is not a staple.
  FC.isStaple = function (item) {
    const name = FC.normalize(item);
    const lastWord = name.split(" ").pop();
    return FC.STAPLES.includes(name) || lastWord === "salt" || lastWord === "water";
  };

  // TheMealDB stores ingredients in strIngredient1 ... strIngredient20; empty ones are "" or null.
  FC.extractIngredients = function (meal) {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal["strIngredient" + i];
      if (typeof name === "string" && name.trim()) list.push(name.trim());
    }
    return list;
  };

  // True if every word of `small` is a word of `big`. Both are already normalized.
  function wordsInside(small, big) {
    const bigWords = big.split(" ");
    return small.split(" ").every(function (w) { return bigWords.includes(w); });
  }

  // "chicken" matches "Chicken Breast"; "egg" does not match "Eggplant".
  FC.ingredientMatches = function (userItem, recipeItem) {
    const a = FC.normalize(userItem);
    const b = FC.normalize(recipeItem);
    return wordsInside(a, b) || wordsInside(b, a);
  };

  // userList: ["egg", "tomato"]; recipeIngredients: ["Eggs", "Tomatoes", "Cheese"]
  // -> { have: ["Eggs", "Tomatoes"], missing: ["Cheese"] }
  FC.matchRecipe = function (userList, recipeIngredients) {
    const have = [];
    const missing = [];
    recipeIngredients.forEach(function (item) {
      const isStaple = FC.isStaple(item);
      const userHasIt = userList.some(function (u) { return FC.ingredientMatches(u, item); });
      if (isStaple || userHasIt) have.push(item);
      else missing.push(item);
    });
    return { have: have, missing: missing };
  };

  // Fewest missing first; on a tie, more "have" first. Returns a new array.
  FC.rankRecipes = function (recipes) {
    return recipes.slice().sort(function (x, y) {
      if (x.missing.length !== y.missing.length) return x.missing.length - y.missing.length;
      return y.have.length - x.have.length;
    });
  };
})(window.FridgeChef);
