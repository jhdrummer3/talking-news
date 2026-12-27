// SPDX-License-Identifier: AGPL-3.0-or-later
// Talking News: the pictures for sighted people. Every picture is a small SVG drawing
// made here, so the Linux, Windows and Android apps look the same. Pictures never
// carry information that is not also in the words next to them.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var TNG = (function () {
function svg(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">' + body + "</svg>"; }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }

// ---- Colors and icons for the news sections -----------------------------------------------------------
var SECTION_COLORS = { local: "#c2410c", state: "#7c3aed", national: "#1d4ed8", world: "#047857", tech: "#0e7490", business: "#a16207",
  science: "#4338ca", health: "#be123c", sports: "#15803d", entertainment: "#a21caf", mine: "#334155" };
var KIND_COLORS = { intro: "#1d4f91", weather: "#0369a1", alert: "#b91c1c", flight: "#0f766e", airport: "#0f766e", outro: "#1d4f91", talk: "#1d4f91" };
var ICONS = {
  local: '<path d="M32 6c-10 0-18 8-18 18 0 13 18 34 18 34s18-21 18-34c0-10-8-18-18-18z" fill="#fff"/><circle cx="32" cy="24" r="7" fill="C"/>',
  state: '<path d="M10 14h44v36H10z" fill="#fff"/><path d="M10 14h44v8H10zM10 30h44v6H10zM10 44h44v6H10z" fill="C" opacity=".55"/><circle cx="20" cy="22" r="5" fill="C"/>',
  national: '<path d="M14 54V30h36v24z" fill="#fff"/><path d="M10 30h44L32 10z" fill="#fff"/><path d="M20 34h4v18h-4zM30 34h4v18h-4zM40 34h4v18h-4z" fill="C"/>',
  world: '<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M10 32h44M32 10c-12 12-12 32 0 44M32 10c12 12 12 32 0 44M14 21h36M14 43h36" stroke="C" stroke-width="3" fill="none"/>',
  tech: '<rect x="16" y="16" width="32" height="32" rx="4" fill="#fff"/><rect x="24" y="24" width="16" height="16" fill="C"/><path d="M22 8v8M32 8v8M42 8v8M22 48v8M32 48v8M42 48v8M8 22h8M8 32h8M8 42h8M48 22h8M48 32h8M48 42h8" stroke="#fff" stroke-width="3"/>',
  business: '<path d="M10 52h44" stroke="#fff" stroke-width="4"/><path d="M14 52V38h8v14zM28 52V28h8v24zM42 52V16h8v36z" fill="#fff"/><path d="M12 30l14-10 10 6 16-14" stroke="C" stroke-width="3" fill="none"/>',
  science: '<circle cx="32" cy="32" r="5" fill="#fff"/><ellipse cx="32" cy="32" rx="22" ry="9" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="32" cy="32" rx="22" ry="9" stroke="#fff" stroke-width="3" fill="none" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="22" ry="9" stroke="#fff" stroke-width="3" fill="none" transform="rotate(-60 32 32)"/>',
  health: '<path d="M32 54S10 40 10 24c0-8 6-13 12-13 5 0 8 3 10 6 2-3 5-6 10-6 6 0 12 5 12 13 0 16-22 30-22 30z" fill="#fff"/><path d="M28 22h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="C"/>',
  sports: '<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M32 18l10 7-4 12H26l-4-12z" fill="C"/><path d="M32 10v8M42 25l10-3M38 37l6 9M26 37l-6 9M22 25l-10-3" stroke="C" stroke-width="3"/>',
  entertainment: '<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#fff"/>',
  mine: '<path d="M18 8h28v48L32 46 18 56z" fill="#fff"/>',
  intro: '<rect x="8" y="14" width="34" height="38" rx="4" fill="#fff"/><path d="M14 22h22M14 30h22M14 38h16" stroke="C" stroke-width="3"/><path d="M48 24q6 8 0 16M53 18q11 14 0 28" stroke="#ffde00" stroke-width="4" fill="none" stroke-linecap="round"/>',
  outro: '<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M22 33l7 7 14-15" stroke="C" stroke-width="5" fill="none" stroke-linecap="round"/>',
  talk: '<rect x="8" y="14" width="34" height="38" rx="4" fill="#fff"/><path d="M14 22h22M14 30h22M14 38h16" stroke="C" stroke-width="3"/>',
  weather: '<circle cx="26" cy="26" r="11" fill="#facc15"/><path d="M18 52h30a10 10 0 0 0 0-20 14 14 0 0 0-26-3A10 10 0 0 0 18 52z" fill="#fff"/>',
  alert: '<path d="M32 8L58 54H6z" fill="#ffde00"/><path d="M29 24h6l-1 16h-4z" fill="#111"/><circle cx="32" cy="46" r="3.5" fill="#111"/>',
  flight: '<path d="M30 6c2 0 4 3 4 7v13l20 12v6l-20-6v11l6 5v4l-10-3-10 3v-4l6-5V38L6 44v-6l20-12V13c0-4 2-7 4-7z" fill="#fff"/>',
  airport: '<path d="M20 56V30h24v26z" fill="#fff"/><path d="M14 30h36l-6-12H20z" fill="#fff"/><path d="M26 36h12v8H26z" fill="C"/>'
};
function colorFor(part) { return part && part.section ? SECTION_COLORS[part.section] || "#1d4f91" : (part && KIND_COLORS[part.kind]) || "#1d4f91"; }
// A colored tile with a white icon: for a news section or a part of the show.
function tile(key, color, size) {
  size = size || 64; color = color || SECTION_COLORS[key] || KIND_COLORS[key] || "#1d4f91";
  var icon = (ICONS[key] || ICONS.talk).replace(/"C"/g, '"' + color + '"');
  return svg(64, 64, '<rect width="64" height="64" rx="14" fill="' + color + '"/>' + icon).replace('width="64" height="64" aria', 'width="' + size + '" height="' + size + '" aria');
}
function partTile(part, size) { return tile(part && part.section ? part.section : part ? part.kind : "talk", colorFor(part), size); }

// ---- Weather pictures -----------------------------------------------------------------------------------
function weatherKind(code) {
  if (code === 0 || code === 1) return "sun";
  if (code === 2) return "partly";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 51) return "rain";
  return "cloud";
}
var SUN = '<circle cx="40" cy="38" r="16" fill="#facc15"/><g stroke="#f59e0b" stroke-width="5" stroke-linecap="round"><path d="M40 8v8M40 60v8M10 38h8M62 38h8M19 17l6 6M55 53l6 6M19 59l6-6M55 23l6-6"/></g>';
var CLOUD = function (x, y, c) { return '<g transform="translate(' + x + " " + y + ')"><path d="M16 54h44a14 14 0 0 0 0-28 20 20 0 0 0-38-4A14 14 0 0 0 16 54z" fill="' + (c || "#e5e7eb") + '" stroke="#94a3b8" stroke-width="2"/></g>'; };
function weatherIcon(code, size) {
  var k = weatherKind(code), body;
  if (k === "sun") body = SUN;
  else if (k === "partly") body = '<g transform="translate(-8 -10)">' + SUN + "</g>" + CLOUD(6, 18);
  else if (k === "cloud") body = CLOUD(-4, 0, "#cbd5e1") + CLOUD(8, 12);
  else if (k === "fog") body = CLOUD(2, -4) + '<g stroke="#94a3b8" stroke-width="5" stroke-linecap="round"><path d="M12 62h52M20 72h44"/></g>';
  else if (k === "rain") body = CLOUD(2, -6) + '<g stroke="#2563eb" stroke-width="5" stroke-linecap="round"><path d="M26 58l-4 12M42 58l-4 12M58 58l-4 12"/></g>';
  else if (k === "snow") body = CLOUD(2, -6) + '<g fill="#60a5fa"><circle cx="24" cy="64" r="4"/><circle cx="40" cy="70" r="4"/><circle cx="56" cy="64" r="4"/></g>';
  else body = CLOUD(2, -8, "#94a3b8") + '<path d="M42 50l-12 16h10l-6 12 16-18H40l6-10z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>';
  return svg(80, 80, body).replace('width="80" height="80"', 'width="' + (size || 80) + '" height="' + (size || 80) + '"');
}

