# Guide de configuration

## Préparer une configuration locale

Copiez les JSON de `config/` dans votre emplacement de travail autorisé. Les trois types utilisent `schemaVersion: 1`. Donnez une nouvelle valeur à `templateVersion` après une modification de vos règles. Le navigateur importe les fichiers choisis. Pour modifier plusieurs fichiers qui se référencent, choisissez-les ensemble dans un même import.

| Fichier | Contenu |
|---|---|
| `taches.json` | `items` catalogue de tâches, `common` associations du socle |
| `profils.json` | `items` profils avec catégorie et associations |
| `equipements.json` | `items` types d’équipements et associations |
| `templates/dossier-exemple.json` | Exemple de dossier généré et importable comme dossier |

Une association contient `taskId` et, si nécessaire, `resources`. Les fichiers schema de la version 1 décrivent les champs et limites. Les règles de cohérence entre fichiers complètent la validation structurelle.

## Ajouter une tâche

Ajoutez l’objet suivant à `items` de `taches.json`. Le catalogue contient déjà `T024`. Vérifiez que le prérequis fait partie du dossier attendu ou acceptez l’avertissement.

~~~json
{
  "id": "T100",
  "label": "Vérifier la remise du poste",
  "description": "Contrôler la remise avec le demandeur.",
  "category": "Validation",
  "order": 950,
  "required": false,
  "dependencies": ["T024"],
  "resources": [],
  "reference": "Procédure fictive REM-01",
  "enabled": true
}
~~~

Pour la rendre commune, ajoutez `{"taskId":"T100"}` à `common`. Pour la désactiver dans les nouvelles checklists, passez `enabled` à `false`. L’identifiant stable facilite l’ajout de la tâche à plusieurs règles sans créer de doublon.

## Créer un profil et un équipement

Exemple de profil à ajouter à `profils.json` et d’équipement à ajouter à `equipements.json`. Le profil comprend une catégorie. Les noms et les ressources ci-dessous sont fictifs.

~~~json
{
  "id": "ex-assistant",
  "label": "Assistant de démonstration",
  "category": "Administratif",
  "tasks": [
    {"taskId": "T100"},
    {"taskId": "T006", "resources": [
      {"id": "ex-dossier-equipe", "label": "Dossier fictif d’équipe", "detail": "Valider le périmètre approuvé."}
    ]}
  ]
}
~~~

~~~json
{
  "id": "ex-poste-demo",
  "label": "Poste de démonstration",
  "tasks": [
    {"taskId": "T006", "resources": [
      {"id": "ex-dossier-poste", "label": "Dossier fictif du poste", "detail": "Valider le niveau d’accès demandé."}
    ]}
  ]
}
~~~

L’interface produit une seule tâche `T006` avec les deux ressources. Réutilisez un ID de ressource seulement quand le libellé et la consigne sont identiques pour cette tâche. Une association sert au suivi de l’opération et doit reposer sur une habilitation validée par votre organisation. Une valeur vide ne vaut jamais autorisation.

## Générer et personnaliser les exemples

Le moteur n’a pas à être modifié pour administrer les JSON. Pendant l’usage quotidien, importez vos fichiers locaux. Pour fabriquer une distribution avec un autre jeu initial, mettez à jour les JSON puis lancez `node tests/preparer-config.cjs`. Cette commande régénère `config/demarrage.js` et les schémas. Pour un modèle de dossier fictif personnalisé, créez un dossier fictif dans l’interface, exportez-le puis rangez-le parmi vos modèles. Les dossiers créés restent fondés sur leurs propres versions et définitions.
