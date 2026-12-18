"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
require("../assets/js/schema.js");
require("../assets/js/model.js");
require("../assets/js/io.js");
require("../config/demarrage.js");

const m = globalThis.OnboardingModel;
const io = globalThis.OnboardingIO;
const base = globalThis.OnboardingDefaults;
const fixture = name => JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name + ".json"), "utf8"));
const profiles = fixture("profils-recette");
const equipment = fixture("equipements-recette");
const cfg = m.mergeConfiguration(base, [profiles, equipment]);
const fields = {
  firstName: "Camille", lastName: "Exemple", adLogin: "", email: "camille@example.invalid",
  job: "Technicien fictif", arrival: "2027-01-15", glpi: "EX-001", technician: "",
  note: "Vérification & reprise", needs: ""
};
const create = (opts = {}, config = cfg) => m.createDossier(config, fields, opts);
const selection = { profileId: "ex-recette-compta", equipmentIds: ["portable"] };
const revise = (dossier, id, status) => m.reviseTask(dossier, id, { status });
const get = (dossier, id) => dossier.tasks.find(task => task.id === id);
const has = (tasks, id) => tasks.some(task => task.id === id);
const draftTask = {
  label: "Vérification fictive", description: "", category: "Recette", order: 800, required: false,
  dependencies: [], resources: [], reference: ""
};

test("TEST-002 — configuration valide et versions instantanées", () => {
  assert.equal(cfg.profils.templateVersion, "1.0.1-test");
  assert.equal(create(selection).versions.equipements, "1.0.1-test");
});

test("TEST-003 — version inconnue, champ surnuméraire et référence inconnue", () => {
  assert.throws(() => m.mergeConfiguration(base, [fixture("config-invalide")]), /schemaVersion/u);
  assert.throws(() => m.mergeConfiguration(base, [{ ...profiles, secret: "fictif" }]), /champ inconnu/u);
  const unknown = m.copy(base.taches);
  unknown.common.push({ taskId: "X404" });
  assert.throws(() => m.mergeConfiguration(base, [unknown]), /tâche inconnue/u);
});

test("TEST-004 — nouveau dossier et identité", () => {
  const dossier = create(selection);
  assert.equal(dossier.fields.firstName, "Camille");
  assert.equal(dossier.fields.glpi, "EX-001");
  assert.equal(dossier.history.length, 1);
  assert.match(dossier.id, /^d-[a-f0-9]{32}$/u);
  assert.throws(() => m.createDossier(cfg, { ...fields, arrival: "2027-02-29" }, {}), /date|format/u);
});

test("TEST-005 — profil et socle", () => {
  const finance = m.generate(cfg, { profileId: "ex-recette-compta" }).tasks;
  const care = m.generate(cfg, { profileId: "ex-recette-sante" }).tasks;
  assert.ok(has(finance, "T001") && has(finance, "T039") && !has(finance, "T056"));
  assert.ok(has(care, "T001") && has(care, "T056") && !has(care, "T039"));
});

test("TEST-006 — métier et équipement avec ressources distinctes", () => {
  const dossier = create(selection);
  assert.ok(has(dossier.tasks, "T039") && has(dossier.tasks, "T013"));
  assert.deepEqual(get(dossier, "T006").resources.map(resource => resource.id), ["ex-equipe", "ex-poste"]);
});

test("TEST-007 — équipement optionnel, tâche individuelle et exclusion", () => {
  const dossier = create({ ...selection, taskIds: ["T048"], excludedTaskIds: ["T004"] });
  assert.ok(has(dossier.tasks, "T013") && has(dossier.tasks, "T048") && !has(dossier.tasks, "T004"));
  assert.ok(!has(create().tasks, "T013"));
});

