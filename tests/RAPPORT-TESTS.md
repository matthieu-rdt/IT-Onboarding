# Rapport de recette — Onboarding IT 1.3.0

Le test DOM de la version 1.3.0 vérifie les sections par catégorie, l’actualisation de la prévisualisation après modification du profil, le changement de profil et l’affichage unique d’une tâche associée au profil et au socle commun.

L’écran **Nouvel utilisateur** dispose d’un test de modification des tâches du profil en DOM simulé. Le test vérifie l’actualisation de la prévisualisation et la conservation du socle commun. La configuration téléchargée est réimportable d’après le test du moteur.

La recette de la version 1.2.0 vérifie la modification du nom dans le formulaire d’informations, le chargement du profil, le pliage des catégories lors du filtrage et la réouverture d’une tâche via le menu de statut dans un DOM simulé. Le moteur vérifie également l’import individuel et groupé d’anciens dossiers, avec conservation du suivi. La recette complète en navigateur reste à exécuter.

La recette automatisée de la version 1.1.0 couvre la suppression avec confirmation ou annulation dans un DOM simulé, l’historique, les dépendances, le recalcul de la progression, la réimportation et le nom du fichier JSON. Le téléchargement dans un navigateur n’a pas été vérifié dans cet environnement.

Le test de régression du rendu de la checklist échoue en 1.0.0 avec zéro carte. En 1.0.1, le même test vérifie les 16 cartes du dossier fictif, le filtrage, le résultat vide, le retour à la liste complète et le passage à 6,3 % après validation de la première tâche. Il s’exécute sous Node.js avec un DOM simulé.

Recette du 18 décembre 2026 sous Windows. Moteur testé avec Node.js 24.24.0. L’environnement d’exécution a bloqué l’accès du pilote au port de test local puis l’ouverture du fichier `file:` dans le navigateur isolé. Le script de recette Chromium est livré pour exécution dans un environnement autorisé.

**Réussi** indique qu’une assertion a été exécutée. **Partiel** indique qu’une partie du scénario a été vérifiée. Le téléchargement réel, l’impression et l’observation des requêtes dans un navigateur restent à vérifier. Les vérifications statiques ne constituent pas une observation d’exécution.

