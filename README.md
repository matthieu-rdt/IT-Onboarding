# IT Onboarding

IT Onboarding aide l’équipe informatique à préparer l’arrivée de collaborateurs et à produire un compte rendu à verser manuellement dans GLPI. GLPI reste le référentiel des équipements, des utilisateurs et des interventions.

## Premier lancement depuis GitHub

Vous avez seulement besoin d’un navigateur de bureau. L’application fonctionne hors ligne une fois téléchargée, sans installation ni compte supplémentaire.

1. Sur la page du dépôt GitHub, cliquez sur **Code → Download ZIP**. [Documentation GitHub](https://docs.github.com/fr/repositories/working-with-files/using-files/downloading-source-code-archives)
2. Sous Windows, faites un clic droit sur le ZIP et choisissez **Extraire tout…**. Gardez les fichiers et sous-dossiers ensemble.
3. Dans le dossier extrait, double-cliquez sur `index.html`. Si le fichier s’ouvre dans un éditeur, faites **Ouvrir avec** et choisissez votre navigateur.
4. Cliquez sur **Ouvrir des dossiers** et sélectionnez [le dossier fictif](templates/dossier-exemple.json) dans le dossier `templates`. Essayez le bouton **Fait** et ouvrez **Synthèse GLPI** pour voir le compte rendu.

## Créer et retrouver une checklist

1. Cliquez sur **Nouvel utilisateur**, renseignez le prénom et le nom, puis choisissez si besoin un profil métier et des équipements.
2. Vérifiez la **Prévisualisation**, puis cliquez sur **Créer l’utilisateur**. Utilisez **Fait** ou le menu de statut pour suivre les tâches.
3. Avant de fermer l’onglet, cliquez sur **Sauvegarder JSON** et vérifiez que le fichier est présent dans vos téléchargements. Pour reprendre votre travail, sélectionnez ce fichier via **Ouvrir des dossiers**. **Exporter tous les dossiers** permet de sauvegarder les dossiers ouverts en un seul fichier.
4. Dans **Synthèse GLPI**, cliquez sur **Copier le compte rendu** et collez-le dans votre ticket GLPI.

### Personnaliser un profil

Sélectionnez un profil dans **Nouvel utilisateur**, puis cliquez sur **Modifier les tâches du profil**. **Enregistrer le profil** actualise la prévisualisation. **Sauvegarder les profils (JSON)** télécharge `profils.json`. À la prochaine session, ouvrez ce fichier via **Importer la configuration** pour retrouver vos réglages.

## Organisation

| Emplacement | Contenu |
|---|---|
| `assets/` | Interface, styles et moteur |
| `config/` | Catalogue, profils, équipements et configuration initiale générée |
| `templates/` | Dossier fictif réimportable |
| `schemas/` | Contrats JSON publics de la version 1 |
| `dossiers/` et `exports/` | Emplacements suggérés, à adapter aux règles de stockage locales |
| `documentation/` | Analyse Excel, guides, architecture et sécurité |
| `tests/` | Jeux fictifs, scripts de recette et rapport des résultats |

## Sauvegarde et limites

- La session de travail est en mémoire. Chaque onglet est indépendant. Réimportez les dossiers et vos réglages JSON à chaque nouvelle session. Un dossier ouvert contient déjà l’instantané de ses tâches.
- Les dossiers et exports JSON/TXT/HTML contiennent des données personnelles et se téléchargent en clair. Rangez-les dans un emplacement de travail autorisé. Évitez de les déposer sur GitHub.
- La configuration initiale fournit des profils et des associations fictifs. Configurez et validez les habilitations avec vos règles internes avant un usage opérationnel.
- Le navigateur choisit le dossier de téléchargement. Les répertoires fournis servent au classement. Un téléchargement lancé doit être vérifié avant de fermer l’onglet.
- Les navigateurs et politiques d’entreprise peuvent limiter le presse-papiers, les téléchargements multiples ou l’avertissement de fermeture. En cas de restriction du presse-papiers, le compte rendu est sélectionné pour copie manuelle.
- La V1 ne partage pas les dossiers entre techniciens et ne fusionne pas des versions concurrentes. L’import préserve les dossiers déjà ouverts et signale les identifiants en conflit.
- Aucun changement n’est exécuté dans AD, Microsoft 365 ou GLPI. Les boutons suivent l’avancement des opérations réalisées par le technicien.

Voir [le guide utilisateur](documentation/GUIDE-UTILISATEUR.md), [le guide de configuration](documentation/GUIDE-CONFIGURATION.md) et [le rapport de recette](tests/RAPPORT-TESTS.md).
