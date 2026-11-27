// Bargain Beacon — search, filter and sort state.
// One small module, one job: turn the raw deal list into the list the
// page shows, given the shopper's current choices.

import { DEALS, discountPct, savedUsd } from "./data.js";

export const SORTS = {
  "pct-desc": "Biggest discount %",
  "saved-desc": "Most dollars saved",
  "price-asc": "Lowest sale price",
  "name-asc": "Name A–Z",
};

export function freshState() {
  return {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    sort: "pct-desc",
  };
}

export function visibleDeals(state) {
  const q = state.query.trim().toLowerCase();
  const kept = DEALS.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (q) {
      const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    "pct-desc": (a, b) => discountPct(b) - discountPct(a),
    "saved-desc": (a, b) => savedUsd(b) - savedUsd(a),
    "price-asc": (a, b) => a.sale - b.sale,
    "name-asc": (a, b) => a.name.localeCompare(b.name),
  };
  return kept.sort(by[state.sort] || by["pct-desc"]);
}

export function totalSaved(deals) {
  return deals.reduce((sum, deal) => sum + savedUsd(deal), 0);
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}
