// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Makes a real free show from the internet and prints it. Run: node tests/live_check.js [place]
"use strict";
const TN = require("../www/news.js");
const net = {
  get: (url, h) => fetch(url, { headers: h, redirect: "follow", signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }),
  post: (url, h, body) => fetch(url, { method: "POST", headers: h, body }).then(async r => ({ status: r.status, text: await r.text() }))
};
(async () => {
  const s = TN.fixSettings(TN.defaultSettings()), place = process.argv[2] || "Austin, TX", q = TN.placeUrl(place);
  s.location = TN.parsePlaces(place, await net.get(q.url, {}))[0];
  s.flights = [{ code: "DL1354", label: "DL 1354" }]; s.airports = ["ATL"];
  const show = await TN.makeShow(s, net, t => console.log("..." + t));
  for (const p of show.parts) console.log("[" + p.kind + (p.section ? " " + p.section : "") + "] " + p.text);
  console.log("NOTE: " + show.note);
})();
