"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

// Model the DOM's conversion of non-node arguments to text for this rendering test.
class Element {
  constructor(tagName) {
    this.tagName = tagName;
    this.childNodes = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.isConnected = true;
    this.open = false;
  }

  get [Symbol.toStringTag]() { return "HTMLElement"; }
  get children() { return this.childNodes.filter(child => child instanceof Element); }
  get textContent() {
    return this.childNodes.map(child => child instanceof Element ? child.textContent : child).join("");
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (["open", "checked", "disabled"].includes(name)) this[name] = true;
  }
  focus() {}
  querySelectorAll(selector) {
    assert.equal(selector, "input:checked");
    return elements(this, item => item.tagName === "input" && item.checked);
  }
  addEventListener(name, fn) { this.listeners.set(name, fn); }
  append(...children) {
    this.childNodes.push(...children.map(child => child instanceof Element ? child : String(child)));
  }
  replaceChildren(...children) {
    this.childNodes = [];
    this.append(...children);
  }
}

function elements(node, match) {
  return node instanceof Element
    ? [...(match(node) ? [node] : []), ...node.childNodes.flatMap(child => elements(child, match))]
    : [];
}

test("Checklist view displays, filters, completes and deletes task cards", () => {
  let confirmed = false;
  let prompt;
  const app = vm.createContext({
    crypto: globalThis.crypto,
    document: { createElement: tag => new Element(tag) },
    window: { confirm: question => { prompt = question; return confirmed; } }
  });
  for (const file of ["schema", "model", "io", "dom", "checklist"]) {
    vm.runInContext(read("assets/js/" + file + ".js"), app, { filename: file + ".js" });
  }
  const sample = JSON.parse(read("templates/dossier-exemple.json"));
  const ctx = {
    active: sample, openTasks: new Set(), closedCategories: new Set(),
    config: {
      profils: JSON.parse(read("config/profils.json")),
      taches: JSON.parse(read("config/taches.json"))
    },
    editor: (title, body, submit) => { ctx.form = { title, body, submit }; },
    message: () => {},
    filters: { checklist: { query: "", status: "", category: "", hideDone: false, blocked: false } },
    update: operation => { ctx.active = operation(); return true; }
  };
  const render = () => {
    const rootNode = new Element("main");
    rootNode.append(...app.OnboardingViews.checklist(ctx));
    return rootNode;
  };
  const nodesWith = (rootNode, attr, value) => elements(rootNode, node => node.attributes.get(attr) === value);
  const articles = rootNode => elements(rootNode, node => node.tagName === "article");

  let view = render();
  const results = nodesWith(view, "id", "task-results")[0];
  const search = nodesWith(view, "type", "search")[0];
  assert.equal(articles(results).length, sample.tasks.length);
  assert.doesNotMatch(results.textContent, /\[object HTMLElement\]/u);

  const taskGroup = node => elements(node, item => item.className === "task-group")
    .find(group => nodesWith(group, "id", "task-T001").length);
  const group = taskGroup(results);
  assert.equal(group.open, true);
  group.open = false;
  group.listeners.get("toggle")();

  search.listeners.get("input")({ target: { value: "T001" } });
  const [task] = articles(results);
  assert.equal(articles(results).length, 1);
  assert.equal(task.attributes.get("id"), "task-T001");
  const filteredGroup = taskGroup(results);
  assert.equal(filteredGroup.open, false);
  filteredGroup.open = true;
  filteredGroup.listeners.get("toggle")();

  search.listeners.get("input")({ target: { value: "no-matching-task" } });
  assert.equal(articles(results).length, 0);
  assert.equal(results.childNodes[0].className, "empty");

  search.listeners.get("input")({ target: { value: "" } });
  assert.equal(articles(results).length, sample.tasks.length);
  assert.equal(taskGroup(results).open, true);
  const firstTask = nodesWith(results, "id", "task-T001")[0];
  const complete = elements(firstTask, node => node.tagName === "button" && node.textContent === "Fait")[0];
  complete.listeners.get("click")();
  view = render();
  assert.equal(ctx.active.tasks.find(task => task.id === "T001").status, "done");
  assert.equal(elements(view, node => node.tagName === "progress")[0].value, 6.7);

  const completed = nodesWith(view, "id", "task-T001")[0];
  const actions = elements(completed, node => node.className === "task-actions")[0];
  assert.equal(elements(actions, node => node.tagName === "button").length, 0);
  const status = nodesWith(actions, "name", "status-T001")[0];
  status.listeners.get("change")({ target: { value: "waiting" } });
  view = render();
  assert.equal(ctx.active.tasks.find(task => task.id === "T001").status, "waiting");
  assert.equal(elements(view, node => node.tagName === "progress")[0].value, 0);

  const remove = elements(nodesWith(view, "id", "task-T001")[0],
    node => node.tagName === "button" && node.textContent === "Supprimer la tâche")[0];
  remove.listeners.get("click")();
  assert.equal(ctx.active.tasks.length, sample.tasks.length);
  assert.match(prompt, /T024.*prérequis hors checklist/u);

  confirmed = true;
  remove.listeners.get("click")();
  view = render();
  assert.equal(articles(view).length, sample.tasks.length - 1);
  assert.equal(nodesWith(view, "id", "task-T001").length, 0);
  assert.match(nodesWith(view, "id", "task-T024")[0].textContent, /Prérequis hors checklist : T001/u);
  assert.equal(elements(view, node => node.tagName === "progress")[0].value, 0);
  assert.match(ctx.active.history.at(-1).action, /T001.*Tâche supprimée/u);

  const click = (node, label) => elements(node, item => item.tagName === "button" && item.textContent === label)[0]
    .listeners.get("click")();
  assert.ok(!view.textContent.includes("Modifier le nom"));
  click(view, "Modifier les informations");
  assert.equal(nodesWith(ctx.form.body, "name", "lastName")[0].value, "Exemple");
  const personal = Object.fromEntries(elements(ctx.form.body, node => node.attributes.has("name"))
    .map(node => [node.attributes.get("name"), node]));
  personal.firstName.value = "  Dominique ";
  personal.lastName.value = " Démo ";
  ctx.form.submit({ elements: personal });
  view = render();
  assert.equal(elements(view, node => node.tagName === "h1")[0].textContent, "Dominique Démo");
  assert.equal(ctx.active.fields.adLogin, sample.fields.adLogin);

  const profile = nodesWith(view, "name", "load-profils")[0];
  assert.equal(profile.value, sample.profile.id);
  profile.value = "ex-inf";
  click(view, "Charger le profil");
  view = render();
  assert.equal(ctx.active.profile.id, "ex-inf");
  assert.equal(nodesWith(view, "id", "task-T056").length, 1);
  assert.equal(nodesWith(view, "id", "task-T001").length, 0);

  assert.doesNotMatch(view.textContent, /établissement/iu);

  click(render(), "Ajouter une tâche");
  const taskForm = label => ({ elements: {
    label: { value: label }, description: { value: "" }, order: { value: "700" },
    "required-task": { checked: false }, reference: { value: "" }, comment: { value: "" }
  } });
  const category = nodesWith(ctx.form.body, "name", "category")[0];
  assert.equal(category.tagName, "select");
  assert.ok(elements(category, node => node.tagName === "option" && node.value === "Documentation").length);
  category.value = "Documentation";
  const dependency = nodesWith(ctx.form.body, "name", "dependencies").find(node => node.value === "T024");
  dependency.checked = true;
  assert.doesNotMatch(ctx.form.body.textContent, /T024/u);
  ctx.form.submit(taskForm("Vérification locale"));
  const customTask = ctx.active.tasks.find(task => task.label === "Vérification locale");
  assert.equal(customTask.category, "Documentation");
  assert.equal(customTask.dependencies.join(","), "T024");
  const card = nodesWith(render(), "id", "task-" + customTask.id)[0];
  assert.ok(!card.textContent.includes(customTask.id));
  click(card, "Modifier la tâche ou le commentaire");
  assert.equal(ctx.form.title, "Modifier « Vérification locale »");
  const editCategory = nodesWith(ctx.form.body, "name", "category")[0];
  editCategory.value = "";
  editCategory.listeners.get("change")();
  const newCategory = nodesWith(ctx.form.body, "name", "category-name")[0];
  assert.equal(newCategory.disabled, false);
  newCategory.value = "Recette locale";
  ctx.form.submit(taskForm(customTask.label));
  const edited = ctx.active.tasks.find(task => task.id === customTask.id);
  assert.equal(edited.category, "Recette locale");
  assert.equal(edited.dependencies.join(","), "T024");

  ctx.active = app.OnboardingModel.archive(ctx.active);
  assert.equal(elements(render(), node => node.tagName === "button" && node.textContent === "Supprimer la tâche").length, 0);
});

