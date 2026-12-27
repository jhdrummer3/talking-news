// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Tests for the shared core (www/news.js), with real answers saved from each service.
// Run: node tests/test_news.js        (no internet needed)
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const TN = require("../www/news.js");
const F = n => fs.readFileSync(path.join(__dirname, "fixtures", n), "utf8");
let passed = 0;
function test(name, fn) { return Promise.resolve().then(fn).then(() => { passed++; console.log("ok   " + name); }, e => { console.log("FAIL " + name + "\n" + e.stack); process.exitCode = 1; }); }
const AUSTIN = { name: "Austin", admin1: "Texas", admin2: "Travis", country: "United States", cc: "US", lat: 30.26715, lon: -97.74306 };
function settings(more) { const s = TN.fixSettings(TN.defaultSettings()); s.location = AUSTIN; return Object.assign(s, more || {}); }
// A pretend internet that answers from the saved files.
function fakeNet(log) {
  return {
    get(url) {
      if (log) log.push(url);
      let f = null;
      if (/news\.google\.com\/rss\/search/.test(url)) f = "google-local.xml";
      else if (/news\.google\.com/.test(url)) f = "google-world.xml";
      else if (/bbci/.test(url)) f = "bbc-world.xml";
      else if (/theverge/.test(url)) f = "verge.xml";
      else if (/open-meteo.com\/v1\/forecast/.test(url)) f = "forecast.json";
      else if (/weather.gov/.test(url)) f = "nws-alerts.json";
      else if (/meteoalarm/.test(url)) f = "meteoalarm-uk.xml";
      else if (/nasstatus/.test(url)) f = "faa.xml";
      else if (/adsbdb/.test(url)) f = "adsbdb.json";
      else if (/adsb.lol/.test(url)) f = "adsblol.json";
      if (!f) return Promise.reject(new Error("offline"));
      return Promise.resolve(F(f));
    },
    post(url, headers, body) { this.sent = { url, headers, body: JSON.parse(body) }; return Promise.resolve(this.reply || { status: 500, text: "{}" }); }
  };
}
// Make the saved stories look like they are from today.
const NOW_OF_FIXTURES = Date.parse("2026-12-27T17:00:00Z");

