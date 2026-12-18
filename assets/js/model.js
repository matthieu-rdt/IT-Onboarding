/* Moteur des checklists, indépendant de l'interface et de la sauvegarde. */
(() => {
  "use strict";

  const { schemas, validate, fields, configKinds } = globalThis.OnboardingSchema;
  const copy = value => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  const labels = {
    todo: "À faire", doing: "En cours", waiting: "En attente", done: "Terminé", na: "Non applicable"
  };
  const index = (items, field = "id") => new Map(items.map(item => [item[field], item]));
  const byOrder = (a, b) => a.order - b.order || a.id.localeCompare(b.id, "fr");
  const uid = prefix => prefix + "-" + [...crypto.getRandomValues(new Uint8Array(16))]
    .map(byte => byte.toString(16).padStart(2, "0")).join("");
  const assert = (condition, message) => { if (!condition) throw new Error(message); };

  function unique(items, context, field = "id") {
    assert(index(items, field).size === items.length, context + " : identifiant en doublon.");
  }

  function graph(tasks, allowMissing = false) {
    const indexed = index(tasks);
    const visited = new Set();
    const visiting = new Set();
    function visit(id, route) {
      if (visited.has(id)) return;
      assert(!visiting.has(id), "Dépendance circulaire : " + [...route, id].join(" → "));
      const task = indexed.get(id);
      if (!task && allowMissing) return;
      assert(task, "Dépendance inconnue : " + id + " (depuis " + route.at(-1) + ").");
      visiting.add(id);
      for (const dependency of task.dependencies) visit(dependency, [...route, id]);
      visiting.delete(id);
      visited.add(id);
    }
    for (const task of tasks) visit(task.id, []);
  }

  function validateConfiguration(config) {
    for (const kind of configKinds) {
      validate(schemas[kind], config[kind], kind);
      unique(config[kind].items, kind);
    }
    const tasks = config.taches.items;
    const ids = index(tasks);
    const resourceDefinitions = new Map();
    function checkResources(taskId, resources) {
      unique(resources, "Ressources de " + taskId);
      for (const resource of resources) {
        const key = taskId + "/" + resource.id;
        const previous = resourceDefinitions.get(key);
        assert(!previous || (previous.label === resource.label && previous.detail === resource.detail),
          "Définitions contradictoires pour la ressource " + key + ".");
        resourceDefinitions.set(key, resource);
      }
    }
    for (const task of tasks) checkResources(task.id, task.resources);
    graph(tasks);
    const rules = [{ id: "socle", tasks: config.taches.common },
      ...config.profils.items, ...config.equipements.items];
    for (const rule of rules) {
      unique(rule.tasks, rule.id, "taskId");
      for (const selection of rule.tasks) {
        assert(ids.has(selection.taskId), rule.id + " : tâche inconnue " + selection.taskId + ".");
        checkResources(selection.taskId, selection.resources || []);
      }
    }
    return config;
  }

  function mergeConfiguration(current, documents) {
    const updated = { ...current };
    const seen = new Set();
    for (const doc of documents) {
      assert(doc && configKinds.includes(doc.kind), "Ce JSON ne correspond à aucun des fichiers de configuration.");
      assert(!seen.has(doc.kind), "Deux fichiers du même type ont été sélectionnés : " + doc.kind + ".");
      seen.add(doc.kind);
      updated[doc.kind] = copy(doc);
    }
    return validateConfiguration(updated);
  }

  function resolve(items, id, type) {
    if (!id) return null;
    const found = items.find(item => item.id === id);
    assert(found, type + " introuvable.");
    return found;
  }

  function updateProfileTasks(config, profileId, taskIds) {
    const profile = resolve(config.profils.items, profileId, "Profil métier");
    assert(profile, "Sélectionnez un profil métier.");
    const previous = index(profile.tasks, "taskId");
    if (taskIds.length === previous.size && new Set(taskIds).size === previous.size &&
        taskIds.every(id => previous.has(id))) return config;

    const tasks = taskIds.map(taskId => previous.get(taskId) || { taskId });
    const [major, minor, patch] = config.profils.templateVersion.split("-")[0].split(".");
    return mergeConfiguration(config, [{
      ...config.profils,
      templateVersion: major + "." + minor + "." + (BigInt(patch) + 1n),
      items: config.profils.items.map(item => item.id === profileId ? { ...item, tasks } : item)
    }]);
  }

  function generate(config, options, time = now()) {
    const profile = resolve(config.profils.items, options.profileId, "Profil");
    const equipment = (options.equipmentIds || []).map(id => resolve(config.equipements.items, id, "Équipement"));
    const individual = (options.taskIds || []).map(taskId => ({ taskId }));
    unique(equipment, "Équipements sélectionnés");
    const rules = [config.taches.common, profile?.tasks || [],
      ...equipment.map(item => item.tasks), individual];
    return { profile, equipment, tasks: generateTasks(config, rules, options.excludedTaskIds || [], time) };
  }

  function generateTasks(config, rules, exclusions, time) {
    const selected = new Map();
    const catalog = index(config.taches.items);
    const excluded = new Set(exclusions);
    for (const rule of rules) {
      for (const selection of rule) {
        const task = catalog.get(selection.taskId);
        assert(task, "Tâche inconnue : " + selection.taskId + ".");
        if (!task.enabled || excluded.has(task.id)) continue;
        const { enabled, ...definition } = task;
        const previous = selected.get(task.id);
        const resources = index(previous?.resources || task.resources);
        for (const resource of selection.resources || []) resources.set(resource.id, resource);
        selected.set(task.id, { ...definition, resources: [...resources.values()] });
      }
    }
    return [...selected.values()].sort(byOrder).map(task => startTask(task, time));
  }

  function startTask(task, time) {
    return {
      ...copy(task), resources: task.resources.map(resource => ({ ...resource, status: "todo", updatedAt: time })),
      status: "todo", previousStatus: null, comment: "", createdAt: time, updatedAt: time, completedAt: null
    };
  }

  function validateDossier(dossier) {
    validate(schemas.dossier, dossier, "Dossier");
    assert(dossier.history.length > 0, "L'historique du dossier est vide.");
    assert(progress(dossier.tasks).complete === Boolean(dossier.finalizedAt), "Date de finalisation incohérente.");
    unique(dossier.equipment, "Équipements");
    unique(dossier.tasks, "Checklist");
    for (const task of dossier.tasks) {
      unique(task.resources, "Ressources de " + task.id);
      assert((task.status === "done") === Boolean(task.completedAt) &&
        (task.status === "done") === Boolean(task.previousStatus),
        "Données de validation incohérentes pour " + task.id + ".");
    }
    graph(dossier.tasks, true);
    return dossier;
  }

  function createDossier(config, values, options) {
    const time = now();
    const generated = generate(config, options, time);
    const identity = item => item && { id: item.id, label: item.label };
    return validateDossier({
      kind: "dossier", schemaVersion: 1, id: uid("d"), fields: values,
      profile: identity(generated.profile),
      equipment: generated.equipment.map(identity),
      versions: Object.fromEntries(configKinds.map(kind => [kind, config[kind].templateVersion])),
      tasks: generated.tasks, history: [{ at: time, action: "Création du dossier" }],
      createdAt: time, updatedAt: time, archivedAt: null, finalizedAt: null
    });
  }

  function progress(tasks) {
    const applicable = tasks.filter(task => task.status !== "na").length;
    const done = tasks.filter(task => task.status === "done").length;
    return { applicable, done, percent: applicable ? Math.round(done / applicable * 1000) / 10 : null,
      complete: applicable > 0 && done === applicable };
  }

  function warnings(task, tasks) {
    const indexed = index(tasks);
    const issues = task.dependencies.flatMap(id => {
      const dependency = indexed.get(id);
      if (!dependency) return ["Prérequis hors checklist : " + id];
      if (["done", "na"].includes(dependency.status)) return [];
      return ["Prérequis à traiter : " + dependency.label];
    });
    if (task.status === "done" && task.resources.some(resource => resource.status === "todo")) {
      issues.push("Des ressources restent à vérifier individuellement.");
    }
    return issues;
  }

  function record(dossier, action, at) {
    assert(dossier.history.length < 20000, "Limite d'historique atteinte. Exportez le dossier avant de poursuivre.");
    dossier.updatedAt = at;
    dossier.history.push({ at, action });
  }

  function reviseTask(dossier, taskId, values) {
    const next = copy(dossier);
    const i = next.tasks.findIndex(task => task.id === taskId);
    assert(i !== -1, "Tâche introuvable.");
    const old = next.tasks[i];
    const time = now();
    const status = values.status ?? old.status;
    const revised = { ...old, ...values, status, updatedAt: time,
      previousStatus: status === "done" ? old.previousStatus || old.status : null,
      completedAt: status === "done" ? old.completedAt || time : null };
    if (JSON.stringify({ ...revised, updatedAt: old.updatedAt }) === JSON.stringify(old)) return dossier;
    next.tasks[i] = revised;
    for (const dependency of revised.dependencies) {
      assert(old.dependencies.includes(dependency) || next.tasks.some(task => task.id === dependency),
        "Nouvelle dépendance introuvable : " + dependency + ".");
    }
    next.finalizedAt = progress(next.tasks).complete ? next.finalizedAt || time : null;
    record(next, revised.id + " · " + revised.label + " · " +
      (revised.status !== old.status ? labels[old.status] + " → " + labels[revised.status] : "Tâche mise à jour"), time);
    return validateDossier(next);
  }

  function setResource(dossier, taskId, id, status) {
    const task = dossier.tasks.find(item => item.id === taskId);
    const resource = task?.resources.find(item => item.id === id);
    assert(resource, "Ressource introuvable.");
    if (resource.status === status) return dossier;
    return reviseTask(dossier, taskId, {
      resources: task.resources.map(item => item.id === id ? { ...item, status, updatedAt: now() } : item)
    });
  }

  function addTask(dossier, definition) {
    const next = copy(dossier);
    const time = now();
    for (const dependency of definition.dependencies) {
      assert(next.tasks.some(task => task.id === dependency), "Dépendance introuvable : " + dependency + ".");
    }
    const task = startTask({ ...definition, id: uid("i") }, time);
    next.tasks.push(task);
    next.finalizedAt = null;
    record(next, task.id + " · " + task.label + " · Tâche ajoutée", time);
    return validateDossier(next);
  }

  function removeTask(dossier, taskId) {
    assert(!dossier.archivedAt, "Réactivez le dossier pour supprimer une tâche.");
    const task = dossier.tasks.find(item => item.id === taskId);
    assert(task, "Tâche introuvable.");

    const next = copy(dossier);
    const time = now();
    next.tasks = next.tasks.filter(item => item.id !== taskId);
    next.finalizedAt = progress(next.tasks).complete ? next.finalizedAt || time : null;
    record(next, task.id + " · " + task.label + " · Tâche supprimée", time);
    return validateDossier(next);
  }

  function editFields(dossier, values) {
    validate(fields, values, "Informations");
    if (JSON.stringify(dossier.fields) === JSON.stringify(values)) return dossier;
    const next = copy(dossier);
    next.fields = values;
    record(next, "Informations du dossier mises à jour", now());
    return next;
  }

  function applyProfile(dossier, config, id) {
    assert(!dossier.archivedAt, "Réactivez le dossier pour charger cette configuration.");
    const item = resolve(config.profils.items, id, "Profil métier");
    assert(item, "Sélectionnez un profil pour continuer.");

    const next = copy(dossier);
    const time = now();
    const selected = index(next.tasks);
    let taskCount = 0;
    let resourceCount = 0;
    for (const task of generateTasks(config, [item.tasks], [], time)) {
      const current = selected.get(task.id);
      if (!current) {
        next.tasks.push(task);
        taskCount++;
        continue;
      }
      const knownResources = index(current.resources);
      const additions = task.resources.filter(resource => !knownResources.has(resource.id));
      if (additions.length) {
        current.resources.push(...additions);
        current.updatedAt = time;
        resourceCount += additions.length;
      }
    }

    if (!taskCount && !resourceCount && next.profile?.id === id && next.profile.label === item.label) return dossier;
    next.profile = { id: item.id, label: item.label };
    next.finalizedAt = progress(next.tasks).complete ? next.finalizedAt || time : null;
    record(next, "Profil métier chargé : " + item.label + " (v" + config.profils.templateVersion + ", catalogue v" +
      config.taches.templateVersion + ") · " + taskCount + " tâche(s) et " + resourceCount + " ressource(s) ajoutée(s)", time);
    return validateDossier(next);
  }

  function archive(dossier) {
    const next = copy(dossier);
    const time = now();
    next.archivedAt = next.archivedAt ? null : time;
    record(next, next.archivedAt ? "Dossier archivé" : "Dossier réactivé", time);
    return next;
  }

  function migrateDossier(dossier) {
    if (!dossier || dossier.kind !== "dossier" || dossier.schemaVersion !== 1) return dossier;
    const versions = dossier.versions;
    const hasLegacyVersion = versions && Object.hasOwn(versions, "etablissements");
    if (!Object.hasOwn(dossier, "site") && !hasLegacyVersion) return dossier;
    const { site, ...migrated } = dossier;
    if (hasLegacyVersion) {
      const { etablissements, ...activeVersions } = versions;
      migrated.versions = activeVersions;
    }
    return migrated;
  }

  function importDossiers(current, documents) {
    const incoming = documents.flatMap(doc => {
      if (doc?.kind === "dossiers") {
        const batch = Array.isArray(doc.dossiers) && doc.dossiers.length <= 500
          ? { ...doc, dossiers: doc.dossiers.map(migrateDossier) } : doc;
        validate(schemas.dossiers, batch, "Export global");
        return batch.dossiers;
      }
      return [migrateDossier(doc)];
    });
    for (const dossier of incoming) validateDossier(dossier);
    const seen = new Set(current.map(dossier => dossier.id));
    assert(current.length + incoming.length <= 500, "La session peut contenir au maximum 500 dossiers.");
    for (const dossier of incoming) {
      assert(!seen.has(dossier.id), "Conflit d’identifiant pour le dossier " + dossier.id + ". Aucun dossier importé.");
      seen.add(dossier.id);
    }
    return [...current, ...incoming];
  }

  globalThis.OnboardingModel = {
    labels, copy, now, byOrder, validateConfiguration, mergeConfiguration, updateProfileTasks, generate, validateDossier,
    createDossier, progress, warnings, reviseTask, setResource, addTask, removeTask, editFields, applyProfile, archive, importDossiers
  };
})();
