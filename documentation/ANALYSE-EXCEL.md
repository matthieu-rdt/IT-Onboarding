# Analyse du classeur de préparation du poste

Source fournie par le demandeur, `_Check_List_GPT.xlsx`. L'analyse repose sur les valeurs et intitulés extraits. Le classeur original reste intact. L'extraction textuelle permet de lire les quatre blocs ci-dessous. Elle ne permet pas de confirmer les feuilles masquées, les formules ou les règles de validation Excel.

| Bloc repéré | Colonnes et contenu | Lecture pour le projet |
|---|---|---|
| Statut | `État`. À faire, quatre variantes d'attente nommant chacune un service, En cours, Fait, Non et Autre ? | Les quatre attentes correspondent à « En attente », avec le service attendu en commentaire. « Fait » correspond à « Terminé ». Le sens de « Non » doit être confirmé avant une éventuelle reprise de données. |
| Logiciels | `Logiciels & pilotes`. 19 entrées nommées, puis « Autre ? ». | Référentiel indicatif de logiciels, fonctionnalités et périphériques. Les entrées détaillées se retrouvent dans le bloc de configuration de la fiche. |
| Service | `Qui`. Cadre, Comptabilité, Informatique, Qualité, Responsable, RH, Santé, Secrétariat, Utilisateur et Autre ? | Des intervenants ou périmètres possibles. Responsables, services et métiers ne sont pas définis comme des entités équivalentes. |
| Template | `Profil : Template`. Trois sections et colonnes Action, Quoi, Qui ou Périmètre, Statut et Commentaire(s). | Fiche générique avec 6 lignes de matériel, 21 lignes de configuration technique (dont 19 entrées de logiciels et une ligne logicielle sans nom) et 5 vérifications finales. |

## Observations

- **Matériel.** La fiche cite un ordinateur fixe ou portable, des écrans, un smartphone conditionnel, un téléphone fixe, un DECT et un casque. Le dock USB-C apparaît dans la section de vérification finale. Les regroupements proposés lors de la création d'un dossier sont des configurations de démonstration.
- **Logiciels et ressources.** Les périmètres renseignés pour les 19 entrées comprennent notamment Informatique, Comptabilité, Santé et Qualité. Les variations « RH » / « Ressources Humaines » et « Utilisateur » / « User » appellent une harmonisation. Les 19 entrées répétées entre référentiel et fiche représentent un recoupement entre une liste et son usage. Copieur et imprimante personnelle figurent aussi dans le volet logiciels.
- **Profils et établissements.** La seule valeur de profil visible est « Template ». Il manque une liste des profils métiers, leurs catégories et une matrice métier × établissement × tâche. Aucun établissement n'est défini. L'étiquette « Sec ETS » d'un statut d'attente ne suffit pas à identifier un site.
- **Habilitations et équipements.** Aucun identifiant de groupe, de partage, de liste de distribution, de boîte partagée, de serveur ou d'équipement attribué n'est établi. La mention d'un service ne vaut pas autorisation. Les cellules vides sont traitées comme des informations manquantes.
- **Autres ambiguïtés.** « Autre ? » apparaît dans plusieurs listes. La ligne logicielle sans nom est ignorée. La ligne d'export navigateur combine favoris et mots de passe. Seule la reprise de favoris est proposée dans le catalogue. Le produit ne stocke aucun mot de passe.

## Choix proposés pour la V1.0.0

- Réutiliser les 28 tâches du cahier des charges et compléter le catalogue par des opérations génériques inspirées de la fiche, notamment les mises à jour, les périphériques, la préparation logicielle et les tests.
- Proposer un socle de préparation et de vérification à titre de configuration initiale. Les profils proposés servent à tester la sélection. Les associations de droits restent à renseigner et à valider localement.
- Proposer des tâches unitaires pour les logiciels et périphériques afin de les sélectionner au cas par cas. Les libellés de produits ou d'infrastructure du classeur sont remplacés dans la configuration livrée par des catégories fonctionnelles.
- Représenter les équipements optionnels comme des associations de tâches et laisser les commentaires libres pour préciser le service attendu. Les décisions issues de ces propositions sont configurables dans les JSON.