// ---- Flight progress: from one airport to the other, with the plane on the way ------------------------------
function flightPicture(from, to, progress, width) {
  width = width || 520;
  var p = typeof progress === "number" ? Math.max(0, Math.min(1, progress)) : null, x0 = 44, x1 = width - 44, x = p === null ? null : x0 + (x1 - x0) * p;
  var body = '<rect width="' + width + '" height="96" rx="14" fill="#ecfeff"/>' +
    '<path d="M' + x0 + " 52 L" + x1 + ' 52" stroke="#0f766e" stroke-width="4" stroke-dasharray="10 8"/>' +
    (x !== null ? '<path d="M' + x0 + " 52 L" + x + ' 52" stroke="#0f766e" stroke-width="6"/>' : "") +
    '<circle cx="' + x0 + '" cy="52" r="10" fill="#0f766e"/><circle cx="' + x1 + '" cy="52" r="10" fill="#fff" stroke="#0f766e" stroke-width="4"/>' +
    '<text x="' + x0 + '" y="86" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#134e4a">' + esc(from || "") + "</text>" +
    '<text x="' + x1 + '" y="86" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#134e4a">' + esc(to || "") + "</text>" +
    (x !== null ? '<g transform="translate(' + (x - 18) + ' 34) rotate(90 18 18)">' + '<path d="M17 0c1.4 0 2.6 2 2.6 4.6v8.6L33 21v4l-13.4-4v7.4l4 3.3V34L18 32l-6 2v-2.7l4-3.3V21L2.6 25v-4L16 13.2V4.6C16 2 17 0 17 0z" fill="#0f766e"/></g>' : "");
  return svg(width, 96, body);
}

