/* Construction des vues avec des nœuds de texte et des attributs explicites. */
(() => {
  "use strict";

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
      else if (name === "class") node.className = value;
      else if (name === "value") node.value = value;
      else node.setAttribute(name, value === true ? "" : value);
    }
    node.append(...children.flat(Infinity).filter(child => child !== null && child !== undefined));
    return node;
  }

  function button(label, action, style = "secondary", attrs = {}) {
    return el("button", { type: "button", class: "button " + style, onclick: action, ...attrs }, label);
  }

  function select(name, options, selected, attrs = {}) {
    const control = el("select", { name, ...attrs },
      options.map(([value, label]) => el("option", { value }, label)));
    control.value = selected;
    return control;
  }

  function field(label, control, full = false) {
    return el("label", { class: full ? "field full" : "field" }, el("span", {}, label), control);
  }

  const check = (label, name, checked, attrs = {}) => el("label", { class: "check" },
    el("input", { type: "checkbox", name, checked, ...attrs }), el("span", {}, label));

  function heading(title, text, actions = [], kicker = "") {
    return el("header", { class: "heading" },
      el("div", {}, kicker && el("p", { class: "kicker" }, kicker), el("h1", {}, title),
        text && el("p", { class: "muted heading-description" }, text)),
      el("div", { class: "actions" }, actions));
  }

  const filterText = str => str.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const empty = (title, text, actions = []) => el("div", { class: "empty" },
    el("h3", {}, title), el("p", { class: "muted" }, text), el("div", { class: "actions" }, actions));

  function meter(tasks, label) {
    const progress = globalThis.OnboardingModel.progress(tasks);
    return el("div", { class: "meter" },
      progress.percent !== null ? el("progress", { max: 100, value: progress.percent, "aria-label": label }) : null,
      el("span", {}, globalThis.OnboardingIO.progressLabel(progress)));
  }

  const personnelFields = [
    ["firstName", "Prénom *", "text", 100, true], ["lastName", "Nom *", "text", 100, true],
    ["job", "Fonction", "text", 120], ["arrival", "Date d’arrivée", "date"],
    ["adLogin", "Identifiant Active Directory", "text", 120], ["email", "Adresse électronique", "email", 200],
    ["glpi", "Numéro de ticket GLPI", "text", 100], ["technician", "Technicien en charge", "text", 120],
    ["needs", "Besoins spécifiques", "textarea", 2000], ["note", "Commentaire général", "textarea", 2000]
  ];

  function personnelInputs(values) {
    return el("div", { class: "form-grid" }, personnelFields.map(([name, label, type, maxlength, required]) =>
      field(label, el(type === "textarea" ? "textarea" : "input", {
        type: type === "textarea" ? null : type, name, value: values[name] || "", maxlength,
        required, rows: type === "textarea" ? 3 : null, autocomplete: "off"
      }), type === "textarea")));
  }

  function personnelValues(form) {
    return Object.fromEntries(personnelFields.map(([name]) => [name, form.elements[name].value.trim()]));
  }

  globalThis.OnboardingDOM = { el, button, select, field, check, heading, filterText,
    empty, meter, personnelInputs, personnelValues };
  globalThis.OnboardingViews = {};
})();
