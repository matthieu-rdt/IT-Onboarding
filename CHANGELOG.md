# Journal des versions

## [1.3.0] — 2026-12-18

- Tâches regroupées par catégorie dans l’éditeur de profil.
- Prévisualisation organisée par profil, socle commun et autres ajouts. Les tâches communes à plusieurs sources apparaissent une seule fois.
- Commandes distinctes pour enregistrer le profil dans la session et télécharger sa configuration JSON.

## [1.2.0] — 2026-12-18

- Écran de création renommé **Nouvel utilisateur**. Édition et téléchargement des associations de tâches du profil depuis cet écran.

- Retrait de la gestion des établissements, y compris dans les configurations, la synthèse et les nouveaux exports. Les dossiers existants restent importables avec leurs tâches et leur historique.
- Le nom et le prénom se modifient depuis **Modifier les informations**.

- Liste des catégories dans le formulaire de tâche, avec un choix pour créer une catégorie.
- Identifiant des tâches personnalisées masqué sur les cartes et titre du formulaire fondé sur le libellé. Sélection des dépendances par leur libellé.

- Catégories repliables dans la checklist. Le choix reste visible lors du filtrage et des mises à jour de la fiche.
- Après un clic sur **Fait**, le menu de statut permet de rouvrir la tâche.

- Accès direct à la modification du nom et du prénom depuis la checklist.
- Listes de profil métier et d’établissement dans la fiche. Le chargement ajoute les tâches et ressources manquantes en préservant le suivi des tâches existantes.

## [1.1.0] — 2026-12-18

- Suppression d’une tâche du dossier courant avec confirmation, historique et recalcul de la progression.
- Nom du fichier JSON individuel établi à partir de l’identifiant Active Directory, avec un nom de repli quand le champ est vide.

## [1.0.1] — 2026-12-18

- Correction de l’affichage des tâches regroupées par catégorie dans la checklist.
- Test de régression sur les 16 cartes du dossier fictif, le filtrage et la progression après validation.

## [1.0.0] — 2026-12-18

### Ajouts

- Application HTML locale pour créer et suivre plusieurs dossiers d’arrivée.
- Génération des checklists par socle, profil, établissement, équipements et choix individuels.
- Statuts, annulation de validation, commentaires, ressources unitaires, dépendances, progression et historique.
- Import et validation des configurations et dossiers JSON, export individuel ou global et archivage réversible.
- Synthèse GLPI copiable et imprimable, avec téléchargements TXT et HTML.
- Catalogue d’exemple, contrats JSON versionnés, analyse du classeur, guides et jeux de recette.
