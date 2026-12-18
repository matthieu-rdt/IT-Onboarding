# Architecture

## Exécution

`index.html` charge des scripts classiques et une feuille CSS voisins. Les scripts sont ordonnés par balises différées. `config/demarrage.js` est une projection générée des JSON initiaux. Les imports locaux lisent les fichiers explicitement sélectionnés par l’utilisateur. Cette organisation évite un serveur et les contraintes de récupération de ressources via Fetch pour des pages ouvertes en `file:`.

| Module | Responsabilité |
|---|---|
| `assets/js/schema.js` | Contrats JSON versionnés et validation structurelle stricte |
| `assets/js/model.js` | Contrôles de cohérence, génération, statuts, instantanés et historique |
| `assets/js/io.js` | Lecture des fichiers, téléchargements, compte rendu texte et HTML |
| `assets/js/dom.js` | Création des contrôles et rendu textuel sûr |
| `assets/js/arrivees.js`, `checklist.js`, `synthese.js` | Vues opérationnelles |
| `assets/app.js` | Navigation, session, configuration, événements et indicateurs de sauvegarde |

## Génération et conflits

1. Le moteur collecte les associations du socle, du profil, des équipements et des tâches individuelles.
2. Les exclusions explicites et les tâches désactivées priment. Le catalogue fournit les métadonnées uniques de chaque tâche et l’ordre de tri.
3. Les associations ont un effet additif. Les ressources d’une même tâche sont réunies par identifiant. Deux définitions contradictoires pour le même couple tâche/ressource sont rejetées lors de l’import de configuration.
4. Un contrôle de graphe rejette les références inconnues et les cycles du catalogue. Un prérequis global valide mais absent du dossier est signalé dans la checklist. Un ajout manuel ne peut pas introduire de nouvelle référence vers une tâche absente du dossier. Les dépendances non résolues deviennent des avertissements.
5. Le dossier garde une copie des tâches et les versions des trois sources. La progression est recalculée à partir des états et le passage à l’état entièrement terminé est horodaté. Si la checklist redevient incomplète, une nouvelle finalisation sera enregistrée au prochain achèvement.

L’import des dossiers et des lots JSON antérieurs écarte l’ancien champ d’établissement et sa version de configuration avant validation. Les données de suivi existantes restent disponibles dans le dossier réimporté.

## Contrats et sauvegarde

Les fichiers portent un `kind` et une version de schéma entière. `templateVersion` suit les révisions d’une source de configuration. Les schémas décrivent la structure, complétée par les contrôles du modèle (dates réelles, références, unicité, dates de validation, contenu actif). Un lot de configuration ou de dossiers est validé avant d’être appliqué. Un dossier individuel ou un lot peut être exporté. Les identifiants sont générés avec l’aléa du navigateur.

La session tient au maximum 500 dossiers. Chaque checklist contient au maximum 500 tâches. Les imports sont limités à 50 fichiers et 64 Mio par sélection. Chaque export est plafonné à 64 Mio et l’interface invite à scinder les volumes importants. Dans cette version, la configuration importée et les dossiers ouverts sont propres à l’onglet.

## Maintenance et recette

Avec Node.js 24 et Chromium, exécutez depuis la racine `node tests/preparer-config.cjs`, `node --test tests/moteur.test.cjs` et `node tests/navigateur.cjs`. Le dernier script accepte le chemin d’un exécutable Chromium en argument. Ces scripts servent à fabriquer ou tester la distribution. Le navigateur ne les charge pas.

Documentation Mozilla sur les restrictions des origines locales et sur le stockage sous `file:`. [MDN — CORS et fichiers locaux](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS/Errors/CORSRequestNotHttp) · [MDN — localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