// ---- A bar that shows how far the show has got ------------------------------------------------------------------
function progressBar(done, total, width) {
  width = width || 520; var f = total ? Math.max(0, Math.min(1, done / total)) : 0;
  return svg(width, 14, '<rect width="' + width + '" height="14" rx="7" fill="#dbe4f3"/><rect width="' + Math.max(14, width * f) + '" height="14" rx="7" fill="#1d4f91"/>');
}

// ---- The logo, for the top of the home screen ---------------------------------------------------------------------
function logo(size) {
  return svg(256, 256, '<rect x="8" y="8" width="240" height="240" rx="52" fill="#1d4f91"/><rect x="40" y="62" width="122" height="140" rx="12" fill="#fff"/><rect x="56" y="80" width="90" height="16" rx="4" fill="#1d4f91"/>' +
    '<g fill="#9fb6d8"><rect x="56" y="108" width="90" height="9" rx="4"/><rect x="56" y="126" width="90" height="9" rx="4"/><rect x="56" y="144" width="64" height="9" rx="4"/><rect x="56" y="162" width="78" height="9" rx="4"/><rect x="56" y="180" width="52" height="9" rx="4"/></g>' +
    '<path d="M178 104q20 28 0 56M196 86q34 46 0 92" fill="none" stroke="#ffde00" stroke-width="12" stroke-linecap="round"/>').replace('width="256" height="256"', 'width="' + (size || 64) + '" height="' + (size || 64) + '"');
}