test("Nouvel utilisateur permet de modifier les tâches proposées par le profil", () => {
  const app = vm.createContext({
    document: { createElement: tag => new Element(tag) },
    FormData: class {
      constructor(form) { this.form = form; }
      getAll(name) {
        return elements(this.form, item => item.attributes.get("name") === name && item.checked)
          .map(item => item.value);
      }
    }
  });
  Object.defineProperty(Element.prototype, "elements", {
    configurable: true,
    get() {
      return Object.fromEntries(elements(this, item => item.attributes.has("name"))
        .map(item => [item.attributes.get("name"), item]));
    }
  });
  try {
    for (const file of ["schema", "model", "io", "dom", "arrivees"]) {
      vm.runInContext(read("assets/js/" + file + ".js"), app, { filename: file + ".js" });
    }
    const ctx = {
      config: Object.fromEntries(["taches", "profils", "equipements"].map(kind =>
        [kind, JSON.parse(read("config/" + kind + ".json"))])),
      draft: { fields: {}, profileId: "ex-ergo", equipmentIds: [], taskIds: [], excludedTaskIds: [] },
      editor: (title, body, submit, submitLabel) => { ctx.form = { title, body, submit, submitLabel }; },
      updateProfileTasks: (id, ids) => {
        ctx.config = app.OnboardingModel.updateProfileTasks(ctx.config, id, ids);
        return true;
      }
    };
    const render = () => {
      const main = new Element("main");
      main.append(...app.OnboardingViews.new(ctx));
      return main;
    };
    const includesTask = (view, id) => elements(view, item => item.attributes.get("name") === "include")
      .some(item => item.value === id);
    const initial = render();
    assert.match(initial.textContent, /Nouvel utilisateur.*Socle commun/u);
    assert.ok(!includesTask(initial, "T035"));
    elements(initial, item => item.tagName === "button" && item.textContent === "Modifier les tâches du profil")[0]
      .listeners.get("click")();
    assert.match(ctx.form.title, /Ergothérapeute/u);
    assert.equal(ctx.form.submitLabel, "Enregistrer le profil");
    const category = elements(ctx.form.body, item => item.tagName === "fieldset")
      .find(node => node.children[0].textContent === "Applications");
    assert.ok(elements(category, node => node.value === "T035").length);
    const selected = elements(ctx.form.body, item => item.attributes.get("name") === "profile-task");
    selected.find(item => item.value === "T035").checked = true;
    selected.find(item => item.value === "T056").checked = false;
    selected.find(item => item.value === "T001").checked = true;
    assert.equal(ctx.form.submit(ctx.form.body), true);
    const refreshed = render();
    assert.ok(includesTask(refreshed, "T001") && includesTask(refreshed, "T035") && !includesTask(refreshed, "T056"));
    const groups = elements(refreshed, item => item.className === "preview-group");
    assert.equal(groups[0].children[0].textContent, "Ergothérapeute");
    assert.equal(groups[1].children[0].textContent, "Socle commun");
    assert.equal(elements(refreshed, item => item.attributes.get("name") === "include" && item.value === "T001").length, 1);
    ctx.draft.profileId = "ex-compta";
    const nextProfile = render();
    assert.equal(elements(nextProfile, item => item.className === "preview-group")[0].children[0].textContent, "Comptabilité");
    assert.ok(!includesTask(nextProfile, "T035"));
  } finally {
    delete Element.prototype.elements;
  }
});
