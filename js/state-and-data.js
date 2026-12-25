/* ===== TEHA MODULE · js/state-and-data.js ===== 
 * Données, constantes, état global et utilitaires partagés.
 * Contenu : IMG_BABEL_BRIQUE_HD, IMG_BABEL_ENERGIE_HD, IMG_MAISONNETTE, IMG_PILOT_HEADSET, ALTITUDES_6, CAM_DISC_LIBRARIES, BABEL_PINS, GLOSSARY_INFO, appState, fmt, MODE_SHORT_LABELS, getCurrentNavSnapshot, pushNavSnapshot, restoreNavSnapshot, goBackPreviousStep, goHomeCockpit, buildBreadcrumbHtml, jumpToHistoryIndex, openFocusView, closeFocusView, cancelChoiceMode, handleMainKeyClick, handleRitualSelection, selectModeView, handleBottomPanelClick, selectBottomPanelView, setCockpitMode, showGlossary, B4_STATE, BIO_FLEUR_B64, BIO_WHEELS_B64, BIO_HORMONES, BIO_SEMAINIER, BIO_COMP_LEVELS, BIO_DAILY_GAINS.
 * Chargé AVANT tous les panneaux (les consts/let ne sont pas « hoistées »).
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    const IMG_BABEL_BRIQUE_HD = "images/teha_img_05.webp";
    const IMG_BABEL_ENERGIE_HD = "images/teha_img_06.webp";
    const IMG_MAISONNETTE = "images/cockpit_immobilier.webp";
    const IMG_PILOT_HEADSET = "images/teha_img_07.webp";

    const ALTITUDES_6 = [
      { code: "CLASSE F", level: 1, tier: "red", posture: "1. EFFONDREMENT", cylinderLabel: "PERTES", buildingType: "Bâtiment gouffre", picam: -500, dicam: -600, gicam: 0, vicam: 0, marginBottom: 0,
        diagnostic: "1. Effondrement (Classe F) : le pilote décide dans l'urgence sans visibilité. Pertes primaires dans les batteries, pertes secondaires maximales dans les CAM.",
        flowDetail: "PERTES : PICAM (-500 €/j) + DICAM (-600 €/j) · Exemple concret : devis signés sans audit, gel d'indexation (-6 400 €/an) et décote vénale (-28 000 €)." },
      { code: "CLASSE E", level: 2, tier: "red", posture: "2. DÉSENGAGEMENT", cylinderLabel: "PERTES", buildingType: "Bâtiment brasier", picam: -500, dicam: -600, gicam: 0, vicam: 0, marginBottom: 24,
        diagnostic: "2. Désengagement (Classe E) : pilotage réactif au coup par coup. Le pilote subit le jargon des intervenants au lieu de déléguer avec méthode.",
        flowDetail: "PERTES : PICAM (-500 €/j) + DICAM (-600 €/j) · Exemple concret : chaudière surdimensionnée (-5 400 €/an) et taux bancaire majoré (-18 500 €)." },
      { code: "CLASSE D", level: 3, tier: "red", posture: "3. INSTABILITÉ", cylinderLabel: "PERTES", buildingType: "Bâtiment mirage", picam: -500, dicam: -600, gicam: 0, vicam: 0, marginBottom: 48,
        diagnostic: "3. Instabilité (Classe D) : illusion d'équilibre. Des travaux isolés sont faits mais des angles morts critiques restent ouverts.",
        flowDetail: "PERTES : PICAM (-500 €/j) + DICAM (-600 €/j) · Exemple concret : primes régionales perdues (-12 500 €) et dérives de régulation (-8 400 €/an)." },
      { code: "CLASSE C", level: 4, tier: "green", posture: "4. STABILITÉ", cylinderLabel: "GAINS", buildingType: "Bâtiment parasite", picam: 0, dicam: -600, gicam: 500, vicam: 0, marginBottom: 74,
        diagnostic: "4. Stabilité (Classe C) : franchissement du seuil vert. Les pertes immédiates (PICAM) s'arrêtent et les premiers gains (GICAM) financent l'actif.",
        flowDetail: "GAINS : GICAM (+500 €/j) · Exemple concret : récupération de l'indexation locative (+6 400 €/an) et baisse immédiate des charges." },
      { code: "CLASSE B", level: 5, tier: "green", posture: "5. CAP", cylinderLabel: "GAINS", buildingType: "Bâtiment système", picam: 0, dicam: -600, gicam: 500, vicam: 0, marginBottom: 100,
        diagnostic: "5. Cap (Classe B) : trajectoire claire et délégation maîtrisée aux experts. Le pilote voit les dangers à l'avance et valorise même un bien mal positionné.",
        flowDetail: "GAINS : GICAM (+500 €/j) · Exemple concret : financement bancaire à taux vert (+18 500 €) et hausse de la valeur de capitalisation." },
      { code: "CLASSE A", level: 6, tier: "gold", posture: "6. CONQUÊTE", cylinderLabel: "VICTOIRES", buildingType: "Bâtiment trophée", picam: 0, dicam: 0, gicam: 500, vicam: 600, marginBottom: 126,
        diagnostic: "6. Conquête (Classe A · Bâtiment Trophée) : zéro angle mort (PICAM = 0, DICAM = 0). Votre bâtiment cesse d'être un coût et devient un Trophée Patrimonial.",
        flowDetail: "VICTOIRES : GICAM (+500 €/j) + VICAM (+600 €/j) · Autofinancement intégral des travaux, prime verte maximale et plein pouvoir décisionnel." }
    ];

    const CAM_DISC_LIBRARIES = {
      teha: {
        coreTitle: "CAM TEHA™",
        rings: [
          { index: 1, classCode: "N1", shortName: "Rouge Sang N1",  rOuter: 152.3, colorStart: "#5c030a", colorMid: "#420207", colorEnd: "#290104", nodeColor: "#8c0812", glowColor: "#d91626" },
          { index: 2, classCode: "N2", shortName: "Rouge Sang N2",  rOuter: 192.6, colorStart: "#8a0710", colorMid: "#66040b", colorEnd: "#420207", nodeColor: "#b50c18", glowColor: "#f43f5e" },
          { index: 3, classCode: "N3", shortName: "Rouge Sang N3",  rOuter: 233.0, colorStart: "#ad0c18", colorMid: "#820710", colorEnd: "#570309", nodeColor: "#d91624", glowColor: "#fb7185" },
          { index: 4, classCode: "N4", shortName: "Vert Plante N4", rOuter: 273.3, colorStart: "#09522c", colorMid: "#04331a", colorEnd: "#021f10", nodeColor: "#0d733e", glowColor: "#10b981" },
          { index: 5, classCode: "N5", shortName: "Vert Plante N5", rOuter: 313.6, colorStart: "#137a43", colorMid: "#09522c", colorEnd: "#04331a", nodeColor: "#189452", glowColor: "#34d399" },
          { index: 6, classCode: "N6", shortName: "Plaque Or 24K",  rOuter: 354.0, metallicType: "gold", colorMid: "#c99626", nodeColor: "#d4a12a", glowColor: "#ffe680" }
        ]
      },
      flandre: {
        coreTitle: "PEB FLANDRE",
        rings: [
          { index: 1, classCode: "F",  shortName: "Classe F",  rOuter: 146.5, colorStart: "#b91c1c", colorMid: "#991b1b", colorEnd: "#7f1d1d", nodeColor: "#b91c1c", glowColor: "#ef4444" },
          { index: 2, classCode: "E",  shortName: "Classe E",  rOuter: 181.1, colorStart: "#e30613", colorMid: "#c80510", colorEnd: "#9e040c", nodeColor: "#e30613", glowColor: "#f87171" },
          { index: 3, classCode: "D",  shortName: "Classe D",  rOuter: 215.7, colorStart: "#f39200", colorMid: "#d97706", colorEnd: "#b45309", nodeColor: "#f39200", glowColor: "#fbbf24" },
          { index: 4, classCode: "C",  shortName: "Classe C",  rOuter: 250.3, colorStart: "#ffed00", colorMid: "#eab308", colorEnd: "#ca8a04", nodeColor: "#eab308", glowColor: "#fef08a" },
          { index: 5, classCode: "B",  shortName: "Classe B",  rOuter: 284.9, colorStart: "#c8d300", colorMid: "#a3b800", colorEnd: "#7c8c00", nodeColor: "#a3b800", glowColor: "#d9f99d" },
          { index: 6, classCode: "A",  shortName: "Classe A",  rOuter: 319.4, colorStart: "#52ae32", colorMid: "#3f8f24", colorEnd: "#2e6e19", nodeColor: "#52ae32", glowColor: "#86efac" },
          { index: 7, classCode: "A+", shortName: "Classe A+", rOuter: 354.0, colorStart: "#009640", colorMid: "#007a33", colorEnd: "#005c26", nodeColor: "#009640", glowColor: "#34d399" }
        ]
      },
      bruxelles: {
        coreTitle: "PEB BRUXELLES",
        rings: [
          { index: 1, classCode: "G", shortName: "Classe G", rOuter: 146.5, colorStart: "#b91c1c", colorMid: "#991b1b", colorEnd: "#7f1d1d", nodeColor: "#b91c1c", glowColor: "#ef4444" },
          { index: 2, classCode: "F", shortName: "Classe F", rOuter: 181.1, colorStart: "#e30613", colorMid: "#c80510", colorEnd: "#9e040c", nodeColor: "#e30613", glowColor: "#f87171" },
          { index: 3, classCode: "E", shortName: "Classe E", rOuter: 215.7, colorStart: "#f39200", colorMid: "#d97706", colorEnd: "#b45309", nodeColor: "#f39200", glowColor: "#fbbf24" },
          { index: 4, classCode: "D", shortName: "Classe D", rOuter: 250.3, colorStart: "#fbbf24", colorMid: "#eab308", colorEnd: "#ca8a04", nodeColor: "#eab308", glowColor: "#fef08a" },
          { index: 5, classCode: "C", shortName: "Classe C", rOuter: 284.9, colorStart: "#c8d300", colorMid: "#a3b800", colorEnd: "#7c8c00", nodeColor: "#a3b800", glowColor: "#d9f99d" },
          { index: 6, classCode: "B", shortName: "Classe B", rOuter: 319.4, colorStart: "#52ae32", colorMid: "#3f8f24", colorEnd: "#2e6e19", nodeColor: "#52ae32", glowColor: "#86efac" },
          { index: 7, classCode: "A", shortName: "Classe A", rOuter: 354.0, colorStart: "#009640", colorMid: "#007a33", colorEnd: "#005c26", nodeColor: "#009640", glowColor: "#34d399" }
        ]
      },
      wallonie: {
        coreTitle: "PEB WALLONIE",
        rings: [
          { index: 1, classCode: "G",   shortName: "Classe G",   rOuter: 138.8, colorStart: "#991b1b", colorMid: "#7f1d1d", colorEnd: "#631313", nodeColor: "#991b1b", glowColor: "#ef4444" },
          { index: 2, classCode: "F",   shortName: "Classe F",   rOuter: 165.7, colorStart: "#e30613", colorMid: "#c80510", colorEnd: "#9e040c", nodeColor: "#e30613", glowColor: "#f87171" },
          { index: 3, classCode: "E",   shortName: "Classe E",   rOuter: 192.6, colorStart: "#ea580c", colorMid: "#c2410c", colorEnd: "#9a3412", nodeColor: "#ea580c", glowColor: "#fb923c" },
          { index: 4, classCode: "D",   shortName: "Classe D",   rOuter: 219.5, colorStart: "#f59e0b", colorMid: "#d97706", colorEnd: "#b45309", nodeColor: "#f59e0b", glowColor: "#fbbf24" },
          { index: 5, classCode: "C",   shortName: "Classe C",   rOuter: 246.4, colorStart: "#ffed00", colorMid: "#eab308", colorEnd: "#ca8a04", nodeColor: "#eab308", glowColor: "#fef08a" },
          { index: 6, classCode: "B",   shortName: "Classe B",   rOuter: 273.3, colorStart: "#c8d300", colorMid: "#a3b800", colorEnd: "#7c8c00", nodeColor: "#a3b800", glowColor: "#d9f99d" },
          { index: 7, classCode: "A",   shortName: "Classe A",   rOuter: 300.2, colorStart: "#52ae32", colorMid: "#3f8f24", colorEnd: "#2e6e19", nodeColor: "#52ae32", glowColor: "#86efac" },
          { index: 8, classCode: "A+",  shortName: "Classe A+",  rOuter: 327.1, colorStart: "#009640", colorMid: "#007a33", colorEnd: "#005c26", nodeColor: "#009640", glowColor: "#34d399" },
          { index: 9, classCode: "A++", shortName: "Classe A++", rOuter: 354.0, colorStart: "#006837", colorMid: "#00522b", colorEnd: "#003d20", nodeColor: "#006837", glowColor: "#10b981" }
        ]
      }
    };

    const BABEL_PINS = {
      brique: [
        { tier: 1, role: "Notaire", dayLoss: 33, yearLoss: 12000, formula: "Quotités & servitudes non auditées avant compromis = blocage d'acte / décote de cession", jargons: ["Servitudes", "Quotités de copropriété", "Acte authentique de division"], change2026: "Obligation de remise du passeport bâtiment & annexe PEB certifiée avant compromis.", loss: "Litige de quotités & blocage revente (-12 000 €)" },
        { tier: 1, role: "Courtier", dayLoss: 51, yearLoss: 18500, formula: "Écart de +0,65 % sur 450 000 € sur 15 ans faute de trajectoire PEB bancable", jargons: ["Taux fixe / variable", "Ratio LTV", "Covenant bancaire"], change2026: "Grilles de taux bonifiés réservées aux immeubles atteignant au moins la Classe C/B.", loss: "Surcoût de marge bancaire sur 15 ans (-18 500 €)" },
        { tier: 2, role: "Assureur", dayLoss: 66, yearLoss: 24000, formula: "Règle proportionnelle de capitaux & franchise majorée sur bâti non conforme", jargons: ["Valeur à neuf", "RC objective", "Abandon de recours"], change2026: "Surprimes et franchises majorées sur les bâtiments énergivores F/G non rénovés.", loss: "Règle proportionnelle en cas de sinistre (-24 000 €)" },
        { tier: 2, role: "Banquier", dayLoss: 41, yearLoss: 15000, formula: "Réduction de levier LTV (-15 %) imposant un apport immobilisé non rémunéré", jargons: ["DSCR", "Hypothèque 1er rang", "Levier crédit"], change2026: "Scoring ESG obligatoire : capacité d'emprunt réduite si les angles morts PEB ne sont pas chiffrés.", loss: "Refus de financement travaux verts (-15 000 €)" },
        { tier: 3, role: "Juriste / Avocat", dayLoss: 18, yearLoss: 6400, formula: "Gel légal d'indexation santé sur loyer annuel de 80 000 € (score PEB E/F/G)", jargons: ["Bail commercial triennal", "Indexation santé", "Préavis"], change2026: "Plafonnement légal de l'indexation des loyers selon le score PEB régional.", loss: "Gel d'indexation loyer lié au score PEB (-6 400 €/an)" },
        { tier: 3, role: "Financier", dayLoss: 39, yearLoss: 14200, formula: "CAPEX travaux sans gains GICAM/VICAM = chute du TRI net de -2,4 points", jargons: ["TRI net après impôt", "Cash-on-cash", "Amortissement CAPEX"], change2026: "Intégration du coût carbone et de l'obsolescence verte dans le calcul de valorisation.", loss: "Erreur d'allocation CAPEX (-14 200 €)" },
        { tier: 4, role: "Administration", dayLoss: 60, yearLoss: 22000, formula: "8 mois de vacance locative forcée pour régularisation d'affectation urbanistique", jargons: ["Permis d'urbanisme", "Affectation", "Conformité"], change2026: "Délais d'instruction allongés et exigences acoustiques/isolantes renforcées.", loss: "Infraction urbanistique & blocage locatif (-22 000 €)" },
        { tier: 4, role: "Fiscaliste", dayLoss: 24, yearLoss: 8900, formula: "Absence d'amortissement accéléré & abattements verts non activés", jargons: ["Précompte immobilier", "Droits d'enregistrement", "Société"], change2026: "Révision des abattements fiscaux et incitants régionaux liés à la performance énergétique.", loss: "Sur-imposition des revenus locatifs (-8 900 €/an)" },
        { tier: 5, role: "Analyste du Marché", dayLoss: 21, yearLoss: 7500, formula: "Loyer facial sous-coté de 12 % face aux actifs rénovés du même quartier", jargons: ["Cap rate prime", "Vacance structurelle", "Loyer facial"], change2026: "Polarisation brutale du marché : prime de valeur verte (+14 %) vs décote brune (-19 %).", loss: "Sous-évaluation du loyer de marché (-7 500 €/an)" },
        { tier: 5, role: "Gestionnaire du patrimoine", dayLoss: 96, yearLoss: 35000, formula: "Droits de transmission & décote d'illiquidité sur passoire thermique non arbitrée", jargons: ["Démembrement", "Transmission", "Arbitrage d'actifs"], change2026: "Arbitrage nécessaire entre actifs passoires coûteux et Bâtiments Trophées autofinancés.", loss: "Érosion successorale non anticipée (-35 000 €)" },
        { tier: 6, role: "Gestionnaire Locatif", dayLoss: 13, yearLoss: 4800, formula: "Charges communes et décomptes d'énergie non refacturés par imprécision du bail", jargons: ["Charges récupérables", "État des lieux", "Recouvrement"], change2026: "Transparence obligatoire des décomptes individuels d'énergie et répartition des charges.", loss: "Charges communes non refacturées (-4 800 €/an)" },
        { tier: 6, role: "Expert Bâtiment", dayLoss: 52, yearLoss: 19000, formula: "Ponts thermiques & infiltrations en toiture non traités avant ravalement", jargons: ["Pathologie structurelle", "Étanchéité toiture", "Réception provisoire"], change2026: "Détection systématique des ponts thermiques et défauts d'étanchéité à l'air.", loss: "Infiltrations & dégradation gros œuvre (-19 000 €)" },
        { tier: 7, role: "Agent Immobilier", dayLoss: 25, yearLoss: 9200, formula: "4,5 mois de vacance commerciale liés à l'affichage d'un score PEB pénalisant", jargons: ["Mandat exclusif", "Commercialisation", "Valeur vénale"], change2026: "Affichage obligatoire du score PEB et des coûts énergétiques dès la mise en vitrine.", loss: "Vacance locative prolongée (-9 200 €)" },
        { tier: 7, role: "Expert Immobilier", dayLoss: 77, yearLoss: 28000, formula: "Décote verte de -14 % appliquée en capitalisation sur un bien classé F/E", jargons: ["Capitalisation", "Comparaison", "Valeur verte"], change2026: "Intégration des flux VICAM et de la trajectoire Classe A dans l'expertise vénale.", loss: "Décote verte à la revente (-28 000 €)" }
      ],
      energie: [
        { tier: 1, role: "Ingénieur", dayLoss: 15, yearLoss: 5400, formula: "Chaudière surdimensionnée (+40 %) = courts-cycles & perte de rendement saisonnier", jargons: ["Dimensionnement", "Point de consigne", "Rendement saisonnier"], change2026: "Passage obligatoire au calcul dynamique horaire et basse température.", loss: "Chaudière surdimensionnée & courts-cycles (-5 400 €/an)" },
        { tier: 1, role: "Régulateur", dayLoss: 12, yearLoss: 4200, formula: "Exposition pleine au tarif réseau sans effacement ni autoconsommation pilotée", jargons: ["Certificats verts", "Tarif prosumer", "Tarif dynamique"], change2026: "Fin des compteurs qui tournent à l'envers et généralisation de la tarification quart-horaire.", loss: "Perte de certificats verts & surcoût réseau (-4 200 €/an)" },
        { tier: 2, role: "Fabricant", dayLoss: 11, yearLoss: 3900, formula: "Loi d'eau mal réglée : chute du COP réel de 3,8 à 2,1 en mi-saison", jargons: ["kWc / kilowatt-crête", "Dégradation annuelle", "COP / EER"], change2026: "Nouveaux fluides frigorigènes (R290), pompes à chaleur hybrides et batteries LFP pilotables.", loss: "Chute du COP saisonnier réel (-3 900 €/an)" },
        { tier: 2, role: "Administration Énergie", dayLoss: 19, yearLoss: 6800, formula: "Défaut de preuve documentaire PEB = déclassement automatique d'un cran", jargons: ["Certificat PEB", "Ventilation type C / D", "Ecodesign / ErP"], change2026: "Durcissement des jalons PEB obligatoires (trajectoire Classe A) et contrôles accrus.", loss: "Pénalité classe PEB & blocage indexation (-6 800 €/an)" },
        { tier: 3, role: "Installateur", dayLoss: 13, yearLoss: 4600, formula: "Déséquilibre de phases & raccordement sous-dimensionné bridant la puissance", jargons: ["Puissance de raccordement", "Équilibrage des phases", "Surcharge"], change2026: "Certification obligatoire des installateurs PAC/PV et paramétrage des courbes de chauffe.", loss: "Déclenchements & usure prématurée (-4 600 €)" },
        { tier: 3, role: "Gestionnaire de Réseau", dayLoss: 9, yearLoss: 3100, formula: "Décrochage onduleur solaire aux heures de pointe par tension réseau élevée", jargons: ["Raccordement monophasé", "Raccordement triphasé", "Compteur intelligent"], change2026: "Déploiement massif des compteurs communicants et limites d'injection sur le réseau.", loss: "Bridage injection solaire (-3 100 €/an)" },
        { tier: 4, role: "Maintenance", dayLoss: 20, yearLoss: 7200, formula: "Boues hydrauliques & absence de maintenance préventive = +18 % de consommation", jargons: ["Maintenance curative", "Maintenance corrective", "Maintenance préventive"], change2026: "Télémaintenance prédictive et désembouage/équilibrage hydraulique exigés.", loss: "Pannes critiques en pleine saison de chauffe (-7 200 €)" },
        { tier: 4, role: "Agrégateur d'Effacement", dayLoss: 10, yearLoss: 3500, formula: "Capacité de stockage thermique & batterie non monétisée sur le marché d'équilibrage", jargons: ["Effacement", "Pilotage des charges", "Pilotage de la flexibilité"], change2026: "Ouverture de la valorisation de flexibilité aux bâtiments tertiaires et résidentiels.", loss: "Revenus de flexibilité non captés (-3 500 €/an)" },
        { tier: 5, role: "Juriste Énergie", dayLoss: 44, yearLoss: 16000, formula: "Clause de performance absente au marché travaux = malfaçon à charge du propriétaire", jargons: ["Garantie décennale", "Vices cachés", "Malfaçons"], change2026: "Nouveaux contrats de performance énergétique (CPE) et responsabilités de résultats.", loss: "Absence de recours sur défaut d'isolation (-16 000 €)" },
        { tier: 5, role: "Fournisseur d'Énergie", dayLoss: 16, yearLoss: 5800, formula: "Achat d'électricité aux heures de pointe (17h–20h) sans décalage des charges", jargons: ["Contrat à prix fixe", "Contrat à prix variable", "Contrat dynamique"], change2026: "Offres indexées au pas horaire Spot : sans pilotage, la facture explose en pointe.", loss: "Tarif kWh non optimisé sur courbe de charge (-5 800 €/an)" },
        { tier: 6, role: "Assureur Énergie", dayLoss: 38, yearLoss: 14000, formula: "Absence de certificat de conformité RGIE post-travaux = déchéance de garantie", jargons: ["Exclusion de garantie", "Déchéance de garantie", "Aggravation du risque"], change2026: "Exigences de conformité électrique stricte pour couvrir panneaux PV et bornes IRVE.", loss: "Sinistre technique non couvert (-14 000 €)" },
        { tier: 6, role: "Chasseur des Primes", dayLoss: 34, yearLoss: 12500, formula: "Dossier introduit hors délai ou devis non conforme aux critères techniques PEB", jargons: ["Éligibilité", "Cumulabilité", "Taux d'intervention"], change2026: "Réforme fréquente des plafonds de revenus, audits préalables et délais d'introduction.", loss: "Primes Renolution / Classe A perdues (-12 500 €)" },
        { tier: 7, role: "Organisme de Contrôle", dayLoss: 18, yearLoss: 6500, formula: "Non-conformité gaz / différentiel entraînant la mise sous scellés de la chaufferie", jargons: ["Tirage insuffisant", "Défaut d'étanchéité gaz", "Absence dispositif différentiel"], change2026: "Nouvelles normes RGIE et contrôles périodiques PEB chauffage/climatisation.", loss: "Mise à l'arrêt réglementaire de l'installation (-6 500 €)" },
        { tier: 7, role: "Consultant Énergie", dayLoss: 23, yearLoss: 8400, formula: "Absence de sous-comptage par usage = 25 % de dérives invisibles non corrigées", jargons: ["Plan de comptage", "Autoconsommation", "Bâtiment à énergie positive"], change2026: "Pilotage croisé Brique-Énergie pour transformer chaque kWh économisé en VICAM.", loss: "Angles morts énergétiques non mesurés (-8 400 €/an)" }
      ]
    };

    const GLOSSARY_INFO = {
      teha_concept: {
        title: "TEHA™ · L'Intelligence Patrimoniale & Énergétique",
        body: "TEHA™ est une ingénierie immobilière propriétaire qui réunit pour la première fois deux mondes qui s'ignoraient : la performance énergétique (PEB, kWh, systèmes techniques) et la rentabilité patrimoniale chiffrée (€/an, €/jour, valorisation d'actif). Là où le marché impose des travaux coûteux en jargon technique, TEHA™ mesure l'écart réel par rapport à la Classe A, révèle les pertes cachées des angles morts (les CAM) et transforme chaque perte énergétique ou structurelle en levier d'autofinancement et en Bâtiment Trophée."
      },
      cockpit_concept: {
        title: "Le Cockpit Immobilier · Pilotez votre Patrimoine",
        body: "Conçu comme le poste de pilotage d'un avion de ligne, le Cockpit Immobilier remplace les rapports PDF complexes et les tableurs illisibles par des instruments visuels instantanés. En un seul coup d'œil — le temps d'un café — le propriétaire ou l'investisseur visualise l'état exact de son immeuble, croise la Brique et l'Énergie grâce aux Quadrants Miroirs, détecte ses pertes quotidiennes en euros et simule ses trajectoires vers la Classe A et le statut de Bâtiment Trophée."
      },
      objectif_saison: {
        title: "L'Objectif de la Saison Patrimoniale",
        body: "Cet encart fixe votre point de départ et votre cap financier annuel et quotidien (80 000 €/an, soit 219 €/jour de coûts totaux actuels du bâtiment). Toute la Saison Patrimoniale consiste à partir de cet objectif chiffré pour réduire progressivement ces charges et transformer votre actif en Bâtiment Trophée autofinancé."
      },
      tableau_saison: {
        title: "À quoi sert le Tableau de la Saison Patrimoniale ?",
        body: "Ce tableau met en regard trois indicateurs clés : (1) le montant des pertes invisibles démasquées chaque jour dans vos angles morts (supérieur au coût quotidien du bâtiment), (2) l'investissement quotidien du Cockpit TEHA™ (13,70 €/jour, amorti dès la première bonne décision), et (3) le potentiel annuel de pertes transformées en valeur patrimoniale nette."
      },
      trophy_building: { title: "Qu'est-ce qu'un Bâtiment Trophée ?", body: "Un Bâtiment Trophée est bien plus qu'un bel actif : c'est un objectif exigeant qui impose de vivre des journées à faibles pertes. À l'image d'un champion qui travaille chaque jour pour cultiver la meilleure version de lui-même, le propriétaire et l'investisseur s'appuient sur une double boussole : d'un côté, le chiffrage précis des pertes à aller chercher ; de l'autre, les standards de performance de la Classe A qui guident leurs décisions quotidiennes." },
      brique_model: { title: "Modélisation TEHA · Les 5 Enveloppes & le Cap Classe A", body: "La Modélisation TEHA structure l'immeuble en 5 enveloppes annuelles (Prêt hypothécaire, Charges, Travaux brique, Travaux énergie / PEB, Expansion) pour chiffrer les pertes réelles à éliminer et aligner la gestion quotidienne sur les standards de performance de la Classe A." },
      cam_model: { title: "Déclic PEB · Les Pertes des Angles Morts", body: "Toutes ces pertes quotidiennes invisibles (Brique, Énergie, PEB, Lead, Home) — qui s'accumulent même dans ce qui semble fonctionner — deviennent Déclic PEB dès qu'on les chiffre par rapport à la Classe A et qu'on les transforme en levier d'autofinancement patrimonial." },
      env_5: { title: "Enveloppe 5 · Expansion (36 000 €/an)", body: "Budget consacré au développement patrimonial, aux améliorations structurelles à forte valeur ajoutée et à l'extension de capacité du bâtiment." },
      env_4: { title: "Enveloppe 4 · Travaux Énergie / PEB (14 000 €/an)", body: "Investissements annuels dédiés à l'isolation thermique, la ventilation, la production de chaleur et la montée en classe PEB." },
      env_3: { title: "Enveloppe 3 · Travaux Brique (15 000 €/an)", body: "Enveloppe annuelle dédiée au gros œuvre, à la toiture, aux façades et à la pérennité structurelle du bâti." },
      env_2: { title: "Enveloppe 2 · Charges (10 000 €/an)", body: "Consommations d'énergie courantes (électricité, gaz/mazout, eau), entretiens techniques et charges de fonctionnement du bâtiment." },
      env_1: { title: "Enveloppe 1 · Prêt Hypothécaire (5 000 €/an)", body: "Charge annuelle de remboursement du financement immobilier liée à l'acquisition ou au refinancement de l'immeuble." },
      cam_brique: { title: "CAM BRIQUE (Structure & Valorisation)", body: "Évalue les pertes d'écart sur l'enveloppe, la toiture, le phasage des chantiers et la valeur vénale du bâti." },
      cam_energie: { title: "CAM ÉNERGIE (Flux & Régulation)", body: "Mesure les déperditions invisibles sur le chauffage, la ventilation, les pompes, les compteurs et le pilotage horaire." },
      cam_peb: { title: "CAM PEB (Trajectoire Régionale Classe A)", body: "Calcule l'impact financier de la classe PEB (Flandre, Bruxelles, Wallonie) sur l'indexation des loyers, les primes et la valeur verte." },
      cam_lead: { title: "CAM LEAD (Leadership & Arbitrage)", body: "Mesure le coût des décisions tardives, du manque de clarté des données et des erreurs d'arbitrage du dirigeant." },
      cam_home: { title: "CAM RELATION (Qualité de Vie, Usages & Coordination)", body: "Chiffre les pertes liées à la qualité d'usage du bâtiment, au confort des occupants et au manque d'alignement avec les acteurs du projet." },
      vicam: { title: "La Saison Patrimoniale · Du coût du bâtiment au Bâtiment Trophée", body: "1. Vous commencez la saison en modélisant le coût annuel et journalier de votre bâtiment (par défaut 80 000 €/an dans l'exemple de Tom, ou votre propre montant dès que vous le calculez) : ce coût devient l'objectif de votre Saison Patrimoniale. 2. Grâce à Déclic PEB et aux CAM, vous démasquez vos pertes invisibles par jour et les comparez aux 13,70 €/jour du Cockpit. 3. En traversant les Tours de Babel avec les experts, vous transformez vos pertes en valeur patrimoniale et suivez votre rétribution palier par palier (VICAM 25 %, 50 %, 75 %, 100 % Bâtiment Trophée)." }
    };

    let appState = {
      cockpitMode: "trophy",
      cockpitView: "ui",
      hasSplitKey: false,
      pendingChoiceMode: null,
      navHistory: [],
      modalReturnSnapshot: null,
      focusView: null,
      selectedCamId: "energie",
      camFocusActive: false,
      pebRegion: "bruxelles",
      energieSub: "installation",
      selectedTcvIdx: 0,
      selectedAltitudeIdx: 1,
      selectedPatrimoineRow: 0,
      selectedPatrimoineCol: 5,
      selectedPiloteRow: 0,
      selectedPiloteCol: 5,
      isAdminMode: true,
      quadrantDrawerOpen: true,
      vicamStage: 50,
      customBuildingCostYear: null,
      mepLevels: { sens: 4, vision: 5, serenite: 3, lucidite: 4, cohesion: 2, vitalite: 6 },
      bioTab: "home",
      bioStep: 1,
      bioDayIdx: 0,
      bioHormoneIdx: 2,
      bioCamId: "energie",
      bioCompStage: 3,
      bioGainsChecked: [0, 1, 2],
      bioHourRate: 120,
      bioVicamSavedPerDay: 340,
      bioVicamDays: 30,
      bioLossPebClass: "F",
      bioLossSurface: 250,
      bioLossDailyCustom: 260,
      bioReflRecoveryPct: 55,
      bioReflWorksBudget: 80000,
      bioReflTargetClass: "A",
      bioPromiseAccepted: false,
      bioPromiseNote: "",
      stripeUrl: "",
      babelZoom: "both",
      babelPanelTab: "jargon",
      selectedBabelActor: { tower: "Tour de Babel de l'Énergie", towerKey: "energie", ...BABEL_PINS.energie[2] },
      selectedJargonTerm: "COP / EER",
      pageVideos: { trophy: "", quadrants: "", cams: "", babel: "", genesis: "", deja_prouve: "", batteries: "", genesis_story: "", calc_angles: "", panneau_8: "", panneau_9: "", studio_welcome: "" },
      studioCapsules: {},
      pipExpanded: false,
      cams: {
        brique: {
          id: "brique", infoKey: "cam_brique", initial: "B", rest: "RIQUE", displayTitle: "TCV BRIQUE", navLabel: "TCV BRIQUE", entityMode: "building",
          subtitle: "attractivité, design de vie, usage & positionnement de prix", minDay: 45, maxDay: 95, cls: "F", altIdx: 0,
          tcvs: [
            "ATTRACTIVITÉ SENSORIELLE",
            "DESIGN DE VIE",
            "SITUATION GÉOGRAPHIQUE",
            "QUALITÉ D'USAGE",
            "POTENTIEL DE TRANSFORMATION",
            "FLEXIBILITÉ D'AMÉNAGEMENT",
            "POSITIONNEMENT DE PRIX"
          ],
          tcvSubs: [
            "Lumière, volumes, matières et première impression visuelle",
            "Circulation intérieure, confort quotidien et art de vivre",
            "Emplacement, mobilité, services et attractivité du quartier",
            "Ergonomie des espaces, acoustique et fonctionnalité réelle",
            "Marge d'évolution du bâti, extension et valorisation future",
            "Modularité des pièces face aux besoins changeants",
            "Cohérence valeur/marché, liquidité et prime patrimoniale"
          ]
        },
        energie: {
          id: "energie", infoKey: "cam_energie", initial: "É", rest: "NERGIE", displayTitle: "TCV ÉNERGIE - TECHNIQUE", navLabel: "TCV ÉNERGIE - TECHNIQUE", entityMode: "building",
          subtitle: "enveloppe, chauffage, clim, ECS, éclairage, ventilation & auxiliaires", minDay: 38, maxDay: 84, cls: "E", altIdx: 1,
          tcvs: [
            "ENVELOPPE BÂTIMENT",
            "CHAUFFAGE",
            "CLIMATISATION",
            "EAU CHAUDE SANITAIRE",
            "ÉCLAIRAGE",
            "VENTILATION",
            "AUXILIAIRES"
          ],
          tcvSubs: [
            "Isolation, ponts thermiques et étanchéité à l'air du bâti",
            "Production, distribution, émission et régulation thermique",
            "Refroidissement, confort d'été et efficacité des systèmes",
            "Production, stockage, bouclage et débits sanitaires",
            "Puissance installée, LED, présence et lumière naturelle",
            "Renouvellement d'air hygiénique et récupération de chaleur",
            "Pompes, circulateurs, ventilateurs et consommations de veille"
          ]
        },
        facture: {
          id: "facture", infoKey: "cam_energie", initial: "F", rest: "ACTURE", displayTitle: "TCV ÉNERGIE - FACTURE", navLabel: "TCV ÉNERGIE - FACTURE", entityMode: "building",
          subtitle: "consommation réelle, tarifs, indexation & dérives de facture", minDay: 41, maxDay: 89, cls: "E", altIdx: 1,
          tcvs: ["FACTURES", "TARIFS KWH", "INDEXATION", "ABONNEMENT", "POINTES", "COMPTAGE", "OPTIMISATION"],
          tcvSubs: [
            "Audit des lignes facturées et écarts avec la consommation utile",
            "Comparaison des contrats fournisseurs et coûts au kWh réel",
            "Impact des formules d'indexation et clauses de révision",
            "Puissance souscrite, redevances fixes et taxes réseau",
            "Appels de puissance et pénalités de dépassement horaire",
            "Concordance entre index relevés, estimations et compteurs",
            "Renégociation tarifaire et effacement des surcoûts récurrents"
          ]
        },
        peb: {
          id: "peb", infoKey: "cam_peb", initial: "P", rest: "EB", displayTitle: "DISQUE PEB", navLabel: "DISQUE PEB", entityMode: "building",
          subtitle: "classes régionales (Flandre, Bruxelles, Wallonie)", minDay: 42, maxDay: 92, cls: "F", altIdx: 0,
          tcvs: ["MARCHÉ ACHAT", "FINANCEMENT", "MARCHÉ LOCATIF", "LE BAIL", "RENTABILITÉ", "FISCALITÉ", "LA REVENTE"],
          tcvSubs: [
            "Prix d'acquisition corrigé du coût réel de mise à niveau",
            "Conditions bancaires, taux verts et capacité d'emprunt",
            "Attractivité locative et vitesse de relocation sans vacance",
            "Indexation légale des loyers selon la classe énergétique",
            "Rendement net après charges et CAPEX programmés",
            "Droits, primes régionales et incitants fiscaux mobilisables",
            "Liquidité à la sortie et prime verte face aux biens classés"
          ]
        },
        lead: {
          id: "lead", infoKey: "cam_lead", initial: "L", rest: "EAD", displayTitle: "TCV LEAD", navLabel: "TCV LEAD", entityMode: "pilot",
          subtitle: "communication, réunion, projet, vente, finance & management", minDay: 55, maxDay: 115, cls: "E", altIdx: 1,
          tcvs: ["MANAGEMENT", "PROJET", "RÉUNION", "COMMUNICATION", "VENTE", "FINANCE"],
          tcvSubs: [
            "Clarté du message, écoute active et transmission sans perte",
            "Cadre, ordre du jour, décisions actées et suivi court",
            "Cadrage, jalons, priorisation et coordination d'exécution",
            "Compréhension du besoin, proposition de valeur et conversion",
            "Trésorerie, marge, ROI et allocation disciplinée du capital",
            "Délégation, responsabilisation et fluidité relationnelle"
          ]
        }
      },
      tickets: [
        { code: "TEHA-NRG-ING-01", type: "Ticket Expert Pré-encodé", tower: "Tour de Babel de l'Énergie", actor: "Ingénieur", jargon: "Dimensionnement · Point de consigne · Rendement" },
        { code: "TEHA-BRQ-EXP-02", type: "Matching d'Altitude", tower: "Tour de Babel de l'Immobilier", actor: "Expert Immobilier", jargon: "Capitalisation · Comparaison · Valeur verte" }
      ]
    };

    function fmt(n) { return Math.round(n).toLocaleString("fr-FR"); }

    const MODE_SHORT_LABELS = {
      trophy: "1. Bâtiment Trophée (Accueil)",
      quadrants: "2. Quadrants TEHA",
      cams: "3. Calculateurs d'Angles Morts",
      babel: "4. Tours de Babel",
      genesis: "5. Saison Patrimoniale"
    };

    function getCurrentNavSnapshot() {
      let label = MODE_SHORT_LABELS[appState.cockpitMode] || "Accueil Cockpit";
      if (appState.pendingChoiceMode) {
        label = "Sélection · " + (MODE_SHORT_LABELS[appState.pendingChoiceMode] || "");
      } else if (appState.focusView) {
        const ft = appState.focusView.type;
        if (ft === "ritual_choice") label = "Sélection Rituel";
        else if (ft === "mode_video") label = "Vidéo · " + (MODE_SHORT_LABELS[appState.focusView.mode] || "");
        else if (ft === "bio_patrimonial") label = "5. Saison Patrimoniale";
        else if (ft === "cam_tcv") label = "Diagnostic CAM & Altitudes";
        else if (ft === "quadrant_zoom") label = "Quadrant Zoomé";
        else if (ft === "declic_series") label = "Studio Déclic PEB";
        else if (ft === "babel_zoom") label = "Tour de Babel";
      }
      return {
        cockpitMode: appState.cockpitMode,
        cockpitView: appState.cockpitView,
        focusView: appState.focusView ? JSON.parse(JSON.stringify(appState.focusView)) : null,
        pendingChoiceMode: appState.pendingChoiceMode,
        hasSplitKey: appState.hasSplitKey,
        bioTab: appState.bioTab,
        label
      };
    }

    function pushNavSnapshot() {
      const snap = getCurrentNavSnapshot();
      const last = appState.navHistory[appState.navHistory.length - 1];
      if (!last || last.cockpitMode !== snap.cockpitMode || last.cockpitView !== snap.cockpitView ||
          JSON.stringify(last.focusView) !== JSON.stringify(snap.focusView) ||
          last.pendingChoiceMode !== snap.pendingChoiceMode) {
        appState.navHistory.push(snap);
        if (appState.navHistory.length > 20) appState.navHistory.shift();
      }
    }

    function restoreNavSnapshot(snap) {
      if (!snap) {
        goHomeCockpit();
        return;
      }
      appState.cockpitMode = snap.cockpitMode || "trophy";
      appState.cockpitView = snap.cockpitView || "ui";
      appState.focusView = snap.focusView || null;
      appState.pendingChoiceMode = snap.pendingChoiceMode || null;
      appState.hasSplitKey = Boolean(snap.hasSplitKey);
      if (snap.bioTab) appState.bioTab = snap.bioTab;
      renderCockpit();
    }

    function goBackPreviousStep() {
      if (appState.navHistory && appState.navHistory.length > 0) {
        const prev = appState.navHistory.pop();
        restoreNavSnapshot(prev);
        return;
      }
      goHomeCockpit();
    }

    function goHomeCockpit() {
      const _ch = document.getElementById("tehaInnerChassis");
      if (_ch) {
        _ch.classList.remove("is-panels-hub-mode");
        _ch.classList.remove("is-panel-only-mode");
        _ch.classList.remove("is-focus-mode");
        _ch.classList.remove("is-choice-mode");
      }
      appState.navHistory = [];
      appState.modalReturnSnapshot = null;
      appState.activeBottomPanel = null;
      appState.focusView = null;
      appState.pendingChoiceMode = null;
      appState.hasSplitKey = false;
      appState.cockpitMode = "trophy";
      appState.cockpitView = "ui";
      renderCockpit();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function buildBreadcrumbHtml(currentLabel) {
      const crumbs = [
        `<button type="button" onclick="goHomeCockpit()" style="background:none;border:none;color:#f4d58d;cursor:pointer;font-family:inherit;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;text-decoration:underline;">⌂ Accueil Cockpit</button>`
      ];
      const recent = (appState.navHistory || []).slice(-2);
      recent.forEach((item, idx) => {
        if (item.cockpitMode === "trophy" && !item.focusView && !item.pendingChoiceMode) return;
        const targetIndex = appState.navHistory.length - recent.length + idx;
        crumbs.push(`<span style="color:#475569;">›</span>`);
        crumbs.push(`<button type="button" onclick="jumpToHistoryIndex(${targetIndex})" style="background:none;border:none;color:#7dd3fc;cursor:pointer;font-family:inherit;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;text-decoration:underline;">${item.label}</button>`);
      });
      if (currentLabel) {
        crumbs.push(`<span style="color:#475569;">›</span>`);
        crumbs.push(`<span style="color:#e2e8f0;font-weight:500;">${currentLabel}</span>`);
      }
      return crumbs.join(" ");
    }

    function jumpToHistoryIndex(idx) {
      if (!appState.navHistory || idx < 0 || idx >= appState.navHistory.length) {
        goHomeCockpit();
        return;
      }
      const target = appState.navHistory[idx];
      appState.navHistory = appState.navHistory.slice(0, idx);
      restoreNavSnapshot(target);
    }

    function openFocusView(focusObj, skipHistory) {
      if (!skipHistory) pushNavSnapshot();
      const prevMode = appState.focusView ? (appState.focusView.returnMode || appState.cockpitMode) : appState.cockpitMode;
      appState.focusView = { returnMode: prevMode, ...focusObj };
      renderCockpit();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function closeFocusView() {
      goBackPreviousStep();
    }

    function cancelChoiceMode() {
      goBackPreviousStep();
    }

    function handleMainKeyClick(mode) {
      pushNavSnapshot();
      appState.activeBottomPanel = null;
      appState.focusView = null;
      appState.cockpitMode = mode;
      appState.pendingChoiceMode = mode;
      appState.hasSplitKey = true;
      renderCockpit();
    }

    function handleRitualSelection(ritualId) {
      appState.activeBottomPanel = null;
      appState.pendingChoiceMode = null;
      openFocusView({ type: "ritual_choice", ritualId, returnMode: appState.cockpitMode });
    }

    function selectModeView(mode, view) {
      const originBeforeChoice = appState.pendingChoiceMode
        ? (appState.navHistory[appState.navHistory.length - 1] || { cockpitMode: "trophy", cockpitView: "ui", focusView: null, pendingChoiceMode: null, hasSplitKey: false, label: "1. Bâtiment Trophée (Accueil)" })
        : getCurrentNavSnapshot();

      appState.activeBottomPanel = null;
      appState.pendingChoiceMode = null;

      if (view === "calc") {
        if (mode === "genesis") {
          pushNavSnapshot();
          appState.cockpitMode = "genesis";
          appState.cockpitView = "ui";
          appState.hasSplitKey = true;
          appState.bioTab = "vicam";
          openFocusView({ type: "bio_patrimonial", returnMode: "genesis" }, true);
          return;
        }
        appState.modalReturnSnapshot = originBeforeChoice;
        openCalculatorForPanel(mode);
        return;
      }

      pushNavSnapshot();
      appState.cockpitMode = mode;
      appState.cockpitView = view;
      appState.hasSplitKey = true;

      if (view === "video") {
        openFocusView({ type: "mode_video", mode, returnMode: mode }, true);
        return;
      }
      if (mode === "genesis") {
        appState.bioTab = "home";
        appState.bioStep = 1;
        openFocusView({ type: "bio_patrimonial", returnMode: "genesis" }, true);
        return;
      }
      appState.focusView = null;
      renderCockpit();
    }

    function handleBottomPanelClick(panelId) {
      appState.activeBottomPanel = panelId;
      appState.activeBottomChoice = null;
      appState.hasSplitKey = false;
      renderCockpit();
    }

    function selectBottomPanelView(panelId, view) {
      appState.activeBottomPanel = panelId;
      appState.activeBottomChoice = view;
      appState.hasSplitKey = false;
      renderCockpit();
      if (view === "calc") {
        openCalculatorForPanel(panelId);
        return;
      }
      if (view === "video") {
        const vidMap = { batteries: "batteries", dejaprouve: "deja_prouve" };
        openFocusView({ type: "mode_video", mode: vidMap[panelId] || "trophy", returnMode: appState.cockpitMode });
        return;
      }
      if (panelId === "batteries") {
        openFocusView({ type: "bio_patrimonial", returnMode: appState.cockpitMode });
      } else if (panelId === "dejaprouve") {
        openDejaProuveModal();
      }
    }

    function setCockpitMode(mode) {
      if (mode === "genesis") {
        openFocusView({ type: "bio_patrimonial", returnMode: appState.cockpitMode });
        return;
      }
      appState.focusView = null;
      appState.cockpitMode = mode;
      appState.cockpitView = "ui";
      appState.hasSplitKey = true;
      renderCockpit();
    }

    function showGlossary(key) {
      const item = GLOSSARY_INFO[key];
      if (!item) return;
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10px; color:#f4d58d; letter-spacing:0.14em;">INFORMATION INSTRUMENTATION TEHA™</span>
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">✕ Fermer</button>
        </div>
        <div style="font-size:15px; color:#f8fafc;">${item.title}</div>
        <div class="luxury-led-cavity" style="padding:14px; border-radius:10px;">
          <p style="font-size:12px; color:#e2e8f0; line-height:1.6;">${item.body}</p>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    var B4_STATE = { mode: 'tour', domain: 'brique', domainOpen: false, sel: {} };

    const BIO_FLEUR_B64 = "images/teha_img_09.webp";
    const BIO_WHEELS_B64 = "images/teha_img_10.webp";

    const BIO_HORMONES = [
      { code: "G", name: "GABA", role: "Frein intérieur & calme", impact: "Neutralise la panique face aux imprévus de chantier ou devis complexes. Permet de négocier à froid sans céder à l'urgence." },
      { code: "E", name: "Endorphines", role: "Euphorie & endurance", impact: "Soutient l'effort sur toute la durée d'une rénovation énergétique Classe A sans épuisement." },
      { code: "D", name: "Dopamine", role: "Projection & motivation", impact: "Activée dès que le bâtiment est visualisé comme un Trophée. Donne l'élan quotidien pour convertir chaque perte en gain." },
      { code: "O", name: "Ocytocine", role: "Confiance & cohésion", impact: "Soude l'équipe autour du projet (architecte, entrepreneurs, banquier) et réduit les conflits." },
      { code: "S", name: "Sérotonine", role: "Stabilité & leadership", impact: "Assure la posture de pilote souverain : vous dirigez votre patrimoine avec hauteur au lieu de subir." },
      { code: "A", name: "Acétylcholine", role: "Cognition & précision", impact: "Accélère la vitesse mentale pour repérer instantanément les angles morts techniques, fiscaux et PEB." },
      { code: "N", name: "Noradrénaline", role: "Vigilance & stratégie", impact: "Maintient un focus chirurgical sur les leviers à fort rendement énergétique et patrimonial." },
      { code: "A", name: "Adrénaline", role: "Passage à l'action", impact: "Fournit l'intensité maîtrisée pour valider un arbitrage décisif au bon moment, sans stress." }
    ];

    const BIO_SEMAINIER = [
      {
        day: "Lundi", battery: "SENS", nature: "L'Arbre & Les Racines", color: "#6ee7b7",
        story: "L'arbre puise sa force dans l'invisible. Plus le vent souffle, plus ses racines profondes l'ancrent et le nourrissent.",
        mirror: "Comme les fondations et l'inertie thermique d'un bâtiment Classe A, le Sens empêche toute décision impulsive.",
        plate: "Légumes-Racines & Tubercules : Patate douce rôtie, betterave, panais (ancrage minéral & Sérotonine).",
        coffee: "Café Pilote du Lundi (5 min) : Écrire la thèse patrimoniale de sa semaine avant d'ouvrir ses emails.",
        camId: "brique", camPrompt: "Calcul d'engrangement : Isoler les fondations financières et l'enveloppe thermique de votre bien.",
        lossSaved: 320
      },
      {
        day: "Mardi", battery: "VISION", nature: "Le Sommet du Kilimandjaro", color: "#7dd3fc",
        story: "Quand on voit le sommet du Kilimandjaro dès la vallée, on ne fait plus un seul pas inutile à gauche ou à droite.",
        mirror: "Un bâtiment Classe A part de la cible finale (0 perte). Chaque euro investi sert directement le sommet.",
        plate: "Assiette Tanzanienne & Fruits d'Altitude : Banane plantain grillée, avocat, mangue fraîche (aboutissement & Dopamine).",
        coffee: "Café Pilote du Mardi (5 min) : Visualiser son Bâtiment Trophée fini et supprimer une tâche hors-trajectoire.",
        camId: "energie", camPrompt: "Calcul d'engrangement : Chiffrer l'écart énergétique exact entre votre PEB actuel et la Classe A.",
        lossSaved: 480
      },
      {
        day: "Mercredi", battery: "SÉRÉNITÉ", nature: "Le Cours d'Eau & La Cascade", color: "#93c5fd",
        story: "Pour un cours d'eau, l'arrêt n'existe pas. Face à un rocher, l'eau contourne l'obstacle avec fluidité et se renouvelle.",
        mirror: "La ventilation double flux et la régulation intelligente Classe A assurent un flux continu sans blocage.",
        plate: "Trésors des Eaux & Oméga-3 : Saumon sauvage ou maquereau, bouillon clair aux herbes (fluidité & GABA anti-cortisol).",
        coffee: "Café Pilote du Mercredi (5 min) : Tracer le contournement immédiat d'un blocage administratif ou chantier.",
        camId: "finance", camPrompt: "Calcul d'engrangement : Fluidifier la trésorerie et convertir une charge subie en levier de financement.",
        lossSaved: 410
      },
      {
        day: "Jeudi", battery: "LUCIDITÉ", nature: "La Savane & La Stratégie du Lion", color: "#f4d58d",
        story: "Le lion ne gaspille jamais son énergie à courir après chaque mouvement : il observe, repère l'angle mort et frappe avec précision.",
        mirror: "Le pilotage de précision des capteurs Classe A mesure au kilowatt près où se cachent les pertes invisibles.",
        plate: "Protéines Nobles & Tyrosine : Viande maigre ou volaille fermière, œufs bio, noix (Acétylcholine & Noradrénaline).",
        coffee: "Café Pilote du Jeudi (5 min) : Scanner un angle mort (CAM) et trancher une décision chiffrée sous 5 minutes.",
        camId: "fiscal", camPrompt: "Calcul d'engrangement : Détecter les primes PEB, déductions et angles morts fiscaux inexploités.",
        lossSaved: 590
      },
      {
        day: "Vendredi", battery: "COHÉSION", nature: "Les Trois Sœurs (Maïs, Haricot, Courge)", color: "#fda4af",
        story: "En permaculture, le maïs sert de tuteur, le haricot fixe l'azote pour nourrir les autres, et la courge protège le sol.",
        mirror: "Enveloppe isolante, ventilation et chauffage d'un bâtiment Classe A fonctionnent en symbiose, jamais en silos.",
        plate: "Le Trio des Trois Sœurs : Poêlée de maïs doux, haricots rouges/noirs et courge rôtie (synergie & Ocytocine).",
        coffee: "Café Pilote du Vendredi (5 min) : Aligner architecte, entrepreneur et banquier autour d'un objectif clair.",
        camId: "juridique", camPrompt: "Calcul d'engrangement : Sécuriser les contrats, garanties décennales et responsabilités des intervenants.",
        lossSaved: 450
      },
      {
        day: "Week-End", battery: "VITALITÉ", nature: "La Ruche & Les Abeilles", color: "#fde047",
        story: "L'abeille butine avec discipline et stocke un miel pur et imputrescible pour traverser l'hiver en pleine puissance.",
        mirror: "Le stockage d'énergie solaire et les batteries domestiques d'un bâtiment Classe A à énergie positive.",
        plate: "Élixir de la Ruche : Miel brut non chauffé, pollen frais, infusion de thym/romarin et oléagineux (Endorphines).",
        coffee: "Café Pilote du Week-End (5 min) : Mesurer l'enveloppe VICAM accumulée et couper les écrans.",
        camId: "temps", camPrompt: "Calcul d'engrangement : Évaluer les heures gagnées et le capital temps libéré par vos automatismes.",
        lossSaved: 650
      }
    ];

    const BIO_COMP_LEVELS = [
      { n: 1, title: "Réactif (Pompier)", desc: "Subit les urgences chantier, les devis et les réglementations sous Cortisol++.", auto: "0 % automatisé · Stress permanent" },
      { n: 2, title: "Sensibilisé", desc: "Comprend l'enjeu PEB mais hésite encore devant le jargon des Tours de Babel.", auto: "20 % automatisé · Vigilance fragile" },
      { n: 3, title: "Structuré", desc: "Utilise les CAM avant chaque signature pour chiffrer les écarts à la Classe A.", auto: "50 % automatisé · Angles morts visibles" },
      { n: 4, title: "Architecte Classe A", desc: "Applique les modèles déjà prouvés et recharge ses batteries MEP chaque jour.", auto: "80 % automatisé · Sérénité décisionnelle" },
      { n: 5, title: "Champion Patrimonial", desc: "Le défi est affronté en haut (Conquête) : le stress n'existe plus, chaque perte finance le Trophée.", auto: "100 % automatisé · Réflexe de Champion" }
    ];

    const BIO_DAILY_GAINS = [
      { label: "Clarté décisionnelle immédiate (zéro hésitation)", val: 140 },
      { label: "Tranquillité d'esprit & sortie du stress Cortisol++", val: 120 },
      { label: "Temps gagné sur l'analyse technique / devis (2h)", val: 180 },
      { label: "Erreur ou surcoût de chantier évité aujourd'hui", val: 210 },
      { label: "Alignement & cohésion avec les intervenants", val: 95 }
    ];
