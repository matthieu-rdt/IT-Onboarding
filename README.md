# Onboarding IT 1.3.0

Onboarding IT aide l’équipe informatique à préparer l’arrivée de collaborateurs et à produire un compte rendu à verser manuellement dans GLPI. GLPI reste le référentiel des équipements, des utilisateurs et des interventions.

## Premier lancement

1. Extrayez l’archive dans un dossier de travail local. Conservez l’arborescence.
2. Ouvrez **index.html** dans un navigateur de bureau récent avec JavaScript activé.
3. Depuis **Ouvrir des dossiers**, choisissez **templates/dossier-exemple.json** pour découvrir une arrivée fictive. Pour votre première arrivée, utilisez **Nouvel utilisateur**.
4. Si vous avez préparé une configuration locale, chargez ses JSON via **Importer la configuration** avant la création.
5. Utilisez **Sauvegarder JSON** sur un dossier ou **Exporter tous les dossiers** dans la barre supérieure. Vérifiez le téléchargement, puis rangez le fichier à l’emplacement autorisé.

L’application s’ouvre directement avec le protocole local `file:`. Elle fonctionne sans installation, serveur, compte, dépendance de production ou accès Internet. Node.js sert uniquement à la maintenance et aux tests.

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
- Les dossiers et exports JSON/TXT/HTML contiennent des données personnelles et se téléchargent en clair. Vérifiez le dossier de téléchargement et évitez tout emplacement qui se synchronise sans autorisation.
- La configuration initiale fournit des profils et des associations fictifs. Configurez et validez les habilitations avec vos règles internes avant un usage opérationnel.
- Le navigateur choisit le dossier de téléchargement. Les répertoires fournis servent au classement. Un téléchargement lancé doit être vérifié avant de fermer l’onglet.
- Les navigateurs et politiques d’entreprise peuvent limiter le presse-papiers, les téléchargements multiples ou l’avertissement de fermeture. En cas de restriction du presse-papiers, le compte rendu est sélectionné pour copie manuelle.
- La V1 ne partage pas les dossiers entre techniciens et ne fusionne pas des versions concurrentes. L’import préserve les dossiers déjà ouverts et signale les identifiants en conflit.
- Aucun changement n’est exécuté dans AD, Microsoft 365 ou GLPI. Les boutons suivent l’avancement des opérations réalisées par le technicien.

Voir [le guide utilisateur](documentation/GUIDE-UTILISATEUR.md), [le guide de configuration](documentation/GUIDE-CONFIGURATION.md) et [le rapport de recette](tests/RAPPORT-TESTS.md).
