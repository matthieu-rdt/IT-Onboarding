/* Généré par tests/preparer-config.cjs à partir des fichiers JSON. */
globalThis.OnboardingDefaults = {
  "taches": {
    "kind": "taches",
    "schemaVersion": 1,
    "templateVersion": "1.0.0",
    "items": [
      {
        "id": "T001",
        "label": "Création du compte utilisateur",
        "description": "Vérifier la demande et les informations d’identité dans le circuit habituel.",
        "category": "Active Directory",
        "order": 10,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T002",
        "label": "Attribution de la licence M365",
        "description": "Vérifier la disponibilité de l’identité synchronisée avant l’attribution, si nécessaire.",
        "category": "Microsoft 365",
        "order": 20,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T003",
        "label": "Ajout aux listes de distribution",
        "description": "",
        "category": "Microsoft 365",
        "order": 30,
        "required": false,
        "dependencies": [
          "T002"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T004",
        "label": "Impression de la lettre",
        "description": "",
        "category": "Documentation",
        "order": 40,
        "required": true,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T005",
        "label": "Complétion de la fiche GED",
        "description": "",
        "category": "Documentation",
        "order": 50,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T006",
        "label": "Permissions sur les partages réseau",
        "description": "Vérifier les ressources et les droits explicitement approuvés.",
        "category": "Habilitations",
        "order": 60,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T007",
        "label": "Ajout aux groupes Active Directory",
        "description": "Vérifier le groupe cible et la demande d’habilitation avant l’opération.",
        "category": "Active Directory",
        "order": 70,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T008",
        "label": "Ajout aux groupes Microsoft 365",
        "description": "",
        "category": "Microsoft 365",
        "order": 80,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T009",
        "label": "Ajout aux boîtes aux lettres partagées",
        "description": "",
        "category": "Messagerie",
        "order": 90,
        "required": false,
        "dependencies": [
          "T002"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T010",
        "label": "Préparation du téléphone portable",
        "description": "",
        "category": "Téléphonie",
        "order": 100,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T011",
        "label": "Configuration de la signature mail",
        "description": "",
        "category": "Messagerie",
        "order": 110,
        "required": false,
        "dependencies": [
          "T002"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T012",
        "label": "Mise à jour du téléphone DECT",
        "description": "",
        "category": "Téléphonie",
        "order": 120,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T013",
        "label": "Préparation de l’ordinateur portable",
        "description": "",
        "category": "Matériel",
        "order": 130,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T014",
        "label": "Configuration du MFA",
        "description": "",
        "category": "Sécurité",
        "order": 140,
        "required": false,
        "dependencies": [
          "T002"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T015",
        "label": "Préparation de l’ordinateur fixe",
        "description": "",
        "category": "Matériel",
        "order": 150,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T016",
        "label": "Préparation du client léger RDS",
        "description": "",
        "category": "Matériel",
        "order": 160,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T017",
        "label": "Configuration des imprimantes",
        "description": "",
        "category": "Impression",
        "order": 170,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T018",
        "label": "Configuration des applications métier",
        "description": "",
        "category": "Applications",
        "order": 180,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T019",
        "label": "Attribution des accès RemoteApp",
        "description": "",
        "category": "Applications",
        "order": 190,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T020",
        "label": "Affectation des équipements",
        "description": "",
        "category": "GLPI",
        "order": 200,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T021",
        "label": "Mise à jour de l’annuaire téléphonique",
        "description": "",
        "category": "Téléphonie",
        "order": 210,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T022",
        "label": "Attribution des accès SharePoint",
        "description": "",
        "category": "Microsoft 365",
        "order": 220,
        "required": false,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T023",
        "label": "Vérification des habilitations",
        "description": "Comparer les habilitations effectives aux accès validés dans la demande.",
        "category": "Sécurité",
        "order": 230,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T024",
        "label": "Test d’ouverture de session",
        "description": "",
        "category": "Validation",
        "order": 240,
        "required": true,
        "dependencies": [
          "T001"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T025",
        "label": "Test de la messagerie",
        "description": "",
        "category": "Validation",
        "order": 250,
        "required": false,
        "dependencies": [
          "T002"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T026",
        "label": "Test des accès aux ressources",
        "description": "",
        "category": "Validation",
        "order": 260,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T027",
        "label": "Rédaction du compte rendu GLPI",
        "description": "",
        "category": "Documentation",
        "order": 270,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T028",
        "label": "Clôture de l’intervention",
        "description": "",
        "category": "Validation",
        "order": 280,
        "required": true,
        "dependencies": [
          "T027"
        ],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T029",
        "label": "Préparation des écrans externes",
        "description": "",
        "category": "Matériel",
        "order": 290,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T030",
        "label": "Configuration du téléphone fixe",
        "description": "",
        "category": "Téléphonie",
        "order": 300,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T031",
        "label": "Préparation du casque ou du micro",
        "description": "",
        "category": "Matériel",
        "order": 310,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T032",
        "label": "Installation du dock USB-C",
        "description": "",
        "category": "Matériel",
        "order": 320,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T033",
        "label": "Installation ou vérification des mises à jour",
        "description": "",
        "category": "Applications",
        "order": 330,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T034",
        "label": "Installation du logiciel RH",
        "description": "",
        "category": "Applications",
        "order": 340,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T035",
        "label": "Configuration du navigateur",
        "description": "",
        "category": "Applications",
        "order": 350,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T036",
        "label": "Reprise des favoris du navigateur",
        "description": "Appliquer la procédure interne de reprise des favoris.",
        "category": "Applications",
        "order": 360,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T037",
        "label": "Configuration du Bureau à distance",
        "description": "",
        "category": "Applications",
        "order": 370,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T038",
        "label": "Configuration de l’outil de capture d’écran",
        "description": "",
        "category": "Applications",
        "order": 380,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T039",
        "label": "Installation du logiciel de gestion comptable",
        "description": "",
        "category": "Applications",
        "order": 390,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T040",
        "label": "Installation de l’outil de gestion documentaire comptable",
        "description": "",
        "category": "Applications",
        "order": 400,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T041",
        "label": "Vérification de la protection du poste",
        "description": "",
        "category": "Sécurité",
        "order": 410,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T042",
        "label": "Installation du logiciel de suivi des soins",
        "description": "",
        "category": "Applications",
        "order": 420,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T043",
        "label": "Configuration du logiciel GED",
        "description": "",
        "category": "Applications",
        "order": 430,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T044",
        "label": "Vérification de l’outil de gestion de parc",
        "description": "",
        "category": "Applications",
        "order": 440,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T045",
        "label": "Installation de la suite bureautique",
        "description": "",
        "category": "Applications",
        "order": 450,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T046",
        "label": "Vérification de l’outil de prise en main",
        "description": "",
        "category": "Sécurité",
        "order": 460,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T047",
        "label": "Installation du second logiciel métier de santé",
        "description": "",
        "category": "Applications",
        "order": 470,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T048",
        "label": "Configuration du client VPN",
        "description": "",
        "category": "Sécurité",
        "order": 480,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T049",
        "label": "Configuration du lecteur PDF",
        "description": "",
        "category": "Applications",
        "order": 490,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T050",
        "label": "Configuration de la dictée vocale",
        "description": "",
        "category": "Applications",
        "order": 500,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T051",
        "label": "Configuration du copieur",
        "description": "",
        "category": "Impression",
        "order": 510,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T052",
        "label": "Configuration de l’imprimante personnelle",
        "description": "",
        "category": "Impression",
        "order": 520,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T053",
        "label": "Test du poste avec le collaborateur",
        "description": "Vérifier les périphériques, la connexion et les usages attendus avec le collaborateur.",
        "category": "Validation",
        "order": 530,
        "required": true,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T054",
        "label": "Vérification du chat et de la visioconférence",
        "description": "",
        "category": "Validation",
        "order": 540,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T055",
        "label": "Recueillir les besoins bureautiques auprès du service",
        "description": "Association d’exemple à valider localement.",
        "category": "Validation",
        "order": 550,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T056",
        "label": "Recueillir les besoins en logiciels de santé auprès du référent",
        "description": "Association d’exemple à valider localement.",
        "category": "Validation",
        "order": 560,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      },
      {
        "id": "T059",
        "label": "Recueillir les besoins matériels et applicatifs auprès du service",
        "description": "Association d’exemple à valider localement.",
        "category": "Validation",
        "order": 590,
        "required": false,
        "dependencies": [],
        "resources": [],
        "reference": "",
        "enabled": true
      }
    ],
    "common": [
      {
        "taskId": "T001"
      },
      {
        "taskId": "T004"
      },
      {
        "taskId": "T005"
      },
      {
        "taskId": "T020"
      },
      {
        "taskId": "T023"
      },
      {
        "taskId": "T024"
      },
      {
        "taskId": "T027"
      },
      {
        "taskId": "T028"
      },
      {
        "taskId": "T033"
      },
      {
        "taskId": "T041"
      },
      {
        "taskId": "T044"
      },
      {
        "taskId": "T053"
      }
    ]
  },
  "profils": {
    "kind": "profils",
    "schemaVersion": 1,
    "templateVersion": "1.0.0",
    "items": [
      {
        "id": "ex-compta",
        "label": "Comptabilité",
        "tasks": [
          {
            "taskId": "T055"
          }
        ],
        "category": "Administratif"
      },
      {
        "id": "ex-rh",
        "label": "Ressources humaines",
        "tasks": [
          {
            "taskId": "T055"
          }
        ],
        "category": "Administratif"
      },
      {
        "id": "ex-sec",
        "label": "Secrétariat",
        "tasks": [
          {
            "taskId": "T055"
          }
        ],
        "category": "Administratif"
      },
      {
        "id": "ex-dir",
        "label": "Direction",
        "tasks": [
          {
            "taskId": "T055"
          }
        ],
        "category": "Administratif"
      },
      {
        "id": "ex-admin",
        "label": "Personnel administratif",
        "tasks": [
          {
            "taskId": "T055"
          }
        ],
        "category": "Administratif"
      },
      {
        "id": "ex-inf",
        "label": "Infirmier",
        "tasks": [
          {
            "taskId": "T056"
          }
        ],
        "category": "Santé"
      },
      {
        "id": "ex-med",
        "label": "Médecin",
        "tasks": [
          {
            "taskId": "T056"
          }
        ],
        "category": "Santé"
      },
      {
        "id": "ex-ergo",
        "label": "Ergothérapeute",
        "tasks": [
          {
            "taskId": "T056"
          }
        ],
        "category": "Santé"
      },
      {
        "id": "ex-psycho",
        "label": "Psychomotricien",
        "tasks": [
          {
            "taskId": "T056"
          }
        ],
        "category": "Santé"
      },
      {
        "id": "ex-psychologue",
        "label": "Psychologue",
        "tasks": [
          {
            "taskId": "T056"
          }
        ],
        "category": "Santé"
      },
      {
        "id": "ex-educ",
        "label": "Personnel éducatif",
        "tasks": [
          {
            "taskId": "T059"
          }
        ],
        "category": "Autres"
      },
      {
        "id": "ex-tech",
        "label": "Personnel technique",
        "tasks": [
          {
            "taskId": "T059"
          }
        ],
        "category": "Autres"
      },
      {
        "id": "ex-it",
        "label": "Personnel informatique",
        "tasks": [
          {
            "taskId": "T059"
          }
        ],
        "category": "Autres"
      }
    ]
  },
  "equipements": {
    "kind": "equipements",
    "schemaVersion": 1,
    "templateVersion": "1.0.0",
    "items": [
      {
        "id": "portable",
        "label": "Ordinateur portable",
        "tasks": [
          {
            "taskId": "T013"
          }
        ]
      },
      {
        "id": "fixe",
        "label": "Ordinateur fixe",
        "tasks": [
          {
            "taskId": "T015"
          }
        ]
      },
      {
        "id": "leger",
        "label": "Client léger RDS",
        "tasks": [
          {
            "taskId": "T016"
          }
        ]
      },
      {
        "id": "ecran",
        "label": "Écran externe",
        "tasks": [
          {
            "taskId": "T029"
          }
        ]
      },
      {
        "id": "mobile",
        "label": "Téléphone portable",
        "tasks": [
          {
            "taskId": "T010"
          }
        ]
      },
      {
        "id": "tel-fixe",
        "label": "Téléphone fixe",
        "tasks": [
          {
            "taskId": "T030"
          }
        ]
      },
      {
        "id": "dect",
        "label": "Téléphone DECT",
        "tasks": [
          {
            "taskId": "T012"
          }
        ]
      },
      {
        "id": "casque",
        "label": "Casque ou micro",
        "tasks": [
          {
            "taskId": "T031"
          }
        ]
      },
      {
        "id": "dock",
        "label": "Dock USB-C",
        "tasks": [
          {
            "taskId": "T032"
          }
        ]
      },
      {
        "id": "imprimante",
        "label": "Imprimante personnelle",
        "tasks": [
          {
            "taskId": "T052"
          }
        ]
      }
    ]
  }
};
