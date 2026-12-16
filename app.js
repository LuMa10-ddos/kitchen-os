const state = { recipes: [], favorites: new Set(), activeRecipe: null, servings: 2, stepIndex: 0 };
const $ = (selector) => document.querySelector(selector);
const grid = $("#recipe-grid"), dialog = $("#recipe-dialog"), detail = $("#recipe-detail");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function loadFavorites() {
  try { state.favorites = new Set(JSON.parse(localStorage.getItem("kitchen-os:favorites") || "[]")); }
  catch { state.favorites = new Set(); }
}
async function init() {
  loadFavorites();
  try {
    const response = await fetch("./recipes.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    state.recipes = await response.json();
    const categories = [...new Set(state.recipes.map(recipe => recipe.category))].sort();
    categories.forEach(category => {
      const option = document.createElement("option"); option.value = category; option.textContent = category;
      $("#category-filter").append(option);
    });
    renderRecipes();
  } catch (error) {
    grid.innerHTML = '<p class="empty-state">Die Rezeptdaten konnten nicht geladen werden. Bitte lade die Seite erneut.</p>';
    console.error("KITCHEN OS: recipes could not be loaded", error);
  }
  $("#search").addEventListener("input", renderRecipes);
  $("#category-filter").addEventListener("change", renderRecipes);
  $("#favorites-filter").addEventListener("click", toggleFavoriteFilter);
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("./service-worker.js").catch(error => console.warn("Service worker registration failed", error));
  }
}
function renderRecipes() {
  const term = $("#search").value.toLocaleLowerCase("de").trim();
  const category = $("#category-filter").value;
  const favoritesOnly = $("#favorites-filter").classList.contains("active");
  const shown = state.recipes.filter(recipe => {
    const searchable = [recipe.title, recipe.description, recipe.category, ...(recipe.tags || [])].join(" ").toLocaleLowerCase("de");
    return (!term || searchable.includes(term)) && (!category || recipe.category === category) && (!favoritesOnly || state.favorites.has(recipe.id));
  });
  $("#recipe-count").textContent = String(shown.length).padStart(2, "0");
  grid.innerHTML = shown.map(recipe => `
    <article class="recipe-card" data-id="${escapeHtml(recipe.id)}" tabindex="0" role="button" aria-label="${escapeHtml(recipe.title)} öffnen">
      <div class="recipe-art"><div class="plate"></div><span class="art-label">${escapeHtml(recipe.category.toUpperCase())} · NO. ${escapeHtml(recipe.number)}</span></div>
      <div class="card-content"><div class="card-meta"><span>${escapeHtml(recipe.difficulty)}</span><span>${Number(recipe.totalMinutes)} MIN</span></div>
        <h3>${escapeHtml(recipe.title)}</h3><p>${escapeHtml(recipe.description)}</p>
        <div class="card-bottom"><span>${Number(recipe.servings)} Portionen · ${(recipe.tags || []).slice(0,2).map(escapeHtml).join(" / ")}</span><span class="heart" aria-label="${state.favorites.has(recipe.id) ? "Favorit" : "Kein Favorit"}">${state.favorites.has(recipe.id) ? "♥" : "♡"}</span></div>
      </div>
    </article>`).join("");
  $("#empty-state").hidden = shown.length > 0;
  grid.querySelectorAll(".recipe-card").forEach(card => {
    card.addEventListener("click", () => openRecipe(card.dataset.id));
    card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openRecipe(card.dataset.id); } });
  });
}
function toggleFavoriteFilter() {
  const button = $("#favorites-filter"); button.classList.toggle("active");
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  renderRecipes();
}
function openRecipe(id) {
  state.activeRecipe = state.recipes.find(recipe => recipe.id === id);
  if (!state.activeRecipe) return;
  state.servings = state.activeRecipe.servings;
  state.stepIndex = 0;
  renderRecipeDetail();
  dialog.showModal();
}
function scaledAmount(amount, factor) {
  if (amount === null || amount === undefined || amount === "") return "";
  const value = Number(amount) * factor;
  if (!Number.isFinite(value) || value === 0) return "";
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10).replace(".", ",");
}
function renderRecipeDetail() {
  const recipe = state.activeRecipe, factor = state.servings / recipe.servings;
  const ingredients = recipe.ingredients.map(item => `
    <label class="ingredient"><input type="checkbox"><span>${scaledAmount(item.amount, factor)} ${escapeHtml(item.unit || "")} ${escapeHtml(item.name)}</span></label>`).join("");
  const steps = recipe.steps.map((step, index) => `<div class="step"><span class="step-no">${String(index + 1).padStart(2, "0")}</span><p>${escapeHtml(step.text)}<small>${step.minutes ? `${Number(step.minutes)} MIN` : ""}</small></p></div>`).join("");
  detail.innerHTML = `
    <section class="detail-hero"><button class="close-btn" type="button" aria-label="Schließen">×</button>
      <div class="detail-hero-layout"><div class="detail-heading">
        <p class="eyebrow">${escapeHtml(recipe.category)} · RECIPE NO. ${escapeHtml(recipe.number)}</p>
        <h2>${escapeHtml(recipe.title)}</h2><p>${escapeHtml(recipe.description)}</p>
      </div>
      <div class="detail-photo">${recipe.image ? `<img src="${escapeHtml(recipe.image)}" alt="${escapeHtml(recipe.title)}">` : `<span>RECIPE PHOTO</span>`}</div></div>
      <div class="detail-stats"><span><b>TOTAL</b>${Number(recipe.totalMinutes)} min</span><span><b>PREP</b>${Number(recipe.prepMinutes)} min</span><span><b>COOK</b>${Number(recipe.cookMinutes)} min</span><span><b>LEVEL</b>${escapeHtml(recipe.difficulty)}</span></div>
    </section>
    <section class="detail-body">
      <div class="detail-actions"><button class="action-btn primary" id="print-btn" type="button">PDF / Drucken</button><button class="action-btn" id="favorite-btn" type="button">${state.favorites.has(recipe.id) ? "♥ Favorit" : "♡ Favorit"}</button><button class="action-btn" id="reset-checks" type="button">Zutaten zurücksetzen</button></div>
      <div class="detail-columns">
        <div><h3>Ingredients</h3><div class="portion-control"><span>Portionen</span><button id="minus" type="button" aria-label="Eine Portion weniger">−</button><b id="serving-value">${state.servings}</b><button id="plus" type="button" aria-label="Eine Portion mehr">+</button></div>
          <p class="cook-progress" id="progress">0 / ${recipe.ingredients.length} Zutaten erledigt</p><div id="ingredients">${ingredients}</div></div>
        <div><h3>Method</h3>${steps}<h3 style="margin-top:28px">Kitchen Notes</h3><p class="notes-copy">${escapeHtml(recipe.notes || "Deine persönlichen Anpassungen und Erkenntnisse kommen hierhin.")}</p>
          <div class="mode-panel"><h3>Cooking Mode</h3><p id="mode-step"></p><div class="mode-controls"><button id="step-prev" type="button">Zurück</button><span class="mode-counter" id="mode-counter"></span><button id="step-next" type="button">Weiter</button></div></div>
        </div>
      </div>
    </section>`;
  detail.querySelector(".close-btn").addEventListener("click", () => dialog.close());
  $("#print-btn").addEventListener("click", () => window.print());
  $("#favorite-btn").addEventListener("click", () => {
    if (state.favorites.has(recipe.id)) state.favorites.delete(recipe.id); else state.favorites.add(recipe.id);
    localStorage.setItem("kitchen-os:favorites", JSON.stringify([...state.favorites]));
    $("#favorite-btn").textContent = state.favorites.has(recipe.id) ? "♥ Favorit" : "♡ Favorit";
    renderRecipes();
  });
  $("#minus").addEventListener("click", () => { state.servings = Math.max(1, state.servings - 1); renderRecipeDetail(); });
  $("#plus").addEventListener("click", () => { state.servings = Math.min(20, state.servings + 1); renderRecipeDetail(); });
  $("#reset-checks").addEventListener("click", () => { detail.querySelectorAll("#ingredients input").forEach(input => { input.checked = false; }); updateProgress(); });
  detail.querySelectorAll("#ingredients input").forEach(input => input.addEventListener("change", updateProgress));
  $("#step-prev").addEventListener("click", () => { state.stepIndex = Math.max(0, state.stepIndex - 1); updateCookingMode(); });
  $("#step-next").addEventListener("click", () => { state.stepIndex = Math.min(recipe.steps.length - 1, state.stepIndex + 1); updateCookingMode(); });
  updateProgress(); updateCookingMode();
}
function updateProgress() {
  const boxes = [...detail.querySelectorAll("#ingredients input")];
  const done = boxes.filter(box => box.checked).length;
  $("#progress").textContent = `${done} / ${boxes.length} Zutaten erledigt`;
  boxes.forEach(box => box.closest("label").classList.toggle("checked", box.checked));
}
function updateCookingMode() {
  const steps = state.activeRecipe.steps, step = steps[state.stepIndex];
  $("#mode-step").textContent = step.text;
  $("#mode-counter").textContent = `STEP ${state.stepIndex + 1} / ${steps.length}`;
  $("#step-prev").disabled = state.stepIndex === 0;
  $("#step-next").disabled = state.stepIndex === steps.length - 1;
}
init();
