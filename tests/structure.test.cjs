"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("Structure locale — tous les scripts et styles d’index.html existent", () => {
  const page = read("index.html");
  const files = [...page.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/gu)].map(match => match[1]);
  assert.equal(files.length, 10);
  assert.ok(files.every(file => /^(?:assets|config)\//u.test(file) && fs.existsSync(path.join(root, file))));
  assert.doesNotMatch(page, /type="module"|<script(?![^>]+\bsrc=)/u);
  const started = read("config/demarrage.js");
  for (const kind of ["taches", "profils", "equipements"]) {
    assert.ok(started.includes(JSON.stringify(JSON.parse(read("config/" + kind + ".json")), null, 2)
      .split("\n").map((line, i) => i ? "  " + line : line).join("\n")));
  }
});

test("Contrôles statiques — connexions interdites et aucune dépendance réseau détectée", () => {
  const page = read("index.html");
  assert.match(page, /connect-src 'none';/u);
  const files = fs.readdirSync(path.join(root, "assets"), { recursive: true })
    .filter(file => /\.js$/u.test(file)).map(file => read(path.join("assets", file)));
  assert.doesNotMatch(files.join("\n"), /\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon|EventSource)\s*\(|https?:\/\//u);
  assert.doesNotMatch(files.join("\n"), /\b(?:localStorage|sessionStorage|indexedDB|document\.cookie)\b/u);
  assert.doesNotMatch(files.join("\n"), /(?:innerHTML|outerHTML|insertAdjacentHTML|eval)\s*(?:\(|=)/u);
});

test("Contrôles statiques — avertissement de fermeture, support d’impression et téléchargements", () => {
  assert.match(read("assets/app.js"), /beforeunload[\s\S]+event\.preventDefault/u);
  assert.match(read("assets/js/io.js"), /URL\.createObjectURL[\s\S]+anchor\.download/u);
  assert.match(read("assets/js/synthese.js"), /window\.print\(\)/u);
  assert.match(read("assets/style.css"), /@media print[\s\S]+\.sidebar[\s\S]+display: none/u);
});
