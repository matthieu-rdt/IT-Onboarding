/* Schémas structurels partagés avec les fichiers publiés dans schemas/. */
(() => {
  "use strict";

  const statuses = ["todo", "doing", "waiting", "done", "na"];
  const resourceStatuses = ["todo", "done", "na"];
  const str = (maxLength = 200, minLength = 0) => ({ type: "string", minLength, maxLength });
  const id = { ...str(64, 1), pattern: "^[A-Za-z0-9][A-Za-z0-9_-]*$" };
  const version = { ...str(40, 1), pattern: "^[0-9]+\\.[0-9]+\\.[0-9]+(?:-[A-Za-z0-9.-]+)?$" };
  const date = { ...str(10, 10), format: "date" };
  const stamp = { ...str(24, 24), format: "date-time", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$" };
  const nullable = schema => ({ anyOf: [schema, { type: "null" }] });
  const list = (items, maxItems = 250, uniqueItems = false) => ({
    type: "array", items, maxItems, uniqueItems
  });
  const obj = (properties, required = Object.keys(properties)) => ({
    type: "object", properties, required, additionalProperties: false
  });
  const asEnum = values => ({ enum: values });
  const configKinds = ["taches", "profils", "equipements"];
  const resource = { id, label: str(180, 1), detail: str(600) };
  const task = {
    id, label: str(180, 1), description: str(1000), category: str(80, 1),
    order: { type: "integer", minimum: 0, maximum: 99999 }, required: { type: "boolean" },
    dependencies: list(id, 50, true), resources: list(obj(resource), 100), reference: str(500)
  };
  const selection = obj({ taskId: id, resources: list(obj(resource), 100) }, ["taskId"]);
  const rule = { id, label: str(180, 1), tasks: list(selection) };
  const configuration = (kind, fields) => obj({
    kind: { const: kind }, schemaVersion: { const: 1 }, templateVersion: version, ...fields
  });
  const fields = obj({
    firstName: str(100, 1), lastName: str(100, 1), adLogin: str(120), email: str(200),
    job: str(120), arrival: { anyOf: [{ const: "" }, date] }, glpi: str(100),
    technician: str(120), note: str(2000), needs: str(2000)
  });
  const identity = { id, label: str(180, 1) };
  const dossier = obj({
    kind: { const: "dossier" }, schemaVersion: { const: 1 }, id, fields,
    profile: nullable(obj(identity)),
    equipment: list(obj(identity), 100),
    versions: obj(Object.fromEntries(configKinds.map(kind => [kind, version]))),
    tasks: list(obj({
      ...task, resources: list(obj({
        ...resource, status: asEnum(resourceStatuses), updatedAt: stamp
      }), 100),
      status: asEnum(statuses), previousStatus: nullable(asEnum(statuses.filter(status => status !== "done"))), comment: str(2000),
      createdAt: stamp, updatedAt: stamp, completedAt: nullable(stamp)
    }), 500),
    history: list(obj({ at: stamp, action: str(600, 1) }), 20000),
    createdAt: stamp, updatedAt: stamp, archivedAt: nullable(stamp), finalizedAt: nullable(stamp)
  });
  const schemas = {
    taches: configuration("taches", {
      items: list(obj({ ...task, enabled: { type: "boolean" } }), 500),
      common: list(selection)
    }),
    profils: configuration("profils", {
      items: list(obj({ ...rule, category: str(80, 1) }))
    }),
    equipements: configuration("equipements", { items: list(obj(rule), 100) }),
    dossier,
    dossiers: obj({ kind: { const: "dossiers" }, schemaVersion: { const: 1 },
      exportedAt: stamp, dossiers: list(dossier, 500) })
  };
  const hostile = /<\s*(?:\/?\s*[a-z!]|[?])|(?:java|vb)script\s*:|data\s*:\s*text\s*\/\s*html|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/iu;
  const fail = (path, message) => { throw new Error(path + " — " + message); };
  const isDate = value => {
    const ms = Date.parse(value);
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, value.length) === value;
  };

  function validate(schema, value, path = "JSON") {
    if (schema.anyOf) {
      for (const option of schema.anyOf) {
        try { validate(option, value, path); return; } catch { /* Tester la variante suivante. */ }
      }
      fail(path, "valeur incompatible avec les formats autorisés");
    }
    if ("const" in schema && value !== schema.const) fail(path, "valeur attendue : " + schema.const);
    if (schema.enum && !schema.enum.includes(value)) fail(path, "valeur hors liste");
    switch (schema.type) {
      case "object":
        if (value === null || typeof value !== "object" || Array.isArray(value)) fail(path, "objet attendu");
        for (const key of Object.keys(value)) {
          if (!Object.hasOwn(schema.properties, key)) fail(path, "champ inconnu");
          validate(schema.properties[key], value[key], path + "." + key);
        }
        for (const key of schema.required) {
          if (!Object.hasOwn(value, key)) fail(path + "." + key, "champ requis");
        }
        break;
      case "array":
        if (!Array.isArray(value) || value.length > schema.maxItems) fail(path, "liste invalide ou trop longue");
        if (schema.uniqueItems && new Set(value).size !== value.length) fail(path, "valeur en doublon");
        value.forEach((item, index) => validate(schema.items, item, path + "[" + (index + 1) + "]"));
        break;
      case "string":
        if (typeof value !== "string" || value.length > schema.maxLength ||
            value.trim().length < schema.minLength) fail(path, "texte absent ou longueur invalide");
        if (hostile.test(value)) fail(path, "contenu actif ou caractère de contrôle refusé");
        if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) fail(path, "format invalide");
        if (schema.format && !isDate(value)) fail(path, "date invalide");
        break;
      case "integer":
        if (!Number.isInteger(value) || value < schema.minimum || value > schema.maximum) fail(path, "entier hors limites");
        break;
      case "boolean":
        if (typeof value !== "boolean") fail(path, "booléen attendu");
        break;
      case "null":
        if (value !== null) fail(path, "valeur nulle attendue");
        break;
    }
  }

  globalThis.OnboardingSchema = { schemas, validate, fields, configKinds, statuses, resourceStatuses };
})();
