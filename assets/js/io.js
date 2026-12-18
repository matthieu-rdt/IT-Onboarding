/* Lecture explicite des fichiers, téléchargements et rapports GLPI. */
(() => {
  "use strict";

  const model = globalThis.OnboardingModel;
  const maxBytes = 64 * 1024 * 1024;
  const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
  const dateTimeFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const resourceLabels = { todo: "À vérifier", done: "Vérifiée", na: "Non applicable" };

  function formatDate(value) {
    return value ? dateFormat.format(new Date(value + "T12:00:00")) : "Non renseignée";
  }

  function formatTime(value) {
    return value ? dateTimeFormat.format(new Date(value)) : "Non renseignée";
  }

  function progressLabel(progress) {
    if (progress.percent === null) return "Aucune tâche applicable";
    return progress.percent.toLocaleString("fr-FR") + " % · " + progress.done + "/" + progress.applicable + " terminées";
  }

  async function loadFiles(fileList) {
    const files = Array.from(fileList);
    if (!files.length) return [];
    if (files.length > 50 || files.reduce((total, file) => total + file.size, 0) > maxBytes) {
      throw new Error("Sélection trop volumineuse (50 fichiers et 64 Mio maximum par import).");
    }
    const result = [];
    for (const file of files) {
      try { result.push(JSON.parse((await file.text()).replace(/^\uFEFF/u, ""))); }
      catch { throw new Error("JSON illisible dans le fichier « " + file.name + " »."); }
    }
    return result;
  }

  function download(name, data, mime) {
    const blob = new Blob([data], { type: mime });
    if (blob.size > maxBytes) throw new Error("L’export dépasse 64 Mio. Utilisez des exports de dossiers individuels.");
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.download = name;
    anchor.href = url;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  const downloadJSON = (name, value) =>
    download(name, JSON.stringify(value, null, 2) + "\n", "application/json;charset=utf-8");
  const dossierFilename = dossier => "onboarding-" + dossier.id;

  function dossierJsonFilename(dossier) {
    const login = dossier.fields.adLogin.trim()
      .replace(/[<>:"/\\|?*\u0000-\u001f]/gu, "_")
      .replace(/[. ]+$/u, "");
    if (!login) return dossierFilename(dossier) + ".json";

    const reserved = /^(?:CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|(?:COM|LPT)[1-9¹²³]) *(?:\.|$)/iu;
    return (reserved.test(login) ? "onboarding-" + login : login) + ".json";
  }
  const batch = dossiers => ({ kind: "dossiers", schemaVersion: 1, exportedAt: model.now(), dossiers });
  const identity = dossier => dossier.fields.firstName + " " + dossier.fields.lastName;

  function report(dossier) {
    const f = dossier.fields;
    const metadata = [
      ["Collaborateur", identity(dossier)], ["Fonction", f.job], ["Profil métier", dossier.profile?.label],
      ["Arrivée", formatDate(f.arrival)], ["Ticket GLPI", f.glpi],
      ["Technicien", f.technician], ["Identifiant AD", f.adLogin], ["Adresse électronique", f.email],
      ["Équipements", dossier.equipment.map(item => item.label).join(", ")], ["Besoins spécifiques", f.needs],
      ["Progression", progressLabel(model.progress(dossier.tasks))],
      ["Date de finalisation", formatTime(dossier.finalizedAt)],
      ["Date d’archivage", dossier.archivedAt ? formatTime(dossier.archivedAt) : ""]
    ].filter(([, value]) => value);
    const headings = {
      done: "Opérations réalisées", doing: "Opérations en cours", waiting: "Opérations en attente",
      todo: "Opérations à faire", na: "Opérations non applicables"
    };
    const sections = Object.entries(headings).map(([status, title]) => ({
      title, tasks: dossier.tasks.filter(task => task.status === status).sort(model.byOrder).map(task => ({
        title: task.id + " · " + task.label,
        details: [
          task.completedAt ? "Validation : " + formatTime(task.completedAt) : "",
          ...task.resources.map(resource => resource.label + " · " + resourceLabels[resource.status] +
            (resource.detail ? " · " + resource.detail : "")),
          task.comment ? "Commentaire : " + task.comment : ""
        ].filter(Boolean)
      }))
    }));
    const issues = dossier.tasks.filter(task => task.status !== "na").flatMap(task =>
      model.warnings(task, dossier.tasks).map(problem => task.id + " · " + task.label + " — " + problem));
    return { metadata, sections, issues, comment: f.note };
  }

  function plainReport(data) {
    const sections = data.sections.flatMap(section => [section.title,
      ...(section.tasks.length ? section.tasks.flatMap(task =>
        ["- " + task.title, ...task.details.map(detail => "    " + detail)]) : ["—"]), ""]);
    return ["Compte rendu d’onboarding IT", "", ...data.metadata.map(([key, value]) => key + " : " + value), "",
      ...sections, "Anomalies et points à vérifier", ...(data.issues.length ? data.issues.map(issue => "- " + issue) : ["—"]),
      "", "Commentaire général", data.comment || "—", ""].join("\n");
  }

  function htmlReport(data) {
    const escape = value => String(value).replace(/[&<>"']/gu, char =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
    const paragraphs = strings => strings.length
      ? "<ul>" + strings.map(item => "<li>" + escape(item) + "</li>").join("") + "</ul>" : "<p>—</p>";
    const metadata = data.metadata.map(([key, value]) =>
      "<dt>" + escape(key) + "</dt><dd>" + escape(value) + "</dd>").join("");
    const sections = data.sections.map(section => "<h2>" + escape(section.title) + "</h2>" +
      (section.tasks.length ? "<ul>" + section.tasks.map(task => "<li>" + escape(task.title) +
      (task.details.length ? paragraphs(task.details) : "") + "</li>").join("") + "</ul>" : "<p>—</p>")).join("");
    return "<!doctype html>\n<html lang=\"fr\"><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" " +
      "content=\"default-src 'none'; base-uri 'none'; form-action 'none'\"><title>Compte rendu d’onboarding IT</title>" +
      "<main><h1>Compte rendu d’onboarding IT</h1><dl>" + metadata + "</dl>" + sections +
      "<h2>Anomalies et points à vérifier</h2>" + paragraphs(data.issues) +
      "<h2>Commentaire général</h2><p>" + escape(data.comment || "—") + "</p></main></html>";
  }

  globalThis.OnboardingIO = { formatDate, formatTime, progressLabel, resourceLabels, loadFiles, download,
    downloadJSON, dossierFilename, dossierJsonFilename, batch, identity, report, plainReport, htmlReport };
})();