// ---- Small icons for the buttons. C is the color: "currentColor" on Windows and Android, so the
// button's own text color is used; the Linux app gives a real color. -----------------------------------
var BUTTON_ICONS = {
  play: '<path d="M8 5l12 7-12 7z" fill="C"/>',
  pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="C"/>',
  prev: '<path d="M6 5h2.5v14H6zM19 5L9 12l10 7z" fill="C"/>',
  next: '<path d="M15.5 5H18v14h-2.5zM5 5l10 7-10 7z" fill="C"/>',
  again: '<path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M20 3v6h-6z" fill="C"/>',
  open: '<path d="M14 4h6v6M20 4l-9 9" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M18 14v5H5V6h5" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2" fill="none" stroke="C" stroke-width="2.2"/><path d="M5 16V5a1 1 0 0 1 1-1h9" fill="none" stroke="C" stroke-width="2.2" stroke-linecap="round"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="C"/>',
  refresh: '<path d="M5 12a7 7 0 0 1 12-5M19 12a7 7 0 0 1-12 5" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M18 3v5h-5zM6 21v-5h5z" fill="C"/>',
  weather: '<circle cx="9" cy="9" r="4" fill="C"/><path d="M7 20h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10 1.5A3.3 3.3 0 0 0 7 20z" fill="none" stroke="C" stroke-width="2.2"/>',
  plane: '<path d="M11 2.5c.7 0 1.4 1 1.4 2.4v4.6L20 14v2l-7.6-2.2v4l2.2 1.7V21L11 20l-3.6 1v-1.5l2.2-1.7v-4L2 16v-2l7.6-4.5V4.9C9.6 3.5 10.3 2.5 11 2.5z" fill="C"/>',
  news: '<rect x="3" y="4" width="15" height="16" rx="2" fill="none" stroke="C" stroke-width="2.2"/><path d="M6.5 8h8M6.5 12h8M6.5 16h5" stroke="C" stroke-width="2"/><path d="M18 8h3v10a2 2 0 0 1-2 2" fill="none" stroke="C" stroke-width="2.2"/>',
  settings: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="C" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  help: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="C" stroke-width="2.2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.6" fill="none" stroke="C" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.3" fill="C"/>',
  quit: '<path d="M10 4H5v16h5" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M14 8l4 4-4 4M18 12H9" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="C" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  search: '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="C" stroke-width="2.4"/><path d="M15 15l5 5" stroke="C" stroke-width="2.8" stroke-linecap="round"/>',
  pin: '<path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5c0 5 6.5 12.5 6.5 12.5S18.5 14 18.5 9A6.5 6.5 0 0 0 12 2.5z" fill="C"/><circle cx="12" cy="9" r="2.4" fill="#fff"/>',
  add: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="C" stroke-width="2.2"/><path d="M12 7.5v9M7.5 12h9" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  remove: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="C" stroke-width="2.2"/><path d="M7.5 12h9" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" fill="C"/><path d="M10 20a2 2 0 0 0 4 0" fill="none" stroke="C" stroke-width="2"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="C"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="C" stroke-width="2.2" stroke-linecap="round"/>',
  skip: '<path d="M5 6l7 6-7 6zM12 6l7 6-7 6z" fill="C"/>'
};
// Which icon fits a button, from its words.
var ICON_RULES = [[/^Back\b|^Cancel/, "back"], [/^Pause/, "pause"], [/^Play\b|Play today's show/, "play"], [/^Previous/, "prev"], [/^Next/, "next"], [/^Read (it )?again/, "again"],
  [/^Open/, "open"], [/^Copy/, "copy"], [/^Stop following|^Remove/, "remove"], [/^Stop\b/, "stop"], [/fresh show/i, "refresh"], [/Weather/, "weather"],
  [/Flights?\b|^Check [A-Z0-9]{2} ?\d/, "plane"], [/Airport delays/, "bell"], [/News sources/, "news"], [/Settings/, "settings"], [/^Help/, "help"], [/^Quit/, "quit"],
  [/^Look it up|^Find/, "search"], [/Change my place/, "pin"], [/^Add|^Follow/, "add"], [/^Hear the newscaster/, "speaker"], [/^Skip/, "skip"]];
function iconFor(label) {
  var t = String(label || "").replace(/_/g, "").replace(/^\d+\.\s*/, "");
  for (var i = 0; i < ICON_RULES.length; i++) if (ICON_RULES[i][0].test(t)) return ICON_RULES[i][1];
  return "";
}
function buttonIcon(name, color, size) {
  if (!BUTTON_ICONS[name]) return "";
  var c = color || "currentColor";
  return svg(24, 24, BUTTON_ICONS[name].replace(/"C"/g, '"' + c + '"')).replace('width="24" height="24"', 'width="' + (size || 24) + '" height="' + (size || 24) + '"');
}

return { BUTTON_ICONS: BUTTON_ICONS, iconFor: iconFor, buttonIcon: buttonIcon, SECTION_COLORS: SECTION_COLORS, colorFor: colorFor, tile: tile, partTile: partTile, weatherKind: weatherKind, weatherIcon: weatherIcon, flightPicture: flightPicture, progressBar: progressBar, logo: logo };
})();
if (typeof module !== "undefined") module.exports = TNG;
