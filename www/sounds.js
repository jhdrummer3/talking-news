// SPDX-License-Identifier: AGPL-3.0-or-later
// Talking News: every sound is made here by a small synthesizer (mono, 32,000 samples
// a second), so the app needs no sound files. The tunes are original.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var TNS = (function () {
var RATE = 32000;
var GUIDE = {
  intro: "a bright rising tune: the show is starting",
  section: "two soft notes: a new news section",
  alert: "three urgent high beeps: a weather alert",
  flight: "a two-tone airport chime: flight news",
  click: "a short tick: a button",
  done: "a falling tune: the show is over",
  error: "a low buzz: something did not work",
  ready: "a soft ding: ready"
};
function buf(sec) { return new Float32Array(Math.ceil(sec * RATE)); }
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
// One note: a soft bell made of a few sine waves that fades away.
function note(b, t0, dur, midi, vol, bright) {
  var f = mtof(midi), s0 = Math.floor(t0 * RATE), n = Math.min(Math.floor(dur * RATE), b.length - s0);
  var w = 2 * Math.PI * f / RATE, att = 0.006 * RATE, k = 4.5 / (dur * RATE);
  for (var i = 0; i < n; i++) {
    var e = Math.exp(-k * i) * (i < att ? i / att : 1);
    var v = Math.sin(w * i) + (bright || 0.3) * Math.sin(2 * w * i) * Math.exp(-2 * k * i) + 0.12 * Math.sin(3.01 * w * i) * Math.exp(-3 * k * i);
    b[s0 + i] += v * e * vol;
  }
}
function beep(b, t0, dur, f, vol) {
  var s0 = Math.floor(t0 * RATE), n = Math.min(Math.floor(dur * RATE), b.length - s0), r = 0.01 * RATE;
  for (var i = 0; i < n; i++) { var e = Math.min(1, i / r, (n - i) / r); b[s0 + i] += (Math.sin(2 * Math.PI * f * i / RATE) > 0 ? 0.5 : -0.5) * 0.35 * e * vol + Math.sin(2 * Math.PI * f * i / RATE) * 0.5 * e * vol; }
}
var MAKERS = {
  intro: function () { var b = buf(2.6); [[0, 60], [0.14, 64], [0.28, 67], [0.42, 72], [0.7, 71], [0.84, 72], [1.0, 76]].forEach(function (x, i) { note(b, x[0], i === 6 ? 1.5 : 0.6, x[1], 0.32, 0.5); }); note(b, 1.0, 1.5, 64, 0.16); note(b, 1.0, 1.5, 67, 0.14); return b; },
  section: function () { var b = buf(0.9); note(b, 0, 0.6, 76, 0.3); note(b, 0.16, 0.7, 81, 0.28); return b; },
  alert: function () { var b = buf(1.0); [0, 0.28, 0.56].forEach(function (t) { beep(b, t, 0.18, 1320, 0.45); }); return b; },
  flight: function () { var b = buf(1.4); note(b, 0, 0.9, 79, 0.32, 0.2); note(b, 0.4, 1.0, 74, 0.3, 0.2); return b; },
  click: function () { var b = buf(0.05); for (var i = 0; i < b.length; i++) b[i] = Math.sin(i * 0.9) * Math.exp(-i / 90) * 0.25; return b; },
  done: function () { var b = buf(1.8); [[0, 72], [0.16, 67], [0.32, 64], [0.5, 60]].forEach(function (x, i) { note(b, x[0], i === 3 ? 1.2 : 0.5, x[1], 0.3, 0.4); }); return b; },
  error: function () { var b = buf(0.45); beep(b, 0, 0.4, 150, 0.5); return b; },
  ready: function () { var b = buf(0.6); note(b, 0, 0.6, 84, 0.25, 0.1); return b; }
};
var NAMES = Object.keys(MAKERS);
var cache = {};
function make(name) { if (!cache[name]) cache[name] = (MAKERS[name] || MAKERS.click)(); return cache[name]; }
// 16-bit WAV file bytes.
function wav(samples) {
  var n = samples.length, out = new Uint8Array(44 + n * 2), v = new DataView(out.buffer);
  var w = function (o, s) { for (var i = 0; i < s.length; i++) out[o + i] = s.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (var i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
  return out;
}
return { RATE: RATE, GUIDE: GUIDE, NAMES: NAMES, make: make, wav: wav };
})();
if (typeof module !== "undefined") module.exports = TNS;
