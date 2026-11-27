// Bargain Beacon — page renderers: the deal list and the deal detail.
// One small module, one job: turn deals and state into HTML strings.

import { CATEGORIES, CHECKED_AT, CHECKED_NOTE, DEALS, STORES, discountPct, savedUsd } from "./data.js";
import { SORTS, money, moneyShort, totalSaved, visibleDeals } from "./store.js";

const SIGNAL_LABEL = {
  "new-low": "New low",
  strong: "Strong price",
  routine: "Routine sale",
};

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function cardHtml(deal) {
  return (
    '<article class="card">' +
    '<h3><a href="#/deal/' + deal.id + '">' + esc(deal.name) + "</a></h3>" +
    '<p class="meta">' + esc(deal.category) + " &middot; " + esc(deal.store) + "</p>" +
    '<div class="price-row"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="was">' + money(deal.was) + "</span>" +
    '<span class="pct">-' + discountPct(deal) + "%</span></div>" +
    '<span class="signal signal-' + deal.signal + '">' + SIGNAL_LABEL[deal.signal] + "</span>" +
    '<p class="signal-note">' + esc(deal.signalNote) + "</p>" +
    '<a class="store-link" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>" +
    '<p class="checked">Checked ' + esc(CHECKED_AT) + " &middot; " + esc(deal.source) + "</p>" +
    "</article>"
  );
}

export function listHtml(state) {
  const deals = visibleDeals(state);
  const top = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 3);
  const chips = ["All", ...CATEGORIES]
    .map(
      (cat) =>
        '<button class="chip" data-category="' + esc(cat) + '" aria-pressed="' +
        (state.category === cat) + '">' + esc(cat) + "</button>",
    )
    .join("");
  const storeOptions = ["All", ...STORES]
    .map((s) => '<option value="' + esc(s) + '"' + (state.store === s ? " selected" : "") + ">" + esc(s) + "</option>")
    .join("");
  const sortOptions = Object.entries(SORTS)
    .map(([v, label]) => '<option value="' + v + '"' + (state.sort === v ? " selected" : "") + ">" + esc(label) + "</option>")
    .join("");
  const discountOptions = [0, 25, 40, 50]
    .map(
      (d) =>
        '<option value="' + d + '"' + (state.minDiscount === d ? " selected" : "") + ">" +
        (d === 0 ? "Any discount" : d + "% off or more") + "</option>",
    )
    .join("");

  const hero =
    '<section class="hero"><h2>Best of the sale</h2>' +
    "<p>The three deepest cuts, by discount. Every price below was checked today.</p><ol>" +
    top
      .map(
        (d) =>
          "<li><b>" + esc(d.name) + "</b> — " + money(d.sale) + " at " + esc(d.store) +
          " (was " + money(d.was) + ", -" + discountPct(d) + "%)</li>",
      )
      .join("") +
    "</ol></section>";

  const stats =
    '<section class="stats" aria-label="Sale totals">' +
    "<div class='stat'><b>" + DEALS.length + "</b><span>Deals checked</span></div>" +
    "<div class='stat'><b>" + CATEGORIES.length + "</b><span>Categories</span></div>" +
    "<div class='stat'><b>" + STORES.length + "</b><span>Stores</span></div>" +
    "<div class='stat'><b>" + moneyShort(totalSaved(DEALS)) + "</b><span>Total savings</span></div>" +
    "</section>";

  const toolbar =
    '<div class="toolbar" role="search">' +
    '<input type="search" id="q" placeholder="Search deals — try &quot;AirPods&quot; or &quot;TV&quot;" value="' + esc(state.query) + '" aria-label="Search deals">' +
    '<select id="store" aria-label="Filter by store">' + storeOptions + "</select>" +
    '<select id="min-discount" aria-label="Filter by discount">' + discountOptions + "</select>" +
    '<select id="sort" aria-label="Sort deals">' + sortOptions + "</select>" +
    '<div class="chips">' + chips + "</div>" +
    "</div>";

  const count =
    '<p class="result-count">Showing ' + deals.length + " of " + DEALS.length + " deals" +
    (state.query || state.category !== "All" || state.store !== "All" || state.minDiscount > 0
      ? " — filters on"
      : "") +
    "</p>";

  const grid =
    deals.length === 0
      ? '<div class="empty"><p>No deals match those filters. Try clearing the search or lowering the discount.</p></div>'
      : '<div class="grid">' + deals.map(cardHtml).join("") + "</div>";

  const note = "<p class='checked' style='margin-top:16px'>" + esc(CHECKED_NOTE) + "</p>";

  return stats + hero + toolbar + count + grid + note;
}

export function detailHtml(deal) {
  const others = DEALS.filter(
    (d) => d.id !== deal.id && d.category === deal.category && d.store !== deal.store,
  ).slice(0, 2);
  const compare =
    others.length === 0
      ? ""
      : '<div class="compare"><b>Also in ' + esc(deal.category) + ":</b> " +
        others
          .map(
            (d) =>
              '<a href="#/deal/' + d.id + '">' + esc(d.name) + "</a> at " + esc(d.store) +
              " — " + money(d.sale) + " (-" + discountPct(d) + "%)",
          )
          .join("; ") +
        "</div>";

  return (
    '<article class="detail">' +
    '<p><a class="back" href="#/">&larr; All deals</a></p>' +
    "<h2>" + esc(deal.name) + "</h2>" +
    '<p class="meta">' + esc(deal.category) + " &middot; " + esc(deal.store) + "</p>" +
    '<div class="price-row"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="was">' + money(deal.was) + "</span>" +
    '<span class="pct">-' + discountPct(deal) + "%</span></div>" +
    "<p>You save <b>" + money(savedUsd(deal)) + "</b> against the usual price.</p>" +
    '<span class="signal signal-' + deal.signal + '">' + SIGNAL_LABEL[deal.signal] + "</span>" +
    "<p>" + esc(deal.signalNote) + "</p>" +
    "<dl>" +
    "<dt>Store</dt><dd>" + esc(deal.store) + "</dd>" +
    "<dt>Sale price</dt><dd>" + money(deal.sale) + "</dd>" +
    "<dt>Usual price</dt><dd>" + money(deal.was) + "</dd>" +
    "<dt>Discount</dt><dd>" + discountPct(deal) + "% off</dd>" +
    "<dt>Price checked</dt><dd>" + esc(CHECKED_AT) + "</dd>" +
    "<dt>Checked at</dt><dd>" + esc(deal.source) + "</dd>" +
    "</dl>" +
    compare +
    '<a class="store-link" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>" +
    '<p class="checked">Prices move fast — confirm the final price on the store page before you buy.</p>' +
    "</article>"
  );
}
