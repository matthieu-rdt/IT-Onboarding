/* Synthèse lisible, imprimable et transférable manuellement dans GLPI. */
(() => {
  "use strict";

  const { el, button, heading, empty } = globalThis.OnboardingDOM;
  const io = globalThis.OnboardingIO;

  function summary(ctx) {
    const dossier = ctx.active;
    if (!dossier) return [heading("Synthèse GLPI", ""), empty("Sélectionnez un dossier", "Ouvrez un dossier depuis le tableau de bord.",
      [button("Tableau de bord", () => ctx.navigate("dashboard"))])];
    const data = io.report(dossier);
    const name = io.dossierFilename(dossier);
    const plain = io.plainReport(data);
    const copyBox = el("textarea", { "aria-label": "Compte rendu au format texte", value: plain, readonly: true, rows: 12 });

    async function copyReport() {
      try {
        await navigator.clipboard.writeText(plain);
        ctx.message("Compte rendu copié.");
      } catch {
        copyBox.closest("details").open = true;
        copyBox.focus();
        copyBox.select();
        ctx.message("Le texte est sélectionné. Copiez-le avec Ctrl+C ou Cmd+C.");
      }
    }

    return [
      heading("Synthèse GLPI", io.identity(dossier), [
        button("Copier le compte rendu", copyReport, "primary"),
        button("Imprimer", () => window.print()),
        button("Exporter TXT", () => ctx.run(() => io.download(name + ".txt", plain, "text/plain;charset=utf-8"))),
        button("Exporter HTML", () => ctx.run(() => io.download(name + ".html", io.htmlReport(data), "text/html;charset=utf-8")))
      ]),
      el("article", { class: "panel pad glpi-report", id: "print-report" },
        el("h2", { class: "report-title" }, "Compte rendu d’onboarding IT"),
        el("dl", { class: "metadata" }, data.metadata.map(([key, value]) =>
          el("div", {}, el("dt", {}, key), el("dd", { class: "preserve" }, value)))),
        el("div", { class: "report-sections" }, data.sections.map(section =>
          el("section", {}, el("h3", {}, section.title, " (", section.tasks.length.toString(), ")"),
            section.tasks.length ? el("ul", {}, section.tasks.map(task =>
              el("li", {}, el("strong", {}, task.title), task.details.length ?
                el("ul", {}, task.details.map(detail => el("li", { class: "preserve" }, detail))) : null))) :
              el("p", { class: "muted" }, "—")))),
        el("section", {}, el("h3", {}, "Anomalies et points à vérifier"),
          data.issues.length ? el("ul", {}, data.issues.map(issue => el("li", {}, issue))) : el("p", {}, "—")),
        el("section", {}, el("h3", {}, "Commentaire général"), el("p", { class: "preserve" }, data.comment || "—"))),
      el("details", { class: "panel pad no-print" }, el("summary", {}, "Afficher le texte à copier"), copyBox),
      el("div", { class: "panel pad actions no-print" },
        button("Sauvegarder JSON", () => ctx.save(dossier), "primary"),
        button(dossier.archivedAt ? "Réactiver le dossier" : "Archiver le dossier",
          () => ctx.update(() => globalThis.OnboardingModel.archive(dossier))),
        button("Retirer de la session", () => ctx.closeDossier(dossier), "secondary"))
    ];
  }

  globalThis.OnboardingViews.summary = summary;
})();