test("TEST-008 — dédoublonnage par ID et refus des définitions contradictoires", () => {
  assert.equal(create({ ...selection, taskIds: ["T006"] }).tasks.filter(task => task.id === "T006").length, 1);
  const duplicate = m.copy(base.taches);
  duplicate.items.push(duplicate.items[0]);
  assert.throws(() => m.mergeConfiguration(base, [duplicate]), /doublon/u);
  const conflict = m.copy(equipment);
  conflict.items[0].tasks[0].resources[0].id = "ex-equipe";
  assert.throws(() => m.mergeConfiguration(cfg, [conflict]), /contradictoires/u);
});

test("TEST-009 — changements de statut et historique", () => {
  const waiting = revise(create(), "T001", "waiting");
  const done = revise(waiting, "T001", "done");
  assert.equal(get(done, "T001").status, "done");
  assert.equal(get(done, "T001").previousStatus, "waiting");
  assert.ok(get(done, "T001").completedAt);
  assert.match(done.history.at(-1).action, /En attente → Terminé/u);
});

test("TEST-010 — annulation de Fait", () => {
  const done = revise(revise(create(), "T001", "doing"), "T001", "done");
  const undone = revise(done, "T001", get(done, "T001").previousStatus);
  assert.equal(get(undone, "T001").status, "doing");
  assert.equal(get(undone, "T001").completedAt, null);
});

test("TEST-011 — progression et finalisation uniquement quand tout est traité", () => {
  const dossier = create({ excludedTaskIds: cfg.taches.common.map(item => item.taskId).filter(id => id !== "T001") });
  assert.equal(dossier.finalizedAt, null);
  const done = revise(dossier, "T001", "done");
  assert.ok(m.progress(done.tasks).complete && done.finalizedAt);
  const reopened = m.addTask(done, draftTask);
  assert.ok(!m.progress(reopened.tasks).complete && reopened.finalizedAt === null);
});

test("TEST-012 — exemple de 75 % avec quatre tâches non applicables", () => {
  const tasks = [...Array(12).fill("done"), ...Array(4).fill("na"), "doing", "doing", "todo", "todo"]
    .map(status => ({ status }));
  assert.deepEqual(m.progress(tasks), { applicable: 16, done: 12, percent: 75, complete: false });
});

test("TEST-013 — avertissement pour prérequis, validation manuelle autorisée", () => {
  const dossier = create({ taskIds: ["T009"] });
  assert.match(m.warnings(get(dossier, "T024"), dossier.tasks)[0], /Prérequis à traiter/u);
  assert.match(m.warnings(get(dossier, "T009"), dossier.tasks)[0], /hors checklist/u);
  assert.equal(get(revise(dossier, "T009", "done"), "T009").status, "done");
});

test("TEST-014 — boucle de dépendances et référence inexistante", () => {
  const invalid = m.copy(base.taches);
  invalid.items[0].dependencies = ["T024"];
  assert.throws(() => m.mergeConfiguration(base, [invalid]), /circulaire/u);
  invalid.items[0].dependencies = ["X404"];
  assert.throws(() => m.mergeConfiguration(base, [invalid]), /inconnue/u);
});

test("TEST-015 — ajout et édition d'une tâche personnalisée", () => {
  const dossier = m.addTask(create(), draftTask);
  const task = dossier.tasks.at(-1);
  assert.match(task.id, /^i-/u);
  const edited = m.reviseTask(dossier, task.id, { comment: "Contrôle de démonstration" });
  assert.equal(get(edited, task.id).comment, "Contrôle de démonstration");
  assert.throws(() => m.addTask(dossier, { ...draftTask, dependencies: ["X404"] }), /introuvable/u);
});

test("TEST-017 — reprise du JSON et archivage réversible", () => {
  const original = m.archive(revise(create(selection), "T001", "done"));
  const [reopened] = m.importDossiers([], [JSON.parse(JSON.stringify(original))]);
  assert.deepEqual(reopened, original);
  assert.equal(m.archive(reopened).archivedAt, null);
});

test("TEST-018 — dossiers indépendants dans la même session", () => {
  const a = revise(create(), "T001", "done");
  const b = create();
  const imported = m.importDossiers([], [a, b]);
  assert.notEqual(a.id, b.id);
  assert.equal(get(imported[1], "T001").status, "todo");
});

