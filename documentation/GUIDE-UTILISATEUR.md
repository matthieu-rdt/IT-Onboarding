# Guide utilisateur

## Créer une arrivée

1. Ouvrez **index.html**. Chargez vos JSON métier si vous en avez préparé.
2. Choisissez **Nouvel utilisateur**. Le prénom et le nom sont requis. Renseignez les champs utiles au suivi, dont la date d’arrivée et le ticket GLPI.
3. Sélectionnez le profil et les équipements. Ajoutez les tâches individuelles depuis le catalogue. Le champ « Besoins spécifiques » garde le contexte et ne déclenche aucune tâche automatiquement.
4. Vérifiez la prévisualisation. Décochez une opération hors périmètre, y compris une tâche obligatoire si votre circuit de validation le permet. Le mot « Obligatoire » est une indication paramétrable.
5. Validez la création, puis cliquez sur **Sauvegarder JSON**.

### Modifier les tâches d’un profil

Sélectionnez le **Profil métier**, ouvrez **Modifier les tâches du profil**, puis cochez ou décochez les tâches dans les sections par catégorie. Cliquez sur **Enregistrer le profil** pour actualiser la prévisualisation et les futures créations de la session. La prévisualisation présente les tâches du profil sélectionné en premier. Pour écarter une tâche du socle commun pour cette seule arrivée, décochez-la dans la prévisualisation.

Cliquez sur **Sauvegarder les profils (JSON)** pour télécharger `profils.json`. À la prochaine ouverture de l’application, utilisez **Importer la configuration** pour les retrouver. Si vos profils font référence à un catalogue personnalisé, importez également son fichier `taches.json`. Pour conserver la checklist d’un utilisateur, cliquez sur **Créer l’utilisateur**, puis **Sauvegarder JSON** dans sa fiche.

## Suivre et modifier

Depuis la fiche du dossier, **Modifier les informations** permet notamment de corriger le prénom et le nom. Enregistrez le formulaire, puis sauvegardez le dossier en JSON.

Dans l’en-tête de la checklist, choisissez un **Profil métier**, puis cliquez sur **Charger le profil**. La liste utilise la configuration de la session. Le chargement ajoute les tâches et ressources manquantes et conserve les commentaires, statuts et tâches déjà présents. Pour retirer une ancienne tâche du dossier, utilisez son bouton de suppression. Les chargements sont consignés dans l’historique.

Le tableau de bord affiche les dossiers ouverts. Les actifs comprennent les dossiers en cours de préparation ou en attente. Un dossier est en attente lorsqu’au moins une tâche a ce statut. Le calcul de progression exclut les tâches « Non applicable ». Avec zéro tâche applicable, la synthèse affiche « Aucune tâche applicable » et le dossier reste hors des dossiers terminés.

Dans la **Checklist**, cliquez sur le titre d’une catégorie pour la plier ou la déplier. Les catégories sont ouvertes à l’ouverture d’un autre dossier. Utilisez **Fait** pour terminer une tâche. Pour la rouvrir, choisissez son nouvel état dans le menu déroulant. Dépliez **Détails** pour consulter les consignes, horodatages et commentaires. Vérifiez les ressources une à une via leur statut. **Modifier la tâche ou le commentaire** permet de revoir le libellé, les ressources, les dépendances et le commentaire. **Ajouter une tâche** complète le dossier avec une opération spécifique.

Les avertissements de dépendance et de ressources signalent des vérifications à faire. La validation manuelle reste disponible. L’historique retrace les changements horodatés. Les lignes importées conservent leurs données malgré une nouvelle configuration.

Dans le formulaire de tâche, **Catégorie** propose les catégories du catalogue et du dossier courant. Choisissez **Nouvelle catégorie…** pour saisir un libellé supplémentaire. Dans **Dépendances**, cochez les tâches prérequises à partir de leur catégorie et de leur libellé.

## Sauvegarder, reprendre et archiver

Pour retirer une tâche du dossier courant, ouvrez **Détails** sur sa carte, cliquez sur **Supprimer la tâche**, puis confirmez. L’historique conserve la trace de la suppression. Les tâches qui s’appuyaient sur elle signalent un prérequis hors checklist. Le catalogue et les modèles sont indépendants du dossier.

- **Sauvegarder JSON** télécharge le dossier courant. **Exporter tous les dossiers** inclut les dossiers actifs et archivés de la session.
- Le JSON individuel porte le nom de l’identifiant Active Directory, par exemple `camille.exemple.json`. Vous pouvez renseigner ce champ depuis **Modifier les informations**. Les caractères incompatibles avec un nom de fichier Windows sont remplacés par des underscores. Si le champ est vide, le fichier reprend l’identifiant technique du dossier.
- Vérifiez la présence du fichier et sa date de modification. Rangez-le dans votre emplacement de travail autorisé. L’application vous invite à sauvegarder les modifications effectuées depuis le dernier téléchargement lancé.
- **Ouvrir des dossiers** accepte un dossier individuel, un export groupé ou plusieurs fichiers dans le même lot.
- Si une version du même dossier est déjà ouverte, sauvegardez-la si nécessaire. Pour ouvrir l’autre version, utilisez **Retirer de la session** depuis la synthèse, puis importez le fichier voulu.
- **Archiver le dossier** conserve son historique et fige les actions ordinaires de la checklist. Pour le rouvrir en écriture, cliquez sur **Réactiver le dossier**. Exportez le JSON après chaque archivage ou réactivation.
- Un brouillon de création reste disponible pendant la navigation dans l’onglet. Créez le dossier pour pouvoir l’exporter.

## Verser dans GLPI

Ouvrez **Synthèse GLPI**. Vérifiez l’identité, la référence du ticket, les opérations et les commentaires. **Copier le compte rendu** prépare le texte à coller dans le ticket. Le texte peut aussi être téléchargé en TXT. **Exporter HTML** produit un document autonome et **Imprimer** utilise la fonction d’impression du navigateur. Vérifiez les données affichées avant d’insérer ou de joindre un compte rendu dans GLPI.
