// Bargain Beacon — bootstrap and hash router.
// One small module, one job: wire the toolbar, render the list or one deal,
// and keep the address bar in step.

import { DEALS } from "./data.js";
import { freshState } from "./store.js";
import { detailHtml, listHtml } from "./views.js";

const root = document.getElementById("app");
const state = freshState();

function render() {
  const hash = window.location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (dealMatch) {
    const deal = DEALS.find((d) => d.id === dealMatch[1]);
    root.innerHTML = deal ? detailHtml(deal) : listHtml(state);
    if (!deal) window.location.hash = "#/";
  } else {
    root.innerHTML = listHtml(state);
  }
  wireToolbar();
  window.scrollTo(0, 0);
}

function wireToolbar() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      refreshListOnly();
    });
  }
  const storeSel = document.getElementById("store");
  if (storeSel) {
    storeSel.addEventListener("change", () => {
      state.store = storeSel.value;
      render();
    });
  }
  const discountSel = document.getElementById("min-discount");
  if (discountSel) {
    discountSel.addEventListener("change", () => {
      state.minDiscount = Number(discountSel.value);
      render();
    });
  }
  const sortSel = document.getElementById("sort");
  if (sortSel) {
    sortSel.addEventListener("change", () => {
      state.sort = sortSel.value;
      render();
    });
  }
  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category || "All";
      render();
    });
  }
}

// Typing in search re-renders the list in place without losing focus.
function refreshListOnly() {
  const hash = window.location.hash || "#/";
  if (hash.startsWith("#/deal/")) return;
  const active = document.activeElement;
  const caret = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
  render();
  const next = document.getElementById("q");
  if (next && caret !== null) {
    next.focus();
    next.setSelectionRange(caret, caret);
  }
}

window.addEventListener("hashchange", render);
render();