test("TEST-019 — export groupé réimportable", () => {
  const originals = [create(), create(selection)];
  assert.deepEqual(m.importDossiers([], [io.batch(originals)]), originals);
});

test("TEST-020 — rapport GLPI texte et HTML échappé", () => {
  const dossier = revise(create(selection), "T001", "done");
  const report = io.report(dossier);
  const plaintext = io.plainReport(report);
  const html = io.htmlReport(report);
  assert.match(plaintext, /Camille Exemple[\s\S]+EX-001[\s\S]+Opérations réalisées[\s\S]+Création du compte/u);
  assert.match(html, /Vérification &amp; reprise/u);
  assert.ok(!html.includes("<script"));
});

test("TEST-023 — rejet des balises, schémas actifs et champs prototype", () => {
  assert.throws(() => m.mergeConfiguration(base, [fixture("config-injection")]), /contenu actif/u);
  assert.throws(() => m.editFields(create(), { ...fields, note: "javascript:alert(1)" }), /contenu actif/u);
  const sample = JSON.stringify(create());
  assert.throws(() => m.importDossiers([], [JSON.parse(sample.replace(/^\{/u, '{"__proto__":{},'))]), /champ inconnu/u);
});

test("TEST-024 — instantané conservé après modification du template", () => {
  const dossier = create(selection);
  const changed = m.copy(cfg.profils);
  changed.templateVersion = "1.0.2";
  changed.items[0].label = "Profil modifié";
  const updated = m.mergeConfiguration(cfg, [changed]);
  assert.equal(create(selection, updated).profile.label, "Profil modifié");
  assert.equal(dossier.profile.label, "Comptabilité de démonstration");
  assert.equal(dossier.versions.profils, "1.0.1-test");
});

test("TEST-026 — aucune tâche applicable", () => {
  assert.deepEqual(m.progress([]), { applicable: 0, done: 0, percent: null, complete: false });
  assert.equal(m.progress([{ status: "na" }]).percent, null);
});

test("TEST-027 — validation indépendante de deux ressources", () => {
  const dossier = create(selection);
  const updated = m.setResource(dossier, "T006", "ex-poste", "done");
  assert.deepEqual(get(updated, "T006").resources.map(resource => resource.status), ["todo", "done"]);
  assert.equal(get(updated, "T006").status, "todo");
});

test("TEST-028 — conflit de dossiers mono et multi-fichiers", () => {
  const dossier = create();
  const original = [dossier];
  assert.throws(() => m.importDossiers(original, [io.batch([dossier])]), /Conflit/u);
  assert.throws(() => m.importDossiers([], [dossier, dossier]), /Conflit/u);
  assert.equal(original.length, 1);
});

test("Suppression d'une tâche, recalcul de la finalisation et réimport", () => {
  const dossier = create(selection);
  const incomplete = dossier.tasks.reduce((current, task) =>
    task.id === "T001" ? current : revise(current, task.id, "done"), dossier);
  assert.equal(incomplete.finalizedAt, null);
  const finalized = m.removeTask(incomplete, "T001");
  assert.ok(finalized.finalizedAt);
  assert.equal(m.progress(finalized.tasks).percent, 100);
  assert.equal(get(incomplete, "T001").status, "todo");
  assert.match(m.warnings(get(finalized, "T024"), finalized.tasks)[0], /hors checklist/u);
  assert.deepEqual(m.importDossiers([], [JSON.parse(JSON.stringify(finalized))]), [finalized]);

  const empty = finalized.tasks.reduce((current, task) => m.removeTask(current, task.id), finalized);
  assert.equal(empty.finalizedAt, null);
  assert.equal(m.progress(empty.tasks).percent, null);
  assert.throws(() => m.removeTask(empty, "T001"), /introuvable/u);
  assert.throws(() => m.removeTask(m.archive(dossier), "T001"), /Réactivez/u);
});

test("Nom du JSON individuel à partir de l'identifiant AD", () => {
  const dossier = create();
  const named = adLogin => io.dossierJsonFilename({
    ...dossier, fields: { ...dossier.fields, adLogin }
  });
  assert.equal(named("  Camille.Exemple  "), "Camille.Exemple.json");
  assert.equal(named("DOMAINE\\camille?exemple"), "DOMAINE_camille_exemple.json");
  assert.equal(named("AUX.demo"), "onboarding-AUX.demo.json");
  assert.equal(named(""), "onboarding-" + dossier.id + ".json");
  assert.equal(named("..."), "onboarding-" + dossier.id + ".json");
  assert.equal(io.dossierFilename(dossier), "onboarding-" + dossier.id);
});

test("Chargement explicite d’un profil dans un dossier existant", () => {
  const dossier = create(selection);
  const checked = m.setResource(dossier, "T006", "ex-equipe", "done");
  const original = m.reviseTask(revise(checked, "T006", "done"), "T006", { comment: "Contrôle effectué" });
  const changed = m.applyProfile(original, cfg, "ex-recette-sante");
  assert.equal(changed.profile.id, "ex-recette-sante");
  assert.deepEqual(get(changed, "T006"), get(original, "T006"));
  assert.ok(has(changed.tasks, "T039") && has(changed.tasks, "T056"));
  assert.equal(m.applyProfile(changed, cfg, "ex-recette-sante"), changed);

  const withEquipment = create({ equipmentIds: ["portable"] });
  const loaded = m.applyProfile(revise(withEquipment, "T006", "done"), cfg, "ex-recette-compta");
  assert.equal(get(loaded, "T006").status, "done");
  assert.deepEqual(get(loaded, "T006").resources.map(resource => resource.id), ["ex-poste", "ex-equipe"]);
  assert.match(m.warnings(get(loaded, "T006"), loaded.tasks).join(" "), /ressources restent/u);
  assert.deepEqual(m.importDossiers([], [JSON.parse(JSON.stringify(loaded))]), [loaded]);
  assert.throws(() => m.applyProfile(m.archive(dossier), cfg, "ex-recette-sante"), /Réactivez/u);
  assert.throws(() => m.applyProfile(dossier, cfg, "inconnu"), /introuvable/u);
});

test("Import individuel et groupé d’anciens dossiers sans conserver le champ établissement", () => {
  const dossier = revise(create(selection), "T006", "done");
  const legacy = { ...dossier, site: { id: "ancien-site", label: "Ancien site fictif" },
    versions: { ...dossier.versions, etablissements: "1.0.0" } };
  assert.deepEqual(m.importDossiers([], [legacy]), [dossier]);
  assert.deepEqual(m.importDossiers([], [io.batch([legacy])]), [dossier]);
  assert.equal(legacy.site.id, "ancien-site");
  assert.ok(!io.report(dossier).metadata.some(([label]) => label === "Établissement"));
});

test("Édition des tâches du profil, prévisualisation et réimport des profils", () => {
  const profileId = "ex-recette-compta";
  const original = create({ profileId });
  const updated = m.updateProfileTasks(cfg, profileId, ["T006", "T035"]);
  assert.equal(updated.profils.templateVersion, "1.0.2");
  assert.ok(has(original.tasks, "T039") && !has(original.tasks, "T035"));
  const preview = m.generate(updated, { profileId }).tasks;
  assert.ok(has(preview, "T001") && has(preview, "T035") && !has(preview, "T039"));
  assert.deepEqual(preview.find(task => task.id === "T006").resources.map(resource => resource.id), ["ex-equipe"]);
  assert.deepEqual(updated.profils.items[1], cfg.profils.items[1]);
  assert.equal(m.updateProfileTasks(updated, profileId, ["T035", "T006"]), updated);
  assert.throws(() => m.updateProfileTasks(cfg, profileId, ["X404"]), /inconnue/u);
  assert.deepEqual(m.mergeConfiguration(cfg, [JSON.parse(JSON.stringify(updated.profils))]), updated);
});
