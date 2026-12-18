# Sécurité et confidentialité

## Stockage et accès

L’application fonctionne en mémoire dans l’onglet. Les dossiers exportés, comptes rendus texte/HTML et copies imprimées peuvent contenir des informations nominatives ou des références de ressources internes. Les fichiers exportés sont **en clair**. Rangez-les sur un support ou un dossier autorisé, avec restrictions d’accès, protection du poste et règles de sauvegarde adaptées. Vérifiez le répertoire de téléchargement et les synchronisations associées.

Renseignez seulement les données utiles à l’arrivée. Gardez les mots de passe, codes MFA, jetons et secrets dans leurs outils dédiés. Les champs libres ne peuvent pas reconnaître tous les secrets. Évitez les pièces jointes nominatives inutiles, les données de patients et le partage public de captures.

## Contrôles techniques

- Aucune API externe, télémétrie, ressource distante ou intégration système n’est appelée par l’application. La politique de sécurité du document interdit les connexions réseau programmatiques et n’autorise que les scripts et styles locaux nécessaires.
- Les fichiers JSON passent une validation structurelle et métier avec refus des clés inattendues et des constructions de contenu actif. Les textes sont affectés à des nœuds de texte ou à des valeurs de contrôle. Les exports HTML échappent les valeurs et portent une politique restrictive.
- Les ressources et références documentaires sont affichées comme texte. Les statuts ne déclenchent aucun changement de droits, dans AD, Microsoft 365, sur les ressources locales ou dans GLPI.
- Le code livré doit rester dans un emplacement maîtrisé. Une personne autorisée à remplacer les fichiers JavaScript peut changer le comportement de la page. Une configuration métier reste un fichier de données et s’importe par le sélecteur de fichiers.
- Le presse-papiers, l’historique de téléchargements, le cache d’impression, les extensions du navigateur et les logiciels de synchronisation sont gérés par le poste. Tenez compte de ces canaux lors du traitement de données professionnelles. Après transfert dans GLPI, appliquez la durée de conservation définie dans votre organisation.

## Exploitation

Le suivi local ne fournit ni authentification de technicien, ni journal opposable, ni verrouillage multi-utilisateur. Les horodatages dépendent de l’horloge du poste et l’historique est modifiable dans un fichier exporté. Les dossiers font partie du suivi de préparation. GLPI conserve la référence de l’intervention et son compte rendu.