(async () => {
  await test("settings are filled and cleaned", () => {
    const s = TN.fixSettings({ perSection: 99, junk: 1, sections: { world: false }, units: "x", location: { name: "x" } });
    assert.strictEqual(s.perSection, 10); assert(!("junk" in s)); assert.strictEqual(s.sections.world, false); assert.strictEqual(s.sections.local, true);
    assert.strictEqual(s.units, "auto"); assert.strictEqual(s.location, null); assert.strictEqual(s.ai, false);
  });
  await test("Google News feeds are read, with the source taken off the title", () => {
    const items = TN.parseFeed(F("google-local.xml"));
    assert(items.length > 20, "items " + items.length);
    const it = items[0];
    assert(it.title && it.source && it.time > 0 && /^https:\/\/news\.google\.com/.test(it.link));
    assert(!it.title.endsWith(" - " + it.source), it.title);
    assert.strictEqual(it.summary, "", "Google summaries only repeat the title: " + it.summary);
  });
  await test("BBC RSS has summaries, The Verge (Atom) is read too", () => {
    const b = TN.parseFeed(F("bbc-world.xml"), "BBC News");
    assert(b.length > 10 && b[0].summary.length > 20 && b[0].source === "BBC News", JSON.stringify(b[0]));
    const v = TN.parseFeed(F("verge.xml"), "The Verge");
    assert(v.length > 5 && v[0].title && /^https:\/\/www\.theverge\.com/.test(v[0].link), JSON.stringify(v[0]));
    assert(!/[<>]/.test(v[0].summary), v[0].summary);
  });
  await test("places: names, a state hint, and zip codes", () => {
    assert(/open-meteo/.test(TN.placeUrl("Austin, TX").url));
    const p = TN.parsePlaces("Austin, Minnesota", F("geocode.json"));
    assert.strictEqual(p[0].admin1, "Minnesota");
    const tx = TN.parsePlaces("Austin, TX", F("geocode.json"));
    assert.strictEqual(tx[0].admin1, "Texas");
    const z = TN.parsePlaces("78701", F("zip.json"));
    assert.strictEqual(z[0].name, "Austin"); assert.strictEqual(z[0].admin1, "Texas"); assert.strictEqual(z[0].cc, "US");
    assert.strictEqual(TN.placeName(z[0]), "Austin, Texas");
  });
  await test("the feed plan covers local, state, sections and sources", () => {
    const s = settings(); s.sources.ap = true; s.custom.push({ name: "My Paper", site: "statesman.com" });
    const plan = TN.feedPlan(s), secs = new Set(plan.map(p => p.section));
    for (const id of ["local", "state", "national", "world", "tech", "mine"]) assert(secs.has(id), "missing " + id);
    assert(!secs.has("sports"));
    assert(plan.some(p => /site%3Aapnews\.com|site:apnews\.com/.test(p.url)));
    assert(plan.some(p => p.source === "My Paper"));
    assert(plan.every(p => /^https:\/\//.test(p.url)));
  });
  await test("stories: newest, no repeats, today only", () => {
    const s = settings(), items = TN.parseFeed(F("google-world.xml"));
    const old = { title: "Very old story about something", source: "X", summary: "", link: "", time: NOW_OF_FIXTURES - 5 * 86400000 };
    const r = TN.pickStories([{ section: "world", items: items.concat([old]) }, { section: "tech", items: items.slice(0, 3) }], s, NOW_OF_FIXTURES);
    assert.strictEqual(r.world.length, 4); assert(!r.world.includes(old));
    const worldTitles = new Set(r.world.map(x => x.title));
    assert(r.tech.every(x => !worldTitles.has(x.title)), "the same stories must not repeat in another section");
  });
  await test("weather in Fahrenheit for the United States", () => {
    const w = TN.weatherText(F("forecast.json"), settings());
    assert(/Right now in Austin it is 56 degrees with clear skies/.test(w.now), w.now);
    assert(/Today: cloudy, a high of 63 and a low of 43\. No rain expected\./.test(w.today), w.today);
    assert(/Sunrise at 7:26 AM, sunset at 5:38 PM/.test(w.speech), w.speech);
    assert(/temperature_unit=fahrenheit/.test(TN.weatherUrl(settings())));
    assert(!/fahrenheit/.test(TN.weatherUrl(settings({ units: "metric" }))));
  });
  await test("United States weather alerts (National Weather Service)", () => {
    const a = TN.parseAlerts(F("nws-alerts.json"), { cc: "US", name: "Juneau", lat: 58.3, lon: -134.4 });
    assert(a.length >= 1); assert(a[0].event && a[0].until, JSON.stringify(a[0]));
    const t = TN.alertsSpeech(a); assert(/weather alert/.test(t)); assert(!/\*/.test(t));
    assert(/api\.weather\.gov\/alerts\/active\?point=30\.2672,-97\.7431/.test(TN.alertsUrl(AUSTIN)));
  });
  await test("European weather alerts (Meteoalarm) only for the right place", () => {
    const keswick = { cc: "GB", name: "Keswick", admin1: "England", lat: 54.6, lon: -3.151 };
    const near = TN.parseAlerts(F("meteoalarm-uk.xml"), keswick);
    assert(near.length >= 1 && /Flood/.test(near[0].event), JSON.stringify(near));
    const far = TN.parseAlerts(F("meteoalarm-uk.xml"), { cc: "GB", name: "Brighton", admin1: "England", lat: 50.82, lon: -0.14 });
    assert(far.every(x => !/Keswick/.test(x.event)));
    assert.strictEqual(TN.alertsSupported({ cc: "JP" }), false);
  });
  await test("flight numbers are understood", () => {
    assert.deepStrictEqual(TN.parseFlight("Delta 1354"), { code: "DL1354", label: "DL 1354" });
    assert.strictEqual(TN.parseFlight("delta air lines flight 12").code, "DL12");
    assert.strictEqual(TN.parseFlight("American Airlines 100").code, "AA100");
    assert.strictEqual(TN.parseFlight("B6 1234").code, "B61234");
    assert.strictEqual(TN.parseFlight("ua0099").code, "UA99");
    assert.strictEqual(TN.parseFlight("DAL1354").code, "DAL1354");
    assert.strictEqual(TN.parseFlight("hello"), null);
  });
  await test("a flight in the air: where it is and when it lands", () => {
    const st = TN.flightStatus({ code: "DL1354", label: "DL 1354" }, F("adsbdb.json"), F("adsblol.json"), settings());
    assert.strictEqual(st.state, "flying");
    assert(/^Delta Air Lines flight 1354, from Washington \(I A D\) to Atlanta \(A T L\)\. It is in the air at [\d,]+ feet, going [\d,]+ miles an hour\. It is about [\d,]+ miles from Atlanta\. It should land in about/.test(st.text), st.text);
    const gone = TN.flightStatus({ code: "DL1354", label: "DL 1354" }, F("adsbdb.json"), '{"ac":[]}', settings());
    assert.strictEqual(gone.state, "notflying"); assert(/not in the air/.test(gone.text));
    assert(/has taken off/.test(TN.flightChange(gone, st)));
    assert(/has landed in Atlanta/.test(TN.flightChange(Object.assign({}, st, { distance: 10 }), gone)));
    assert.strictEqual(TN.flightChange(st, st), "");
  });
  await test("FAA airport delays", () => {
    const faa = TN.parseFaa(F("faa.xml"));
    assert(faa.SFO && /ground delay/.test(faa.SFO[0]), JSON.stringify(faa.SFO));
    assert(/^S F O airport has a ground delay, averaging 54 minutes, because of low ceilings/.test(TN.airportSpeech("sfo", faa)), TN.airportSpeech("sfo", faa));
    assert(/no delays/.test(TN.airportSpeech("KZZZ", faa)));
  });
  await test("the free show, from start to end", async () => {
    const s = settings({ flights: [{ code: "DL1354", label: "DL 1354" }], airports: ["SFO"] });
    const realNow = Date.now; Date.now = () => NOW_OF_FIXTURES;
    let show; try { show = await TN.makeShow(s, fakeNet()); } finally { Date.now = realNow; }
    assert.strictEqual(show.by, "free");
    const kinds = show.parts.map(p => p.kind);
    assert.strictEqual(kinds[0], "intro"); assert.strictEqual(kinds[kinds.length - 1], "outro");
    for (const k of ["weather", "alert", "flight", "airport", "story"]) assert(kinds.includes(k), "no " + k);
    assert(/welcome to Talking News for .*, for Austin, Texas\./.test(show.parts[0].text), show.parts[0].text);
    const stories = show.parts.filter(p => p.kind === "story");
    assert(stories.length >= 8, "stories " + stories.length);
    assert(/^Now the news\. Local news\. /.test(stories[0].text), stories[0].text);
    assert(stories.every(p => / From [^.]+\.$/.test(p.text)), "every story says its source");
    assert(stories.some(p => p.section === "world") && stories.some(p => p.section === "tech"));
    assert(show.note, "the note says which feeds did not answer");
  });
  await test("with no internet the show still says what happened", async () => {
    const net = { get: () => Promise.reject(new Error("offline")), post: () => Promise.reject(new Error("offline")) };
    const show = await TN.makeShow(settings({ ai: true, aiKey: "k" }), net);
    assert.strictEqual(show.by, "free");
    assert(show.parts.some(p => /could not get any news/.test(p.text)));
  });
  await test("Claude writes the show when it is on, and the cost is counted", async () => {
    const s = settings({ ai: true, aiKey: "sk-test", aiLimit: 3 });
    const net = fakeNet(); const realNow = Date.now; Date.now = () => NOW_OF_FIXTURES;
    net.reply = { status: 200, text: JSON.stringify({ stop_reason: "end_turn", usage: { input_tokens: 6000, output_tokens: 2000 },
      content: [{ type: "text", text: "Good afternoon, this is Talking News.\n\n[S1] In Austin, a story.\n\n[S2] Another story.\n\nThat's all for today." }] }) };
    let show; try { show = await TN.makeShow(s, net); } finally { Date.now = realNow; }
    assert.strictEqual(show.by, "claude", show.note);
    assert.strictEqual(net.sent.url, "https://api.anthropic.com/v1/messages");
    assert.strictEqual(net.sent.headers["x-api-key"], "sk-test");
    assert.strictEqual(net.sent.headers["anthropic-version"], "2026-10-21");
    assert.strictEqual(net.sent.body.model, "claude-opus-5-5");
    assert.strictEqual(net.sent.body.fallbacks, "default");
    assert(/\[S1\]/.test(net.sent.body.messages[0].content));
    assert.deepStrictEqual(show.parts.map(p => p.kind), ["intro", "story", "story", "outro"]);
    assert(show.parts[1].link && show.parts[1].title, "the story keeps its link");
    assert(Math.abs(show.cost - 0.064) < 1e-9, show.cost);
    assert(Math.abs(TN.aiSpentThisMonth(s) - 0.064) < 1e-9);
  });
  await test("Claude problems fall back to the free show with a plain reason", async () => {
    const cases = [[401, "API key"], [400, "out of credit"], [529, "not working"]];
    for (const [status, words] of cases) {
      const net = fakeNet(); net.reply = { status, text: JSON.stringify({ error: { message: status === 400 ? "Your credit balance is too low" : "x" } }) };
      const show = await TN.makeShow(settings({ ai: true, aiKey: "k" }), net);
      assert.strictEqual(show.by, "free"); assert(show.note.includes(words), show.note);
    }
    const net = fakeNet(); net.reply = { status: 200, text: JSON.stringify({ stop_reason: "refusal", content: [] }) };
    assert(/would not write/.test((await TN.makeShow(settings({ ai: true, aiKey: "k" }), net)).note));
    const capped = settings({ ai: true, aiKey: "k", aiLimit: 1, aiMonth: TN.monthKey(), aiSpent: 1.2 });
    const n2 = fakeNet(); const show = await TN.makeShow(capped, n2);
    assert(!n2.sent, "no Claude call over the limit"); assert(/spending limit/.test(show.note));
  });
  await test("background check: a new alert is said once", async () => {
    const s = settings(), state = {};
    s.location = { cc: "US", name: "Juneau", lat: 58.3, lon: -134.4 };
    const first = await TN.checkAlerts(s, fakeNet(), state);
    assert(first.length >= 1 && /^New weather alert/.test(first[0]));
    const again = await TN.checkAlerts(s, fakeNet(), state);
    assert.strictEqual(again.length, 0);
  });
  await test("voices have download addresses", () => {
    for (const v of TN.VOICES) assert(/^https:\/\/huggingface\.co\/rhasspy\/piper-voices\/resolve\/main\/en\/en_(US|GB)\/[a-z_]+\/(medium|high)\/en_(US|GB)-[a-z_]+-(medium|high)\.onnx$/.test(TN.voiceUrl(v.id)), v.id);
  });
  await test("pictures: story photos, weather numbers, flight progress", () => {
    const b = TN.parseFeed(F("bbc-world.xml"), "BBC News");
    assert(b.filter(x => /^https:\/\//.test(x.image)).length > 5, "BBC photos: " + b.slice(0, 3).map(x => x.image));
    const v = TN.parseFeed(F("verge.xml"), "The Verge");
    assert(v.some(x => /^https:\/\//.test(x.image)), "Verge photos");
    assert(TN.parseFeed(F("google-local.xml")).every(x => x.image === "" || /^https:/.test(x.image)));
    const w = TN.weatherText(F("forecast.json"), settings());
    assert.strictEqual(w.temp, 56); assert.strictEqual(w.unit, "°F"); assert.strictEqual(w.days.length, 3);
    assert.deepStrictEqual([w.days[0].name, w.days[0].hi, w.days[0].lo], ["Today", 63, 43]);
    const st = TN.flightStatus({ code: "DL1354", label: "DL 1354" }, F("adsbdb.json"), F("adsblol.json"), settings());
    assert(st.progress > 0 && st.progress < 1, "progress " + st.progress); assert.strictEqual(st.fromCode, "IAD"); assert.strictEqual(st.toCode, "ATL");
    const G = require("../www/graphics.js");
    for (const k of Object.keys(G.SECTION_COLORS)) assert(/^<svg [^>]*aria-hidden="true"/.test(G.tile(k)), k);
    for (const c of [0, 2, 3, 45, 61, 73, 95]) assert(/<svg/.test(G.weatherIcon(c, 64)) && / width="64"/.test(G.weatherIcon(c, 64)), "weather " + c);
    assert(/IAD/.test(G.flightPicture("IAD", "ATL", 0.7)) && /<text/.test(G.flightPicture("A<B", "C", null)) && !/A<B/.test(G.flightPicture("A<B", "C", null)));
  });
  await test("button pictures fit the button's words", () => {
    const G = require("../www/graphics.js");
    const want = { "_1. Play today's show": "play", "Pause (Space)": "pause", "Previous (P)": "prev", "Next (N)": "next", "Read again (R)": "again", "Open story (O)": "open", "Copy (C)": "copy",
      "Stop (S)": "stop", "Make a fresh show": "refresh", "2. Weather and alerts": "weather", "3. Flights and airports": "plane", "4. News sources and sections": "news", "5. Settings": "settings",
      "Help": "help", "Quit": "quit", "Back": "back", "Cancel": "back", "Find my place": "search", "Look it up": "search", "Change my place": "pin", "Add this airport": "add",
      "Remove SFO": "remove", "Stop following DL 1354": "remove", "Check DL 1354, Delta": "plane", "Airport delays across the United States now": "bell", "Hear the newscaster": "speaker", "Skip: no local news or weather": "skip" };
    for (const k in want) assert.strictEqual(G.iconFor(k), want[k], k);
    for (const n of Object.keys(G.BUTTON_ICONS)) assert(/currentColor/.test(G.buttonIcon(n)) && /#123456/.test(G.buttonIcon(n, "#123456")), n);
  });
  console.log(passed + " tests passed" + (process.exitCode ? ", some FAILED" : ""));
})();
