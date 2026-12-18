/* Recette dans Chromium en mode headless, sans serveur applicatif. Node.js 24+ pour WebSocket. */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { spawn } = require("node:child_process");

const root = path.join(__dirname, "..");
const browser = process.argv[2] || (process.platform === "win32"
  ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" : "chromium");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(check, label) {
  for (let i = 0; i < 80; i++) {
    const value = await check();
    if (value) return value;
    await pause(125);
  }
  throw new Error("Délai dépassé : " + label);
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  const pending = new Map();
  const events = [];
  let id = 0;
  socket.addEventListener("message", event => {
    const data = JSON.parse(event.data);
    if (!data.id) return events.push(data);
    const task = pending.get(data.id);
    pending.delete(data.id);
    if (!task) return;
    if (data.error) task.reject(new Error(data.error.message));
    else task.resolve(data.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const message = { id: ++id, method, params };
    pending.set(message.id, { resolve, reject });
    socket.send(JSON.stringify(message));
  });
  return { send, events, close: () => socket.close() };
}

async function run() {
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), "onboarding-recette-"));
  const downloads = path.join(scratch, "telechargements");
  await fs.mkdir(downloads);
  const chrome = spawn(browser, [
    "--headless=new", "--disable-crashpad-for-testing", "--disable-background-networking", "--no-first-run", "--no-default-browser-check",
    "--remote-debugging-port=0", "--user-data-dir=" + path.join(scratch, "profil"), "about:blank"
  ], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
  let error;
  let diagnostic = "";
  chrome.on("error", value => { error = value; });
  chrome.stderr.on("data", bytes => { diagnostic += bytes.toString(); });
  let client;
  try {
    const portText = await until(async () => {
      if (error) throw error;
      if (chrome.exitCode !== null) throw new Error("Chromium fermé : " + diagnostic.slice(0, 1200));
      return fs.readFile(path.join(scratch, "profil", "DevToolsActivePort"), "utf8").catch(() => null);
    }, "démarrage Chromium");
    const port = portText.split(/\r?\n/u)[0];
    const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    client = await connect(targets.find(target => target.type === "page").webSocketDebuggerUrl);
    const { send, events } = client;
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
    await send("Page.navigate", { url: pathToFileURL(path.join(root, "index.html")).href });
    const evaluate = async expression => {
      const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || expression);
      return result.result.value;
    };
    const click = selector => evaluate("document.querySelector(" + JSON.stringify(selector) + ").click()");
    const set = (selector, value) => evaluate("(() => { const node = document.querySelector(" + JSON.stringify(selector) +
      "); node.value = " + JSON.stringify(value) + "; for (const type of ['input','change']) " +
      "node.dispatchEvent(new Event(type,{bubbles:true})); })()");
    const pick = async (id, files) => {
      const { root: doc } = await send("DOM.getDocument");
      const { nodeId } = await send("DOM.querySelector", { nodeId: doc.nodeId, selector: "#" + id });
      await send("DOM.setFileInputFiles", { files, nodeId });
    };
    const notice = text => until(() => evaluate("document.getElementById('notice').textContent.includes(" + JSON.stringify(text) + ")"), text);
    const fixture = name => path.join(root, "tests", "fixtures", name + ".json");
    const pass = (ids, observed) => console.log(ids + " | " + observed);
    await until(() => evaluate("document.querySelector('h1')?.textContent === 'Tableau de bord'"), "ouverture locale");
    assert.equal(await evaluate("location.protocol"), "file:");
    pass("TEST-001", "Tableau de bord chargé via file: avec Chromium hors ligne.");

    await pick("config-files", [fixture("config-invalide")]);
    await notice("schemaVersion");
    await pick("config-files", [fixture("config-injection")]);
    await notice("contenu actif");
    await pick("config-files", [fixture("profils-recette"), fixture("equipements-recette")]);
    await notice("Configuration chargée");
    pass("TEST-002, TEST-003, TEST-023", "Imports en interface acceptés ou rejetés selon les jeux attendus.");

    await click("[data-view=new]");
    assert.equal(await evaluate("document.querySelector('h1').textContent"), "Nouvel utilisateur");
    await set("[name=firstName]", "Nora");
    await set("[name=lastName]", "Recette");
    await set("[name=adLogin]", "nora.recette");
    await set("[name=glpi]", "EX-202");
    await set("[name=profile]", "ex-recette-compta");
    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Modifier les tâches du profil').click()");
    await click("#editor input[name=profile-task][value=T035]");
    await click("#editor button[type=submit]");
    assert.ok(await evaluate("document.querySelector('.preview input[value=T035]').checked"));
    assert.ok(await evaluate("document.querySelector('.preview').textContent.includes('Socle commun')"));
    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Sauvegarder les profils (JSON)').click()");
    await until(async () => (await fs.readdir(downloads)).includes("profils.json"), "profils JSON téléchargés");
    const savedProfiles = JSON.parse(await fs.readFile(path.join(downloads, "profils.json"), "utf8"));
    assert.ok(savedProfiles.items.find(item => item.id === "ex-recette-compta").tasks.some(task => task.taskId === "T035"));
    await click("input[name=equipment][value=portable]");
    assert.equal(await evaluate("document.querySelectorAll('.preview input[value=T006]').length"), 1);
    assert.ok(await evaluate("document.querySelector('.preview').textContent.includes('2 ressource(s)')"));
    await click("#new-dossier button[type=submit]");
    assert.equal(await evaluate("document.querySelector('h1').textContent"), "Nora Recette");
    assert.ok(await evaluate("!!document.getElementById('task-T013')"));
    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Modifier les informations').click()");
    await set("#editor [name=lastName]", "Recette actualisée");
    await click("#editor button[type=submit]");
    assert.equal(await evaluate("document.querySelector('h1').textContent"), "Nora Recette actualisée");
    await set("[name=load-profils]", "ex-recette-sante");
    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Charger le profil').click()");
    assert.ok(await evaluate("!!document.getElementById('task-T056') && !!document.getElementById('task-T039')"));
    pass("TEST-004 à TEST-008", "Création et aperçu : profil et portable combinés, une tâche T006 et deux ressources.");

    await set("[name=status-T001]", "waiting");
    await click("#task-T001 .task-actions button");
    assert.equal(await evaluate("document.querySelector('[name=status-T001]').value"), "done");
    assert.equal(await evaluate("document.querySelector('#task-T001 .task-actions button')"), null);
    await evaluate("document.getElementById('task-T001').closest('.task-group').querySelector('summary').click()");
    assert.equal(await evaluate("document.getElementById('task-T001').closest('.task-group').open"), false);
    await evaluate("document.getElementById('task-T001').closest('.task-group').querySelector('summary').click()");
    assert.equal(await evaluate("document.getElementById('task-T001').closest('.task-group').open"), true);
    await set("[name=status-T001]", "waiting");
    assert.equal(await evaluate("document.querySelector('[name=status-T001]').value"), "waiting");
    await set("[name=status-T004]", "na");
    assert.ok(await evaluate("document.querySelector('#task-T024 .warnings').textContent.includes('Prérequis')"));
    await click("#task-T006 summary");
    await set("[name=resource-ex-poste]", "done");
    assert.equal(await evaluate("document.querySelector('[name=resource-ex-equipe]').value"), "todo");
    assert.equal(await evaluate("document.querySelector('[name=resource-ex-poste]').value"), "done");
    pass("TEST-009 à TEST-013, TEST-027", "Statuts, annulation, non applicable, avertissement et ressource indépendante.");

    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Ajouter une tâche').click()");
    await set("#editor [name=label]", "Tâche de recette");
    await set("#editor [name=category]", "Documentation");
    await click("#editor button[type=submit]");
    assert.ok(await evaluate("document.querySelector('#task-results').textContent.includes('Tâche de recette')"));
    assert.ok(await evaluate("[...document.querySelectorAll('.task-group')].some(group => group.querySelector('summary').textContent === 'Documentation' && group.textContent.includes('Tâche de recette'))"));
    assert.ok(await evaluate("document.getElementById('save-state').textContent.includes('à sauvegarder')"));
    assert.ok(await evaluate("!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))"));
    pass("TEST-015, TEST-022", "Tâche personnalisée ajoutée, indicateur actif et événement de fermeture intercepté.");

    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Sauvegarder JSON').click()");
    const saved = await until(async () => (await fs.readdir(downloads)).find(name => name === "nora.recette.json"), "dossier JSON téléchargé");
    const savedPath = path.join(downloads, saved);
    const data = JSON.parse(await fs.readFile(savedPath, "utf8"));
    assert.equal(data.fields.firstName, "Nora");
    assert.equal(data.fields.lastName, "Recette actualisée");
    assert.equal(data.profile.id, "ex-recette-sante");
    assert.ok(await evaluate("window.dispatchEvent(new Event('beforeunload',{cancelable:true}))"));
    await click("[data-view=summary]");
    assert.ok(await evaluate("document.querySelector('#print-report').textContent.includes('EX-202')"));
    const report = await send("Page.printToPDF", { printBackground: true });
    assert.equal(Buffer.from(report.data, "base64").subarray(0, 5).toString(), "%PDF-");
    await send("Emulation.setEmulatedMedia", { media: "print" });
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.sidebar')).display"), "none");
    assert.notEqual(await evaluate("getComputedStyle(document.getElementById('print-report')).display"), "none");
    await send("Emulation.setEmulatedMedia", { media: "" });
    await evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Exporter HTML').click()");
    const exportedHtml = await until(async () => (await fs.readdir(downloads)).find(name => name.endsWith(".html")), "rapport HTML");
    assert.match(await fs.readFile(path.join(downloads, exportedHtml), "utf8"), /EX-202/u);
    pass("TEST-016, TEST-020, TEST-021", "JSON téléchargé, rapport HTML produit et synthèse imprimée en PDF.");

    await pick("dossier-files", [savedPath]);
    await notice("Conflit");
    await pick("dossier-files", [path.join(root, "templates", "dossier-exemple.json")]);
    await notice("1 dossier(s) ouvert(s)");
    await click("#export-all");
    const grouped = await until(async () => (await fs.readdir(downloads)).find(name => /^onboarding-dossiers-.*\.json$/u.test(name)), "export global");
    const batch = JSON.parse(await fs.readFile(path.join(downloads, grouped), "utf8"));
    assert.equal(batch.dossiers.length, 2);
    pass("TEST-017 à TEST-019, TEST-028", "Modèle JSON ouvert, deux dossiers exportés et doublon rejeté.");
    const requests = events.filter(event => event.method === "Network.requestWillBeSent").map(event => event.params.request.url);
    assert.ok(requests.some(url => url.endsWith("/assets/app.js")));
    assert.ok(requests.every(url => /^(?:file|blob|data|about):/u.test(url)));
    assert.ok(!events.some(event => event.method === "Runtime.exceptionThrown"));
    pass("TEST-025", requests.length + " requêtes observées. Aucune URL réseau externe ni exception JavaScript.");
  } catch (failure) {
    if (diagnostic) console.error(diagnostic.slice(0, 1200));
    throw failure;
  } finally {
    client?.close();
    if (chrome.exitCode === null && chrome.pid) {
      chrome.kill();
      await pause(400);
    }
    await fs.rm(scratch, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
