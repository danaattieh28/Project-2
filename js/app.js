// Shows search results on the page (R5, R6) and connects the search form.
window.FridgeChef = window.FridgeChef || {};

(function (FC) {
  // Small helper: el("p", "score", "text") -> <p class="score">text</p>. Uses textContent, never innerHTML.
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function chipList(items, className) {
    const ul = el("ul", "chips " + className);
    items.forEach(function (item) { ul.appendChild(el("li", "", item)); });
    return ul;
  }

  // One recipe -> one card with name, picture, "You have", "Missing" and expandable steps.
  FC.renderCard = function (recipe) {
    const card = el("article", "card");

    const name = recipe.name || "Recipe";
    if (recipe.image) {
      const img = el("img");
      img.src = recipe.image;
      img.alt = name;
      img.loading = "lazy";
      card.appendChild(img);
    }

    const body = el("div", "card-body");
    body.appendChild(el("h2", "", name));
    body.appendChild(el("p", "score",
      "You have " + recipe.have.length + " of " + (recipe.have.length + recipe.missing.length) + " ingredients"));

    body.appendChild(el("p", "list-title", "You have"));
    body.appendChild(chipList(recipe.have, "have"));

    body.appendChild(el("p", "list-title", "Missing"));
    if (recipe.missing.length) body.appendChild(chipList(recipe.missing, "missing"));
    else body.appendChild(el("p", "none-missing", "Nothing, you can cook this now!"));

    const details = el("details");
    details.appendChild(el("summary", "", "Show the steps"));
    details.appendChild(el("p", "steps", recipe.instructions));
    body.appendChild(details);

    card.appendChild(body);
    return card;
  };

  // result comes from FC.searchRecipes. Shows either a message or the recipe cards.
  FC.renderResults = function (result, container, statusEl) {
    container.replaceChildren();
    if (result.status !== "ok") {
      statusEl.textContent = result.message;
      return;
    }
    const n = result.recipes.length;
    statusEl.textContent = n + (n === 1 ? " recipe" : " recipes") + " you can make, best match first:";
    result.recipes.forEach(function (r) { container.appendChild(FC.renderCard(r)); });
  };

  // Connect the form (only on the real page, not on the test page).
  const form = document.getElementById("search-form");
  if (form) {
    const input = document.getElementById("ingredients");
    const button = form.querySelector("button");
    const results = document.getElementById("results");
    const status = document.getElementById("status");

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      button.disabled = true;
      status.textContent = "Searching...";
      results.replaceChildren();
      try {
        const result = await FC.searchRecipes(input.value, window.fetch.bind(window));
        FC.renderResults(result, results, status);
      } catch (e) {
        // Unexpected data from the service: show the error message instead of getting stuck.
        FC.renderResults({ status: "error", message: FC.MESSAGES.error }, results, status);
      } finally {
        button.disabled = false;
      }
    });
  }
})(window.FridgeChef);
