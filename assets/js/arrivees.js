/* Tableau de bord et création d'une arrivée. */
(() => {
  "use strict";

  const { el, button, select, field, check, heading, filterText, empty, meter, personnelInputs, personnelValues } =
    globalThis.OnboardingDOM;
  const { progress, generate } = globalThis.OnboardingModel;
  const { identity, formatDate } = globalThis.OnboardingIO;

  function state(dossier) {
    if (dossier.archivedAt) return ["archived", "Archivé"];
    if (progress(dossier.tasks).complete) return ["done", "Terminé"];
    if (dossier.tasks.some(task => task.status === "waiting")) return ["waiting", "En attente"];
    return ["active", "Actif"];
  }

  function dashboard(ctx) {
    const filters = ctx.filters.dashboard;
    const cases = ctx.dossiers;
    const list = el("div");
    const search = el("input", { type: "search", placeholder: "Nom, profil ou ticket", value: filters.query,
      oninput: event => { filters.query = event.target.value; paint(); } });
    const status = select("state", [["all", "Tous les états"], ["active", "Actifs"], ["waiting", "En attente"],
      ["done", "Terminés"], ["archived", "Archivés"]], filters.status,
    { onchange: event => { filters.status = event.target.value; paint(); } });
    const today = new Date();
    const localDate = [String(today.getFullYear()), String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")].join("-");
    const upcoming = cases.filter(dossier => !dossier.archivedAt && dossier.fields.arrival >= localDate)
      .sort((a, b) => a.fields.arrival.localeCompare(b.fields.arrival));
    const stats = [
      ["Dossiers actifs", cases.filter(dossier => !dossier.archivedAt && !progress(dossier.tasks).complete).length],
      ["Terminés", cases.filter(dossier => progress(dossier.tasks).complete).length],
      ["En attente", cases.filter(dossier => state(dossier)[0] === "waiting").length],
      ["Prochaines arrivées", upcoming.length]
    ];

    function paint() {
      const query = filterText(filters.query.trim());
      const matches = cases.filter(dossier => {
        const [statusCode] = state(dossier);
        const searchable = filterText([identity(dossier), dossier.fields.job, dossier.fields.glpi,
          dossier.profile?.label].join(" "));
        const statusMatch = filters.status === "all" || filters.status === statusCode ||
          (filters.status === "active" && statusCode === "waiting");
        return statusMatch && searchable.includes(query);
      }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      if (!matches.length) {
        list.replaceChildren(cases.length
          ? empty("Aucun dossier correspondant", "Modifiez la recherche ou l’état sélectionné.")
          : empty("Aucun dossier dans cette session", "Créez une arrivée ou ouvrez un dossier JSON déjà sauvegardé.",
            [button("Nouvel utilisateur", () => ctx.navigate("new"), "primary"),
              button("Ouvrir un JSON", ctx.openDossiers)]));
        return;
      }

      const rows = matches.map(dossier => {
        const [code, label] = state(dossier);
        return el("tr", {},
          el("td", {}, button(identity(dossier), () => ctx.open(dossier.id), "text-button"),
            el("small", { class: "block muted" }, dossier.fields.glpi ? "GLPI " + dossier.fields.glpi : "")),
          el("td", {}, dossier.profile?.label || "Non configuré"),
          el("td", {}, formatDate(dossier.fields.arrival)),
          el("td", {}, el("span", { class: "badge " + code }, label),
            ctx.dirty.has(dossier.id) ? el("small", { class: "block pending" }, "À sauvegarder") : null),
          el("td", {}, meter(dossier.tasks, "Progression de " + identity(dossier))));
      });
      list.replaceChildren(el("div", { class: "table-wrap" }, el("table", {},
        el("thead", {}, el("tr", {}, ["Collaborateur", "Profil métier", "Arrivée", "État", "Progression"]
          .map(label => el("th", { scope: "col" }, label)))), el("tbody", {}, rows))));
    }

    paint();
    return [
      heading("Tableau de bord", "Préparez les arrivées et suivez leur avancement.",
        [button("Nouvel utilisateur", () => ctx.navigate("new"), "primary")]),
      el("div", { class: "metrics" }, stats.map(([label, total]) =>
        el("div", { class: "metric" }, el("span", {}, label), el("strong", {}, total)))),
      el("section", { class: "panel" }, el("div", { class: "panel-head" }, el("h2", {}, "Dossiers collaborateurs"),
        el("div", { class: "filters" }, field("Rechercher", search), field("État", status))), list),
      upcoming.length ? el("section", { class: "panel pad" }, el("h2", {}, "Dates des prochaines arrivées"),
        el("ul", { class: "arrivals" }, upcoming.slice(0, 5).map(dossier =>
          el("li", {}, el("time", { datetime: dossier.fields.arrival }, formatDate(dossier.fields.arrival)),
            button(identity(dossier), () => ctx.open(dossier.id), "text-button"))))) : null
    ];
  }

  function newDossier(ctx) {
    const draft = ctx.draft;
    const config = ctx.config;
    const form = el("form", { id: "new-dossier", autocomplete: "off" });
    const preview = el("section", { class: "panel pad preview" });
    const profileOptions = [["", "Profil non configuré"], ...config.profils.items
      .map(item => [item.id, item.category + " · " + item.label])];
    const profile = select("profile", profileOptions, draft.profileId);
    const editProfile = button("Modifier les tâches du profil", () => {
      const current = config.profils.items.find(item => item.id === profile.value);
      if (current) profileEditor(ctx, current);
    });
    const equipment = config.equipements.items.map(item =>
      check(item.label, "equipment", draft.equipmentIds.includes(item.id), { value: item.id }));
    const catalogue = config.taches.items.filter(task => task.enabled)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    const individual = catalogue.map(task =>
      check(task.category + " · " + task.label, "individual", draft.taskIds.includes(task.id), { value: task.id }));

    function collect() {
      const data = new FormData(form);
      Object.assign(draft, { fields: personnelValues(form), profileId: profile.value,
        equipmentIds: data.getAll("equipment"), taskIds: data.getAll("individual") });
    }

    function paint() {
      const generated = generate(config, { ...draft, excludedTaskIds: [] });
      editProfile.disabled = !generated.profile;
      const common = new Set(config.taches.common.map(item => item.taskId));
      const associated = new Set((generated.profile?.tasks || []).map(item => item.taskId));
      const included = generated.tasks.filter(task => !draft.excludedTaskIds.includes(task.id)).length;
      const byProfile = [];
      const byCommon = [];
      const other = [];
      for (const task of generated.tasks) {
        if (associated.has(task.id)) byProfile.push(task);
        else if (common.has(task.id)) byCommon.push(task);
        else other.push(task);
      }

      function previewGroup(title, tasks, emptyText = "") {
        if (!tasks.length && !emptyText) return null;
        return el("section", { class: "preview-group" }, el("h3", {}, title),
          tasks.length ? el("div", { class: "checkgrid" }, tasks.map(task => {
            const overlap = associated.has(task.id) && common.has(task.id) ? " · Aussi dans le socle commun" : "";
            const text = task.label + overlap + (task.required ? " · Obligatoire" : "") +
              (task.resources.length ? " · " + task.resources.length + " ressource(s)" : "");
            return check(text, "include", !draft.excludedTaskIds.includes(task.id), {
              value: task.id, onchange: event => {
                const id = event.target.value;
                draft.excludedTaskIds = draft.excludedTaskIds.filter(item => item !== id);
                if (!event.target.checked) draft.excludedTaskIds.push(id);
                ctx.draftDirty = true;
                counter.textContent = preview.querySelectorAll("input:checked").length + " tâche(s)";
              }
            });
          })) : el("p", { class: "muted" }, emptyText));
      }

      const counter = el("span", { class: "badge active", "aria-live": "polite" }, included + " tâche(s)");
      preview.replaceChildren(el("div", { class: "preview-head" }, el("h2", {}, "Prévisualisation"),
        counter),
      el("p", { class: "muted" }, "Décochez les opérations hors périmètre avant la création."),
      el("div", { class: "scroll-list preview-list" },
        generated.profile ? previewGroup(generated.profile.label, byProfile, "Aucune tâche associée à ce profil.") : null,
        previewGroup("Socle commun", byCommon),
        previewGroup("Équipements et ajouts individuels", other),
        !generated.profile && !generated.tasks.length ? el("p", { class: "muted" }, "Aucune tâche proposée.") : null));
    }

    form.append(el("section", { class: "panel pad" }, el("h2", {}, "Collaborateur"),
      personnelInputs(draft.fields)),
    el("section", { class: "panel pad" }, field("Profil métier", profile),
      el("div", { class: "actions profile-actions" }, editProfile, button("Sauvegarder les profils (JSON)", ctx.exportProfiles)),
      el("p", { class: "muted compact" }, ctx.usingDefault
        ? "Configuration initiale fictive. Les associations d’habilitation restent à définir."
        : "Pour les nouveaux dossiers, les tâches proviennent de la configuration importée.")),
    el("section", { class: "panel pad" }, el("h2", {}, "Équipements et besoins individuels"),
      el("div", { class: "checkgrid equipment-grid" }, equipment),
      el("details", {}, el("summary", {}, "Ajouter des tâches depuis le catalogue"),
        el("div", { class: "checkgrid scroll-list" }, individual))),
    el("div", { class: "actions" }, el("button", { type: "submit", class: "button primary" }, "Créer l’utilisateur"),
      button("Réinitialiser la saisie", ctx.resetDraft, "secondary")));
    form.addEventListener("input", () => { collect(); ctx.draftDirty = true; });
    form.addEventListener("change", event => {
      if (["profile", "equipment", "individual"].includes(event.target.name)) {
        collect();
        ctx.draftDirty = true;
        paint();
      }
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      collect();
      ctx.create(draft.fields, draft);
    });
    collect();
    paint();

    return [heading("Nouvel utilisateur", "Renseignez l’arrivée, puis vérifiez les tâches proposées."),
      el("div", { class: "create-grid" }, form, preview)];
  }

  function profileEditor(ctx, profile) {
    const associated = new Set(profile.tasks.map(item => item.taskId));
    const common = new Set(ctx.config.taches.common.map(item => item.taskId));
    const tasks = ctx.config.taches.items.filter(task => task.enabled || associated.has(task.id))
      .sort(globalThis.OnboardingModel.byOrder);
    const categories = new Map();
    for (const task of tasks) {
      if (!categories.has(task.category)) categories.set(task.category, []);
      categories.get(task.category).push(task);
    }
    const body = el("div", {},
      el("p", { class: "muted" },
        "Cochez les tâches à associer à ce profil. Les tâches du socle commun sont proposées même si elles sont décochées ici."),
      el("div", { class: "scroll-list profile-categories" }, [...categories].map(([category, items]) =>
        el("fieldset", { class: "profile-category" }, el("legend", {}, category),
          el("div", { class: "checkgrid" }, items.map(task =>
            check(task.label + (common.has(task.id) ? " (socle commun)" : "") +
              (task.enabled ? "" : " (désactivée dans le catalogue)"), "profile-task", associated.has(task.id),
            { value: task.id })))))));
    ctx.editor("Tâches du profil « " + profile.label + " »", body, form =>
      ctx.updateProfileTasks(profile.id, new FormData(form).getAll("profile-task")), "Enregistrer le profil");
  }

  Object.assign(globalThis.OnboardingViews, { dashboard, new: newDossier });
})();
