/* Régénère les fichiers publiés à partir des JSON et du schéma runtime. Node.js est réservé à la maintenance. */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const write = (file, content) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content + "\n", "utf8");
};
const json = (file, value) => write(file, JSON.stringify(value, null, 2));

require("../assets/js/schema.js");
require("../assets/js/model.js");
const { schemas, configKinds } = globalThis.OnboardingSchema;
const model = globalThis.OnboardingModel;
const config = Object.fromEntries(configKinds.map(name => [name, read("config/" + name + ".json")]));
model.validateConfiguration(config);
write("config/demarrage.js", "/* Généré par tests/preparer-config.cjs à partir des fichiers JSON. */\n" +
  "globalThis.OnboardingDefaults = " + JSON.stringify(config, null, 2) + ";");

for (const [name, schema] of Object.entries(schemas)) {
  json("schemas/" + name + ".schema.json", {
    $schema: "https://json-schema.org/draft/2020-12/schema", title: "Onboarding IT — " + name, ...schema
  });
}

if (!fs.existsSync(path.join(root, "templates/dossier-exemple.json"))) {
  const example = model.createDossier(config, {
    firstName: "Camille", lastName: "Exemple", adLogin: "camille.exemple", email: "camille@example.invalid",
    job: "Chargé de gestion (démonstration)", arrival: "2027-01-15", glpi: "EX-001",
    technician: "Équipe fictive", note: "Dossier de démonstration.", needs: "Présentation des outils à l’arrivée."
  }, { profileId: "ex-compta", equipmentIds: ["portable", "dock"] });
  json("templates/dossier-exemple.json", example);
}
assert.ok(model.validateDossier(read("templates/dossier-exemple.json")));
