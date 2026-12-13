// Turns what the user typed into a clean list of ingredients (R1).
window.FridgeChef = window.FridgeChef || {};

(function (FC) {
  // Simple plural -> singular rule: "berries" -> "berry", "tomatoes" -> "tomato", "peaches" -> "peach", "eggs" -> "egg".
  // Words ending in "ss" (e.g. "swiss") are left alone.
  FC.singular = function (word) {
    if (word.length > 3 && word.endsWith("ies")) return word.slice(0, -3) + "y";
    if (word.length > 3 && word.endsWith("oes")) return word.slice(0, -2);
    if (word.length > 4 && /(sh|ch|x|ss)es$/.test(word)) return word.slice(0, -2);
    if (word.length > 2 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
    return word;
  };

  // Lowercase, collapse spaces and make every word singular: " Cherry  Tomatoes " -> "cherry tomato".
  FC.normalize = function (name) {
    return String(name)
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(FC.singular)
      .join(" ");
  };

  // " Eggs, tomato,eggs , ,Cheese" -> ["egg", "tomato", "cheese"]
  FC.parseIngredients = function (text) {
    const result = [];
    String(text || "")
      .split(",")
      .map(FC.normalize)
      .forEach(function (item) {
        if (item && !result.includes(item)) result.push(item);
      });
    return result;
  };
})(window.FridgeChef);
