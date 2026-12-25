/* ===== TEHA MODULE · js/panneau-5-radar.js ===== 
 * Panneau 5 · CONNEXION (mode « babel ») : Tours de Babel 14 étages, 28 acteurs, tickets experts.
 * (Nom de fichier « radar » conservé à la demande ; ce panneau s'appelle « Connexion » dans PANELS_7.)
 * Contenu : renderBabelBody, selectBabelActor, selectBabelActorTab, zoomBabelTowerWithDefault, dispatchBabelAction, openBabelPlaque, puis la couche V137/V143 « Veille » montée dans Babel (IIFE).
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    function renderBabelBody(screen, isFocus) {
      // =========================================================================
      // GÉOMÉTRIE CLAUDE RÉTAILLÉE & CALÉE AU PIXEL PRÈS (ZÉRO DÉCALAGE) :
      // P = 48px par étage | RS = 190 | GY = 914 (sol parvis) | CX = 226
      // =========================================================================
      var P = 48, RS = 190, GY = 914, W = 454, H = 990, CX = 224;
      function yc(k) { return RS + (14 - k) * P + P / 2; }
      function aR(k) { return 165 - (k - 1) * 1.1; }
      function bR(k) { return 4 + (GY - yc(k)) * 0.0155; }
      function yN(k, X) { var a = aR(k), u = Math.max(-1, Math.min(1, X / a)); return yc(k) - bR(k) * Math.sqrt(1 - u * u); }

      var ACT = {
        brique: ["Expert immobilier","Gestionnaire locatif","Expert bâtiment","Agent immobilier","Gestionnaire du patrimoine","Analyste du marché","Fiscaliste","Administration","Financier","Juriste / Avocat","Banquier","Assureur","Courtier","Notaire"],
        energie: ["Consultant énergie","Organisme de contrôle","Chasseur des primes","Assureur énergie","Fournisseur d'énergie","Juriste énergie","Agrégateur d'effacement","Maintenance","Gestionnaire de réseau","Installateur","Administration énergie","Fabricant","Régulateur","Ingénieur"]
      };

      var ACT_INFO = {
        brique: [
          ["Étage 01 · Expert immobilier", "Évalue la valeur vénale, la valeur locative et la décote technique ou énergétique d'un bien. Son rapport conditionne le prix de vente, le refinancement bancaire et la crédibilité de la valorisation patrimoniale."],
          ["Étage 02 · Gestionnaire locatif", "Pilote l'exploitation quotidienne de l'immeuble : baux, indexation des loyers, décomptes de charges récupérables et suivi des locataires. Une imprécision sur les charges ou l'indexation crée une perte récurrente immédiate."],
          ["Étage 03 · Expert bâtiment", "Diagnostique la structure physique du bâti : ponts thermiques, humidité, toiture, stabilité et conformité technique. Il évite les travaux mal ciblés et les pathologies cachées coûteuses."],
          ["Étage 04 · Agent immobilier", "Organise la mise en marché, la commercialisation et la négociation entre vendeur et acquéreur. L'affichage du score PEB et la préparation du dossier déterminent directement la rapidité de cession et le prix net obtenu."],
          ["Étage 05 · Gestionnaire du patrimoine", "Orchestre l'allocation globale des actifs, l'arbitrage entre biens coûteux et actifs performants, ainsi que la stratégie de détention et de transmission pour maximiser la valeur nette long terme."],
          ["Étage 06 · Analyste du marché", "Étudie les cycles immobiliers, la tension locative, les loyers faciaux et la prime de valeur verte par quartier. Il permet d'acheter, rénover ou arbitrer au bon moment du cycle."],
          ["Étage 07 · Fiscaliste", "Structure la fiscalité des revenus locatifs, des plus-values, des amortissements et des droits de mutation ou d'enregistrement afin d'éviter la sur-imposition des flux et des travaux."],
          ["Étage 08 · Administration", "Encadre les permis d'urbanisme, les affectations, le revenu cadastral, le précompte immobilier et les obligations réglementaires PEB. Un défaut de conformité bloque la location ou la revente."],
          ["Étage 09 · Financier", "Modélise la rentabilité nette, le cash-flow actualisé, le taux de rendement interne (TRI) et l'amortissement des CAPEX pour transformer chaque euro investi enautofinancement mesurable."],
          ["Étage 10 · Juriste / Avocat", "Sécurise les contrats, baux commerciaux ou résidentiels, servitudes, clauses suspensives et garanties contre les vices cachés afin de protéger juridiquement les revenus et la propriété."],
          ["Étage 11 · Banquier", "Accorde le levier de crédit, fixe la quotité d'emprunt (LTV), la durée et les conditions financières. La trajectoire énergétique (PEB) influence désormais directement l'accès au financement et les marges."],
          ["Étage 12 · Assureur", "Couvre les risques d'incendie, de dégâts des eaux, de responsabilité civile immeuble et de perte de loyers. Une mauvaise évaluation des capitaux ou de la conformité expose à la règle proportionnelle."],
          ["Étage 13 · Courtier", "Met en concurrence les établissements bancaires et assureurs, structure le dossier de financement et négocie les taux, frais et garanties pour optimiser le coût global de la dette."],
          ["Étage 14 · Notaire", "Authentifie les actes de vente, vérifie les titres de propriété, purge les hypothèques et liquide les droits d'enregistrement. C'est le verrou juridique final de toute transaction immobilière."]
        ],
        energie: [
          ["Étage 01 · Consultant énergie", "Réalise l'audit énergétique global, établit le plan de sous-comptage par usage et trace la feuille de route vers l'autoconsommation et la haute performance PEB."],
          ["Étage 02 · Organisme de contrôle", "Contrôle légalement la conformité des installations électriques (RGIE), gaz, chaufferies et dispositifs de sécurité. Une non-conformité peut entraîner une mise sous scellés immédiate."],
          ["Étage 03 · Chasseur des primes", "Identifie, monte et sécurise les primes régionales (Renolution, Mijn VerbouwPremie, primes Wallonie), subventions et incitants fiscaux liés aux travaux de performance énergétique."],
          ["Étage 04 · Assureur énergie", "Assure les équipements techniques (pompes à chaleur, photovoltaïque, batteries, chaufferies) et la responsabilité décennale des travaux énergétiques sous réserve de conformité."],
          ["Étage 05 · Fournisseur d'énergie", "Fournit l'électricité et le gaz selon des contrats à prix fixe, variable ou dynamique. Le profil de consommation horaire détermine directement le prix moyen du kWh payé."],
          ["Étage 06 · Juriste énergie", "Rédige les clauses de garantie de performance énergétique, encadre les contrats de travaux et défend le propriétaire en cas de malfaçon ou de non-atteinte des résultats promis."],
          ["Étage 07 · Agrégateur d'effacement", "Valorise la flexibilité énergétique du bâtiment (stockage thermique, batteries, pilotage des charges) en monétisant l'effacement lors des pointes du réseau électrique."],
          ["Étage 08 · Maintenance", "Assure l'entretien préventif, le désembouage hydraulique, le réglage des régulations et le dépannage des installations pour éviter les pannes et la surconsommation."],
          ["Étage 09 · Gestionnaire de réseau", "Gère le raccordement au réseau de distribution (Sibelga, Fluvius, ORES, RESA), la puissance disponible, le comptage intelligent et l'injection solaire."],
          ["Étage 10 · Installateur", "Exécute la pose et la mise en service des systèmes de chauffage, ventilation, isolation et production solaire. La qualité de mise en œuvre conditionne le rendement réel."],
          ["Étage 11 · Administration énergie", "Délivre et contrôle les certificats PEB, les règles Ecodesign et les normes de ventilation. L'absence de preuves documentaires entraîne un déclassement automatique du certificat."],
          ["Étage 12 · Fabricant", "Conçoit les équipements (chaudières, pompes à chaleur, onduleurs, panneaux) et définit leurs courbes de rendement (COP/EER) et paramètres de régulation optimale."],
          ["Étage 13 · Régulateur", "Fixe les tarifs de réseau, les règles d'autoconsommation, les certificats verts et les mécanismes de tarification dynamique qui encadrent la rentabilité énergétique."],
          ["Étage 14 · Ingénieur", "Dimensionne thermiquement et hydrauliquement les installations (déperditions, points de consigne, équilibrage) pour éviter le surdimensionnement et garantir le rendement saisonnier."]
        ]
      };

      var RAW = {
        brique: [
          ["Décote|Valorisation & décote technique|Décote technique|Valeur de vente","Valeur vénale|Valorisation par comparaison|Prix surévalué|Prix défendable","Taux de capitalisation|Capitalisation des revenus|Rendement sous-évalué|Valeur capitalisée"],
          ["Charges|Contrôle des charges récupérables|Charges non refacturées|Charges récupérées","Indexation|Indexation annuelle du loyer|Non-indexation|+2,8% Net","Vacances locatives|Réduction de la vacance|Mois de vide|Relocation rapide"],
          ["Pont thermique|Audit thermique & pathologie|Déperdition thermique|Rénovation ciblée","Conformité électrique|Contrôle de conformité|Non-conformité, sanction|Installation sûre","Humidité ascensionnelle|Diagnostic d'humidité|Dégradation du bâti|Assainissement"],
          ["Mandat|Conversion & exclusivité|Vacance prolongée|Mandat exclusif","Offre ferme|Négociation du prix|Offre perdue|Vente sécurisée","Compromis|Sécurisation du compromis|Désistement|Vente conclue"],
          ["Allocation d'actifs|Diversification du patrimoine|Concentration|Équilibre du portefeuille","Stratégie de transmission|Transmission optimisée|Droits de succession|Pérennité","Horizon d'investissement|Arbitrage de durée|Sortie forcée|Horizon aligné"],
          ["Cycles|Lecture des cycles|Achat en haut de cycle|Entrée au creux","Heatmaps|Cartographie des prix|Zone surchauffée|Zone sous-valorisée","Scoring de quartier|Scoring multicritère|Quartier en déclin|Quartier porteur"],
          ["Taxation des loyers|Optimisation fiscale des loyers|Taxation excessive|Loyer mieux taxé","Taxation des plus-values|Gestion de la plus-value|Plus-value taxée plein|Plus-value réduite","Déductibilité des intérêts|Déduction des intérêts|Intérêts non déduits|Déduction maximale"],
          ["PEB|Conformité PEB|Décote PEB F/G|Subventions","Revenu cadastral|Conformité cadastrale|Revenu cadastral obsolète|Base fiscale juste","Précompte immobilier|Optimisation du précompte|Précompte trop élevé|Précompte réduit"],
          ["Rendement|Rendement net|Rendement dilué|Rendement optimisé","Cash-flow|Modèle de cash-flow|Cash-flow négatif|+4,2% Cash-flow","Stratégie d'investissement|Industrialisation de la rentabilité|Surcoût d'action|Effet d'échelle"],
          ["Servitudes|Analyse des servitudes|Servitude cachée|Bien libre de charges","Vices cachés|Protection contre les vices|Vice caché subi|Garantie","Clause suspensive|Sécurisation contractuelle|Nullité de vente|Vente conditionnée"],
          ["Quotité|Quotité d'emprunt|Refus de prêt|Financement obtenu","Taux fixe/variable|Choix du taux|Surcoût de taux|Taux maîtrisé","Solde restant dû|Amortissement & solde|Capital mal remboursé|Trésorerie"],
          ["Franchise|Transfert de risques|Franchise mal calibrée|Couverture","RC immeuble|Responsabilité civile|Sinistre non couvert|Risque transféré","Abandon de recours|Clauses de recours|Recours perdu|Recours protégé"],
          ["Frais de courtage|Optimisation financière|Décote de taux|+1,4% Rendement","Optimisation du dossier|Montage de dossier|Dossier refusé|Dossier accepté","Accord de principe multi-banques|Mise en concurrence|Offre unique|Meilleure offre"],
          ["Acte authentique|Frais d'acquisition & purge|-2,2% (retards)|Sécurisation","Purge hypothécaire|Purge des hypothèques|Hypothèque oubliée|Titre purgé","Droits d'enregistrement|Optimisation des droits|Droits surpayés|Droits réduits"]
        ],
        energie: [
          ["Plan de comptage|Mesure & comptage|Consommation opaque|Consommation pilotée","Autoconsommation|Optimisation de l'autoconsommation|Surplus mal valorisé|Facture réduite","Bâtiment à énergie positive|Conception à énergie positive|Besoin non couvert|Surplus d'énergie"],
          ["Tirage insuffisant|Contrôle du tirage|Défaut de tirage|Installation conforme","Défaut d'étanchéité gaz|Contrôle d'étanchéité|Fuite de gaz|Étanchéité validée","Absence de dispositif différentiel|Contrôle électrique|Risque d'électrisation|Installation protégée"],
          ["Éligibilité|Éligibilité aux aides|Prime manquée|Primes perçues","Cumulabilité|Cumul des primes|Primes non cumulées|Cumul maximal","Taux d'intervention|Taux d'aide|Taux sous-évalué|Aide maximale"],
          ["Exclusion de garantie|Lecture des exclusions|Sinistre exclu|Couverture claire","Déchéance de garantie|Maintien de la garantie|Garantie perdue|Garantie maintenue","Aggravation du risque|Déclaration du risque|Prime majorée|Prime stable"],
          ["Contrat à prix fixe|Prix verrouillé|Prix fixe trop haut|Budget stable","Contrat à prix variable|Exposition au marché|Pic de prix|Baisse captée","Contrat dynamique|Tarification dynamique|Pointe subie|Consommation décalée"],
          ["Garantie décennale|Garantie décennale|Garantie expirée|Recours ouvert","Vices cachés|Protection contre les vices|Vice caché subi|Réparation obtenue","Malfaçons|Recours malfaçons|Travaux à refaire|Reprise sous garantie"],
          ["Effacement|Valorisation de l'effacement|Effacement non valorisé|Revenus d'effacement","Pilotage des charges|Pilotage des charges|Pointe subie|Charges lissées","Pilotage de la flexibilité|Valorisation de la flexibilité|Flexibilité dormante|Revenus de flex"],
          ["Maintenance curative|Dépannage|Arrêt prolongé|Remise en service","Maintenance corrective|Correction ciblée|Panne répétée|Défaut éliminé","Maintenance préventive|Plan préventif|Panne imprévue|Disponibilité accrue"],
          ["Raccordement monophasé|Capacité monophasée|Puissance insuffisante|Raccordement adapté","Raccordement triphasé|Capacité triphasée|Surcoût de raccordement|Puissance disponible","Compteur intelligent|Comptage intelligent|Lecture estimée|Données en temps réel"],
          ["Puissance de raccordement|Dimensionnement du raccordement|Installation sous-dimensionnée|Installation adaptée","Équilibrage des phases|Équilibrage|Déséquilibre de phases|Phases équilibrées","Surcharge|Protection contre la surcharge|Déclenchements|Installation stable"],
          ["Certificat PEB|Certification PEB|Décote PEB|Valeur verte","Ventilation type C, type D|Exigences de ventilation|Non-conformité|Conformité","Ecodesign / ErP|Conformité Ecodesign|Produit non conforme|Produit conforme"],
          ["kWc / kilowatt-crête|Puissance & rendement|Puissance surestimée|Puissance réelle","Dégradation annuelle|Dégradation annuelle|Perte de production|Production garantie","COP / EER|Performance COP/EER|COP dégradé|COP élevé"],
          ["Certificats verts|Certificats verts|Certificats perdus|Revenus de certificats","Tarif prosumer|Tarif prosumer|Surcoût prosumer|Tarif maîtrisé","Tarif dynamique|Tarif dynamique|Pointe tarifaire|Prix lissé"],
          ["Dimensionnement|Dimensionnement du système|Surdimensionnement|Système ajusté","Point de consigne|Réglage du point de consigne|Surconsommation|Confort & économie","Rendement|Optimisation du rendement|Rendement dégradé|Rendement maximal"]
        ]
      };

      function getEntry(mode, dom, k, idx) {
        if (mode === 'veille') return ['Veille ' + (idx + 1), 'À définir', 'À définir', 'À définir'];
        return RAW[dom][k - 1][idx].split('|');
      }

      var focusHeader = isFocus ? `
        <div class="focus-top-bar">
          <span style="font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d; font-weight:600;">MODE FOCUS · PANNEAU 4 — TOURS DE BABEL & VEILLE</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeFocusView()">✕ Quitter le mode focus</button>
        </div>
      ` : "";

      screen.innerHTML = focusHeader + `
        <div class="b4-cockpit-wrap" id="b4Wrap" data-domain="${B4_STATE.domain}">
          <div class="b4-stage" id="b4Stage">
            <div class="b4-tw" id="b4Tower" style="width:454px;">
              <canvas id="b4Cv" style="width:454px; height:990px;" role="img" aria-label="Tour cylindrique de verre architectural haute couture de 14 étages plus rez-de-chaussée"></canvas>
              <svg id="b4Ov" width="477" height="990" viewBox="0 0 477 990" style="width:477px; height:990px;"></svg>
            </div>
            <div class="b4-bridge-col" aria-hidden="true"></div>
            <div class="b4-side">
              <div class="b4-top">
                <div class="b4-tabs-row">
                  <div class="b4-tabs" role="tablist" aria-label="Choix du mode">
                    <button type="button" class="b4-tab" role="tab" data-mode="tour" aria-selected="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="4" width="10" height="4" rx="0.8"/><rect x="4" y="10" width="7" height="4" rx="0.8"/><rect x="13" y="10" width="7" height="4" rx="0.8"/><rect x="2" y="16" width="6" height="4" rx="0.8"/><rect x="9.5" y="16" width="5" height="4" rx="0.8"/><rect x="16" y="16" width="6" height="4" rx="0.8"/></svg>
                      <span>Tours de Babel</span>
                    </button>
                    <button type="button" class="b4-tab" role="tab" data-mode="veille" aria-selected="false">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>
                      <span>Radars du Marché</span>
                    </button>
                  </div>
                  <div class="b4-domain-drawer" id="b4DomainDrawer" role="group" aria-label="Choisir la tour">
                    <span style="font-size:9px; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8; padding:0 4px;">Choisir la tour :</span>
                    <button type="button" class="b4-dom-btn" data-domain="brique" aria-selected="true">Tour Brique</button>
                    <button type="button" class="b4-dom-btn" data-domain="energie" aria-selected="false">Tour Énergie</button>
                  </div>
                </div>
                <div class="b4-top-divider"></div>
              </div>
              <div class="studio-digital-cavity b4-cavity-panel">
                <div class="b4-ptitle" id="b4Ptitle"></div>
                <div class="b4-grid b4-head">
                  <div>Étage</div>
                  <div>Acteur<br/>métier <button type="button" class="info-i-btn" data-i="actor" title="Comprendre">i</button></div>
                  <div><span id="b4H2">Jargon</span> <button type="button" class="info-i-btn" data-i="jargon" title="Comprendre">i</button></div>
                  <div style="text-align:center;">Modèle de<br/>performance <button type="button" class="info-i-btn" data-i="model" title="Comprendre">i</button></div>
                  <div>
                    <div style="color:var(--acc); font-size:8.4px; letter-spacing:0.03em; white-space:nowrap; text-align:center;">Pertes &amp; gains industrialisés <button type="button" class="info-i-btn" data-i="loss" title="Comprendre">i</button></div>
                    <div style="display:grid; grid-template-columns:repeat(2,1fr); color:#93c5fd; font-size:7.6px; line-height:1.15; margin-top:2px; text-align:center;">
                      <span>Calculé<br/>par an</span>
                      <span>Calculé<br/>par jour</span>
                    </div>
                  </div>
                  <div style="text-align:center;">Demande<br/>qualifiée <button type="button" class="info-i-btn" data-i="ticket" title="Comprendre">i</button></div>
                  <div style="text-align:center;">Mise en relation<br/>qualifiée <button type="button" class="info-i-btn" data-i="match" title="Comprendre">i</button></div>
                </div>
                <div id="b4Rows"></div>
              </div>
              <div class="b4-foot-guide">
                <div class="b4-step-card"><i>1</i><span><b style="color:#fff;">Choisissez l'acteur</b> : clic sur un étage ou sur une ligne.</span></div>
                <div class="b4-step-card"><i>2</i><span><b style="color:#fff;">Choisissez son jargon</b> dans la liste déroulante.</span></div>
                <div class="b4-step-card"><i>3</i><span><b style="color:#fff;">Ouvrez le modèle associé</b> caché derrière le jargon.</span></div>
                <div class="b4-step-card"><i>4</i><span><b style="color:#fff;">Visualisez</b> le simulateur (espace abonné TEHA™).</span></div>
                <div class="b4-step-card"><i>5</i><span><b style="color:#fff;">Passez à l'action</b> : demande qualifiée ou mise en relation qualifiée.</span></div>
              </div>
            </div>
          </div>
        </div>
      `;

      // =========================================================================
      // RENDU 3D ULTRA-NET (SURSAMPLING 4x RETINA, ZÉRO FLOU, ZÉRO LUMIÈRE VERTE)
      // - Éclairage intérieur naturel et clair IDENTIQUE sur Brique & Énergie
      // - Brique : Structures métalliques DORÉES (24K brossé) & verre clair
      // - Énergie : Structures en VERRE FONCÉ / GRAPHITE FUMÉ (sans aucune lumière verte)
      // =========================================================================
      var cv = document.getElementById('b4Cv'), SC = 4;
      cv.width = W * SC; cv.height = H * SC;
      var c = cv.getContext('2d');
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      var seed = 1;
      function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
      function rr(a, b) { return a + rnd() * (b - a); }
      var D2R = Math.PI / 180;

      var PALS = {
        brique: {
          // Éclairage intérieur clair chaud naturel identique
          gTop: '#fffdf5', gMid: '#f2d9a6', gBot: '#7a562c',
          coreGlow: '255, 224, 165',
          // Structures métalliques DORÉES (dalles, balcons, garde-corps, meneaux, couronne)
          edgeLed: '#ffe699',
          aluDark: '#261b0c', aluMid: '#a6823c', aluHi: '#f7df9c', aluSpec: '#fffbe8',
          crownSide: '#171108', crownMid: '#423117', crownCenter: '#614822',
          crownTxtTop: '#ffffff', crownTxtBot: '#f7dc94',
          facadeTintTop: 'rgba(24, 28, 38, 0.24)',
          facadeTintMid: 'rgba(40, 36, 30, 0.10)',
          facadeTintBot: 'rgba(18, 20, 28, 0.28)',
          glassSky: 'rgba(175, 205, 240,',
          spill: '245, 210, 148'
        },
        energie: {
          // MÊME éclairage intérieur clair chaud naturel (ZÉRO lumière verte ou bleue !)
          gTop: '#fffdf5', gMid: '#f2d9a6', gBot: '#7a562c',
          coreGlow: '255, 224, 165',
          // Balcons, structures métalliques et couronne sommitale en VERT FONCÉ
          edgeLed: '#4ade80',
          aluDark: '#041f14', aluMid: '#0f5c3e', aluHi: '#248f63', aluSpec: '#7cd9b0',
          crownSide: '#031810', crownMid: '#093b27', crownCenter: '#0f573a',
          crownTxtTop: '#ffffff', crownTxtBot: '#6ee7b7',
          facadeTintTop: 'rgba(18, 24, 22, 0.28)',
          facadeTintMid: 'rgba(24, 32, 28, 0.14)',
          facadeTintBot: 'rgba(14, 20, 18, 0.32)',
          glassSky: 'rgba(175, 205, 240,',
          spill: '245, 210, 148'
        }
      };
      var PAL = PALS.brique, SPR = null;

      function makeGlow(rgb) {
        var s = document.createElement('canvas'); s.width = s.height = 32;
        var g = s.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        gr.addColorStop(0, 'rgba(255,255,255,0.95)');
        gr.addColorStop(0.22, 'rgba(' + rgb + ',0.68)');
        gr.addColorStop(0.58, 'rgba(' + rgb + ',0.18)');
        gr.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
        return s;
      }

      function bandPath(rw, topYFn, botYFn) {
        c.beginPath(); var X, y;
        for (X = -rw; X <= rw + 0.01; X += 2) { y = topYFn(X); if (X === -rw) c.moveTo(CX + X, y); else c.lineTo(CX + X, y); }
        for (X = rw; X >= -rw - 0.01; X -= 2) c.lineTo(CX + X, botYFn(X));
        c.closePath();
      }

      var SILC = ['#0a0c12', '#11131b', '#151218', '#0c131c', '#131019'];
      function human(x, yF, h, col, o) {
        var t = yF - h, sw = h * 0.145, hw = h * 0.10, sh = t + h * 0.175, hip = t + h * (o.seat ? 0.58 : 0.50);
        c.fillStyle = col;
        c.beginPath(); c.ellipse(x, t + h * 0.072, h * 0.048, h * 0.065, 0, 0, 6.283); c.fill();
        if (o.fem) { c.beginPath(); c.ellipse(x, t + h * 0.092, h * 0.064, h * 0.088, 0, 0, 6.283); c.fill(); }
        c.fillRect(x - h * 0.017, t + h * 0.128, h * 0.034, h * 0.046);
        c.beginPath();
        c.moveTo(x - sw, sh + h * 0.022);
        c.quadraticCurveTo(x - sw, sh - h * 0.005, x - sw * 0.52, sh - h * 0.012);
        c.lineTo(x + sw * 0.52, sh - h * 0.012);
        c.quadraticCurveTo(x + sw, sh - h * 0.005, x + sw, sh + h * 0.022);
        c.lineTo(x + hw, hip); c.lineTo(x - hw, hip); c.closePath(); c.fill();
        if (o.talk) {
          c.beginPath();
          c.moveTo(x - sw, sh + h * 0.02); c.lineTo(x - sw - h * 0.062, sh + h * 0.14);
          c.lineTo(x - sw - h * 0.02, sh + h * 0.21); c.lineTo(x - sw + h * 0.01, sh + h * 0.13);
          c.closePath(); c.fill();
          c.fillRect(x + sw - h * 0.007, sh + h * 0.012, h * 0.035, h * 0.28);
        } else {
          c.fillRect(x - sw - h * 0.03, sh + h * 0.012, h * 0.035, h * (o.seat ? 0.20 : 0.29));
          c.fillRect(x + sw - h * 0.005, sh + h * 0.012, h * 0.035, h * (o.seat ? 0.20 : 0.29));
        }
        if (o.seat) {
          c.fillRect(x - hw * 1.3, hip - h * 0.18, hw * 0.34, h * 0.20);
          c.fillRect(x - hw * 1.15, hip, hw * 2.15, h * 0.042);
          c.fillRect(x + hw * 0.55, hip + h * 0.04, hw * 0.42, yF - hip - h * 0.04);
        } else {
          if (o.fem) {
            c.beginPath(); c.moveTo(x - hw, hip); c.lineTo(x + hw, hip); c.lineTo(x + hw * 1.22, hip + h * 0.21); c.lineTo(x - hw * 1.22, hip + h * 0.21); c.closePath(); c.fill();
            c.fillRect(x - hw * 0.70, hip + h * 0.21, hw * 0.60, yF - hip - h * 0.21);
            c.fillRect(x + hw * 0.10, hip + h * 0.21, hw * 0.60, yF - hip - h * 0.21);
          } else {
            c.fillRect(x - hw * 0.92, hip - 1, hw * 0.84, yF - hip + 1);
            c.fillRect(x + hw * 0.08, hip - 1, hw * 0.84, yF - hip + 1);
          }
        }
      }

      // Plateau de bureau ultra-net : éclairage clair naturel, collaborateurs à l'intérieur,
      // puis façade vitrée et meneaux (dorés pour Brique, verre foncé pour Énergie)
      function drawFloorInterior(k) {
        var rw = aR(k) - 5.5, y0 = yc(k) - 52 - bR(k), y1 = yc(k), mid = yc(k) - 24, i, j, x, y;
        c.save();
        bandPath(rw, function (X) { return yN(k + 1, X) + 3; }, function (X) { return yN(k, X) - 3; });
        c.clip();

        // 1. Éclairage intérieur clair et naturel
        var g = c.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, PAL.gTop);
        g.addColorStop(0.45, PAL.gMid);
        g.addColorStop(1, PAL.gBot);
        c.fillStyle = g;
        c.fillRect(CX - rw, y0, 2 * rw, y1 - y0 + 4);

        var core = c.createRadialGradient(CX, mid - 2, 4, CX, mid, rw * 0.88);
        core.addColorStop(0, 'rgba(255, 254, 248, 0.72)');
        core.addColorStop(0.48, 'rgba(' + PAL.coreGlow + ', 0.28)');
        core.addColorStop(1, 'rgba(10, 14, 24, 0.42)');
        c.fillStyle = core;
        c.fillRect(CX - rw, y0, 2 * rw, y1 - y0 + 4);

        // 2. Plafond architectural à luminaires LED encastrés nets
        var yCe = yc(k + 1) + 4, fr = [0.24, 0.50, 0.76, 0.92], bK = bR(k + 1) / aR(k + 1);
        for (i = 0; i < fr.length; i++) {
          var rf = fr[i], n = Math.max(8, Math.round(6.283 * rf * rw / 12)), ph = rnd() * 6.283;
          for (j = 0; j < n; j++) {
            var a = ph + j * 6.283 / n;
            x = CX + rf * rw * Math.sin(a);
            y = yCe - bK * rf * rw * Math.cos(a);
            c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.42;
            c.drawImage(SPR, x - 8, y - 8, 16, 16);
            c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
            c.fillStyle = '#ffffff'; c.fillRect(x - 2.2, y - 0.5, 4.4, 1.0);
          }
        }

        // 3. Colonnes porteuses intérieures
        var cols = [-74, -44, -14, 14, 44, 74];
        for (j = 0; j < cols.length; j++) {
          var an = cols[j] * D2R; x = CX + 0.62 * rw * Math.sin(an); var cw = 2.0 + 2.4 * Math.cos(an);
          c.fillStyle = PAL.aluHi; c.fillRect(x - cw / 2, y0, cw * 0.55, y1 - y0 + 4);
          c.fillStyle = PAL.aluDark; c.fillRect(x - cw / 2 + cw * 0.55, y0, cw * 0.45, y1 - y0 + 4);
        }

        // 4. Collaborateurs & postes de travail strictement à l'intérieur
        var nd = 3 + Math.floor(rnd() * 2), np = 5 + Math.floor(rnd() * 3), tries = 0, px = [];
        function placeInside(rf, phi) {
          var X0 = rf * (rw - 12) * Math.sin(phi);
          return { x: CX + X0, y: yN(k, X0) - 7.5 };
        }
        for (i = 0; i < nd; i++) {
          var p = placeInside(rr(0.28, 0.82), rr(-58, 58) * D2R);
          c.fillStyle = '#1c1814'; c.fillRect(p.x - 10, p.y - 8.5, 20, 1.8);
          c.fillRect(p.x - 9, p.y - 6.7, 1.2, 6.7); c.fillRect(p.x + 7.8, p.y - 6.7, 1.2, 6.7);
          c.fillStyle = PAL.aluHi; c.fillRect(p.x - 10, p.y - 9, 20, 0.7);
          c.fillStyle = '#e0f2fe'; c.fillRect(p.x + 1.5, p.y - 14.2, 6.2, 4.4);
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.42;
          c.drawImage(SPR, p.x - 2.5, p.y - 18, 14, 14);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
          human(p.x - 2.6, p.y, 20.5, SILC[Math.floor(rnd() * 5)], { seat: 1, fem: rnd() < 0.42 });
          px.push(p.x - 2.6);
        }

        while (px.length < np + 3 && tries++ < 35) {
          var q = placeInside(rr(0.25, 0.84), rr(-60, 60) * D2R), ok = true;
          for (i = 0; i < px.length; i++) if (Math.abs(px[i] - q.x) < 9.5) ok = false;
          if (!ok) continue; px.push(q.x);
          var isPair = rnd() < 0.45;
          human(q.x, q.y, rr(23.5, 27.5), SILC[Math.floor(rnd() * 5)], { fem: rnd() < 0.42, talk: isPair });
          if (isPair) {
            var q2 = { x: q.x + 6.4, y: q.y };
            human(q2.x, q2.y, rr(23.0, 27.0), SILC[Math.floor(rnd() * 5)], { fem: rnd() < 0.5, talk: 1 });
            px.push(q2.x);
          }
        }

        // 5. Vitrage extérieur : clair sur Brique, verre foncé architectural sur Énergie
        var facadeGlass = c.createLinearGradient(0, y0, 0, y1);
        facadeGlass.addColorStop(0, PAL.facadeTintTop);
        facadeGlass.addColorStop(0.5, PAL.facadeTintMid);
        facadeGlass.addColorStop(1, PAL.facadeTintBot);
        c.fillStyle = facadeGlass;
        c.fillRect(CX - rw, y0, 2 * rw, y1 - y0 + 4);

        // Reflet net du ciel nocturne en haut du vitrage
        var skyRef = c.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * 0.56);
        skyRef.addColorStop(0, PAL.glassSky + '0.24)');
        skyRef.addColorStop(1, PAL.glassSky + '0)');
        c.fillStyle = skyRef;
        c.fillRect(CX - rw, y0, 2 * rw, y1 - y0 + 4);

        // Reflets spéculaires courbes ultra-nets
        var spec1 = c.createLinearGradient(CX - rw * 0.48, 0, CX - rw * 0.34, 0);
        spec1.addColorStop(0, 'rgba(255,255,255,0)');
        spec1.addColorStop(0.45, 'rgba(255,255,255,0.20)');
        spec1.addColorStop(0.7, 'rgba(215,240,255,0.08)');
        spec1.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = spec1;
        c.fillRect(CX - rw * 0.48, y0, rw * 0.14, y1 - y0 + 4);

        c.fillStyle = 'rgba(255,255,255,0.14)';
        c.fillRect(CX - rw * 0.31, y0, rw * 0.014, y1 - y0 + 4);
        c.fillStyle = 'rgba(215,240,255,0.10)';
        c.fillRect(CX + rw * 0.30, y0, rw * 0.042, y1 - y0 + 4);

        // Meneaux verticaux (dorés pour Brique, verre foncé graphite pour Énergie)
        for (j = -13; j <= 13; j++) {
          var th = j * 6.5 * D2R; x = CX + rw * Math.sin(th); var cs = Math.cos(th);
          var mw = 1.0 + 1.25 * cs;
          c.fillStyle = 'rgba(7, 10, 16, ' + (0.68 + 0.28 * cs).toFixed(2) + ')';
          c.fillRect(x - mw / 2, y0, mw, y1 - y0 + 4);
          c.fillStyle = (B4_STATE.domain === 'brique' ? 'rgba(247, 223, 156, ' : 'rgba(74, 175, 130, ') + (0.42 * cs).toFixed(2) + ')';
          c.fillRect(x + (th > 0 ? -mw * 0.5 - 0.6 : mw * 0.5), y0, 0.6, y1 - y0 + 4);
        }

        // Courbure cylindrique réaliste
        var ed = c.createLinearGradient(CX - rw, 0, CX + rw, 0);
        ed.addColorStop(0, 'rgba(1, 3, 8, 0.94)');
        ed.addColorStop(0.05, 'rgba(2, 5, 12, 0.64)');
        ed.addColorStop(0.16, 'rgba(3, 7, 16, 0.18)');
        ed.addColorStop(0.30, 'rgba(3, 7, 16, 0)');
        ed.addColorStop(0.70, 'rgba(3, 7, 16, 0)');
        ed.addColorStop(0.84, 'rgba(3, 7, 16, 0.20)');
        ed.addColorStop(0.95, 'rgba(2, 5, 12, 0.64)');
        ed.addColorStop(1, 'rgba(1, 3, 8, 0.94)');
        c.fillStyle = ed;
        c.fillRect(CX - rw, y0, 2 * rw, y1 - y0 + 4);
        c.restore();
      }

      // Dalle de balcon (métal doré sur Brique, verre foncé sur Énergie)
      function drawSlab(k) {
        var a = aR(k), X;
        for (var d = 0; d < 5; d++) {
          c.beginPath();
          for (X = -a + 3; X <= a - 3; X += 3) { var y = yN(k, X) + 3.4 + d; if (X === -a + 3) c.moveTo(CX + X, y); else c.lineTo(CX + X, y); }
          c.strokeStyle = 'rgba(0,0,0,' + (0.44 * (1 - d / 5)).toFixed(2) + ')'; c.lineWidth = 1.2; c.stroke();
        }
        c.beginPath();
        for (X = -a; X <= a + 0.01; X += 2) { var yy = yN(k, X) - 3; if (X === -a) c.moveTo(CX + X, yy); else c.lineTo(CX + X, yy); }
        for (X = a; X >= -a - 0.01; X -= 2) c.lineTo(CX + X, yN(k, X) + 3);
        c.closePath();
        var g = c.createLinearGradient(CX - a, 0, CX + a, 0);
        g.addColorStop(0, PAL.aluDark);
        g.addColorStop(0.22, PAL.aluMid);
        g.addColorStop(0.50, PAL.aluSpec);
        g.addColorStop(0.78, PAL.aluMid);
        g.addColorStop(1, PAL.aluDark);
        c.fillStyle = g; c.fill();

        c.beginPath();
        for (X = -a; X <= a + 0.01; X += 2) { var y2 = yN(k, X) - 3; if (X === -a) c.moveTo(CX + X, y2); else c.lineTo(CX + X, y2); }
        c.strokeStyle = B4_STATE.domain === 'brique' ? 'rgba(255, 250, 224, 0.92)' : 'rgba(125, 215, 175, 0.78)';
        c.lineWidth = 0.85; c.stroke();

        // Fin filet lumineux net sous la dalle (sans halo flou excessif)
        c.beginPath();
        for (X = -a + 3; X <= a - 3 + 0.01; X += 2) { var y3 = yN(k, X) + 3.4; if (X === -a + 3) c.moveTo(CX + X, y3); else c.lineTo(CX + X, y3); }
        c.strokeStyle = PAL.edgeLed; c.lineWidth = 1.1; c.stroke();
      }

      // Garde-corps vitré avec main courante dorée (Brique) ou verre foncé (Énergie)
      function drawRail(k) {
        var a = aR(k), X, th;
        c.beginPath();
        for (X = -a + 1; X <= a - 1 + 0.01; X += 2) { var y = yN(k, X) - 11; if (X === -a + 1) c.moveTo(CX + X, y); else c.lineTo(CX + X, y); }
        for (X = a - 1; X >= -a + 1 - 0.01; X -= 2) c.lineTo(CX + X, yN(k, X) - 3);
        c.closePath();
        c.fillStyle = B4_STATE.domain === 'brique' ? 'rgba(225, 240, 255, 0.14)' : 'rgba(6, 48, 32, 0.38)';
        c.fill();

        for (th = -84; th <= 84; th += 4) {
          var x = CX + (a - 1) * Math.sin(th * D2R), cs = Math.cos(th * D2R);
          c.strokeStyle = (B4_STATE.domain === 'brique' ? 'rgba(255, 245, 215, ' : 'rgba(95, 195, 150, ') + (0.16 + 0.30 * cs).toFixed(2) + ')';
          c.lineWidth = 0.4 + 0.45 * cs;
          c.beginPath(); c.moveTo(x, yN(k, x - CX) - 3); c.lineTo(x, yN(k, x - CX) - 11); c.stroke();
        }
        c.beginPath();
        for (X = -a + 1; X <= a - 1 + 0.01; X += 2) { var y4 = yN(k, X) - 11; if (X === -a + 1) c.moveTo(CX + X, y4); else c.lineTo(CX + X, y4); }
        c.strokeStyle = PAL.aluSpec; c.lineWidth = 1.1; c.stroke();
      }

      function drawCurvedCrownText(txt, fontSpec, yCenter, arcSag, isMain) {
        c.save();
        c.font = fontSpec;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        var totalW = 0, i, widths = [];
        var letterSpacing = isMain ? 3.2 : 4.2;
        for (i = 0; i < txt.length; i++) {
          var w = c.measureText(txt[i]).width;
          widths.push(w);
          totalW += w + (i < txt.length - 1 ? letterSpacing : 0);
        }
        var curX = CX - totalW / 2;
        var halfSpan = aR(15) - 14;
        for (i = 0; i < txt.length; i++) {
          var chCenter = curX + widths[i] / 2;
          var u = Math.max(-1, Math.min(1, (chCenter - CX) / halfSpan));
          var yOff = -arcSag * Math.sqrt(Math.max(0, 1 - u * u)) + arcSag * 0.65;
          var slope = (u * arcSag) / (halfSpan * Math.sqrt(Math.max(0.15, 1 - u * u)));
          var angle = Math.atan(slope) * 0.65;

          c.save();
          c.translate(chCenter, yCenter + yOff);
          c.rotate(angle);
          c.fillStyle = 'rgba(0, 0, 0, 0.94)';
          c.fillText(txt[i], 0.9, 1.2);
          var gr = c.createLinearGradient(0, -10, 0, 10);
          gr.addColorStop(0, PAL.crownTxtTop);
          gr.addColorStop(1, PAL.crownTxtBot);
          c.fillStyle = gr;
          c.fillText(txt[i], 0, 0);
          c.restore();

          curX += widths[i] + letterSpacing;
        }
        c.restore();
      }

      // Enseigne sommitale lisse centrée (dorée pour Brique, verre foncé pour Énergie)
      function drawSmoothCrown(mode, domain) {
        var k = 15, rw = aR(k) - 3;
        var yTop = 76;
        var yBot = yN(k, 0) - 3;

        c.save();
        c.beginPath();
        for (var X = -rw; X <= rw + 0.01; X += 2) {
          var yt = yTop - bR(16) * Math.sqrt(Math.max(0, 1 - (X / rw) * (X / rw)));
          if (X === -rw) c.moveTo(CX + X, yt); else c.lineTo(CX + X, yt);
        }
        for (var X2 = rw; X2 >= -rw - 0.01; X2 -= 2) {
          c.lineTo(CX + X2, yN(k, X2) - 3);
        }
        c.closePath();
        c.clip();

        var g = c.createLinearGradient(CX - rw, 0, CX + rw, 0);
        g.addColorStop(0, PAL.crownSide);
        g.addColorStop(0.24, PAL.crownMid);
        g.addColorStop(0.50, PAL.crownCenter);
        g.addColorStop(0.76, PAL.crownMid);
        g.addColorStop(1, PAL.crownSide);
        c.fillStyle = g;
        c.fillRect(CX - rw, yTop - 16, 2 * rw, yBot - yTop + 26);

        var spec = c.createLinearGradient(CX - rw * 0.45, 0, CX - rw * 0.28, 0);
        spec.addColorStop(0, 'rgba(255,255,255,0)');
        spec.addColorStop(0.5, 'rgba(255,255,255,0.11)');
        spec.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = spec;
        c.fillRect(CX - rw * 0.45, yTop - 16, rw * 0.17, yBot - yTop + 26);

        var line1 = (mode === 'veille') ? 'LE RADAR DU MARCHÉ' : 'LA TOUR DE BABEL';
        var line2 = (domain === 'brique') ? 'BRIQUE' : 'ÉNERGIE';
        var f1 = (mode === 'veille') ? '700 15.5px Cinzel,Georgia,serif' : '700 17.5px Cinzel,Georgia,serif';
        drawCurvedCrownText(line1, f1, 106, 9.5, true);
        drawCurvedCrownText(line2, '600 11.5px Inter,sans-serif', 132, 8.5, false);
        c.restore();

        c.beginPath();
        for (var X3 = -rw; X3 <= rw + 0.01; X3 += 2) {
          var yRim = yTop - bR(16) * Math.sqrt(Math.max(0, 1 - (X3 / rw) * (X3 / rw)));
          if (X3 === -rw) c.moveTo(CX + X3, yRim); else c.lineTo(CX + X3, yRim);
        }
        c.strokeStyle = PAL.aluHi;
        c.lineWidth = 1.4;
        c.stroke();
      }

      // =========================================================================
      // REZ-DE-CHAUSSÉE ULTRA-RÉALISTE DESIGN MODERNE (yc(1) -> GY = 914) :
      // Architecture contemporaine de siège social :
      // - Double hauteur vitrée sans cadre lourd, plafond bois-laiton & gorges LED linéaires
      // - Mur sculptural en travertin sombre rainuré + totem numérique vertical
      // - Banque d'accueil monolithe rétro-éclairée avec 2 postes d'accueil
      // - Salon d'attente design contemporain (canapé bas, 2 fauteuils lounge, table basse)
      // - Grande porte tambour vitrée motorisée & parvis en dalles de granit nettes
      // =========================================================================
      function drawLobby() {
        var rw = aR(1) - 5.5, j, x, X, top = function (X) { return yN(1, X) + 3; };
        c.save();
        c.beginPath();
        for (X = -rw; X <= rw + 0.01; X += 2) { var y = top(X); if (X === -rw) c.moveTo(CX + X, y); else c.lineTo(CX + X, y); }
        c.lineTo(CX + rw, GY); c.lineTo(CX - rw, GY); c.closePath();
        c.clip();

        // 1. Volume intérieur clair chaleureux d'un grand hall contemporain
        var g = c.createLinearGradient(0, yc(1) - 10, 0, GY);
        g.addColorStop(0, '#fffdf7');
        g.addColorStop(0.32, '#f5e4c3');
        g.addColorStop(0.72, '#c49a64');
        g.addColorStop(1, '#594025');
        c.fillStyle = g;
        c.fillRect(CX - rw, yc(1) - 10, 2 * rw, GY - yc(1) + 10);

        var rg = c.createRadialGradient(CX, GY - 34, 4, CX, GY - 34, rw * 0.95);
        rg.addColorStop(0, 'rgba(255, 254, 248, 0.88)');
        rg.addColorStop(0.55, 'rgba(250, 232, 192, 0.36)');
        rg.addColorStop(1, 'rgba(18, 16, 14, 0.34)');
        c.fillStyle = rg;
        c.fillRect(CX - rw, yc(1) - 10, 2 * rw, GY - yc(1) + 10);

        // 2. Plafond architectural contemporain à lames & rubans LED continus
        c.fillStyle = 'rgba(32, 24, 16, 0.28)';
        c.fillRect(CX - rw, yc(1) + 2, 2 * rw, 9);
        for (j = -11; j <= 11; j++) {
          x = CX + rw * 0.92 * Math.sin(j * 8 * D2R);
          var yy = yN(1, x - CX) + 8.5;
          c.fillStyle = '#ffffff';
          c.fillRect(x - 2.6, yy - 0.6, 5.2, 1.2);
        }
        // Luminaires linéaires architecturaux suspendus
        [-84, 84].forEach(function (lx) {
          c.strokeStyle = 'rgba(40, 32, 22, 0.55)'; c.lineWidth = 0.65;
          c.beginPath();
          c.moveTo(CX + lx - 18, yc(1) + 7); c.lineTo(CX + lx - 18, yc(1) + 17);
          c.moveTo(CX + lx + 18, yc(1) + 7); c.lineTo(CX + lx + 18, yc(1) + 17);
          c.stroke();
          c.fillStyle = '#ffffff';
          c.fillRect(CX + lx - 21, yc(1) + 17, 42, 2.0);
        });

        // 3. Paroi architecturale arrière en travertin sombre rainuré + ascenseurs vitrés au fond
        c.fillStyle = '#241d17';
        c.fillRect(CX - 126, GY - 54, 86, 54);
        // Rainures verticales fines sur le mur en pierre sombre
        c.fillStyle = 'rgba(255, 248, 230, 0.08)';
        for (var rx = -122; rx <= -44; rx += 4) {
          c.fillRect(CX + rx, GY - 54, 1, 54);
        }
        // Enseigne murale rétro-éclairée minimaliste derrière la réception
        c.fillStyle = '#fff9e6';
        c.fillRect(CX - 102, GY - 42, 36, 4.5);
        c.fillStyle = 'rgba(255, 249, 230, 0.45)';
        c.fillRect(CX - 94, GY - 35, 20, 1.4);

        // Réceptionniste debout/assis derrière la banque d'accueil + écran fin
        human(CX - 82, GY - 15, 24.5, '#12151e', { fem: 1, seat: 1 });
        c.fillStyle = '#e0f2fe';
        c.fillRect(CX - 70, GY - 26, 7.5, 4.8);

        // Banque d'accueil monolithe contemporaine (pierre noire + gorge LED chaude horizontale + plateau clair)
        c.fillStyle = '#12100e';
        c.fillRect(CX - 122, GY - 18, 78, 18);
        c.fillStyle = '#fff3cf';
        c.fillRect(CX - 124, GY - 20.5, 82, 2.5);
        c.fillStyle = '#ffe299';
        c.fillRect(CX - 120, GY - 11, 74, 1.3);

        // 4. Zone Lounge moderne à droite : mur de verre dépoli, canapé bas contemporain,
        //    fauteuil design, table basse & plante architecturale haute
        c.fillStyle = '#1f1b18';
        c.fillRect(CX + 42, GY - 54, 84, 54);
        c.fillStyle = 'rgba(255, 250, 238, 0.14)';
        c.fillRect(CX + 46, GY - 50, 76, 46);

        // Canapé moderne bas en cuir cognac/anthracite
        c.fillStyle = '#191614';
        c.fillRect(CX + 48, GY - 13, 34, 13);
        c.fillStyle = '#3b2c22';
        c.fillRect(CX + 49, GY - 11, 32, 4.5);
        // Table basse architecturale
        c.fillStyle = '#e2e8f0';
        c.fillRect(CX + 86, GY - 6.5, 16, 1.4);
        c.fillStyle = '#1e2430';
        c.fillRect(CX + 88, GY - 5.1, 1.3, 5.1);
        c.fillRect(CX + 99, GY - 5.1, 1.3, 5.1);
        // Fauteuil lounge contemporain
        c.fillStyle = '#191614';
        c.fillRect(CX + 106, GY - 14, 16, 14);
        c.fillStyle = '#3b2c22';
        c.fillRect(CX + 107, GY - 11.5, 14, 4.5);
        // Plante architecturale en bac minéral
        c.fillStyle = '#14171f';
        c.fillRect(CX + 30, GY - 11, 8, 11);
        c.fillStyle = '#1b3b28';
        c.beginPath(); c.arc(CX + 34, GY - 16, 5.5, 0, 6.283); c.fill();
        c.beginPath(); c.arc(CX + 31, GY - 21, 4.2, 0, 6.283); c.fill();

        // 5. Grande porte tambour vitrée motorisée au centre + auvent contemporain
        c.fillStyle = '#090b10'; c.fillRect(CX - 23, GY - 60, 46, 60);
        c.fillStyle = '#fff9eb'; c.fillRect(CX - 20.5, GY - 57.5, 19, 57.5); c.fillRect(CX + 1.5, GY - 57.5, 19, 57.5);
        c.fillStyle = PAL.aluHi; c.fillRect(CX - 0.8, GY - 58, 1.6, 58);
        c.fillStyle = '#94a3b8'; c.fillRect(CX - 5.5, GY - 32, 1.5, 11); c.fillRect(CX + 4.0, GY - 32, 1.5, 11);
        // Auvent architectural fin avec sous-face lumineuse
        c.fillStyle = '#10131a'; c.fillRect(CX - 30, GY - 63, 60, 3.8);
        c.fillStyle = '#fff4d4'; c.fillRect(CX - 29, GY - 59.5, 58, 1.1);

        // 6. Colonnes porteuses cylindriques élancées du RDC
        for (j = -7; j <= 7; j++) {
          var th = j * 11 * D2R; x = CX + rw * Math.sin(th); var cs = Math.cos(th), cw = 2.0 + 3.8 * cs;
          c.fillStyle = PAL.aluHi; c.fillRect(x - cw / 2, yc(1) - 10, cw * 0.6, GY - yc(1) + 10);
          c.fillStyle = PAL.aluDark; c.fillRect(x - cw / 2 + cw * 0.6, yc(1) - 10, cw * 0.4, GY - yc(1) + 10);
        }

        // 7. Reflets vitrés nets du RDC (sans flou)
        var ed = c.createLinearGradient(CX - rw, 0, CX + rw, 0);
        ed.addColorStop(0, 'rgba(2,5,12,.88)'); ed.addColorStop(0.12, 'rgba(2,5,12,.28)'); ed.addColorStop(0.3, 'rgba(2,5,12,0)'); ed.addColorStop(0.7, 'rgba(2,5,12,0)'); ed.addColorStop(0.88, 'rgba(2,5,12,.28)'); ed.addColorStop(1, 'rgba(2,5,12,.88)');
        c.fillStyle = ed; c.fillRect(CX - rw, yc(1) - 10, 2 * rw, GY - yc(1) + 10);
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(CX - rw * 0.48, yc(1) - 10, rw * 0.085, GY - yc(1) + 10);
        c.restore();
        c.fillStyle = '#080a0f'; c.fillRect(CX - rw - 2, GY - 3, 2 * rw + 4, 3);
      }

      // Silhouette réaliste d'un dirigeant en costume trois-pièces vu de dos entrant par la porte
      function executiveEnteringDoor(x, fy, sc) {
        c.save();
        c.translate(x, fy);
        c.scale(sc, sc);

        var suitGrad = c.createLinearGradient(-10, -68, 10, 0);
        suitGrad.addColorStop(0, '#1e2430');
        suitGrad.addColorStop(0.3, '#0b0e14');
        suitGrad.addColorStop(0.7, '#090b10');
        suitGrad.addColorStop(1, '#232936');

        c.fillStyle = '#141214';
        c.beginPath(); c.ellipse(0, -62.5, 4.1, 5.0, 0, 0, 6.283); c.fill();
        c.fillStyle = 'rgba(241, 245, 249, 0.78)';
        c.fillRect(-2.1, -57.2, 4.2, 1.3);

        c.fillStyle = suitGrad;
        c.beginPath();
        c.moveTo(-8.2, -52.5);
        c.quadraticCurveTo(-8.0, -56.0, -3.2, -56.2);
        c.lineTo(3.2, -56.2);
        c.quadraticCurveTo(8.0, -56.0, 8.2, -52.5);
        c.lineTo(6.6, -31.5);
        c.lineTo(7.1, -26.5);
        c.lineTo(-7.1, -26.5);
        c.lineTo(-6.6, -31.5);
        c.closePath();
        c.fill();

        c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(0, -35); c.lineTo(0, -26.8); c.stroke();

        c.fillStyle = '#0a0c12';
        c.beginPath();
        c.moveTo(-5.6, -27); c.lineTo(-0.7, -27);
        c.lineTo(-1.3, -1.5); c.lineTo(-5.8, -1.5); c.lineTo(-5.0, -3.5);
        c.closePath(); c.fill();

        c.beginPath();
        c.moveTo(0.7, -27); c.lineTo(5.6, -27);
        c.lineTo(6.0, -4.0); c.lineTo(7.3, -2.5); c.lineTo(2.0, -2.5);
        c.closePath(); c.fill();

        c.fillStyle = suitGrad;
        c.beginPath();
        c.moveTo(-8.2, -53.2); c.lineTo(-5.9, -52.8);
        c.lineTo(-7.0, -29.5); c.lineTo(-9.3, -29.8);
        c.closePath(); c.fill();

        c.beginPath();
        c.moveTo(5.9, -52.8); c.lineTo(8.2, -53.2);
        c.lineTo(9.5, -29.8); c.lineTo(7.2, -29.5);
        c.closePath(); c.fill();

        c.fillStyle = '#14100d';
        c.fillRect(6.2, -30.2, 10.4, 7.6);
        c.strokeStyle = 'rgba(244, 213, 141, 0.48)';
        c.lineWidth = 0.65;
        c.strokeRect(6.4, -30.0, 10.0, 7.2);

        c.strokeStyle = 'rgba(' + PAL.spill + ', 0.58)';
        c.lineWidth = 0.85;
        c.beginPath();
        c.arc(0, -62.5, 4.3, -2.4, -0.7);
        c.stroke();
        c.beginPath();
        c.moveTo(-7.8, -54.2);
        c.quadraticCurveTo(0, -57.2, 7.8, -54.2);
        c.stroke();

        c.restore();
      }

      // Parvis en dalles de granit sombre ultra-net (ZÉRO c.filter='blur' !)
      function drawGround() {
        var g = c.createLinearGradient(0, GY, 0, H); g.addColorStop(0, '#090c12'); g.addColorStop(1, '#020306');
        c.fillStyle = g; c.fillRect(0, GY, W, H - GY);

        // Reflet architectural net du hall sur le parvis poli (sans filtre flou)
        c.save();
        c.translate(0, 2 * GY);
        c.scale(1, -1);
        c.globalAlpha = 0.32;
        c.drawImage(cv, 0, (GY - 64) * SC, W * SC, 64 * SC, 0, GY - 64, W, 64);
        c.restore();

        var fd = c.createLinearGradient(0, GY, 0, GY + 66); fd.addColorStop(0, 'rgba(2,3,6,0.15)'); fd.addColorStop(1, 'rgba(2,3,6,1)');
        c.fillStyle = fd; c.fillRect(0, GY, W, 66);
        var sp = c.createRadialGradient(CX, GY + 4, 2, CX, GY + 4, 200); sp.addColorStop(0, 'rgba(' + PAL.spill + ',.28)'); sp.addColorStop(1, 'rgba(' + PAL.spill + ',0)');
        c.save(); c.translate(0, GY); c.scale(1, 0.2); c.translate(0, -GY - 4); c.fillStyle = sp; c.fillRect(0, GY - 40, W, 300); c.restore();
        c.strokeStyle = 'rgba(148,163,184,.09)'; c.lineWidth = 0.9;
        [8, 18, 32, 52].forEach(function (d) { c.beginPath(); c.moveTo(0, GY + d); c.lineTo(W, GY + d); c.stroke(); });
        for (var i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(CX + i * 20, GY); c.lineTo(CX + i * 70, H); c.stroke(); }

        var mx = CX, fy = GY + 21, sc = 0.84;
        c.save(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.ellipse(mx, fy + 0.5, 10, 2.2, 0, 0, 6.283); c.fill(); c.restore();
        c.save(); c.globalAlpha = 0.24; c.translate(0, fy * (1 + 0.34)); c.scale(1, -0.34); executiveEnteringDoor(mx, fy, sc); c.restore();
        executiveEnteringDoor(mx, fy, sc);
      }

      function drawTower(domain, mode) {
        PAL = PALS[domain]; SPR = makeGlow(PAL.coreGlow); seed = 20261215;
        c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H);
        var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#010205'); bg.addColorStop(1, '#040710');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        for (var k = 14; k >= 1; k--) drawFloorInterior(k);
        drawLobby();
        drawSmoothCrown(mode, domain);
        for (k = 15; k >= 1; k--) { drawSlab(k); if (k <= 14) drawRail(k); }
        drawGround();
      }

      // =========================================================================
      // SURCOUCHE INTERACTIVE SANS CARRÉ DE DESSIN :
      // Reflet vitré doux qui suit la courbe cylindrique + arête LED du balcon
      // =========================================================================
      var ov = document.getElementById('b4Ov');
      function floorPoly(k) {
        var a = aR(k), X, pts = [];
        for (X = -a; X <= a + 0.01; X += 6) pts.push((CX + X).toFixed(1) + ',' + (yN(k + 1, X) + 3).toFixed(1));
        for (X = a; X >= -a - 0.01; X -= 6) pts.push((CX + X).toFixed(1) + ',' + (yN(k, X) + 3).toFixed(1));
        return pts.join(' ');
      }
      function balconyArcPath(k) {
        var a = aR(k), d = '';
        for (var X = -a; X <= a + 0.01; X += 6) {
          var y = yN(k, X);
          d += (X === -a ? 'M' : 'L') + (CX + X).toFixed(1) + ',' + y.toFixed(1);
        }
        return d;
      }

      function buildOverlay() {
        var s = '<defs>' +
          '<linearGradient id="b4GlassSheen" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>' +
            '<stop offset="22%" stop-color="#ffffff" stop-opacity="0.16"/>' +
            '<stop offset="50%" stop-color="#ffffff" stop-opacity="0.22"/>' +
            '<stop offset="78%" stop-color="#ffffff" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
          '</linearGradient>' +
        '</defs>';
        for (var k = 14; k >= 1; k--) {
          var y = yc(k), n = k < 10 ? '0' + k : k, pl = floorPoly(k), arc = balconyArcPath(k), ex = CX + aR(k);
          s += '<g class="b4-floor" data-k="' + k + '">' +
            '<polygon class="glass-highlight" points="' + pl + '" fill="url(#b4GlassSheen)"/>' +
            '<polygon class="shape" points="' + pl + '"/>' +
            '<path class="balcony-beam" d="' + arc + '"/>' +
            '<circle class="dot" cx="' + (ex + 1).toFixed(1) + '" cy="' + y + '" r="3.2"/>' +
            '<line class="ln" x1="' + (ex + 1).toFixed(1) + '" y1="' + y + '" x2="395" y2="' + y + '" stroke-width="1.4"/>' +
            '<line class="ln ln-bridge" x1="419" y1="' + y + '" x2="476" y2="' + y + '" stroke-width="0.9"/>' +
            '<circle class="dot" cx="476" cy="' + y + '" r="3.2"/>' +
            '<circle class="bd" cx="407" cy="' + y + '" r="12"/>' +
            '<text class="bt" x="407" y="' + (y + 4) + '" text-anchor="middle">' + n + '</text>' +
          '</g>';
        }
        ov.innerHTML = s;
      }

      buildOverlay();
      drawTower(B4_STATE.domain, B4_STATE.mode);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { drawTower(B4_STATE.domain, B4_STATE.mode); });
      }

      var wrap = document.getElementById('b4Wrap');
      var stage = document.getElementById('b4Stage');
      var rowsEl = document.getElementById('b4Rows');
      var tower = document.getElementById('b4Tower');
      var NF = new Intl.NumberFormat('fr-BE', { maximumFractionDigits: 0 });
      function eur(n) { return NF.format(Math.round(n)).replace(/ /g, ' ') + ' €'; }
      function annual(k, idx) {
        var dm = B4_STATE.domain === 'brique' ? 0 : 1;
        var base = 2400 + ((k * 37 + idx * 91 + dm * 53) % 17) * 850;
        return [Math.round(base / 50) * 50, Math.round(base * (0.55 + ((k * 13 + idx * 7) % 9) * 0.07) / 50) * 50];
      }
      var PER = [1, 1 / 365];
      function sk(k) { return B4_STATE.mode + '-' + B4_STATE.domain + '-' + k; }
      function nbFound() {
        var n = 0;
        for (var k = 1; k <= 14; k++) if (B4_STATE.sel[sk(k)] !== undefined) n++;
        return n;
      }

      function renderRows() {
        var dom = B4_STATE.domain;
        var veille = B4_STATE.mode === 'veille';
        var lab = dom === 'brique' ? 'Brique' : 'Énergie';
        wrap.dataset.domain = dom;

        document.getElementById('b4Ptitle').innerHTML =
          '<div>' +
            '<div>' + (veille ? 'Radar du marché (' + lab + ')' : 'Modèles de performance &amp; détection des pertes (' + lab + ')') + '</div>' +
            '<span class="b4-ptitle-sub">' + (veille
              ? 'Surveillez les signaux clés du marché pour anticiper les évolutions, éviter les pertes et mieux décider.'
              : 'Transformez chaque jargon technique en information décisionnelle claire pour piloter vos arbitrages.') + '</span>' +
          '</div>' +
          '<span style="color:#94a3b8; font-size:11px; white-space:nowrap;"><b style="color:var(--acc);">' + nbFound() + '</b> / 14 ' + (veille ? 'signaux' : 'jargons') + ' choisis</span>';
        document.getElementById('b4H2').textContent = veille ? 'Radar' : 'Jargon';

        var html = '';
        for (var k = 14; k >= 1; k--) {
          var ix = B4_STATE.sel[sk(k)];
          var open = ix !== undefined;
          var ent = open ? getEntry(B4_STATE.mode, dom, k, ix) : null;
          var opts = '<option value=""' + (open ? '' : ' selected') + ' disabled>' + (veille ? 'Choisir un signal…' : 'Choisir un jargon…') + '</option>';
          for (var j = 0; j < 3; j++) {
            opts += '<option value="' + j + '"' + (j === ix ? ' selected' : '') + '>' + getEntry(B4_STATE.mode, dom, k, j)[0] + '</option>';
          }
          var dis = open ? '' : ' disabled';
          var pgHtml = '';
          if (!open) {
            for (var p = 0; p < 2; p++) pgHtml += '<div class="b4-cell"><span class="l">− <i class="b4-mask"></i></span><span class="g">+ <i class="b4-mask"></i></span></div>';
          } else if (veille) {
            for (var p = 0; p < 2; p++) pgHtml += '<div class="b4-cell"><span class="l">—</span><span class="g">—</span></div>';
          } else {
            var am = annual(k, ix);
            for (var p = 0; p < 2; p++) pgHtml += '<div class="b4-cell"><span class="l">−' + eur(am[0] * PER[p]) + '</span><span class="g">+' + eur(am[1] * PER[p]) + '</span></div>';
          }

          html += '<div class="b4-grid b4-row" data-k="' + k + '">' +
            '<div class="b4-num">' + (k < 10 ? '0' + k : k) + '</div>' +
            '<div class="b4-actor"><span>' + (function(n){ var sp = n.indexOf(' '); return sp > -1 ? n.slice(0, sp) + '<br/>' + n.slice(sp + 1) : n; })(ACT[dom][k - 1]) + '</span><button type="button" class="info-i-btn" data-actor-info="' + (k - 1) + '" title="Comprendre le rôle de cet acteur">i</button></div>' +
            '<div><select class="b4-jsel' + (open ? '' : ' empty') + '" data-k="' + k + '">' + opts + '</select></div>' +
            '<div><button type="button" class="b4-model-btn" data-act="view" data-k="' + k + '"' + dis + ' title="' + (open ? ent[1] : 'Choisissez d\'abord un jargon') + '">Modèle de<br/>performance associée</button></div>' +
            '<div class="b4-pg-box">' + pgHtml + '</div>' +
            '<div><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="width:100%; padding:4px 5px; font-size:8px; line-height:1.22; flex-direction:column; gap:0;" data-act="ticket" data-k="' + k + '"' + dis + '><span>Ticket expert</span><span>pré-encodé</span></button></div>' +
            '<div><button type="button" class="cockpit-lux-btn" style="width:100%; padding:4px 5px; font-size:8px; line-height:1.22; flex-direction:column; gap:0;" data-act="match" data-k="' + k + '"' + dis + '><span>Mise en relation</span><span>qualifiée</span></button></div>' +
          '</div>';
        }
        rowsEl.innerHTML = html;

        wrap.querySelectorAll('.b4-tab').forEach(function (t) {
          t.setAttribute('aria-selected', (t.dataset.mode === B4_STATE.mode) ? 'true' : 'false');
        });
        var drawer = document.getElementById('b4DomainDrawer');
        if (drawer) drawer.classList.toggle('is-open', !!B4_STATE.domainOpen);
        wrap.querySelectorAll('.b4-dom-btn').forEach(function (d) {
          d.setAttribute('aria-selected', (d.dataset.domain === B4_STATE.domain) ? 'true' : 'false');
        });
        ov.querySelectorAll('.b4-floor').forEach(function (fl) {
          fl.classList.toggle('done', B4_STATE.sel[sk(+fl.dataset.k)] !== undefined);
        });
      }

      function setHighlight(k) {
        ov.querySelectorAll('.b4-floor').forEach(function (fl) { fl.classList.toggle('on', k !== null && +fl.dataset.k === k); });
        rowsEl.querySelectorAll('.b4-row').forEach(function (rw) { rw.classList.toggle('on', k !== null && +rw.dataset.k === k); });
        tower.classList.toggle('has-on', k !== null);
      }

      wrap.querySelector('.b4-tabs').addEventListener('click', function (e) {
        var btn = e.target.closest('.b4-tab');
        if (!btn) return;
        B4_STATE.mode = btn.dataset.mode;
        B4_STATE.domainOpen = true;
        renderRows();
        drawTower(B4_STATE.domain, B4_STATE.mode);
        if (typeof window.v143SyncVeilleMode === 'function') window.v143SyncVeilleMode();
      });

      wrap.querySelector('#b4DomainDrawer').addEventListener('click', function (e) {
        var dBtn = e.target.closest('.b4-dom-btn');
        if (!dBtn) return;
        B4_STATE.domain = dBtn.dataset.domain;
        renderRows();
        drawTower(B4_STATE.domain, B4_STATE.mode);
        if (typeof window.v137MountVeilleInBabel === 'function') window.v137MountVeilleInBabel();
      });

      rowsEl.addEventListener('change', function (e) {
        var selEl = e.target.closest('.b4-jsel');
        if (!selEl || selEl.value === '') return;
        var k = +selEl.dataset.k;
        B4_STATE.sel[sk(k)] = +selEl.value;
        renderRows();
        setHighlight(k);
        var ns = rowsEl.querySelector('.b4-jsel[data-k="' + k + '"]');
        if (ns) ns.focus();
      });

      ov.addEventListener('mouseover', function (e) { var g = e.target.closest('.b4-floor'); if (g) setHighlight(+g.dataset.k); });
      ov.addEventListener('mouseleave', function () { setHighlight(null); });
      rowsEl.addEventListener('mouseover', function (e) { var r = e.target.closest('.b4-row'); if (r) setHighlight(+r.dataset.k); });
      rowsEl.addEventListener('mouseleave', function () { setHighlight(null); });
      ov.addEventListener('click', function (e) {
        var g = e.target.closest('.b4-floor');
        if (!g) return;
        var k = +g.dataset.k;
        setHighlight(k);
        var s = rowsEl.querySelector('.b4-jsel[data-k="' + k + '"]');
        if (s) s.focus();
      });

      var INFO = {
        actor: ['Acteur métier', 'L\'intervenant rencontré dans la chaîne immobilière ou énergétique. Chaque étage (01 à 14) correspond à un acteur précis.'],
        jargon: ['Jargon → Information décisionnelle', 'Les termes techniques utilisés par cet acteur. Le Cockpit traduit chaque jargon obscur en une information décisionnelle claire qui révèle un gain ou une perte mesurable.'],
        jargonV: ['Radars du Marché', 'Les signaux de veille du marché propres à cet étage : anticipez les évolutions réglementaires, financières ou techniques pour éviter les pertes et mieux décider.'],
        model: ['Modèle de performance & Décision', 'La mécanique économique ou technique dissimulée derrière le jargon, traduite en langage décisionnel clair pour arbitrer. Le bouton « Modèle de performance associée » ouvre la fiche et le simulateur détaillé (espace abonné TEHA™).'],
        loss: ['Pertes & gains industrialisés', 'L\'impact financier récurrent généré dans les angles morts, décliné par an et par jour pour piloter vos décisions.'],
        ticket: ['Demande qualifiée', 'Déclenchez immédiatement un ticket expert pré-encodé directement depuis le Cockpit avec tous les paramètres de l\'étage.'],
        match: ['Mise en relation qualifiée', 'Activez la mise en relation qualifiée d\'altitude entre l\'acteur Brique et son homologue Énergie.']
      };

      wrap.querySelector('.b4-head').addEventListener('click', function (e) {
        var b = e.target.closest('.info-i-btn');
        if (!b) return;
        var key = b.dataset.i;
        var item = INFO[key === 'jargon' && B4_STATE.mode === 'veille' ? 'jargonV' : key];
        var modal = document.getElementById('infoModal'), card = document.getElementById('modalCardContent');
        card.className = 'modal-card';
        card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;letter-spacing:.18em;color:#f4d58d;">GUIDE COCKPIT TEHA™</span><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button></div><h3 style="font-size:18px;color:#fff;">' + item[0] + '</h3><p style="font-size:13px;line-height:1.6;color:#cbd5e1;">' + item[1] + '</p>';
        modal.classList.add('is-open');
      });

      rowsEl.addEventListener('click', function (e) {
        var actorInfoBtn = e.target.closest('[data-actor-info]');
        if (actorInfoBtn) {
          e.stopPropagation();
          var aIdx = +actorInfoBtn.dataset.actorInfo;
          var aItem = ACT_INFO[B4_STATE.domain][aIdx];
          var modal = document.getElementById('infoModal');
          var card = document.getElementById('modalCardContent');
          card.className = 'modal-card';
          card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;letter-spacing:.18em;color:#f4d58d;">ACTEUR MÉTIER · ' + (B4_STATE.domain === 'brique' ? 'TOUR BRIQUE' : 'TOUR ÉNERGIE') + '</span><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button></div><h3 style="font-size:18px;color:#fff;">' + aItem[0] + '</h3><p style="font-size:13px;line-height:1.65;color:#cbd5e1;">' + aItem[1] + '</p>';
          modal.classList.add('is-open');
          return;
        }
        var btn = e.target.closest('[data-act]');
        if (!btn) return;
        var act = btn.dataset.act;
        var k = +btn.dataset.k;
        var ix = B4_STATE.sel[sk(k)];
        if (ix === undefined) return;
        var ent = getEntry(B4_STATE.mode, B4_STATE.domain, k, ix);
        var actor = ACT[B4_STATE.domain][k - 1];
        var nStr = k < 10 ? '0' + k : '' + k;
        var modal = document.getElementById('infoModal');
        var card = document.getElementById('modalCardContent');
        card.className = 'modal-card';
        if (act === 'view') {
          card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;letter-spacing:.18em;color:#f4d58d;">MODÈLE DE PERFORMANCE ASSOCIÉ · ÉTAGE ' + nStr + '</span><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button></div><h3 style="font-size:18px;color:#fff;">' + ent[1] + '</h3><p style="font-size:12.5px;color:#94a3b8;">Acteur : <b>' + actor + '</b> · Jargon : <b>' + ent[0] + '</b></p><div style="padding:14px;border-radius:10px;background:#070d19;border:1px solid rgba(244,213,141,0.35);font-size:13px;line-height:1.55;color:#e2e8f0;"><b>Simulateur réservé aux abonnés TEHA™.</b><br/>Ce modèle calcule l\'exposition exacte aux angles morts (Perte : <span style="color:#ff6b6b;">' + ent[2] + '</span> · Gain : <span style="color:#34d399;">' + ent[3] + '</span>).</div>';
        } else if (act === 'ticket') {
          card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;letter-spacing:.18em;color:#f4d58d;">DEMANDE QUALIFIÉE · TICKET EXPERT PRÉ-ENCODÉ · ÉTAGE ' + nStr + '</span><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button></div><h3 style="font-size:18px;color:#fff;">' + actor + ' — ' + ent[0] + '</h3><p style="font-size:12.5px;color:#94a3b8;">Modèle : <b>' + ent[1] + '</b></p><textarea placeholder="Décrivez votre dossier ou le bien concerné…" style="width:100%;min-height:80px;background:#070c16;color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:10px;"></textarea><div style="display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Envoyer la demande qualifiée</button></div>';
        } else {
          var oppDom = B4_STATE.domain === 'brique' ? 'Énergie' : 'Brique';
          var oppAct = ACT[B4_STATE.domain === 'brique' ? 'energie' : 'brique'][k - 1];
          card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;letter-spacing:.18em;color:#f4d58d;">MISE EN RELATION QUALIFIÉE · ÉTAGE ' + nStr + '</span><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button></div><h3 style="font-size:18px;color:#fff;">Synchronisation Brique ↔ Énergie</h3><p style="font-size:13px;line-height:1.55;color:#cbd5e1;">À l\'étage <b>' + nStr + '</b>, <b>' + actor + '</b> est mis en relation qualifiée avec <b>' + oppAct + ' (' + oppDom + ')</b>.</p>';
        }
        modal.classList.add('is-open');
      });

      function fitStage() {
        if (!wrap || !stage) return;
        var isVeille = !!(wrap.querySelector('.b4-tab[data-mode="veille"][aria-selected="true"]'));
        if (isVeille) {
          stage.style.transform = 'none';
          stage.style.width = '100%';
          wrap.style.height = 'auto';
          return;
        }
        stage.style.width = '1460px';
        var w = wrap.clientWidth || screen.clientWidth;
        var s = Math.min((w - 28) / 1460, 1);
        stage.style.transform = 'scale(' + s + ')';
        wrap.style.height = Math.ceil(990 * s + 24) + 'px';
      }
      window.b4FitStage = fitStage;
      window.addEventListener('resize', fitStage);
      renderRows();
      fitStage();
    }


    function selectBabelActor(obj) {
      appState.selectedBabelActor = obj;
      appState.selectedJargonTerm = (obj.jargons && obj.jargons[0]) ? obj.jargons[0] : "";
      renderCockpit();
    }

    function selectBabelActorTab(actorObj, tabName) {
      appState.selectedBabelActor = actorObj;
      appState.selectedJargonTerm = actorObj.jargons[0];
      appState.babelPanelTab = tabName || "jargon";
      const tKey = actorObj.towerKey || "brique";
      appState.babelZoom = tKey;
      openFocusView({ type: "babel_zoom", towerKey: tKey, returnMode: "babel" });
    }

    function zoomBabelTowerWithDefault(towerKey, tabName) {
      appState.babelZoom = towerKey;
      const actors = BABEL_PINS[towerKey] || [];
      if (!appState.selectedBabelActor || appState.selectedBabelActor.towerKey !== towerKey) {
        const isEnergy = towerKey === "energie";
        const towerLabel = isEnergy ? "Tour de Babel de l'Énergie" : "Tour de Babel de l'Immobilier (Brique)";
        appState.selectedBabelActor = { tower: towerLabel, towerKey, ...actors[0] };
        appState.selectedJargonTerm = actors[0].jargons[0];
      }
      if (tabName) appState.babelPanelTab = tabName;
      openFocusView({ type: "babel_zoom", towerKey, returnMode: "babel" });
    }

    function dispatchBabelAction(actionType, explicitActor, explicitJargon) {
      const act = explicitActor || appState.selectedBabelActor;
      if (!act) return;
      const term = explicitJargon || appState.selectedJargonTerm || act.jargons[0];
      const code = "TK-" + Math.floor(100000 + Math.random() * 900000);
      appState.tickets.unshift({
        code,
        type: actionType,
        actor: act.role + " (" + act.tower + ")",
        jargon: term
      });
      renderCockpit();
    }

    function openBabelPlaque(towerKey, tabMode) {
      const isEnergy = towerKey === "energie";
      const actors = BABEL_PINS[towerKey] || [];
      const towerTitle = isEnergy ? "Tour de Babel de l'Énergie (Vert Doré)" : "Tour de Babel de l'Immobilier (Noir Doré · Brique)";
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card modal-card--xl";

      const subtitleMap = {
        jargon: "PLAQUETTE COMPLÈTE DES JARGONS · Cliquez sur un terme pour générer votre Ticket Expert Pré-encodé",
        veille: "PLAQUETTE DE VEILLE · Ce qui change chez chaque acteur du marché",
        calcul: "MÉTHODE DE CALCUL TEHA™ · Chiffrage des pertes quotidiennes et annuelles par acteur"
      };

      card.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <span style="font-size:10.5px; color:${isEnergy ? '#34d399' : '#f4d58d'}; letter-spacing:0.14em;">${towerTitle.toUpperCase()}</span>
            <div style="font-size:14px; color:#f8fafc; margin-top:2px;">${subtitleMap[tabMode] || subtitleMap.jargon}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cockpit-lux-btn ${tabMode==='jargon'?'is-active':''}" onclick="openBabelPlaque('${towerKey}', 'jargon')">◈ Jargons</button>
            <button type="button" class="cockpit-lux-btn ${tabMode==='veille'?'is-active':''}" onclick="openBabelPlaque('${towerKey}', 'veille')">⚡ Veille</button>
            <button type="button" class="cockpit-lux-btn ${tabMode==='calcul'?'is-active':''}" onclick="openBabelPlaque('${towerKey}', 'calcul')">🧮 Calcul</button>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:10px;">
          ${actors.map(act => {
            const actObjStr = JSON.stringify({ tower: towerTitle, towerKey, ...act }).replace(/'/g, "&apos;");
            return `
              <div class="luxury-led-cavity" style="padding:12px 14px; border-radius:10px; display:flex; flex-direction:column; gap:7px; border-color:${isEnergy ? 'rgba(52,211,153,0.4)' : 'rgba(244,213,141,0.38)'};">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:12px; color:${isEnergy ? '#6ee7b7' : '#f4d58d'}; letter-spacing:0.05em;">${act.role.toUpperCase()}</strong>
                  <span class="elec-num" style="font-size:10px; color:#fda4af;">-${act.dayLoss} €/j · -${fmt(act.yearLoss)} €/an</span>
                </div>

                ${tabMode === "jargon" ? `
                  <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${act.jargons.map(j => `
                      <button type="button" class="babel-jargon-chip" style="padding:4px 8px; font-size:10px;"
                              onclick='selectBabelActor(${actObjStr}); dispatchBabelAction("Ticket Expert Pré-encodé", ${actObjStr}, "${j.replace(/"/g, "&quot;")}"); closeModal();'>
                        ◈ ${j} → Ticket
                      </button>
                    `).join("")}
                  </div>
                ` : tabMode === "veille" ? `
                  <div style="font-size:11px; color:#e2e8f0; line-height:1.45;">
                    <span style="color:#7dd3fc; font-weight:600;">Ce qui change :</span> ${act.change2026}
                  </div>
                  <div style="display:flex; justify-content:flex-end;">
                    <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:4px 9px; font-size:9px;"
                            onclick='selectBabelActor(${actObjStr}); dispatchBabelAction("Ticket Veille & Arbitrage", ${actObjStr}, "Veille : ${act.role}"); closeModal();'>
                      ⚡ Prendre Ticket Veille →
                    </button>
                  </div>
                ` : `
                  <div style="font-size:11px; color:#e2e8f0; line-height:1.45;">
                    <span style="color:#6ee7b7; font-weight:600;">Formule :</span> ${act.formula}
                  </div>
                  <div style="display:flex; justify-content:flex-end;">
                    <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:4px 9px; font-size:9px;"
                            onclick='selectBabelActor(${actObjStr}); dispatchBabelAction("Ticket Calcul (-${act.dayLoss} €/j)", ${actObjStr}, "${act.jargons[0]}"); closeModal();'>
                      🧮 Générer Ticket Calcul →
                    </button>
                  </div>
                `}
              </div>
            `;
          }).join("")}
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }


    (function () {
      const VEILLE_DATA = [
        {
          id: "reg",
          title: "Veille de la réglementation",
          accent: "#38bdf8",
          month: "Décembre 2026",
          actor: "08 · Administration (Brique) · 11 · Administration énergie",
          info: "Renforcement des exigences PEB Bruxelles & échéances de rénovation minimale.",
          posCode: "F · B2",
          decCode: "E2 · C2",
          cam: "CAM PEB / Brique",
          tcv: "TCV 02 · Conformité",
          altitude: "Altitude 2 · Alerte"
        },
        {
          id: "tech",
          title: "Veille de la technologie",
          accent: "#34d399",
          month: "Décembre 2026",
          actor: "12 · Fabricant · 14 · Ingénieur (Énergie)",
          info: "Nouvelles PAC hybrides compactes adaptées aux immeubles urbains sans local dédié.",
          posCode: "E · B3",
          decCode: "E4 · C3",
          cam: "CAM Énergie",
          tcv: "TCV 03 · Vecteur",
          altitude: "Altitude 3 · Arbitrage"
        },
        {
          id: "prix",
          title: "Veille des prix",
          accent: "#f4d58d",
          month: "Décembre 2026",
          actor: "06 · Analyste du marché · 05 · Fournisseur d'énergie",
          info: "Stabilisation des coûts isolation façade (-4 %) et indexation tarifs gaz/élec (+2,1 %).",
          posCode: "F · B2",
          decCode: "E3 · C2",
          cam: "CAM Facture",
          tcv: "TCV 01 · Coût réel",
          altitude: "Altitude 2 · Chiffrage"
        },
        {
          id: "acteurs",
          title: "Veille des acteurs",
          accent: "#c084fc",
          month: "Décembre 2026",
          actor: "02 · Organisme de contrôle · 01 · Consultant énergie",
          info: "Délais moyens certificateurs & auditeurs PEB raccourcis à 18 jours ouvrables.",
          posCode: "D · B4",
          decCode: "E4 · C4",
          cam: "CAM Connexion",
          tcv: "TCV 04 · Exécution",
          altitude: "Altitude 4 · Pilotage"
        }
      ];

      function getSavedVeille() {
        try { return JSON.parse(localStorage.getItem("teha_veille_saved_v137") || "[]"); }
        catch (e) { return []; }
      }
      window.v137SaveVeilleItem = function (id) {
        const item = VEILLE_DATA.find(x => x.id === id);
        if (!item) return;
        const list = getSavedVeille();
        if (!list.some(x => x.id === id)) {
          list.push({ id: item.id, title: item.title, month: item.month, altitude: item.altitude, info: item.info });
          localStorage.setItem("teha_veille_saved_v137", JSON.stringify(list));
        }
        window.v137MountVeilleInBabel();
      };

      window.v137MountVeilleInBabel = function () {
        const oled = document.getElementById("oledScreen");
        const wrap = oled ? oled.querySelector(".b4-cockpit-wrap") : null;
        if (!oled || !wrap) return;
        const existing = oled.querySelector("#v137VeilleShell");
        if (existing) existing.remove();
        const domain = wrap.dataset.domain === "energie" ? "energie" : "brique";
        const isEnergie = domain === "energie";
        const savedIds = new Set(getSavedVeille().map(x => x.id));
        const shell = document.createElement("div");
        shell.id = "v137VeilleShell";
        shell.className = "v137-veille-shell " + (isEnergie ? "v137-veille-shell--energie" : "v137-veille-shell--brique");
        const topBandeau = isEnergie ? `
          <div class="v145-veille-top-bandeau" aria-hidden="true">
            <div class="v146-lcd-tv-screen">
              <svg viewBox="0 0 380 66" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <!-- Panneau solaire réaliste -->
                  <linearGradient id="v148PvGlass" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#1d4ed8"/>
                    <stop offset="40%" stop-color="#0f2b6b"/>
                    <stop offset="78%" stop-color="#091a44"/>
                    <stop offset="100%" stop-color="#040d24"/>
                  </linearGradient>
                  <linearGradient id="v148PvGlare" x1="0" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
                    <stop offset="48%" stop-color="#93c5fd" stop-opacity="0.06"/>
                    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
                  </linearGradient>
                  <linearGradient id="v148Alu" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#64748b"/>
                    <stop offset="30%" stop-color="#e2e8f0"/>
                    <stop offset="55%" stop-color="#ffffff"/>
                    <stop offset="80%" stop-color="#94a3b8"/>
                    <stop offset="100%" stop-color="#334155"/>
                  </linearGradient>
                  <!-- Éolienne réaliste -->
                  <linearGradient id="v148Blade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#cbd5e1"/>
                    <stop offset="45%" stop-color="#ffffff"/>
                    <stop offset="100%" stop-color="#94a3b8"/>
                  </linearGradient>
                  <!-- Borne de recharge réaliste -->
                  <linearGradient id="v148ChargerBody" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#1e293b"/>
                    <stop offset="28%" stop-color="#475569"/>
                    <stop offset="55%" stop-color="#1e293b"/>
                    <stop offset="100%" stop-color="#090d16"/>
                  </linearGradient>
                  <linearGradient id="v148LedGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#a7f3d0"/>
                    <stop offset="50%" stop-color="#10b981"/>
                    <stop offset="100%" stop-color="#047857"/>
                  </linearGradient>
                  <radialGradient id="v148BoltBg" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stop-color="#34d399" stop-opacity="0.45"/>
                    <stop offset="65%" stop-color="#065f46" stop-opacity="0.16"/>
                    <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
                  </radialGradient>
                </defs>

                <!-- 1. Panneau solaire monocristallin incliné 3D -->
                <g transform="translate(18,7)">
                  <!-- Ombre portée -->
                  <ellipse cx="30" cy="53" rx="22" ry="2.2" fill="rgba(0,0,0,0.65)"/>
                  <!-- Support métal -->
                  <rect x="27.5" y="40" width="5" height="12" fill="url(#v148Alu)"/>
                  <path d="M18 52 L42 52 L39 49 L21 49 Z" fill="#475569" stroke="#1e293b" stroke-width="0.6"/>
                  <!-- Châssis aluminium épaisseur 3D -->
                  <polygon points="4,42 15,8 59,8 48,42" fill="#334155" stroke="#94a3b8" stroke-width="0.8"/>
                  <polygon points="6,40 16,6 60,6 50,40" fill="url(#v148PvGlass)" stroke="#e2e8f0" stroke-width="1.4" stroke-linejoin="round"/>
                  <!-- Grille cellules monocristallines (4 cols × 3 lignes) -->
                  <g stroke="#93c5fd" stroke-width="0.55" opacity="0.82">
                    <line x1="12.6" y1="17.3" x2="56.6" y2="17.3"/>
                    <line x1="9.3" y1="28.6" x2="53.3" y2="28.6"/>
                    <line x1="27" y1="6" x2="17" y2="40"/>
                    <line x1="38" y1="6" x2="28" y2="40"/>
                    <line x1="49" y1="6" x2="39" y2="40"/>
                  </g>
                  <!-- Micro busbars argentés -->
                  <g stroke="rgba(226,232,240,0.28)" stroke-width="0.35">
                    <line x1="21.5" y1="6" x2="11.5" y2="40"/>
                    <line x1="32.5" y1="6" x2="22.5" y2="40"/>
                    <line x1="43.5" y1="6" x2="33.5" y2="40"/>
                    <line x1="54.5" y1="6" x2="44.5" y2="40"/>
                  </g>
                  <!-- Reflet verre -->
                  <polygon points="16,6 42,6 24,40 6,40" fill="url(#v148PvGlare)"/>
                </g>

                <!-- 2. Éolienne tri-pales haute précision avec nacelle -->
                <g transform="translate(142,3)">
                  <ellipse cx="0" cy="58" rx="12" ry="2" fill="rgba(0,0,0,0.68)"/>
                  <!-- Socle béton -->
                  <path d="M-7 58 L7 58 L5 55 L-5 55 Z" fill="#64748b"/>
                  <!-- Mât conique métallique ombré -->
                  <polygon points="-3.6,55 -1.4,21 1.4,21 3.6,55" fill="url(#v148Alu)"/>
                  <!-- Porte technique à la base -->
                  <rect x="-1" y="48" width="2" height="5" rx="0.5" fill="#1e293b"/>
                  <!-- Pale supérieure profilée -->
                  <path d="M-0.4 21 L-2.1 4 Q-1.5 1.2 0.2 1.8 L1.2 21 Z" fill="url(#v148Blade)" stroke="#64748b" stroke-width="0.35"/>
                  <!-- Pale bas-droite profilée -->
                  <path d="M0.6 20.5 L18.5 31.2 Q19.2 33 17 33.4 L-0.4 22.4 Z" fill="url(#v148Blade)" stroke="#64748b" stroke-width="0.35"/>
                  <!-- Pale bas-gauche profilée -->
                  <path d="M-0.6 20.5 L-18.5 31.2 Q-19.2 33 -17 33.4 L0.4 22.4 Z" fill="url(#v148Blade)" stroke="#64748b" stroke-width="0.35"/>
                  <!-- Nacelle / Nez aérodynamique -->
                  <ellipse cx="0" cy="21" rx="3.4" ry="2.8" fill="url(#v148Alu)" stroke="#475569" stroke-width="0.5"/>
                  <circle cx="-0.8" cy="20.2" r="1" fill="#ffffff" opacity="0.85"/>
                </g>

                <!-- 3. Borne de recharge EV ultra-réaliste -->
                <g transform="translate(222,6)">
                  <ellipse cx="17" cy="54.5" rx="18" ry="2.1" fill="rgba(0,0,0,0.72)"/>
                  <!-- Pied métal -->
                  <rect x="3" y="51" width="28" height="3.5" rx="1.2" fill="#334155" stroke="#64748b" stroke-width="0.5"/>
                  <!-- Corps biseauté -->
                  <rect x="5" y="4" width="24" height="47" rx="3.5" fill="url(#v148ChargerBody)" stroke="#64748b" stroke-width="0.9"/>
                  <!-- Bandeau LED d'état -->
                  <rect x="9" y="7.5" width="16" height="2.4" rx="1.2" fill="url(#v148LedGreen)"/>
                  <!-- Écran tactile vitré -->
                  <rect x="8.5" y="12.5" width="17" height="12" rx="1.8" fill="#020816" stroke="#34d399" stroke-width="0.8"/>
                  <path d="M17.5 14.8 L14.6 18.8 L17.1 18.8 L16.2 22.4 L19.6 18.2 L17.0 18.2 Z" fill="#6ee7b7"/>
                  <!-- Lecteur badge RFID -->
                  <rect x="11" y="28" width="12" height="5" rx="1" fill="#0f172a" stroke="#475569" stroke-width="0.6"/>
                  <!-- Câble spiralé réaliste + prise Type 2 -->
                  <path d="M29 19 C36 19 37 31 33 37 C30 41 27 39 27 34" fill="none" stroke="#020617" stroke-width="3.2" stroke-linecap="round"/>
                  <path d="M29 19 C36 19 37 31 33 37 C30 41 27 39 27 34" fill="none" stroke="#64748b" stroke-width="1" stroke-linecap="round"/>
                  <rect x="24.8" y="30" width="4.4" height="6.2" rx="1.2" fill="#334155" stroke="#cbd5e1" stroke-width="0.5"/>
                </g>

                <!-- 4. Symbole d'énergie lumineux -->
                <g transform="translate(328,33)">
                  <circle cx="0" cy="0" r="24" fill="url(#v148BoltBg)"/>
                  <circle cx="0" cy="0" r="16" fill="#021710" stroke="#34d399" stroke-width="1.3"/>
                  <circle cx="0" cy="0" r="13.2" fill="none" stroke="rgba(167,243,208,0.3)" stroke-width="0.6" stroke-dasharray="2 2"/>
                  <polygon points="2.5,-10.5 -6.5,1.5 0.5,1.5 -2.5,10.5 7,-1.5 -0.2,-1.5" fill="url(#v148LedGreen)" stroke="#ecfdf5" stroke-width="0.45" stroke-linejoin="round"/>
                </g>
              </svg>
            </div>
          </div>` : `
          <div class="v145-veille-top-bandeau" aria-hidden="true">
            <div class="v146-lcd-tv-screen" style="background:#0c0907;">
              <svg viewBox="0 0 380 42" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="br148A" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#b84a27"/>
                    <stop offset="50%" stop-color="#943218"/>
                    <stop offset="100%" stop-color="#611c0c"/>
                  </linearGradient>
                  <linearGradient id="br148B" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#a63e20"/>
                    <stop offset="50%" stop-color="#802813"/>
                    <stop offset="100%" stop-color="#521609"/>
                  </linearGradient>
                  <linearGradient id="br148C" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#c95a36"/>
                    <stop offset="50%" stop-color="#9e391c"/>
                    <stop offset="100%" stop-color="#6b210e"/>
                  </linearGradient>
                  <pattern id="br148Wall" width="120" height="36" patternUnits="userSpaceOnUse">
                    <!-- Joint mortier réaliste -->
                    <rect width="120" height="36" fill="#7c756c"/>
                    <!-- Rangée 1 (demi-taille : 57×15px) -->
                    <rect x="1.5" y="1.5" width="57" height="15" rx="1.2" fill="url(#br148A)" stroke="#3d1106" stroke-width="0.5"/>
                    <rect x="61.5" y="1.5" width="57" height="15" rx="1.2" fill="url(#br148C)" stroke="#3d1106" stroke-width="0.5"/>
                    <line x1="2.5" y1="2.5" x2="57" y2="2.5" stroke="#f5a68a" stroke-width="0.6" opacity="0.45"/>
                    <line x1="62.5" y1="2.5" x2="117" y2="2.5" stroke="#f5a68a" stroke-width="0.6" opacity="0.45"/>
                    <!-- Rangée 2 (quinconce, demi-taille : 57×15px) -->
                    <rect x="-28.5" y="19.5" width="57" height="15" rx="1.2" fill="url(#br148B)" stroke="#3d1106" stroke-width="0.5"/>
                    <rect x="31.5" y="19.5" width="57" height="15" rx="1.2" fill="url(#br148A)" stroke="#3d1106" stroke-width="0.5"/>
                    <rect x="91.5" y="19.5" width="57" height="15" rx="1.2" fill="url(#br148B)" stroke="#3d1106" stroke-width="0.5"/>
                    <line x1="32.5" y1="20.5" x2="87" y2="20.5" stroke="#f5a68a" stroke-width="0.6" opacity="0.45"/>
                    <line x1="92.5" y1="20.5" x2="119" y2="20.5" stroke="#f5a68a" stroke-width="0.6" opacity="0.45"/>
                  </pattern>
                </defs>
                <!-- Exactement deux rangées réalistes de briques réduites de moitié -->
                <rect x="0" y="3" width="380" height="36" fill="url(#br148Wall)"/>
              </svg>
            </div>
          </div>`;
        const veilleTitle = isEnergie ? "RADAR DU MARCHÉ ÉNERGIE" : "RADAR DU MARCHÉ BRIQUE";
        const accentColor = isEnergie ? "#6ee7b7" : "#fdba74";
        shell.innerHTML = `
          ${topBandeau}
          <div style="position:relative; z-index:1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; border-bottom:1px solid ${isEnergie ? 'rgba(52,211,153,0.28)' : 'rgba(251,146,60,0.32)'}; padding-bottom:10px;">
            <div>
              <div style="font-size:9px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:${accentColor};">PARTIE 2 · CONNEXION TEHA™</div>
              <div style="font-size:16px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#ffffff; margin-top:2px;">${veilleTitle}</div>
              <div style="font-size:10.5px; font-weight:600; letter-spacing:0.14em; text-transform:uppercase; color:${accentColor}; margin-top:2px;">4 ÉCRANS MENSUELS</div>
            </div>
            <span class="v137-auto-badge">${savedIds.size} alerte(s) sauvegardée(s) dans mon cockpit</span>
          </div>
          <div class="v137-veille-grid" style="position:relative; z-index:1;">
            ${VEILLE_DATA.map(v => {
              const isSaved = savedIds.has(v.id);
              return `
              <div class="v137-veille-lcd">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <span style="font-size:10.5px; font-weight:600; letter-spacing:0.1em; text-transform:uppercase; color:${v.accent};">${v.title}</span>
                  <span class="elec-num" style="font-size:8.8px; color:#f4d58d; padding:2px 7px; border-radius:999px; border:1px solid rgba(244,213,141,0.45); background:rgba(244,213,141,0.1);">${v.month}</span>
                </div>
                <table class="v137-veille-meta-table">
                  <thead>
                    <tr>
                      <th>Information</th>
                      <th>Code position</th>
                      <th>Code décision</th>
                      <th>CAM / TCV</th>
                      <th>Altitude</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style="color:#f1f5f9; max-width:240px;">${v.info}<div style="margin-top:5px; font-size:9px; color:#f4d58d; font-family:'JetBrains Mono',monospace;">Acteur : ${v.actor}</div></td>
                      <td class="elec-num" style="color:#fda4af;">${v.posCode}</td>
                      <td class="elec-num" style="color:#fde68a;">${v.decCode}</td>
                      <td><div>${v.cam}</div><div style="color:#7dd3fc; font-size:9px;">${v.tcv}</div></td>
                      <td style="color:#6ee7b7; white-space:nowrap;">${v.altitude}</td>
                    </tr>
                  </tbody>
                </table>
                <div style="display:flex; justify-content:flex-end;">
                  <button type="button" class="cockpit-lux-btn ${isSaved ? 'cockpit-lux-btn--gold' : ''}" style="padding:5px 11px; font-size:9px; text-transform:none;" onclick="v137SaveVeilleItem('${v.id}')">
                    ${isSaved ? '✓ Sauvegardé dans mon cockpit' : '+ Sauvegarder dans mon cockpit'}
                  </button>
                </div>
              </div>`;
            }).join("")}
          </div>
        `;
        oled.appendChild(shell);
        if (typeof window.v143SyncVeilleMode === "function") window.v143SyncVeilleMode();
      };

      window.v143SyncVeilleMode = function () {
        const oled = document.getElementById("oledScreen");
        if (!oled) return;
        const wrap = oled.querySelector("#b4Wrap");
        const tower = oled.querySelector("#b4Tower");
        const stage = oled.querySelector("#b4Stage");
        const cavity = oled.querySelector(".b4-cavity-panel");
        const footGuide = oled.querySelector(".b4-foot-guide");
        const shell = oled.querySelector("#v137VeilleShell");
        const isVeille = !!(oled.querySelector('.b4-tab[data-mode="veille"][aria-selected="true"]'));
        if (tower) tower.style.display = isVeille ? "none" : "";
        if (cavity) cavity.style.display = isVeille ? "none" : "";
        if (footGuide) footGuide.style.display = isVeille ? "none" : "";
        if (stage) {
          stage.style.gridTemplateColumns = isVeille ? "1fr" : "454px 22px 984px";
          stage.style.width = isVeille ? "100%" : "1460px";
          if (isVeille) stage.style.transform = "none";
        }
        if (wrap) {
          wrap.style.paddingBottom = isVeille ? "0px" : "14px";
          if (isVeille) wrap.style.height = "auto";
        }
        const spacer = stage ? stage.children[1] : null;
        if (spacer && spacer !== oled.querySelector(".b4-side")) {
          spacer.style.display = isVeille ? "none" : "";
        }
        if (shell) {
          shell.style.display = isVeille ? "" : "none";
          shell.style.marginTop = "4px";
        }
        if (!isVeille && typeof window.b4FitStage === "function") {
          window.b4FitStage();
        }
      };

      const origObs = new MutationObserver(() => {
        const oled = document.getElementById("oledScreen");
        if (oled && oled.querySelector(".b4-cockpit-wrap") && !oled.querySelector("#v137VeilleShell")) {
          window.v137MountVeilleInBabel();
        }
      });
      document.addEventListener("DOMContentLoaded", () => {
        const oled = document.getElementById("oledScreen");
        if (oled) origObs.observe(oled, { childList: true });
        window.v137MountVeilleInBabel();
      });
    })();
