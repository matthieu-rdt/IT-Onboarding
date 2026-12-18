/* Suivi des tâches, validation des ressources et édition du dossier. */
(() => {
  "use strict";

  const { el, button, select, field, check, heading, filterText, empty, meter, personnelInputs, personnelValues } =
    globalThis.OnboardingDOM;
  const model = globalThis.OnboardingModel;
  const io = globalThis.OnboardingIO;
  const statuses = Object.entries(model.labels);

  function checklist(ctx) {
    const dossier = ctx.active;
    if (!dossier) return [heading("Checklist", ""), empty("Sélectionnez un dossier",
      "Ouvrez un dossier depuis le tableau de bord.", [button("Tableau de bord", () => ctx.navigate("dashboard"))])];
    const archived = Boolean(dossier.archivedAt);
    const filters = ctx.filters.checklist;
    const categories = [...new Set(dossier.tasks.map(task => task.category))].sort((a, b) => a.localeCompare(b, "fr"));
    const results = el("div", { class: "task-results", id: "task-results" });
    const refresh = (name, value) => { filters[name] = value; paint(); };

    function taskCard(task) {
      const flags = model.warnings(task, dossier.tasks);
      const details = el("details", { open: ctx.openTasks.has(task.id) },
        el("summary", {}, task.resources.length ? "Détails et ressources (" + task.resources.length + ")" : "Détails"),
        task.description ? el("p", { class: "preserve" }, task.description) : null,
        task.reference ? el("p", { class: "preserve muted" }, "Référence · " + task.reference) : null,
        el("p", { class: "muted compact" }, "Mis à jour le " + io.formatTime(task.updatedAt),
          task.completedAt ? " · Validé le " + io.formatTime(task.completedAt) : ""),
        task.comment ? el("p", { class: "comment preserve" }, task.comment) : null,
        task.resources.length ? el("ul", { class: "resources" }, task.resources.map(resource =>
          el("li", {}, el("div", {}, el("strong", {}, resource.label),
            resource.detail ? el("small", { class: "block muted preserve" }, resource.detail) : null,
            el("small", { class: "block muted" }, io.formatTime(resource.updatedAt))),
          select("resource-" + resource.id, Object.entries(io.resourceLabels), resource.status, {
            "aria-label": "Ressource " + resource.label, disabled: archived,
            onchange: event => ctx.update(() => model.setResource(dossier, task.id, resource.id, event.target.value))
          })))) : null,
        archived ? null : el("div", { class: "actions" },
          button("Modifier la tâche ou le commentaire", () => taskEditor(ctx, dossier, task), "text-button"),
          button("Supprimer la tâche", () => removeTask(task), "text-button danger",
            { "aria-label": "Supprimer la tâche : " + task.label })));
      details.addEventListener("toggle", () => {
        if (details.open) ctx.openTasks.add(task.id);
        else ctx.openTasks.delete(task.id);
      });
      return el("article", { class: "task", id: "task-" + task.id },
        el("div", { class: "task-top" }, el("div", {},
          el("div", { class: "task-meta" }, task.id.startsWith("i-") ? null : el("span", { class: "task-id" }, task.id),
            el("span", { class: "badge " + task.status }, model.labels[task.status]),
            task.required ? el("span", { class: "muted" }, "Obligatoire") : null),
          el("h3", {}, task.label)),
        el("div", { class: "task-actions" },
          select("status-" + task.id, statuses, task.status, {
            "aria-label": "Statut de " + task.label,
            disabled: archived, onchange: event => ctx.update(() =>
              model.reviseTask(dossier, task.id, { status: event.target.value }), task.id)
          }),
          archived || task.status === "done" ? null : button("Fait", () => ctx.update(() =>
              model.reviseTask(dossier, task.id, { status: "done" }), task.id), "complete",
            { "aria-label": "Fait : " + task.label }))),
        flags.length ? el("ul", { class: "warnings" }, flags.map(flag => el("li", {}, flag))) : null, details);
    }

    function removeTask(task) {
      const dependents = dossier.tasks.filter(item => item.dependencies.includes(task.id));
      const warning = dependents.length
        ? "\n\nLes tâches " + dependents.map(item => item.id).join(", ") +
          " signaleront un prérequis hors checklist."
        : "";
      if (window.confirm("Supprimer « " + task.label + " » de ce dossier ?" + warning)) {
        ctx.update(() => model.removeTask(dossier, task.id));
      }
    }

    function paint() {
      const groups = new Map();
      const query = filterText(filters.query.trim());
      for (const task of [...dossier.tasks].sort(model.byOrder)) {
        const searchable = filterText([task.id, task.label, task.description, task.category, task.comment,
          ...task.resources.map(resource => resource.label)].join(" "));
        if (!searchable.includes(query) || (filters.status && filters.status !== task.status) ||
            (filters.category && filters.category !== task.category) ||
            (filters.hideDone && task.status === "done") ||
            (filters.blocked && !(task.status === "waiting" || model.warnings(task, dossier.tasks).length))) continue;
        if (!groups.has(task.category)) groups.set(task.category, []);
        groups.get(task.category).push(task);
      }
      const sections = [...groups].map(([category, tasks]) => {
        const group = el("details", { class: "task-group", open: !ctx.closedCategories.has(category) },
          el("summary", {}, category), tasks.map(taskCard));
        group.addEventListener("toggle", () => {
          if (!group.isConnected) return;
          if (group.open) ctx.closedCategories.delete(category);
          else ctx.closedCategories.add(category);
        });
        return group;
      });
      results.replaceChildren(...(sections.length ? sections : [
        empty("Aucune tâche à afficher", "Modifiez les filtres ou ajoutez une tâche personnalisée.")
      ]));
    }

    paint();

    return [heading(io.identity(dossier), dossier.profile?.label || "Profil non configuré", [
      archived ? null : button("Modifier les informations", () => metadataEditor(ctx, dossier)),
      button("Sauvegarder JSON", () => ctx.save(dossier), "primary")
    ], "Checklist d’arrivée"),
    el("div", { class: "panel dossier-strip" },
      el("div", {},
        el("p", { class: "muted compact" }, io.formatDate(dossier.fields.arrival),
          dossier.fields.glpi ? " · GLPI " + dossier.fields.glpi : "", archived ? " · Archivé" : ""),
        archived ? null : profilePicker(ctx, dossier)),
      meter(dossier.tasks, "Progression du dossier")),
    el("section", { class: "panel pad task-tools" },
      el("div", { class: "filters" },
        field("Rechercher", el("input", { type: "search", placeholder: "Libellé, ID ou ressource", value: filters.query,
          oninput: event => refresh("query", event.target.value) })),
        field("Catégorie", select("category", [["", "Toutes"], ...categories.map(value => [value, value])],
          filters.category, { onchange: event => refresh("category", event.target.value) })),
        field("Statut", select("filter-status", [["", "Tous"], ...statuses], filters.status,
          { onchange: event => refresh("status", event.target.value) }))),
      el("div", { class: "actions filter-actions" },
        check("Masquer les tâches terminées", "hide-done", filters.hideDone,
          { onchange: event => refresh("hideDone", event.target.checked) }),
        check("Tâches bloquées ou en attente", "blocked", filters.blocked,
          { onchange: event => refresh("blocked", event.target.checked) }),
        archived ? null : button("Ajouter une tâche", () => taskEditor(ctx, dossier), "secondary"))),
    results,
    el("details", { class: "panel pad history" }, el("summary", {}, "Historique (" + dossier.history.length + ")"),
      el("ol", {}, [...dossier.history].reverse().map(entry =>
        el("li", {}, el("time", { datetime: entry.at }, io.formatTime(entry.at)), " · " + entry.action))))];
  }

  function profilePicker(ctx, dossier) {
    const items = ctx.config.profils.items;
    const options = [["", "Choisir…"], ...items.map(item => [
      item.id, item.category ? item.category + " · " + item.label : item.label
    ])];
    const initial = items.some(item => item.id === dossier.profile?.id) ? dossier.profile.id : "";
    const control = select("load-profils", options, initial, {
      onchange: event => { apply.disabled = !event.target.value; }
    });
    const apply = button("Charger le profil", () => {
      if (ctx.update(() => model.applyProfile(dossier, ctx.config, control.value))) {
        ctx.message("Profil métier chargé. Les tâches existantes sont conservées.");
      }
    }, "secondary", { disabled: !initial });
    return el("div", { class: "assignment-control" }, field("Profil métier", control), apply);
  }

  function metadataEditor(ctx, dossier) {
    ctx.editor("Modifier les informations", personnelInputs(dossier.fields),
      form => ctx.update(() => model.editFields(dossier, personnelValues(form))));
  }

  function taskEditor(ctx, dossier, task = null) {
    const control = (label, name, value, options = {}) => field(label,
      el("input", { name, value, ...options }));
    const textarea = (label, name, value, maxlength) => field(label,
      el("textarea", { name, value, maxlength, rows: 3 }), true);
    const resources = el("div", { class: "edit-resources" });
    for (const resource of task?.resources || []) resources.append(resourceRow(resource));

    function resourceRow(resource) {
      const row = el("div", { class: "resource-edit" },
        control("ID de la ressource", "resource-id", resource.id, { maxlength: 64, required: true }),
        control("Libellé", "resource-label", resource.label, { maxlength: 180, required: true }),
        control("Consigne", "resource-detail", resource.detail, { maxlength: 600 }),
        button("Retirer", () => row.remove(), "secondary"));
      return row;
    }

    function readResources() {
      return Array.from(resources.children).map(row => {
        const read = name => row.querySelector("[name=" + name + "]").value.trim();
        return { id: read("resource-id"), label: read("resource-label"), detail: read("resource-detail") };
      });
    }

    const categories = [...new Set(["Autres", ...ctx.config.taches.items.map(item => item.category),
      ...dossier.tasks.map(item => item.category)])].sort((a, b) => a.localeCompare(b, "fr"));
    const category = select("category", [...categories.map(value => [value, value]), ["", "Nouvelle catégorie…"]],
      task?.category || "Autres", {
        onchange: () => {
          const creating = !category.value;
          categoryField.hidden = !creating;
          categoryName.disabled = !creating;
          if (creating) categoryName.focus();
        }
      });
    const categoryName = el("input", { name: "category-name", maxlength: 80, required: true, disabled: true });
    const categoryField = field("Nom de la nouvelle catégorie *", categoryName, true);
    categoryField.hidden = true;

    const candidates = new Map([...dossier.tasks].sort(model.byOrder).filter(item => item.id !== task?.id)
      .map(item => [item.id, item.category + " · " + item.label]));
    const previousDependencies = task?.dependencies || [];
    const dependencyIds = [...new Set([...previousDependencies, ...candidates.keys()])];
    const prerequisites = dependencyIds.length ? el("details", { class: "task-field full" },
      el("summary", {}, "Dépendances"),
      el("div", { class: "checkgrid scroll-list" }, dependencyIds.map((id, i) =>
        check(candidates.get(id) || "Prérequis hors checklist (" + (i + 1) + ")",
          "dependencies", previousDependencies.includes(id), { value: id })))) : null;

    const order = Math.min(99999, Math.max(0, ...dossier.tasks.map(item => item.order)) + 10);
    const body = el("div", {},
      el("div", { class: "form-grid" },
        control("Libellé *", "label", task?.label || "", { required: true, maxlength: 180 }),
        field("Catégorie *", category),
        categoryField,
        control("Ordre d’affichage", "order", task?.order ?? order, { type: "number", min: 0, max: 99999, required: true }),
        prerequisites,
        textarea("Description", "description", task?.description || "", 1000),
        textarea("Consigne ou référence documentaire", "reference", task?.reference || "", 500),
        task ? textarea("Commentaire", "comment", task.comment, 2000) : null),
      check("Tâche obligatoire", "required-task", task?.required || false),
      el("h3", {}, "Ressources"), resources,
      button("Ajouter une ressource", () => resources.append(resourceRow({ id: "", label: "", detail: "" })), "secondary"));

    ctx.editor(task ? "Modifier « " + task.label + " »" : "Ajouter une tâche", body, form => {
      const get = name => form.elements[name].value.trim();
      const definition = {
        label: get("label"), description: get("description"), category: category.value || categoryName.value.trim(),
        order: Number(get("order")),
        required: form.elements["required-task"].checked,
        dependencies: Array.from(prerequisites?.querySelectorAll("input:checked") || [], input => input.value),
        reference: get("reference"), resources: readResources()
      };
      if (!task) return ctx.update(() => model.addTask(dossier, definition));
      const original = new Map(task.resources.map(item => [item.id, item]));
      const recorded = definition.resources.map(item => {
        const prior = original.get(item.id);
        return prior?.label === item.label && prior.detail === item.detail
          ? prior : { ...item, status: "todo", updatedAt: model.now() };
      });
      return ctx.update(() => model.reviseTask(dossier, task.id, {
        ...definition, resources: recorded, comment: get("comment")
      }), task.id);
    });
  }

  globalThis.OnboardingViews.checklist = checklist;
})();
