/* Contrôleur de session. Les données restent en mémoire jusqu'à un export explicite. */
(() => {
  "use strict";

  const model = globalThis.OnboardingModel;
  const io = globalThis.OnboardingIO;
  const { el, button } = globalThis.OnboardingDOM;
  const views = globalThis.OnboardingViews;
  const get = id => document.getElementById(id);
  const main = get("main");
  const editor = get("editor");
  const navigation = get("navigation");
  const configInput = get("config-files");
  const dossierInput = get("dossier-files");
  const initialDraft = () => ({ fields: {}, profileId: "", equipmentIds: [], taskIds: [], excludedTaskIds: [] });
  const initialChecklistFilters = () => ({ query: "", status: "", category: "", hideDone: false, blocked: false });

  let view = "dashboard";
  let activeId = null;
  let editorDirty = false;
  let draftDirty = false;
  let profilesDirty = false;
  const context = {
    dossiers: [], dirty: new Set(), openTasks: new Set(), closedCategories: new Set(), draft: initialDraft(),
    config: null, usingDefault: true,
    filters: { dashboard: { query: "", status: "all" }, checklist: initialChecklistFilters() },
    get active() { return this.dossiers.find(dossier => dossier.id === activeId); },
    set draftDirty(value) { draftDirty = value; refreshSaveState(); },
    message, run, navigate, open, create, update, save, resetDraft, closeDossier, updateProfileTasks, exportProfiles,
    openDossiers: () => dossierInput.click(), editor: showEditor
  };

  function message(text, isError = false) {
    const notice = editor.open && isError ? editor.querySelector(".editor-error") : get("notice");
    if (!notice) return;
    notice.hidden = !text;
    notice.textContent = text;
    notice.classList.toggle("error", Boolean(isError));
  }

  function run(action) {
    try { action(); return true; }
    catch (error) { message(error.message, true); return false; }
  }

  function refreshSaveState() {
    const label = get("save-state");
    const count = context.dirty.size;
    const pending = draftDirty || editorDirty || profilesDirty || count > 0;
    label.textContent = [count ? count + " dossier(s) à sauvegarder" : "",
      draftDirty ? "Nouvel utilisateur en saisie" : "", editorDirty ? "Modification en cours" : "",
      profilesDirty ? "Profils à sauvegarder en JSON" : ""]
      .filter(Boolean).join(" · ") || (context.dossiers.length ? "Aucune modification en attente" : "Session locale");
    label.classList.toggle("pending", pending);
  }

  function render() {
    const scroll = window.scrollY;
    main.replaceChildren(...views[view](context).filter(Boolean));
    for (const control of navigation.querySelectorAll("button")) {
      if (control.dataset.view === view) control.setAttribute("aria-current", "page");
      else control.removeAttribute("aria-current");
    }
    const selected = context.active ? " · " + io.identity(context.active) : "";
    document.title = "Onboarding IT" + (view === "checklist" || view === "summary" ? selected : "");
    refreshSaveState();
    window.scrollTo(0, scroll);
  }

  function navigate(next) {
    view = next;
    message("");
    render();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  function open(id) {
    if (activeId !== id) context.closedCategories.clear();
    activeId = id;
    context.filters.checklist = initialChecklistFilters();
    context.openTasks.clear();
    navigate("checklist");
  }

  function save(dossier) {
    run(() => {
      io.downloadJSON(io.dossierJsonFilename(dossier), dossier);
      context.dirty.delete(dossier.id);
      render();
      message("Téléchargement JSON lancé. Conservez le fichier dans le dossier prévu.");
    });
  }

  function resetDraft(ask = true) {
    if (ask && draftDirty && !window.confirm("Effacer la saisie du nouvel utilisateur ?")) return;
    context.draft = initialDraft();
    context.draftDirty = false;
    if (ask) render();
  }

  function updateProfileTasks(profileId, taskIds) {
    return run(() => {
      const config = model.updateProfileTasks(context.config, profileId, taskIds);
      if (config === context.config) return;
      context.config = config;
      profilesDirty = true;
      render();
      message("Prévisualisation mise à jour. Utilisez « Sauvegarder les profils (JSON) » pour conserver vos réglages.");
    });
  }

  function exportProfiles() {
    run(() => {
      io.downloadJSON("profils.json", context.config.profils);
      profilesDirty = false;
      refreshSaveState();
      message("Téléchargement de profils.json lancé. Réimportez ce fichier à la prochaine session.");
    });
  }

  function create(values, options) {
    run(() => {
      if (context.dossiers.length >= 500) throw new Error("La session contient déjà 500 dossiers.");
      const dossier = model.createDossier(context.config, values, options);
      context.dossiers.push(dossier);
      context.dirty.add(dossier.id);
      resetDraft(false);
      open(dossier.id);
      message("Dossier créé. Sauvegardez-le en JSON pour pouvoir le rouvrir.");
    });
  }

  function update(action, focusTask = null) {
    return run(() => {
      const current = context.active;
      const revised = action();
      if (revised === current) return;
      context.dossiers = context.dossiers.map(dossier => dossier.id === revised.id ? revised : dossier);
      context.dirty.add(revised.id);
      render();
      if (focusTask && !editor.open) {
        get("task-" + focusTask)?.querySelector(".task-actions select")?.focus({ preventScroll: true });
      }
      message("");
    });
  }

  function closeDossier(dossier) {
    const dirty = context.dirty.has(dossier.id);
    const question = dirty
      ? "Retirer le dossier et perdre ses modifications depuis le dernier export ?"
      : "Retirer ce dossier de la session ?";
    if (!window.confirm(question)) return;
    context.dossiers = context.dossiers.filter(item => item.id !== dossier.id);
    context.dirty.delete(dossier.id);
    activeId = null;
    navigate("dashboard");
  }

  function showEditor(title, body, submit, submitLabel = "Enregistrer") {
    editorDirty = false;
    const cancel = () => {
      if (!editorDirty || window.confirm("Abandonner la modification en cours ?")) editor.close();
    };
    editor.oncancel = event => { event.preventDefault(); cancel(); };
    editor.onclose = () => { editorDirty = false; refreshSaveState(); };
    const form = el("form", { autocomplete: "off" }, el("div", { class: "dialog-head" },
      el("h2", { id: "editor-title" }, title)), el("div", { class: "dialog-body" },
        el("div", { class: "editor-error notice", role: "alert", hidden: true }), body),
    el("div", { class: "dialog-foot actions" }, button("Annuler", cancel),
      el("button", { type: "submit", class: "button primary" }, submitLabel)));
    form.addEventListener("input", () => { editorDirty = true; refreshSaveState(); });
    form.addEventListener("click", event => {
      const label = event.target.textContent;
      if (event.target.tagName === "BUTTON" && ["Retirer", "Ajouter une ressource"].includes(label)) {
        editorDirty = true;
        refreshSaveState();
      }
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (submit(form)) editor.close();
    });
    editor.replaceChildren(form);
    editor.showModal();
  }

  function attachImport(input, apply) {
    input.addEventListener("change", async () => {
      try {
        const documents = await io.loadFiles(input.files);
        if (documents.length) apply(documents);
      } catch (error) {
        message(error.message, true);
      } finally {
        input.value = "";
      }
    });
  }

  function reconcileDraft() {
    const draft = context.draft;
    const allowed = kind => new Set(context.config[kind].items.map(item => item.id));
    if (!allowed("profils").has(draft.profileId)) draft.profileId = "";
    const equipment = allowed("equipements");
    const tasks = allowed("taches");
    draft.equipmentIds = draft.equipmentIds.filter(id => equipment.has(id));
    draft.taskIds = draft.taskIds.filter(id => tasks.has(id));
    draft.excludedTaskIds = draft.excludedTaskIds.filter(id => tasks.has(id));
  }

  run(() => {
    context.config = model.validateConfiguration(globalThis.OnboardingDefaults);
    navigation.addEventListener("click", event => {
      const control = event.target.closest("button[data-view]");
      if (control) navigate(control.dataset.view);
    });
    get("import-dossiers").addEventListener("click", context.openDossiers);
    get("import-config").addEventListener("click", () => configInput.click());
    get("export-all").addEventListener("click", () => run(() => {
      if (!context.dossiers.length) throw new Error("Aucun dossier à exporter dans cette session.");
      io.downloadJSON("onboarding-dossiers-" + model.now().slice(0, 10) + ".json", io.batch(context.dossiers));
      context.dirty.clear();
      render();
      message("Téléchargement de tous les dossiers lancé. Vérifiez le fichier à l’emplacement prévu.");
    }));
    attachImport(configInput, documents => {
      const config = model.mergeConfiguration(context.config, documents);
      if (profilesDirty && config.profils !== context.config.profils) {
        if (!window.confirm("Remplacer les profils modifiés qui n’ont pas encore été téléchargés ?")) return;
        profilesDirty = false;
      }
      context.config = config;
      context.usingDefault = false;
      reconcileDraft();
      render();
      message("Configuration chargée. Vous pouvez l’utiliser à la création ou depuis la checklist d’un dossier.");
    });
    attachImport(dossierInput, documents => {
      const previous = context.dossiers.length;
      context.dossiers = model.importDossiers(context.dossiers, documents);
      navigate("dashboard");
      message((context.dossiers.length - previous) + " dossier(s) ouvert(s).");
    });
    window.addEventListener("beforeunload", event => {
      if (draftDirty || editorDirty || profilesDirty || context.dirty.size) {
        event.preventDefault();
        event.returnValue = "";
      }
    });
    render();
  });
})();