| ID | Objectif et données | Résultat attendu | Résultat constaté | Statut |
|---|---|---|---|---|
| TEST-001 | Ouvrir `index.html` hors ligne | Tableau de bord accessible depuis le fichier | Les dix ressources statiques déclarées existent localement. Le chargement de la page dans un navigateur isolé a été bloqué. | Non exécuté en navigateur |
| TEST-002 | Importer les JSON profils et équipements de recette | Configuration acceptée et versions conservées | Les versions sont prises en compte par le moteur et l’instantané. | Réussi, moteur |
| TEST-003 | Importer schéma 99, clé inconnue et tâche inexistante | Rejet des trois entrées | Chaque invalide déclenche l’erreur attendue. | Réussi, moteur |
| TEST-004 | Créer « Camille Exemple », GLPI EX-001 | ID, identité, arrivée et historique initial | ID unique au format prévu, champs et historique présents. Date invalide rejetée. | Réussi, moteur |
| TEST-005 | Choisir les profils fictifs comptabilité et santé | Socle et tâches métier distinctes | T039 et T056 sont spécifiques aux jeux attendus. | Réussi, moteur |
| TEST-006 | Combiner le profil comptabilité et l’équipement de recette | Fusion des tâches et deux ressources T006 | T039 et T013 sont incluses. Deux ressources distinctes sont présentes. | Réussi, moteur |
| TEST-007 | Sélectionner portable, T048 et exclure T004 | Ajout des opérations choisies et exclusion prise en compte | T013 et T048 présentes, T004 absente. T013 absente sans équipement. | Réussi, moteur |
| TEST-008 | Sélectionner T006 par plusieurs dimensions et introduire des doublons | Une tâche générée, configurations ambiguës rejetées | T006 unique. Doublon de catalogue et définitions de ressources contradictoires rejetés. | Réussi, moteur |
| TEST-009 | Passer T001 en attente puis terminé | Statut, date et historique actualisés | État précédent, nouvelle date et transition présents. | Réussi, moteur |
| TEST-010 | Annuler la validation d’une tâche auparavant en cours | Retour à « En cours » et date effacée | État antérieur rétabli. | Réussi, moteur |
| TEST-011 | Finaliser une checklist à une tâche et en ajouter une | Dossier finalisé, puis rouvert avec nouvelle tâche | Date présente au passage à 100 %, effacée une fois la checklist incomplète. | Réussi, moteur |
| TEST-012 | Douze terminées, quatre non applicables et quatre ouvertes | Progression de 75 % | 12 / 16 = 75 %, état global incomplet. | Réussi, moteur |
| TEST-013 | T024 et T009 avec un prérequis ouvert ou absent | Avertissements et validation manuelle possible | Les deux types d’avertissement sont produits. T009 peut être validée. | Réussi, moteur |
| TEST-014 | T001 et T024 en cycle, puis référence X404 | Configurations refusées | Cycle et référence inconnue refusés. | Réussi, moteur |
| TEST-015 | Ajouter « Vérification fictive », modifier son commentaire | Tâche créée, commentaire conservé | ID stable, commentaire enregistré et nouvelle dépendance inconnue rejetée. | Réussi, moteur |
| TEST-016 | Télécharger le dossier courant | Fichier JSON présent sur disque | Génération du dossier et sérialisation vérifiées. Chaîne Blob/téléchargement contrôlée dans le code. Écriture effective par le navigateur en attente. | Partiel |
| TEST-017 | Réimporter un dossier sérialisé et archivé | Champs et historique préservés | Réimport JSON à l’identique. Réactivation de l’archive vérifiée. | Réussi, moteur |
| TEST-018 | Ouvrir deux dossiers avec suivis différents | IDs et états indépendants | Les deux dossiers restent distincts et les états sont conservés. | Réussi, moteur |
| TEST-019 | Exporter et réimporter deux dossiers | Lot complet réimportable | Le lot produit par le générateur est réimporté à l’identique. Téléchargement groupé non observé. | Réussi, moteur |
| TEST-020 | Générer les rapports pour EX-001 | Identité, ticket, opérations et HTML échappé | Texte et HTML contiennent les éléments attendus. Presse-papiers non observé. | Réussi, moteur |
| TEST-021 | Imprimer une synthèse GLPI | Rapport visible et contrôles masqués à l’impression | L’appel d’impression et les styles dédiés sont présents. Aucun aperçu imprimé comparé. | Non exécuté en navigateur |
| TEST-022 | Modifier un dossier puis fermer sans exporter | Indicateur et avertissement de fermeture | Gestionnaire et indicateur présents au contrôle statique. Avertissement de fermeture réel non observé. | Non exécuté en navigateur |
| TEST-023 | Importer balise, chaîne à schéma actif et clé `__proto__` | Rejet des entrées | Les trois cas déclenchent un rejet. Échappement HTML contrôlé par TEST-020. | Réussi, moteur |
| TEST-024 | Modifier un profil après création d’un dossier | Instantané ancien préservé | L’ancien dossier conserve son profil et sa version, le nouveau prend le profil révisé. | Réussi, moteur |
| TEST-025 | Contrôler les requêtes externes | Aucun appel réseau externe de la page | Revue statique réussie pour les références locales et la CSP. Trafic de la page non instrumenté dans un navigateur. | Partiel |
| TEST-026 | Traiter un dossier vide ou uniquement non applicable | Cas explicite, aucun pourcentage ni état terminé | Progression indéfinie et dossier non terminé. | Réussi, moteur |
| TEST-027 | Valider une des deux ressources de T006 | Chaque ressource conserve son propre état | États « À vérifier » et « Vérifiée » indépendants. Statut de tâche inchangé. | Réussi, moteur |
| TEST-028 | Importer deux fois le même identifiant | Lot refusé sans écrasement | Les conflits avec la session et dans le lot sont détectés. | Réussi, moteur |

## Reproduire les contrôles

- Depuis la racine, `node --test tests/*.test.cjs` lance les suites de moteur et de structure.
- `node tests/navigateur.cjs` lance la recette Chrome en mode headless. Pour Edge, passez le chemin de son exécutable. Le script utilise uniquement un port de contrôle sur la boucle locale et lance le navigateur en mode hors ligne pour la page testée. Aucun serveur n’est utilisé pour l’application.
- Les contrôles manuels correspondent au parcours décrit dans le guide utilisateur. Utilisez les jeux fictifs de `tests/fixtures/` et le dossier fourni dans `templates/`.
