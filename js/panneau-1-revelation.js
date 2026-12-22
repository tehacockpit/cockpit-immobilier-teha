/* ===== TEHA MODULE · js/panneau-1-revelation.js ===== 
 * Panneau 1 · RÉVÉLATION (mode « trophy ») + rendu racine du cockpit.
 * Contenu : openZoomAltitudesModal, renderAltitudesZoomFocus, renderFocusScreen, renderCockpit, openPassDiagnosticModal, __init__.
 * L'écouteur DOMContentLoaded (renderCockpit) est ICI : il doit être enregistré AVANT celui de la couche V118 (panneau-4) pour garder l'ordre d'exécution de la v148.
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    function openZoomAltitudesModal() {
      openFocusView({ type: "altitudes_zoom", returnMode: appState.cockpitMode });
    }

    function renderAltitudesZoomFocus(screen) {
      const cam = getEffectiveCam(appState.cams[appState.selectedCamId] || appState.cams.energie);
      const selAlt = ALTITUDES_6[appState.selectedAltitudeIdx] || ALTITUDES_6[1];
      const isBuilding = cam.entityMode === "building";
      const isPeb = cam.id === "peb";
      const isEnergie = cam.id === "energie";
      const camLedTitle = cam.displayTitle || `CAM ${cam.initial}${cam.rest}`;
      const rawLevierSub = (cam.tcvSubs && cam.tcvSubs[appState.selectedTcvIdx]) ? cam.tcvSubs[appState.selectedTcvIdx] : "";
      const formattedLevierSub = rawLevierSub ? (rawLevierSub.charAt(0).toUpperCase() + rawLevierSub.slice(1).toLowerCase()) : "";
      const pilotSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 10a6 6 0 0 1 12 0v2a6 6 0 0 1-12 0v-2z"/><path d="M6 9.5h12"/><path d="M19.5 12.5c0 2.5-2.2 3.5-5 3.5"/><circle cx="14" cy="16" r="1" fill="currentColor"/><path d="M5 21c1.6-3 4.2-4.2 7-4.2s5.4 1.2 7 4.2"/></svg>`;
      const bldSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>`;

      const subBar = isPeb ? `
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span style="font-size:9.5px; color:#f4d58d;">Région PEB :</span>
          <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='flandre'?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.pebRegion='flandre'; renderCockpit();">Flandre</button>
          <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='bruxelles'?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.pebRegion='bruxelles'; renderCockpit();">Bruxelles</button>
          <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='wallonie'?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.pebRegion='wallonie'; renderCockpit();">Wallonie</button>
        </div>
      ` : (isEnergie ? `
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span style="font-size:9.5px; color:#f4d58d;">Volet Énergie :</span>
          <button type="button" class="cockpit-lux-btn ${appState.energieSub==='installation'?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.energieSub='installation'; renderCockpit();">CAM Installation</button>
          <button type="button" class="cockpit-lux-btn ${appState.energieSub==='facture'?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.energieSub='facture'; renderCockpit();">CAM Facture d'énergie</button>
        </div>
      ` : "");

      screen.innerHTML = `
        <div class="focus-top-bar">
          <div style="display:flex; flex-direction:column; gap:4px;">
            <div style="font-size:9.5px; letter-spacing:0.2em; text-transform:uppercase; color:#f4d58d;">
              VUE PLEIN ÉCRAN · TCV (TRAJECTOIRE DE CRÉATION DE VALEUR) — ${camLedTitle}
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${Object.values(appState.cams).map(c => `
                <button type="button" class="cockpit-lux-btn ${c.id===cam.id?'is-active':''}" style="padding:4px 9px; font-size:9px;" onclick="appState.selectedCamId='${c.id}'; renderCockpit();">
                  CAM ${c.initial}${c.rest}
                </button>
              `).join("")}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${subBar}
            <button type="button" class="cockpit-lux-btn" style="border-color:rgba(125,211,252,0.6); color:#7dd3fc;" onclick="openZoomDiscModal()">⇄ Basculer vers CAM</button>
            <button type="button" class="cockpit-lux-btn" onclick="goBackPreviousStep()" title="Revenir au tableau précédent">← Précédent</button><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="goHomeCockpit()" title="Revenir à l'accueil du Cockpit Bâtiment">⌂ Accueil Cockpit</button>
          </div>
        </div>

        <div class="zoom-split-grid" style="padding:18px; background:#010307; grid-template-columns: 1.25fr 1fr;">
          <!-- GAUCHE : TCV AGRANDIE À PART -->
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="luxury-led-cavity" style="padding:9px 14px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div style="font-size:12px; font-weight:500; letter-spacing:0.16em; color:#f4d58d;">TCV · ${camLedTitle}</div>
                <div style="font-size:9.5px; color:#e2e8f0;">Trajectoire de création de valeur · Cliquez sur un palier d'altitude</div>
              </div>
              <span class="elec-num" style="font-size:11px; color:#7dd3fc;">${selAlt.code}</span>
            </div>

            <div class="altitude-staircase" style="min-height:390px;">
              ${ALTITUDES_6.map((alt, idx) => {
                const isGold = alt.tier === "gold";
                const haloCls = alt.tier === "red" ? "halo-red" : alt.tier === "green" ? "halo-green" : "halo-gold";
                const titleColor = alt.tier === "red" ? "#fda4af" : alt.tier === "green" ? "#6ee7b7" : "#09090b";
                return `
                  <div class="stair-step ${isGold ? 'stair-step--gold-trophy' : ''} ${idx===appState.selectedAltitudeIdx?'is-selected':''}"
                       style="margin-bottom:${alt.marginBottom}px;"
                       onclick="appState.selectedAltitudeIdx=${idx}; renderCockpit();">
                    <span class="stair-title" style="font-size:10px; color:${titleColor};">${alt.code}</span>
                    <span class="stair-sub" style="font-size:8.5px; color:#f8fafc;">${alt.posture}</span>
                    <span class="stair-sub" style="font-size:8px; color:#94a3b8;">${alt.buildingType}</span>
                    <div class="pilot-halo ${haloCls}">${isBuilding ? bldSvg : pilotSvg}</div>
                    ${alt.picam !== 0 ? `<div class="flow-chip chip-picam">PERTES · PICAM ${alt.picam}€</div>` : ""}
                    ${alt.dicam !== 0 ? `<div class="flow-chip chip-dicam">DICAM | ${alt.dicam}€</div>` : ""}
                    ${alt.gicam !== 0 ? `<div class="flow-chip chip-gicam">${alt.tier === "gold" ? "VICTOIRES" : "GAINS"} · GICAM +${alt.gicam}€</div>` : ""}
                    ${alt.vicam !== 0 ? `<div class="flow-chip chip-vicam-gold">VICTOIRES · VICAM +${alt.vicam}€</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- DROITE : TABLEAU DE LECTURE DE LA TCV JUSTE À CÔTÉ -->
          <div class="luxury-led-cavity" style="padding:18px; border-radius:14px; display:flex; flex-direction:column; gap:12px;">
            <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em;">TABLEAU DE LECTURE · TRAJECTOIRE DE CRÉATION DE VALEUR (TCV)</div>
            <div style="font-size:16px; color:#f8fafc;">${selAlt.code} · <span style="color:#f4d58d;">${selAlt.posture}</span></div>
            <div style="padding:9px 11px; border-radius:8px; background:rgba(2,6,16,0.85); border:1px solid rgba(125,211,252,0.28);">
              <div style="font-size:9.5px; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.08em;">Levier actif : 0${appState.selectedTcvIdx+1} · ${cam.tcvs[appState.selectedTcvIdx]}</div>
              <div style="font-style:italic; font-size:11px; color:#e2e8f0; margin-top:3px;">${formattedLevierSub}</div>
            </div>

            <div style="padding:12px; border-radius:9px; background:rgba(2,6,16,0.85); border:1px solid rgba(147,197,253,0.28);">
              <div style="font-size:10px; color:#f4d58d; margin-bottom:4px;">DIAGNOSTIC D'ALTITUDE</div>
              <p style="font-size:11.5px; color:#e2e8f0; line-height:1.55;">${selAlt.diagnostic}</p>
            </div>

            <div style="padding:12px; border-radius:9px; background:rgba(2,6,16,0.85); border:1px solid rgba(244,213,141,0.35);">
              <div style="font-size:10px; color:#34d399; margin-bottom:4px;">DÉTAIL DES FLUX (PICAM · DICAM · GICAM · VICAM)</div>
              <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">${selAlt.flowDetail}</p>
            </div>
          </div>
        </div>
      `;
    }

    function renderFocusScreen(screen) {
      const fv = appState.focusView;
      if (!fv) return;

      if (appState.pendingChoiceMode) {
        screen.innerHTML = "";
        const bc = document.getElementById("choiceBreadcrumbBar");
        if (bc) {
          bc.innerHTML = buildBreadcrumbHtml(MODE_SHORT_LABELS[appState.pendingChoiceMode] || "Sélection");
        }
        return;
      }

      const FULL_TITLES = {
        trophy: "1. BÂTIMENT TROPHÉE — VOTRE BÂTIMENT CESSE D'ÊTRE UN COÛT ET DEVIENT TROPHÉE PATRIMONIAL",
        quadrants: "2. QUADRANTS MIROIRS — LA PEB A TRANSFORMÉ INVESTISSEURS ET PROPRIÉTAIRES EN PILOTES PATRIMONIAUX",
        cams: "3. CAM — RÉDUIRE LES PERTES DES ANGLES MORTS ET FINANCER VOTRE BÂTIMENT",
        babel: "4. TOURS DE BABEL — COMMENT LE JARGON TECHNIQUE INDUSTRIALISE LES PERTES",
        genesis: "5. SAISON PATRIMONIALE — PILOTAGE BIO-PATRIMONIAL · 13,70 €/JOUR"
      };

      if (fv.type === "ritual_choice") {
        const RITUAL_CONFIG = {
          declic_series: {
            badge: "PILOTAGE QUOTIDIEN · SÉRIE HEBDOMADAIRE",
            title: "Déclic PEB — Série hebdomadaire avec Tom",
            sub: "Choisissez votre porte d'entrée exclusive :",
            options: [
              { label: "▶ Voir la vidéo d'accueil du Studio TEHA", gold: true, action: "openFocusView({ type: 'declic_series', episode: 'welcome', capsuleIdx: 0, returnMode: appState.cockpitMode })" },
              { label: "🖥️ Explorer les 9 Thèmes & Capsules vidéo", gold: false, action: "openFocusView({ type: 'declic_series', episode: 'trophy', capsuleIdx: 0, returnMode: appState.cockpitMode })" }
            ]
          },
          pilot_food: {
            badge: "PILOTAGE QUOTIDIEN BIO-PATRIMONIAL · L'ASSIETTE",
            title: "Pilot & Food — L'assiette du pilote patrimonial",
            sub: "Choisissez votre porte d'entrée exclusive :",
            options: [
              { label: "▶ Voir la vidéo explicative", gold: true, action: "selectModeView('genesis', 'video')" },
              { label: "🖥️ Ouvrir l'interface Assiette & Café", gold: false, action: "appState.bioTab='assiette_cafe'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" },
              { label: "🧮 Calculer l'impact quotidien", gold: false, action: "appState.bioTab='vicam'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" }
            ]
          },
          pilot_coffee: {
            badge: "PILOTAGE QUOTIDIEN BIO-PATRIMONIAL · LE CAFÉ",
            title: "Pilot & Coffee — Le café du pilote patrimonial",
            sub: "Choisissez votre porte d'entrée exclusive :",
            options: [
              { label: "▶ Voir la vidéo explicative", gold: true, action: "selectModeView('genesis', 'video')" },
              { label: "🖥️ Ouvrir les 6 Batteries MEP & Café", gold: false, action: "appState.bioTab='batteries'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" },
              { label: "🧮 Calculer : Révélation · Réflexion · Promesse", gold: false, action: "appState.bioTab='vicam'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" }
            ]
          },
          patrimoine_ritual: {
            badge: "PILOTAGE QUOTIDIEN BIO-PATRIMONIAL · LE PATRIMOINE",
            title: "Patrimoine — Transformer chaque perte en valeur patrimoniale",
            sub: "Choisissez votre porte d'entrée exclusive :",
            options: [
              { label: "▶ Voir la vidéo Saison Patrimoniale", gold: true, action: "selectModeView('genesis', 'video')" },
              { label: "🖥️ Ouvrir le Cockpit Bio-Patrimonial", gold: false, action: "appState.bioTab='deja_prouve'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" },
              { label: "🧮 Calculer ma trajectoire (13,70 €/jour)", gold: false, action: "appState.bioTab='vicam'; openFocusView({ type: 'bio_patrimonial', returnMode: appState.cockpitMode })" }
            ]
          }
        };
        const cfg = RITUAL_CONFIG[fv.ritualId] || RITUAL_CONFIG.patrimoine_ritual;
        screen.innerHTML = `
          <div style="min-height:78vh; background:#010205; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:48px 24px;">
            <div style="width:100%; max-width:720px; border-radius:20px; border:1.5px solid rgba(244,213,141,0.78); background:radial-gradient(95% 85% at 50% 0%, #0b1629 0%, #02050b 100%); box-shadow:0 32px 80px rgba(0,0,0,0.99), 0 0 42px rgba(56,189,248,0.22); overflow:hidden;">
              <div style="padding:16px 20px; text-align:center; border-bottom:1px solid rgba(244,213,141,0.28); background:rgba(2,6,15,0.85);">
                <div style="font-size:10px; letter-spacing:0.18em; text-transform:uppercase; color:#7dd3fc;">${cfg.badge}</div>
                <div style="font-size:16px; font-weight:500; letter-spacing:0.06em; color:#f4d58d; margin-top:4px;">${cfg.title}</div>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:3px;">${cfg.sub}</div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(${cfg.options.length}, 1fr); align-items:stretch;">
                ${cfg.options.map((opt, idx) => `
                  <button type="button" onclick="${opt.action}" style="padding:28px 14px; border:none; ${idx < cfg.options.length - 1 ? 'border-right:1px solid rgba(255,255,255,0.12);' : ''} background:${opt.gold ? 'rgba(244,213,141,0.08)' : 'rgba(56,189,248,0.06)'}; color:${opt.gold ? '#f4d58d' : '#7dd3fc'}; font-family:inherit; font-size:11.5px; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; cursor:pointer; line-height:1.4; transition:background 0.16s ease;" onmouseover="this.style.background='${opt.gold ? 'rgba(244,213,141,0.2)' : 'rgba(56,189,248,0.18)'}'" onmouseout="this.style.background='${opt.gold ? 'rgba(244,213,141,0.08)' : 'rgba(56,189,248,0.06)'}'">
                    ${opt.label}
                  </button>
                `).join('')}
              </div>
            </div>
            <div style="margin-top:18px; display:flex; flex-direction:column; align-items:center; gap:12px;">
              <div style="font-size:10.5px; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8; display:flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:center;">
                ${buildBreadcrumbHtml(cfg.title)}
              </div>
              <div style="display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap;">
                <button type="button" class="cockpit-lux-btn" onclick="goBackPreviousStep()" style="padding:9px 18px; font-size:10.5px;">
                  ← Tableau précédent
                </button>
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="goHomeCockpit()" style="padding:9px 18px; font-size:10.5px;">
                  ⌂ Accueil Cockpit (Bâtiment)
                </button>
              </div>
            </div>
          </div>
        `;
        return;
      }

      if (fv.type === "bio_patrimonial") {
        renderBioPatrimonialFocus(screen);
        return;
      }

      // A. FOCUS SUR UNE CAM PRÉCISE DEPUIS LE BÂTIMENT TROPHÉE :
      //    6 ALTITUDES + TABLEAU DES PERTES PAR ALTITUDE + MODÈLE DE PERFORMANCE (SAISON PATRIMONIALE)
      if (fv.type === "cam_tcv") {
        const cam = appState.cams[fv.camId] || appState.cams.brique;
        appState.selectedCamId = cam.id;
        const isBuilding = cam.entityMode === "building";
        const currentClassCode = "CLASSE " + cam.cls;

        const pilotSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 10a6 6 0 0 1 12 0v2a6 6 0 0 1-12 0v-2z"/><path d="M6 9.5h12"/><path d="M19.5 12.5c0 2.5-2.2 3.5-5 3.5"/><circle cx="14" cy="16" r="1" fill="currentColor"/><path d="M5 21c1.6-3 4.2-4.2 7-4.2s5.4 1.2 7 4.2"/></svg>`;
        const bldSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>`;

        const camSimpleCases = {
          brique: {
            typePerte: "Tom a rénové la façade pour qu'elle soit belle, sans isoler l'enveloppe ni récupérer les m² perdus.",
            coutIndustriel: "Coût : -45 € à -95 €/jour (-16 425 € à -34 675 €/an). La perte s'industrialise parce que le loyer reste plafonné et la décote du bien s'accumule chaque jour.",
            angleMort: "Tom voit un mur propre, donc il croit avoir valorisé son bien. Il ne voit pas le loyer manqué chaque mois ni la perte de valeur à la revente.",
            posBienCadranA: "Classe E · Brique non isolée (Zone Rouge du Cadran A)",
            posDecisionCadranA: "Posture Pompier · Décision esthétique à court terme (Zone Rouge du Cadran A)",
            primaryBats: ["vision", "sens"],
            batLevels: { sens: 2, vision: 2, serenite: 3, lucidite: 3, cohesion: 3, vitalite: 4 },
            solution: "En rechargeant ses batteries Vision et Sens, Tom déplace sa position de décision vers la Zone de Conquête (Classe A) : il isole l'enveloppe, capte 100 % des m² utiles et transforme la perte en +16 425 € à +34 675 €/an."
          },
          energie: {
            typePerte: "Tom a acheté une chaudière à condensation pour le PEB, mais son compteur est resté bloqué à 56 kVA sans isolation.",
            coutIndustriel: "Coût : -38 € à -84 €/jour (-13 870 € à -30 660 €/an). La perte s'industrialise parce que l'abonnement de puissance et la surconsommation tombent tous les mois pendant 15 ans.",
            angleMort: "Tom regarde l'étiquette de sa nouvelle chaudière, pas le contrat de puissance ni les déperditions qui annulent son investissement.",
            posBienCadranA: "Classe E · Énergie surdimensionnée (Zone Rouge du Cadran A)",
            posDecisionCadranA: "Posture Pompier · Achat d'équipement sans cap global (Zone Rouge du Cadran A)",
            primaryBats: ["lucidite", "vitalite"],
            batLevels: { sens: 3, vision: 3, serenite: 3, lucidite: 2, vitalite: 3, cohesion: 3 },
            solution: "En rechargeant ses batteries Lucidité et Vitalité, Tom sort de la réaction à chaud et remonte en Zone de Conquête (Classe A) : recalibrage des kVA, isolation prioritaire et +13 870 € à +30 660 €/an récupérés."
          },
          peb: {
            typePerte: "L'immeuble de Tom reste bloqué en passoire F/G sans plan de sortie vers la Classe A.",
            coutIndustriel: "Coût : -42 € à -92 €/jour (-15 330 € à -33 580 €/an). La perte s'industrialise parce que les loyers sont gelés par la loi et le taux bancaire majoré (+0,65 %).",
            angleMort: "Tom ne reçoit pas de facture pour un loyer non indexé : l'argent disparaît en silence chaque mois sans alerte visible.",
            posBienCadranA: "Classe F · Passoire énergétique (Zone Rouge du Cadran A)",
            posDecisionCadranA: "Posture Pompier · Attente subie face à la règle PEB (Zone Rouge du Cadran A)",
            primaryBats: ["vision", "serenite"],
            batLevels: { sens: 3, vision: 2, serenite: 2, lucidite: 3, cohesion: 3, vitalite: 3 },
            solution: "En rechargeant ses batteries Vision et Sérénité, Tom verrouille un cap Classe A bancable : l'indexation des loyers se débloque et +15 330 € à +33 580 €/an reviennent dans son patrimoine."
          },
          lead: {
            typePerte: "Tom signe des devis de travaux au coup par coup sous la pression, sans calcul de rentabilité ni primes activées.",
            coutIndustriel: "Coût : -55 € à -115 €/jour (-20 075 € à -41 975 €/an). La perte s'industrialise parce que son capital est immobilisé dans des postes qui ne se compensent pas.",
            angleMort: "Tom pense avancer parce qu'il signe des travaux, alors qu'il finance des chantiers à perte sans retour sur investissement.",
            posBienCadranA: "Classe E · Travaux dispersés sans retour (Zone Rouge du Cadran A)",
            posDecisionCadranA: "Posture Pompier · Décision sous stress et urgence (Zone Rouge du Cadran A)",
            primaryBats: ["serenite", "cohesion"],
            batLevels: { sens: 3, vision: 3, serenite: 2, lucidite: 2, cohesion: 2, vitalite: 3 },
            solution: "En rechargeant ses batteries Sérénité et Relation, Tom arbitre chaque euro à froid avec les bons experts : 0 €/j de perte et +20 075 € à +41 975 €/an récupérés en Classe A."
          },
          home: {
            typePerte: "Tom gère le confort et les charges de son immeuble uniquement quand un locataire se plaint.",
            coutIndustriel: "Coût : -32 € à -68 €/jour (-11 680 € à -24 820 €/an). La perte s'industrialise par la rotation des locataires, les mois vides et les charges non récupérées.",
            angleMort: "Tom croit gagner du temps tant que personne n'appelle, alors que l'inconfort et la vacance locative s'installent.",
            posBienCadranA: "Classe E · Exploitation subie (Zone Rouge du Cadran A)",
            posDecisionCadranA: "Posture Pompier · Pilotage réactif au jour le jour (Zone Rouge du Cadran A)",
            primaryBats: ["cohesion", "vitalite"],
            batLevels: { sens: 4, vision: 3, serenite: 3, lucidite: 3, cohesion: 3, vitalite: 3 },
            solution: "En rechargeant ses batteries Relation et Vitalité, Tom stabilise l'occupation et récupère 100 % des charges : +11 680 € à +24 820 €/an captés en Classe A."
          }
        };

        const batInlineGuide = {
          sens: {
            title: "Batterie 01 · Sens (Direction intérieure)",
            role: "Donne à Tom le cap patrimonial clair : savoir pourquoi il investit et quelle valeur il construit.",
            lowEffect: "Quand elle est basse, Tom agit par automatisme ou pour faire joli (ex. façade non isolée) sans viser la Classe A. Sa position de décision reste bloquée en Zone Rouge du Cadran A.",
            recharge: "Modéliser le coût réel de l'immeuble et sa trajectoire vers le Bâtiment Trophée pour aligner chaque décision sur un gain mesurable."
          },
          vision: {
            title: "Batterie 02 · Vision (Clarté du cap)",
            role: "Permet à Tom de voir l'ensemble du bâtiment sur 15 ans et d'anticiper les règles PEB et bancaires.",
            lowEffect: "Quand elle est basse, Tom ne voit que le problème du jour et laisse son bien glisser en passoire énergétique. Sa position de décision reste en Zone Rouge du Cadran A.",
            recharge: "Lire sa position exacte dans les Quadrants Miroirs TEHA™ et verrouiller les étapes successives vers la Classe A."
          },
          serenite: {
            title: "Batterie 03 · Sérénité (Stabilité émotionnelle)",
            role: "Permet à Tom de décider à froid, sans céder à la panique d'une panne, d'une amende ou de la pression commerciale.",
            lowEffect: "Quand elle est basse, le cortisol prend le dessus : Tom signe des devis précipités ou repousse les décisions clés. Sa position de décision chute en Zone Rouge.",
            recharge: "S'appuyer sur la veille réglementaire et les repères chiffrés du Cockpit pour arbitrer chaque dépense avec calme."
          },
          lucidite: {
            title: "Batterie 04 · Lucidité (Vitesse mentale & clarté)",
            role: "Permet à Tom de repérer immédiatement les angles morts (compteur kVA, déperditions, charges oubliées).",
            lowEffect: "Quand elle est basse, Tom confond acheter un appareil (ex. chaudière) avec résoudre la perte. L'hémorragie financière continue en silence.",
            recharge: "Utiliser les Calculateurs d'Angles Morts (CAM) et l'hygiène cognitive quotidienne (Assiette & Café) pour voir clair avant d'agir."
          },
          cohesion: {
            title: "Batterie 05 · Relation (Cohésion & délégation)",
            role: "Permet à Tom de dialoguer d'égal à égal avec les corps de métier, experts PEB, banquiers et locataires.",
            lowEffect: "Quand elle est basse, Tom subit le jargon technique des intervenants ou gère les locataires dans le conflit et la vacance.",
            recharge: "Décrypter le rôle de chaque acteur dans les Tours de Babel TEHA™ pour déléguer au bon spécialiste sans subir son jargon."
          },
          vitalite: {
            title: "Batterie 06 · Vitalité (Force & endurance)",
            role: "Donne à Tom l'énergie physique et mentale pour mener sa transformation patrimoniale jusqu'à la Classe A.",
            lowEffect: "Quand elle est basse, Tom s'épuise à éteindre des incendies (mode Pompier) et abandonne le suivi en cours de route.",
            recharge: "Installer le rituel quotidien Assiette & Café du pilote pour maintenir ses 6 batteries en zone verte durablement."
          }
        };

        const ex = camSimpleCases[cam.id] || camSimpleCases.brique;
        const activeBatKey = fv.selectedBat || ex.primaryBats[0];
        const activeBatInfo = batInlineGuide[activeBatKey] || batInlineGuide[ex.primaryBats[0]];
        const isPrimaryCause = ex.primaryBats.includes(activeBatKey);

        screen.innerHTML = `
          <div class="focus-top-bar">
            <div style="display:flex; flex-direction:column; gap:3px;">
              <div style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d;">
                COMPRENDRE LA PERTE DE TOM · DE L'ANGLE MORT AUX BATTERIES DU PILOTE
              </div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:15px; font-weight:400; letter-spacing:0.1em; text-transform:uppercase; color:#ffffff;">
                  <span style="color:#f4d58d;">CAM ${cam.initial}</span>${cam.rest} — Position du bien : <span style="color:#f87171; font-weight:600;">Classe ${cam.cls}</span>
                </span>
                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-left:6px;">
                  ${Object.values(appState.cams).map(c => `
                    <button type="button" class="cockpit-lux-btn ${c.id===cam.id?'is-active':''}" style="padding:3.5px 8px; font-size:8.5px;" onclick="appState.selectedCamId='${c.id}'; appState.selectedAltitudeIdx=${c.altIdx}; openFocusView({ type: 'cam_tcv', camId: '${c.id}', returnMode: 'trophy' }, true);">
                      CAM ${c.initial}${c.rest}
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeFocusView()">
              ✕ Fermer
            </button>
          </div>

          <div class="focus-cam-split" style="grid-template-columns: 0.94fr 1.16fr;">
            <!-- COLONNE GAUCHE : VISUEL CLASSE ACTUELLE DE TOM VS CLASSE A -->
            <div style="display:flex; flex-direction:column; gap:11px;">
              <div class="altitude-staircase" style="min-height:320px;">
                ${ALTITUDES_6.map((alt, idx) => {
                  const isGold = alt.tier === "gold";
                  const isCurrent = alt.code === currentClassCode;
                  const haloCls = alt.tier === "red" ? "halo-red" : alt.tier === "green" ? "halo-green" : "halo-gold";
                  const titleColor = alt.tier === "red" ? "#fda4af" : alt.tier === "green" ? "#6ee7b7" : "#09090b";
                  return `
                    <div class="stair-step ${isGold ? 'stair-step--gold-trophy' : ''} ${idx===appState.selectedAltitudeIdx?'is-selected':''}"
                         style="margin-bottom:${alt.marginBottom}px; position:relative;"
                         onclick="appState.selectedAltitudeIdx=${idx}; renderCockpit();">
                      ${isCurrent ? `<span style="position:absolute; top:-9px; padding:1px 6px; border-radius:4px; background:#dc2626; color:#fff; font-size:7.5px; font-weight:700; letter-spacing:0.06em;">TOM (${cam.cls})</span>` : ""}
                      <span class="stair-title" style="font-size:10px; color:${titleColor};">${alt.code}</span>
                      <span class="stair-sub" style="font-size:8.2px; color:#f8fafc;">${alt.posture}</span>
                      <span class="stair-sub" style="font-size:7.8px; color:#94a3b8;">${alt.buildingType}</span>
                      <div class="pilot-halo ${haloCls}">${isBuilding ? bldSvg : pilotSvg}</div>
                      ${isCurrent
                        ? `<div class="flow-chip chip-picam">-${cam.minDay} à -${cam.maxDay} €/j</div>`
                        : isGold
                        ? `<div class="flow-chip chip-vicam-gold">+${cam.minDay} à +${cam.maxDay} €/j</div>`
                        : `<div class="flow-chip chip-dicam" style="opacity:0.65;">—</div>`
                      }
                    </div>
                  `;
                }).join("")}
              </div>

              <!-- COMPARAISON SIMPLE : POSITION ACTUELLE DE TOM VS CLASSE A -->
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
                <div style="padding:10px 12px; border-radius:10px; background:rgba(127,29,29,0.28); border:1px solid rgba(248,113,113,0.55);">
                  <div style="font-size:8.5px; color:#fda4af; text-transform:uppercase; letter-spacing:0.08em;">Position actuelle · Classe ${cam.cls}</div>
                  <div class="elec-num" style="font-size:14px; color:#f87171; font-weight:600; margin-top:2px;">-${cam.minDay} € à -${cam.maxDay} €/jour</div>
                  <div style="font-size:10px; color:#fecdd3; margin-top:2px;">Perte répétée 365 jours/an</div>
                </div>
                <div style="padding:10px 12px; border-radius:10px; background:linear-gradient(135deg, rgba(122,83,11,0.45) 0%, rgba(212,161,42,0.28) 100%); border:1px solid rgba(255,245,204,0.75);">
                  <div style="font-size:8.5px; color:#fef08a; text-transform:uppercase; letter-spacing:0.08em;">Objectif de Tom · Classe A</div>
                  <div class="elec-num" style="font-size:14px; color:#34d399; font-weight:600; margin-top:2px;">0 €/j · +${cam.minDay} à +${cam.maxDay} €/j</div>
                  <div style="font-size:10px; color:#fef9c3; margin-top:2px;">Pertes stoppées &amp; gain capté</div>
                </div>
              </div>
            </div>

            <!-- COLONNE DROITE : CHAÎNE CAUSALE SIMPLE DE LA PERTE DE TOM -->
            <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; border-color:rgba(244,213,141,0.5); display:flex; flex-direction:column; gap:8.5px;">
              
              <!-- 1. TYPE DE PERTE (ORIGINE SECONDAIRE / SYMPTÔME DANS LE BÂTIMENT) -->
              <div style="padding:9px 12px; border-radius:8px; background:rgba(15,23,42,0.68); border-left:3px solid #f87171;">
                <div style="font-size:9px; font-weight:700; color:#fda4af; text-transform:uppercase; letter-spacing:0.08em;">
                  1. Le type de perte (Symptôme dans le bâtiment)
                </div>
                <div style="font-size:11.5px; color:#ffffff; line-height:1.42; margin-top:2px;">${ex.typePerte}</div>
              </div>

              <!-- 2. LE COÛT & POURQUOI LA PERTE S'INDUSTRIALISE -->
              <div style="padding:9px 12px; border-radius:8px; background:rgba(15,23,42,0.68); border-left:3px solid #fb923c;">
                <div style="font-size:9px; font-weight:700; color:#fdba74; text-transform:uppercase; letter-spacing:0.08em;">
                  2. Le coût et pourquoi la perte s'industrialise
                </div>
                <div style="font-size:11.5px; color:#f1f5f9; line-height:1.42; margin-top:2px;">${ex.coutIndustriel}</div>
              </div>

              <!-- 3. POURQUOI ON NE LE VOIT PAS (L'ANGLE MORT) -->
              <div style="padding:9px 12px; border-radius:8px; background:rgba(15,23,42,0.68); border-left:3px solid #eab308;">
                <div style="font-size:9px; font-weight:700; color:#fde047; text-transform:uppercase; letter-spacing:0.08em;">
                  3. Pourquoi on ne le voit pas (L'angle mort)
                </div>
                <div style="font-size:11.5px; color:#f1f5f9; line-height:1.42; margin-top:2px;">${ex.angleMort}</div>
              </div>

              <!-- 4. ORIGINE PRIMAIRE : LA POSITION DE TOM DANS LE CADRAN A -->
              <div style="padding:10px 12px; border-radius:8px; background:rgba(15,23,42,0.78); border-left:3px solid #38bdf8; display:flex; flex-direction:column; gap:6px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                  <div style="font-size:9px; font-weight:700; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.08em;">
                    4. Origine primaire : la position de Tom dans le Cadran A
                  </div>
                  <button type="button" class="cockpit-lux-btn" style="padding:4px 10px; font-size:8.5px; border-color:rgba(125,211,252,0.6); color:#e0f2fe;" onclick="appState.focusView=null; appState.cockpitMode='quadrants'; appState.cockpitView='ui'; renderCockpit();">
                    Voir la position dans le Cadran A →
                  </button>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  <div style="padding:6px 8px; border-radius:6px; background:rgba(2,6,16,0.75); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fda4af; text-transform:uppercase; letter-spacing:0.06em;">Position du bien (Cadran A)</div>
                    <div style="font-size:10.5px; color:#ffffff; font-weight:500; margin-top:1px;">${ex.posBienCadranA}</div>
                  </div>
                  <div style="padding:6px 8px; border-radius:6px; background:rgba(2,6,16,0.75); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fda4af; text-transform:uppercase; letter-spacing:0.06em;">Position de décision de Tom</div>
                    <div style="font-size:10.5px; color:#ffffff; font-weight:500; margin-top:1px;">${ex.posDecisionCadranA}</div>
                  </div>
                </div>
                <div style="font-size:11px; color:#cbd5e1; line-height:1.4;">
                  Une seule perte ne suffit pas : c'est cette <strong>position de décision de Tom</strong> dans le Cadran A qui déclenche les pertes à la chaîne, et cette position dépend directement du niveau de ses <strong>batteries</strong> ci-dessous.
                </div>
              </div>

              <!-- 5. LA SOLUTION : PASSER EN CLASSE A -->
              <div style="padding:9px 12px; border-radius:8px; background:rgba(4,47,36,0.52); border-left:3px solid #34d399;">
                <div style="font-size:9px; font-weight:700; color:#6ee7b7; text-transform:uppercase; letter-spacing:0.08em;">
                  5. La solution : remonter la position de Tom en Classe A
                </div>
                <div style="font-size:11.5px; color:#ecfdf5; line-height:1.42; margin-top:2px;">${ex.solution}</div>
              </div>
            </div>
          </div>

          <!-- SECTION INFÉRIEURE : LES 6 BATTERIES DE TOM (100 % INTERACTIVES SUR PLACE SANS SORTIR) -->
          <div style="padding:0 18px 18px; background:#010307;">
            <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:14px; border-color:rgba(125,211,252,0.48); display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="font-size:12px; color:#f1f5f9;">
                  <strong style="color:#f4d58d; text-transform:uppercase; letter-spacing:0.1em; font-size:9.5px;">Les 6 Batteries de Tom ·</strong>
                  Cliquez sur une batterie ci-dessous pour voir son impact sur la position de décision de Tom (sans quitter cet écran) :
                </div>
              </div>

              <div class="bio-mep-stage" style="--mep-u: clamp(5.2px, 0.56vw, 7.6px); gap:10px;">
                ${["sens", "vision", "serenite", "lucidite", "cohesion", "vitalite"].map(bKey => {
                  const isCause = ex.primaryBats.includes(bKey);
                  const isSelected = activeBatKey === bKey;
                  const lvl = ex.batLevels[bKey] || 3;
                  return `
                    <div onclick="appState.focusView.selectedBat='${bKey}'; renderCockpit();"
                         onmep-change="appState.focusView.selectedBat='${bKey}'; renderCockpit();"
                         title="Cliquer pour afficher le détail de cette batterie sur place"
                         style="cursor:pointer; position:relative; padding:6px; border-radius:14px; transition:all 0.16s ease; ${
                           isSelected
                             ? 'background:rgba(244,213,141,0.16); border:1.5px solid #f4d58d; box-shadow:0 0 22px rgba(244,213,141,0.32);'
                             : isCause
                             ? 'background:rgba(248,113,113,0.12); border:1.5px solid rgba(248,113,113,0.7);'
                             : 'border:1px solid rgba(255,255,255,0.08);'
                         }">
                      ${isCause
                        ? `<div style="text-align:center; font-size:8px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#fecdd3; background:#b91c1c; border-radius:6px; padding:2px 4px; margin-bottom:4px;">ORIGINE CLASSE ${cam.cls}</div>`
                        : `<div style="text-align:center; font-size:8px; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; color:${isSelected ? '#f4d58d' : '#64748b'}; padding:2px 4px; margin-bottom:4px;">${isSelected ? 'SÉLECTIONNÉE' : 'PILOTE TOM'}</div>`
                      }
                      <mep-battery battery="${bKey}" level="${lvl}"></mep-battery>
                    </div>
                  `;
                }).join("")}
              </div>

              <!-- TIROIR INTÉGRÉ SUR PLACE : DÉTAIL DE LA BATTERIE SÉLECTIONNÉE -->
              <div style="padding:12px 15px; border-radius:11px; background:rgba(3,9,22,0.92); border:1px solid ${isPrimaryCause ? 'rgba(248,113,113,0.6)' : 'rgba(244,213,141,0.55)'}; display:grid; grid-template-columns: 1.1fr 1fr; gap:14px; align-items:center;">
                <div style="display:flex; flex-direction:column; gap:5px;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span style="font-size:13px; font-weight:600; color:#f4d58d;">${activeBatInfo.title}</span>
                    ${isPrimaryCause ? `<span style="padding:2px 7px; border-radius:5px; background:rgba(185,28,28,0.45); border:1px solid rgba(248,113,113,0.7); color:#fecdd3; font-size:8.5px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase;">Batterie responsable de cette perte</span>` : ""}
                  </div>
                  <div style="font-size:11.5px; color:#e2e8f0; line-height:1.45;">
                    <strong style="color:#7dd3fc;">Rôle pour Tom :</strong> ${activeBatInfo.role}
                  </div>
                  <div style="font-size:11.5px; color:#fecdd3; line-height:1.45;">
                    <strong style="color:#fda4af;">Impact sur sa position (Cadran A) :</strong> ${activeBatInfo.lowEffect}
                  </div>
                </div>
                <div style="padding:10px 13px; border-radius:9px; background:rgba(4,47,36,0.45); border:1px solid rgba(52,211,153,0.5); display:flex; flex-direction:column; gap:5px;">
                  <div style="font-size:9px; font-weight:700; color:#6ee7b7; text-transform:uppercase; letter-spacing:0.08em;">
                    Comment Tom recharge cette batterie
                  </div>
                  <div style="font-size:11.5px; color:#ecfdf5; line-height:1.45;">
                    ${activeBatInfo.recharge}
                  </div>
                </div>
              </div>

            </div>
          </div>
        `;
        return;
      }

      // A2. FOCUS SUR "STUDIO TEHA · SÉRIE DÉCLIC PEB AVEC TOM" (BIENVENUE + VIDÉO D'INTRODUCTION + 9 THÈMES EN 3 COLONNES)
      if (fv.type === "declic_series") {
        const ep = fv.episode || "welcome";
        const themes = [
          {
            id: "trophy",
            num: "THÈME 01",
            panelTag: "PANNEAU TEHA 1",
            title: "Bâtiment Trophée",
            desc: "Ce thème explique le Panneau TEHA 1 : comment votre bâtiment cesse d'être un centre de coûts et devient un Trophée Patrimonial autofinancé.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 1 · Bâtiment Trophée", summary: "Comprendre la lecture verticale du bâtiment et l'autofinancement par la réduction des angles morts." },
              { code: "CAPSULE 02", name: "De centre de coûts à actif patrimonial rentable", summary: "Comment chaque amélioration énergétique augmente directement la valeur vénale et la rentabilité nette." },
              { code: "CAPSULE 03", name: "Cas concret & questions fréquentes sur le Bâtiment Trophée", summary: "Réponses aux questions clés des propriétaires et investisseurs sur le parcours vers la Classe A." }
            ]
          },
          {
            id: "quadrants",
            num: "THÈME 02",
            panelTag: "PANNEAU TEHA 2",
            title: "Quadrants Miroirs",
            desc: "Ce thème explique le Panneau TEHA 2 : comment la PEB a transformé investisseurs et propriétaires en véritables pilotes patrimoniaux.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 2 · Quadrants Miroirs", summary: "Lire simultanément l'état du bâtiment (Quadrant du Patrimoine) et la posture du dirigeant (Quadrant du Pilote)." },
              { code: "CAPSULE 02", name: "Sortir de la Zone de Crash et de la Zone Mirage", summary: "Identifier sa position exacte sur la matrice et tracer la trajectoire vers la Zone de Conquête." },
              { code: "CAPSULE 03", name: "Cas concret & questions fréquentes sur les Quadrants TEHA", summary: "Comment l'énergie du pilote conditionne la qualité des arbitrages patrimoniaux." }
            ]
          },
          {
            id: "cams",
            num: "THÈME 03",
            panelTag: "PANNEAU TEHA 3",
            title: "CAM · Calculateurs d'Angles Morts",
            desc: "Ce thème explique le Panneau TEHA 3 : calculer ce que vous perdez déjà, même dans ce qui marche, par rapport à la Classe A.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 3 · Les CAM et la TCV", summary: "Comprendre les 5 calculateurs d'angles morts (Brique, Énergie, PEB, Lead, Home) et la Trajectoire de Création de Valeur." },
              { code: "CAPSULE 02", name: "CAM Installation vs CAM Facture d'énergie", summary: "Distinguer les pertes liées aux équipements techniques des dérives cachées sur vos factures d'énergie." },
              { code: "CAPSULE 03", name: "Les 6 altitudes (PICAM, DICAM, GICAM, VICAM)", summary: "Comment mesurer vos pertes quotidiennes et les convertir en gains patrimoniaux durables." }
            ]
          },
          {
            id: "babel",
            num: "THÈME 04",
            panelTag: "PANNEAU TEHA 4",
            title: "Tours de Babel",
            desc: "Ce thème explique le Panneau TEHA 4 : comment le jargon technique des 28 acteurs du bâtiment industrialise les pertes.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 4 · Les deux Tours de Babel", summary: "Explorer la Tour de Babel de la Brique et la Tour de Babel de l'Énergie pour reprendre les commandes." },
              { code: "CAPSULE 02", name: "Traduire le jargon technique en décisions financières", summary: "Comprendre le langage des 28 intervenants du bâtiment sans subir les surcoûts ni les erreurs de phasage." },
              { code: "CAPSULE 03", name: "Questions fréquentes & situations de chantier", summary: "Comment aligner bureaux d'études, entrepreneurs et experts autour d'un objectif chiffré." }
            ]
          },
          {
            id: "genesis",
            num: "THÈME 05",
            panelTag: "PANNEAU TEHA 5",
            title: "Saison Patrimoniale",
            desc: "Ce thème explique le Panneau TEHA 5 : modifier votre modèle de performance et rejoindre la Saison Patrimoniale à 13,70 €/jour.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 5 · Saison Patrimoniale", summary: "Pourquoi piloter son patrimoine au quotidien à 13,70 €/jour coûte une fraction des pertes invisibles subies." },
              { code: "CAPSULE 02", name: "Le calendrier et les étapes d'une Saison Patrimoniale", summary: "Comment structurer vos décisions sur 12 mois avec l'instrumentation complète du Cockpit Immobilier." },
              { code: "CAPSULE 03", name: "Questions fréquentes sur l'adhésion & l'accompagnement", summary: "Tout savoir sur l'accès au Cockpit TEHA™ et le suivi de votre trajectoire." }
            ]
          },
          {
            id: "batteries",
            num: "THÈME 06",
            panelTag: "PANNEAU TEHA 6",
            title: "Charger vos batteries",
            desc: "Ce thème explique le Panneau TEHA 6 : la matière première de votre résultat en rechargeant vos 6 Batteries MEP (Sens, Vision, Sérénité, Lucidité, Relation, Vitalité).",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 6 · Les 6 Batteries MEP", summary: "Mesurer et recharger vos 6 batteries pour passer du mode Pompier au mode Architecte puis Champion." },
              { code: "CAPSULE 02", name: "L'impact direct des batteries sur la rentabilité immobilière", summary: "Pourquoi la lucidité et la vitalité du dirigeant protègent la marge de chaque projet." },
              { code: "CAPSULE 03", name: "Rituels de recharge & questions fréquentes", summary: "Actions concrètes pour maintenir vos batteries en zone haute tout au long de l'année." }
            ]
          },
          {
            id: "deja_prouve",
            num: "THÈME 07",
            panelTag: "PANNEAU TEHA 7",
            title: "Transposer le déjà prouvé",
            desc: "Ce thème explique le Panneau TEHA 7 : les modèles de performance éprouvés pour passer de la réaction subie au pilotage patrimonial maîtrisé.",
            hasUi: true,
            capsules: [
              { code: "CAPSULE 01", name: "Vue d'ensemble du Panneau TEHA 7 · Les modèles de performance", summary: "Comment transposer des méthodes qui ont déjà fait leurs preuves dans la gestion de votre patrimoine." },
              { code: "CAPSULE 02", name: "Éviter les pièges classiques de la rénovation énergétique", summary: "Les séquences gagnantes observées sur le terrain pour sécuriser le retour sur investissement." },
              { code: "CAPSULE 03", name: "Retours d'expérience & questions fréquentes", summary: "Exemples concrets d'application et réponses aux cas particuliers des propriétaires." }
            ]
          },
          {
            id: "panneau_8",
            num: "THÈME 08",
            panelTag: "PANNEAU TEHA 8",
            title: "Approfondissements thématiques",
            desc: "Ce thème explique le Panneau TEHA 8 : capsules vidéo dédiées aux approfondissements thématiques et aux questions des membres.",
            hasUi: false,
            capsules: [
              { code: "CAPSULE 01", name: "Présentation du Panneau TEHA 8", summary: "Introduction aux enjeux et aux repères clés associés au Panneau TEHA 8." },
              { code: "CAPSULE 02", name: "Questions fréquentes & études de cas", summary: "Réponses ciblées aux questions posées par les propriétaires et investisseurs." }
            ]
          },
          {
            id: "panneau_9",
            num: "THÈME 09",
            panelTag: "PANNEAU TEHA 9",
            title: "Retours terrain & cas pratiques",
            desc: "Ce thème explique le Panneau TEHA 9 : capsules vidéo dédiées aux questions d'actualité, retours terrain et mises en pratique.",
            hasUi: false,
            capsules: [
              { code: "CAPSULE 01", name: "Présentation du Panneau TEHA 9", summary: "Introduction aux repères clés et aux mises en application du Panneau TEHA 9." },
              { code: "CAPSULE 02", name: "Questions fréquentes & études de cas", summary: "Réponses concrètes aux questions des membres et mises en situation." }
            ]
          }
        ];

        const isWelcome = ep === "welcome";
        const curTheme = isWelcome ? null : (themes.find(t => t.id === ep) || themes[0]);
        const capIdx = curTheme ? Math.min(Math.max(0, Number(fv.capsuleIdx) || 0), curTheme.capsules.length - 1) : 0;
        const curCap = curTheme ? curTheme.capsules[capIdx] : null;
        const capKey = curTheme ? `${curTheme.id}_cap_${capIdx}` : "studio_welcome";
        const currentUrl = isWelcome
          ? (appState.pageVideos.studio_welcome || "").trim()
          : (appState.studioCapsules[capKey] || (capIdx === 0 ? appState.pageVideos[curTheme.id] : "") || "").trim();

        let videoBoxHtml = "";
        if (isWelcome) {
          videoBoxHtml = `
            <div style="position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:13px; padding:28px 22px; border-radius:12px; background:linear-gradient(180deg, #0b1322 0%, #04070e 58%, #020409 100%); border:1px solid rgba(244,213,141,0.52); min-height:260px;">
              <div style="position:absolute; top:0; left:18%; right:18%; height:1.5px; background:linear-gradient(90deg, transparent 0%, rgba(244,213,141,0.55) 25%, #fff9db 50%, rgba(244,213,141,0.55) 75%, transparent 100%); pointer-events:none;"></div>
              <div style="position:relative; width:62px; height:62px; border-radius:50%; border:1.5px solid #f4d58d; background:linear-gradient(180deg, #1d2433 0%, #090d16 100%); color:#fff6cc; display:flex; align-items:center; justify-content:center; box-shadow:inset 0 1px 0 rgba(255,250,224,0.45), 0 6px 16px rgba(0,0,0,0.85);">
                <span style="position:absolute; inset:4px; border-radius:50%; border:1px solid rgba(244,213,141,0.38); pointer-events:none;"></span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
              </div>
              <div style="font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:#f4d58d; font-weight:600;">
                STUDIO TEHA · VIDÉO DE BIENVENUE &amp; MODE D'EMPLOI
              </div>
              <div style="font-size:15.5px; font-weight:400; color:#ffffff; letter-spacing:0.01em;">
                Comment fonctionne le Studio TEHA et la Série Déclic PEB avec Tom ?
              </div>
              <p style="max-width:620px; font-size:12px; color:#dbeafe; line-height:1.65;">
                Dans cette vidéo d'accueil, Tom vous explique comment naviguer librement parmi les <strong>9 Thèmes</strong> du Studio TEHA : chaque thème correspond à un <strong>Panneau TEHA</strong> du cockpit et rassemble ses <strong>capsules vidéo</strong> pour maîtriser votre patrimoine à votre rythme.
              </p>
              <div style="display:flex; gap:8px; width:100%; max-width:520px; margin-top:4px;">
                <input type="url" id="declicSeriesVidInput" placeholder="Coller le lien vidéo YouTube de bienvenue du Studio TEHA..." value="${currentUrl}" style="flex:1; padding:8px 11px; border-radius:8px; border:1px solid rgba(244,213,141,0.55); background:#03060d; color:#fff; font-size:12px;" />
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="const inp=document.getElementById('declicSeriesVidInput'); if(inp){ appState.pageVideos.studio_welcome=inp.value.trim(); renderCockpit(); }">▶ Charger</button>
              </div>
            </div>
          `;
        } else {
          videoBoxHtml = `
            <div style="position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:13px; padding:28px 20px; border-radius:12px; background:linear-gradient(180deg, #0b1322 0%, #04070e 58%, #020409 100%); border:1px solid rgba(125,211,252,0.45); min-height:260px;">
              <div style="position:absolute; top:0; left:18%; right:18%; height:1.5px; background:linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.55) 25%, #e0f2fe 50%, rgba(125,211,252,0.55) 75%, transparent 100%); pointer-events:none;"></div>
              <div style="position:relative; width:60px; height:60px; border-radius:50%; border:1.5px solid #f4d58d; background:linear-gradient(180deg, #1d2433 0%, #090d16 100%); color:#fff6cc; display:flex; align-items:center; justify-content:center; box-shadow:inset 0 1px 0 rgba(255,250,224,0.45), 0 6px 16px rgba(0,0,0,0.85);">
                <span style="position:absolute; inset:4px; border-radius:50%; border:1px solid rgba(244,213,141,0.38); pointer-events:none;"></span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
              </div>
              <div style="font-size:10px; letter-spacing:0.2em; text-transform:uppercase; color:#7dd3fc; font-weight:500;">
                STUDIO TEHA · ${curTheme.num} · ${curCap.code}
              </div>
              <div style="font-size:15px; font-weight:400; color:#f4d58d;">${curCap.name}</div>
              <p style="max-width:600px; font-size:12px; color:#e2e8f0; line-height:1.6;">${curCap.summary}</p>
              <div style="display:flex; gap:8px; width:100%; max-width:500px; margin-top:4px;">
                <input type="url" id="declicSeriesVidInput" placeholder="Coller le lien vidéo YouTube de cette capsule..." value="${currentUrl}" style="flex:1; padding:8px 11px; border-radius:8px; border:1px solid rgba(244,213,141,0.5); background:#03060d; color:#fff; font-size:12px;" />
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="const inp=document.getElementById('declicSeriesVidInput'); if(inp){ const u=inp.value.trim(); appState.studioCapsules['${capKey}']=u; if(${capIdx}===0){ appState.pageVideos['${curTheme.id}']=u; } renderCockpit(); }">▶ Charger</button>
              </div>
            </div>
          `;
        }

        if (currentUrl) {
          const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
          const isShort = /youtube\.com\/shorts\//.test(currentUrl);
          const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : currentUrl;
          videoBoxHtml = `
            <div style="width:100%; border-radius:12px; overflow:hidden; background:#000; border:1px solid rgba(244,213,141,0.45); display:flex; justify-content:center;">
              <iframe src="${src}" style="width:100%; ${isShort ? 'max-width:420px; aspect-ratio:9/16; min-height:520px;' : 'aspect-ratio:16/9; min-height:340px; max-height:74vh;'} height:auto; border:none; background:#000; display:block;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
            </div>
          `;
        }

        const bottomPanelIdMap = { deja_prouve: "dejaprouve", batteries: "batteries" };
        const openUiAction = curTheme
          ? (bottomPanelIdMap[curTheme.id]
              ? `closeFocusView(); selectBottomPanelView('${bottomPanelIdMap[curTheme.id]}', 'ui');`
              : `selectModeView('${curTheme.id}', 'ui');`)
          : "";

        screen.innerHTML = `
          <div class="focus-top-bar">
            <div style="display:flex; flex-direction:column; gap:2px;">
              <span style="font-size:12px; font-weight:500; letter-spacing:0.16em; text-transform:uppercase; color:#f4d58d;">
                STUDIO TEHA · SÉRIE DÉCLIC PEB AVEC TOM
              </span>
              <span style="font-size:10px; color:#cbd5e1; letter-spacing:0.06em;">
                ${isWelcome ? "BIENVENUE · Présentation du Studio TEHA & Vidéo d'introduction" : `${curTheme.num} · ${curTheme.title} — ${curCap.code}`}
              </span>
            </div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeFocusView()">
              ✕ Fermer
            </button>
          </div>

          <div style="padding:16px 20px; background:#010307; display:flex; flex-direction:column; gap:14px;">
            <!-- ZONE DE BIENVENUE EN CAVITÉ DIGITALE GRILLAGÉE BLEUE AVEC LED ZÉNITHALE -->
            <div class="studio-digital-cavity"
                 style="padding:15px 18px; border-radius:12px;
                        border-right-color:${isWelcome ? 'rgba(244,213,141,0.55)' : 'rgba(147,197,253,0.34)'};
                        border-bottom-color:${isWelcome ? 'rgba(244,213,141,0.62)' : 'rgba(147,197,253,0.42)'};
                        display:flex; flex-direction:column; gap:10px;">
              <div style="position:relative; z-index:3; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
                <button type="button"
                        onclick="appState.focusView.episode='welcome'; appState.focusView.capsuleIdx=0; renderCockpit();"
                        style="display:inline-flex; align-items:center; gap:9px; padding:6px 14px; border-radius:8px; cursor:pointer; transition:all 0.16s ease;
                               background:${isWelcome ? 'linear-gradient(180deg, #272011 0%, #141008 100%)' : '#07101f'};
                               border:1px solid ${isWelcome ? '#f4d58d' : 'rgba(244,213,141,0.45)'};
                               box-shadow:inset 0 1px 0 rgba(255,250,230,0.28);">
                  <span style="width:6px; height:6px; border-radius:50%; background:#f4d58d;"></span>
                  <span style="font-size:11.5px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; color:#fff8dc;">
                    BIENVENUE DANS LE STUDIO TEHA
                  </span>
                </button>
                <button type="button"
                        class="cockpit-lux-btn ${isWelcome ? 'cockpit-lux-btn--gold' : ''}"
                        style="padding:5px 12px; font-size:9.5px;"
                        onclick="appState.focusView.episode='welcome'; appState.focusView.capsuleIdx=0; renderCockpit();">
                  ▶ Vidéo de bienvenue
                </button>
              </div>

              <div style="position:relative; z-index:3; font-size:12px; color:#e2e8f0; line-height:1.65; display:flex; flex-direction:column; gap:4px; padding-left:8px; border-left:2px solid #d4af37;">
                <div>
                  Le <strong style="color:#f4d58d;">Studio TEHA</strong> est votre espace vidéo dédié à la <strong style="color:#ffffff;">Série Déclic PEB avec Tom</strong>.
                </div>
                <div>
                  Choisissez librement un <strong style="color:#7dd3fc;">Thème</strong> ci-dessous : chaque thème explique un <strong style="color:#f4d58d;">Panneau TEHA</strong> du cockpit et regroupe ses <strong style="color:#ffffff;">capsules vidéo</strong> par sujet.
                </div>
              </div>
            </div>

            <!-- LECTEUR VIDÉO PRINCIPAL (ADAPTABLE) + 9 THÈMES EN 3 CAVITÉS DIGITALES + CAPSULES EN CAVITÉ -->
            <div style="position:relative; padding:16px 18px; border-radius:14px; background:linear-gradient(180deg, #090f1c 0%, #04070e 100%); border:1px solid rgba(244,213,141,0.45); box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), 0 12px 28px rgba(0,0,0,0.85); display:flex; flex-direction:column; gap:14px;">

              <!-- LECTEUR VIDÉO EN HAUT (ADAPTABLE SELON LA VIDÉO) -->
              ${videoBoxHtml}

              <!-- SÉLECTEUR DES 9 THÈMES EN 3 CAVITÉS DIGITALES GRILLAGÉES BLEUES AVEC LED EN HAUT -->
              <div style="display:flex; flex-direction:column; gap:8px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.08);">
                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                  <span style="font-size:10px; font-weight:500; color:#f4d58d; letter-spacing:0.15em; text-transform:uppercase;">
                    CHOISISSEZ UN THÈME · 9 THÈMES DE LA SÉRIE DÉCLIC PEB
                  </span>
                  <span style="font-size:9.5px; color:#94a3b8;">Cliquez sur un thème pour afficher ses capsules et son Panneau TEHA</span>
                </div>
                <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:10px;">
                  ${[0, 1, 2].map(colIdx => `
                    <div class="studio-digital-cavity" style="display:flex; flex-direction:column; gap:7px; padding:11px 10px 10px; border-radius:11px;">
                      ${themes.slice(colIdx * 3, colIdx * 3 + 3).map(t => `
                        <button type="button" class="cockpit-lux-btn ${!isWelcome && t.id===curTheme.id?'is-active':''}"
                                style="position:relative; z-index:3; width:100%; justify-content:space-between; padding:8px 12px; font-size:9.5px; text-align:left;"
                                onclick="appState.focusView.episode='${t.id}'; appState.focusView.capsuleIdx=0; renderCockpit();">
                          <span style="color:#f4d58d; font-weight:600; flex-shrink:0; letter-spacing:0.1em;">${t.num}</span>
                          <span style="color:#f8fafc; font-weight:400; text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-left:8px;">${t.title}</span>
                        </button>
                      `).join("")}
                    </div>
                  `).join("")}
                </div>
              </div>

              ${isWelcome ? `
                <!-- ZONE "PRÊT À EXPLORER LES CAPSULES ?" EN CAVITÉ DIGITALE GRILLAGÉE BLEUE AVEC LED EN HAUT -->
                <div class="studio-digital-cavity" style="padding:13px 16px; border-radius:11px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
                  <div style="position:relative; z-index:3; flex:1; min-width:260px;">
                    <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase;">
                      PRÊT À EXPLORER LES CAPSULES ?
                    </div>
                    <p style="font-size:12px; color:#e2e8f0; margin-top:4px; line-height:1.55;">
                      Sélectionnez n'importe lequel des <strong>9 Thèmes</strong> ci-dessus pour découvrir les capsules vidéo correspondantes et ouvrir le <strong>Panneau TEHA</strong> associé.
                    </p>
                  </div>
                  <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="position:relative; z-index:3;" onclick="appState.focusView.episode='trophy'; appState.focusView.capsuleIdx=0; renderCockpit();">
                    Commencer par le Thème 01 →
                  </button>
                </div>
              ` : `
                <!-- LISTE DES CAPSULES DU THÈME SÉLECTIONNÉ EN CAVITÉ DIGITALE GRILLAGÉE BLEUE -->
                <div class="studio-digital-cavity" style="display:flex; flex-direction:column; gap:9px; padding:13px 15px; border-radius:11px;">
                  <div style="position:relative; z-index:3; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                    <span style="font-size:10px; font-weight:500; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase;">
                      CAPSULES DE LA SÉRIE DÉCLIC PEB · ${curTheme.num} — ${curTheme.title}
                    </span>
                    <span style="font-size:9.5px; color:#94a3b8;">Sélectionnez une capsule à visionner</span>
                  </div>
                  <div style="position:relative; z-index:3; display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:9px;">
                    ${curTheme.capsules.map((cap, idx) => {
                      const isCapActive = idx === capIdx;
                      return `
                        <button type="button"
                                onclick="appState.focusView.capsuleIdx=${idx}; renderCockpit();"
                                style="text-align:left; padding:10px 12px; border-radius:10px; cursor:pointer; transition:all 0.16s ease;
                                       background:${isCapActive ? 'rgba(56,189,248,0.18)' : 'rgba(2,6,16,0.88)'};
                                       border:1px solid ${isCapActive ? 'rgba(125,211,252,0.85)' : 'rgba(255,255,255,0.12)'};
                                       box-shadow:${isCapActive ? 'inset 0 1px 0 rgba(186,230,253,0.35)' : 'none'};">
                          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:4px;">
                            <span style="font-size:9px; font-weight:600; letter-spacing:0.14em; color:${isCapActive ? '#7dd3fc' : '#f4d58d'};">${cap.code}</span>
                            <span style="font-size:9px; color:${isCapActive ? '#7dd3fc' : '#94a3b8'};">${isCapActive ? '▶ En lecture' : '▶ Regarder'}</span>
                          </div>
                          <div style="font-size:11.5px; font-weight:500; color:#f8fafc; line-height:1.35;">${cap.name}</div>
                          <div style="font-size:10px; color:#94a3b8; margin-top:3px; line-height:1.4;">${cap.summary}</div>
                        </button>
                      `;
                    }).join("")}
                  </div>
                </div>

                <!-- EXPLICATION DU THÈME & ACCÈS DIRECT AU PANNEAU TEHA CORRESPONDANT EN CAVITÉ DIGITALE -->
                <div class="studio-digital-cavity" style="padding:13px 16px; border-radius:11px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
                  <div style="position:relative; z-index:3; flex:1; min-width:260px;">
                    <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase;">
                      ${curTheme.num} · ${curTheme.panelTag} — ${curTheme.title}
                    </div>
                    <p style="font-size:12px; color:#e2e8f0; margin-top:4px; line-height:1.55;">${curTheme.desc}</p>
                  </div>
                  ${curTheme.hasUi ? `
                  <div style="position:relative; z-index:3; display:flex; flex-wrap:wrap; gap:8px;">
                    <button type="button" class="cockpit-lux-btn" style="border-color:rgba(52,211,153,0.65); color:#6ee7b7;" onclick="openCalculatorForPanel('${curTheme.id}')">
                      Calculer vos propres pertes →
                    </button>
                    <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="${openUiAction}">
                      Ouvrir le ${curTheme.panelTag} →
                    </button>
                  </div>` : ''}
                </div>
              `}
            </div>
          </div>
        `;
        return;
      }

      // B. FOCUS SUR "5. REJOINDRE LA SAISON PATRIMONIALE" (PANNEAU SEUL + BOUTON FERMER)
      if (fv.type === "genesis") {
        screen.innerHTML = `
          <div class="focus-top-bar">
            <span style="font-size:12px; font-weight:500; letter-spacing:0.15em; text-transform:uppercase; color:#f4d58d;">
              5. REJOINDRE LA SAISON PATRIMONIALE — 13,70 €/JOUR
            </span>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeFocusView()">
              ✕ Fermer
            </button>
          </div>
          <div class="cam-workspace" style="gap:14px;">
            <div class="luxury-led-cavity" style="padding:18px 20px; border-radius:12px; border-color:rgba(125,211,252,0.45);">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;">
                <span style="font-size:10px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase;">LE DÉCLIC DE LA PEB · MODÈLE DE PERFORMANCE PATRIMONIALE</span>
                <button type="button" class="cockpit-lux-btn" style="border-color:rgba(244,213,141,0.65); color:#f4d58d;" onclick="openFocusView({ type: 'mode_video', mode: 'genesis', returnMode: '${fv.returnMode || 'trophy'}' })">
                  ▶ Voir la capsule Déclic PEB (60s)
                </button>
              </div>
              <div style="font-size:15px; color:#f8fafc; font-weight:400; line-height:1.45;">
                Le véritable déclic de la PEB, c'est de calculer <span style="color:#f4d58d;">ce que vous perdez déjà même dans ce qui marche</span> — en mesurant chaque journée par rapport à la meilleure version (Classe A).
              </div>
              <p style="font-size:11.5px; color:#cbd5e1; margin-top:7px; line-height:1.58;">
                En raisonnant en <strong>classes</strong> et en <strong>flux quotidiens</strong>, vous découvrez que les pertes récupérées dans vos angles morts financent directement la transformation de votre immeuble : votre bâtiment cesse d'être un centre de coûts et devient un <strong>Trophée Patrimonial autofinancé</strong>.
              </p>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px;">
              <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:11px;">
                <div style="font-size:9.5px; color:#f87171; letter-spacing:0.12em;">01 · SANS PILOTAGE (ANGLE MORT)</div>
                <div class="elec-num" style="font-size:16px; color:#fda4af; margin-top:4px;">-222 € à -454 € / jour</div>
                <div style="font-size:10.5px; color:#94a3b8; margin-top:4px; line-height:1.45;">
                  Pertes invisibles cumulées (PICAM + DICAM) fabriquées chaque jour par l'écart entre votre classe actuelle et la Classe A.
                </div>
              </div>

              <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:11px;">
                <div style="font-size:9.5px; color:#34d399; letter-spacing:0.12em;">02 · AVEC LE COCKPIT TEHA™</div>
                <div class="elec-num" style="font-size:16px; color:#6ee7b7; margin-top:4px;">+80 000 € / an récupérables</div>
                <div style="font-size:10.5px; color:#94a3b8; margin-top:4px; line-height:1.45;">
                  Trajectoires TCV, Quadrants Miroirs, CAM, traduction des 2 Tours de Babel et recharge de vos 6 Batteries MEP.
                </div>
              </div>

              <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:11px; border-color:rgba(244,213,141,0.55);">
                <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.12em;">03 · INVESTISSEMENT COCKPIT</div>
                <div class="elec-num" style="font-size:16px; color:#fff3c4; margin-top:4px;">13,70 € / jour</div>
                <div style="font-size:10.5px; color:#cbd5e1; margin-top:4px; line-height:1.45;">
                  Soit 411 €/mois sans engagement · Amorti dès votre première décision d'arbitrage patrimonial.
                </div>
              </div>
            </div>

            <div class="luxury-led-cavity" style="padding:18px 22px; border-radius:12px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px; border-color:rgba(244,213,141,0.75);">
              <div style="flex:1; min-width:260px;">
                <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em;">SAISON PATRIMONIALE · ACCÈS IMMÉDIAT AU POSTE DE PILOTAGE</div>
                <div style="font-size:14px; color:#f8fafc; margin-top:3px;">Activez votre Cockpit Immobilier TEHA™ et pilotez votre bâtiment comme un Trophée</div>
              </div>
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:12px 22px; font-size:11px;" onclick="openStripeCheckout()">
                ✦ Rejoindre la saison patrimoniale (13,70 €/j) →
              </button>
            </div>
          </div>
        `;
        return;
      }

      // C. FOCUS SUR LECTURE VIDÉO DÉCLIC PEB (PLEIN ÉCRAN ÉPURÉ + BOUTON FERMER)
      if (fv.type === "mode_video") {
        const mode = fv.mode || appState.cockpitMode;
        const videoPitches = {
          trophy: "Capsule Déclic PEB #1 : Comment votre bâtiment cesse d'être un centre de coûts et devient un Trophée Patrimonial qui s'autofinance en résorbant ses angles morts.",
          quadrants: "Capsule Déclic PEB #2 : Comment la réglementation PEB a transformé investisseurs et propriétaires en véritables pilotes patrimoniaux.",
          cams: "Capsule Déclic PEB #3 : Déclic PEB — identifier et chiffrer les pertes des angles morts dans vos CAM par rapport à la Classe A.",
          babel: "Capsule Déclic PEB #4 : Comment les jargons techniques des 28 acteurs du bâtiment industrialisent les pertes, et comment reprendre les commandes.",
          genesis: "Capsule Déclic PEB #5 : Saison Patrimoniale — Le pilotage bio-patrimonial à 13,70 €/jour.",
          batteries: "Capsule Déclic PEB #6 : Charger vos 6 Batteries MEP — la matière première de votre résultat.",
          deja_prouve: "Capsule Déclic PEB #7 : Transposer le déjà prouvé — les modèles de performance."
        };
        const currentUrl = (appState.pageVideos[mode] || "").trim();
        let mediaStage = `
          <div class="luxury-led-cavity" style="padding:28px 22px; border-radius:14px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:14px; min-height:380px;">
            <div style="width:64px; height:64px; border-radius:50%; border:1.5px solid #f4d58d; background:rgba(244,213,141,0.12); color:#f4d58d; display:flex; align-items:center; justify-content:center; box-shadow:0 0 24px rgba(244,213,141,0.28);">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
            </div>
            <div style="font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d;">CAPSULE VIDÉO DÉCLIC PEB</div>
            <p style="max-width:640px; font-size:13px; color:#f1f5f9; line-height:1.6;">${videoPitches[mode] || ""}</p>
            <div style="display:flex; gap:8px; width:100%; max-width:520px; margin-top:4px;">
              <input type="url" id="inlineMainVidInput" placeholder="Coller l'URL vidéo YouTube (Non répertorié)..." value="${currentUrl}" style="flex:1; padding:8px 12px; border-radius:9px; border:1px solid rgba(244,213,141,0.45); background:#020408; color:#fff; font-size:12px;" />
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="saveInlineMainVideo('${mode}')">▶ Lancer la vidéo</button>
            </div>
          </div>
        `;
        if (currentUrl) {
          const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
          const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : currentUrl;
          mediaStage = `
            <div style="display:flex; flex-direction:column; gap:10px;">
              <iframe src="${src}" style="width:100%; height:480px; border:none; border-radius:12px; background:#000;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
              <p style="font-size:12px; color:#cbd5e1; text-align:center;">${videoPitches[mode] || ""}</p>
            </div>
          `;
        }
        screen.innerHTML = `
          <div class="focus-top-bar">
            <span style="font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">CAPSULE VIDÉO · ${FULL_TITLES[mode] || ""}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="cockpit-lux-btn is-active" onclick="selectModeView('${mode}', 'ui')">${mode === 'genesis' ? "Découvrir l'interface du cockpit individuel →" : "Voir l'interface"}</button>
              ${mode === 'genesis' ? `<button type="button" class="cockpit-lux-btn" style="border-color:rgba(52,211,153,0.65); color:#6ee7b7;" onclick="selectModeView('genesis', 'calc')">Calculer : Révélation · Réflexion · Promesse →</button>` : ''}
              <button type="button" class="cockpit-lux-btn" onclick="goBackPreviousStep()" title="Revenir au tableau précédent">← Précédent</button><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="goHomeCockpit()" title="Revenir à l'accueil du Cockpit Bâtiment">⌂ Accueil Cockpit</button>
            </div>
          </div>
          <div style="padding:18px 20px; background:#010307;">${mediaStage}</div>
        `;
        return;
      }

      // D. FOCUS SUR UNE TOUR DE BABEL AGRANDIE (TOUR + ÉCRAN DIGITAL + FERMER)
      if (fv.type === "babel_zoom") {
        appState.cockpitMode = "babel";
        appState.babelZoom = fv.towerKey || "brique";
        renderBabelBody(screen, true);
        return;
      }

      // E. FOCUS SUR UN QUADRANT ZOOMÉ
      if (fv.type === "quadrant_zoom") {
        renderQuadrantZoomFocus(screen, fv.which || "patrimoine");
        return;
      }

      // F. FOCUS SUR LE DISQUE SEUL OU LES 6 ALTITUDES
      if (fv.type === "disc_zoom") {
        renderDiscZoomFocus(screen);
        return;
      }
      if (fv.type === "altitudes_zoom") {
        renderAltitudesZoomFocus(screen);
        return;
      }
    }


    function renderCockpit() {
      const screen = document.getElementById("oledScreen");
      const heading = document.getElementById("panelMainHeading");
      const chassis = document.getElementById("tehaInnerChassis");
      const activeCam = appState.cams[appState.selectedCamId] || appState.cams.energie;

      if (chassis) {
        chassis.classList.toggle("is-focus-mode", Boolean(appState.focusView && appState.focusView.type !== "bio_patrimonial"));
        chassis.classList.toggle("is-choice-mode", Boolean(appState.pendingChoiceMode));
      }

      if (appState.focusView) {
        renderFocusScreen(screen);
        return;
      }

      document.querySelectorAll(".cockpit-main-keys .hw-btn").forEach(b => {
        const isCurrent = b.dataset.mode === appState.cockpitMode;
        b.classList.toggle("is-active", isCurrent && appState.hasSplitKey);
        const vidBtn = b.querySelector('[data-choice="video"]');
        const uiBtn = b.querySelector('[data-choice="ui"]');
        const calcBtn = b.querySelector('[data-choice="calc"]');
        if (vidBtn) vidBtn.classList.toggle("is-chosen", isCurrent && appState.cockpitView === "video");
        if (uiBtn) uiBtn.classList.toggle("is-chosen", isCurrent && appState.cockpitView === "ui");
        if (calcBtn) calcBtn.classList.toggle("is-chosen", isCurrent && appState.cockpitView === "calc");
      });
      document.querySelectorAll(".bottom-pilot-right-col .hw-btn").forEach(b => {
        const isCurrent = b.dataset.mode === appState.activeBottomPanel;
        b.classList.toggle("is-active", isCurrent);
        const vidBtn = b.querySelector('[data-choice="video"]');
        const uiBtn = b.querySelector('[data-choice="ui"]');
        const calcBtn = b.querySelector('[data-choice="calc"]');
        if (vidBtn) vidBtn.classList.toggle("is-chosen", isCurrent && appState.activeBottomChoice === "video");
        if (uiBtn) uiBtn.classList.toggle("is-chosen", isCurrent && appState.activeBottomChoice === "ui");
        if (calcBtn) calcBtn.classList.toggle("is-chosen", isCurrent && appState.activeBottomChoice === "calc");
      });

      const FULL_TITLES = {
        trophy: "1. BÂTIMENT TROPHÉE — VOTRE BÂTIMENT CESSE D'ÊTRE UN COÛT ET DEVIENT TROPHÉE PATRIMONIAL",
        quadrants: "2. QUADRANTS MIROIRS — LA PEB A TRANSFORMÉ INVESTISSEURS ET PROPRIÉTAIRES EN PILOTES PATRIMONIAUX",
        cams: "3. CAM — RÉDUIRE LES PERTES DES ANGLES MORTS ET FINANCER VOTRE BÂTIMENT",
        babel: "4. TOURS DE BABEL — COMMENT LE JARGON TECHNIQUE INDUSTRIALISE LES PERTES",
        genesis: "5. SAISON PATRIMONIALE — PILOTAGE BIO-PATRIMONIAL · 13,70 €/JOUR"
      };

      if (appState.cockpitView === "video") {
        const mode = appState.cockpitMode;
        if (heading) heading.textContent = FULL_TITLES[mode] || "";
        const videoPitches = {
          trophy: "Capsule Déclic PEB #1 : Comment votre bâtiment cesse d'être un centre de coûts et devient un Trophée Patrimonial qui s'autofinance en résorbant ses angles morts.",
          quadrants: "Capsule Déclic PEB #2 : Comment la réglementation PEB a transformé investisseurs et propriétaires en véritables pilotes patrimoniaux.",
          cams: "Capsule Déclic PEB #3 : Déclic PEB — identifier et chiffrer les pertes des angles morts dans vos CAM par rapport à la Classe A.",
          babel: "Capsule Déclic PEB #4 : Comment les jargons techniques des 28 acteurs du bâtiment industrialisent les pertes, et comment reprendre les commandes.",
          genesis: "Capsule Déclic PEB #5 : Saison Patrimoniale — Le pilotage bio-patrimonial à 13,70 €/jour."
        };
        const currentUrl = (appState.pageVideos[mode] || "").trim();
        let mediaStage = `
          <div class="luxury-led-cavity" style="padding:26px 22px; border-radius:14px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:14px; min-height:340px;">
            <div style="width:64px; height:64px; border-radius:50%; border:1.5px solid #f4d58d; background:rgba(244,213,141,0.12); color:#f4d58d; display:flex; align-items:center; justify-content:center; box-shadow:0 0 24px rgba(244,213,141,0.28);">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
            </div>
            <div style="font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d;">CAPSULE VIDÉO DÉCLIC PEB</div>
            <p style="max-width:640px; font-size:13px; color:#f1f5f9; line-height:1.6;">${videoPitches[mode] || ""}</p>
            <div style="display:flex; gap:8px; width:100%; max-width:520px; margin-top:4px;">
              <input type="url" id="inlineMainVidInput" placeholder="Coller l'URL vidéo YouTube (Non répertorié)..." value="${currentUrl}" style="flex:1; padding:8px 12px; border-radius:9px; border:1px solid rgba(244,213,141,0.45); background:#020408; color:#fff; font-size:12px;" />
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="saveInlineMainVideo('${mode}')">▶ Lancer la vidéo</button>
            </div>
          </div>
        `;
        if (currentUrl) {
          const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
          const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : currentUrl;
          mediaStage = `
            <div style="display:flex; flex-direction:column; gap:10px;">
              <iframe src="${src}" style="width:100%; height:440px; border:none; border-radius:12px; background:#000;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
              <p style="font-size:12px; color:#cbd5e1; text-align:center;">${videoPitches[mode] || ""}</p>
            </div>
          `;
        }
        screen.innerHTML = `
          <div style="padding:18px 20px; background:#010307; display:flex; flex-direction:column; gap:14px;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; padding-bottom:10px; border-bottom:1px solid rgba(244,213,141,0.25);">
              <span style="font-size:10.5px; letter-spacing:0.16em; text-transform:uppercase; color:#f4d58d;">MODE LECTURE VIDÉO · ${FULL_TITLES[mode] || ""}</span>
              <button type="button" class="cockpit-lux-btn is-active" onclick="selectModeView('${mode}', 'ui')">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 20h8M12 18v2"/></svg>
                <span>BASCULER SUR L'INTERFACE INTERACTIVE</span>
              </button>
            </div>
            ${mediaStage}
          </div>
        `;
        return;
      }

      // -------------------------------------------------------------------
      // 1. BÂTIMENT TROPHÉE
      // -------------------------------------------------------------------
      if (appState.cockpitMode === "trophy") {
        if (heading) heading.textContent = "1. BÂTIMENT TROPHÉE — VOTRE BÂTIMENT CESSE D'ÊTRE UN COÛT ET DEVIENT TROPHÉE PATRIMONIAL";
        const envelopes = [
          { num: "5", name: "EXPANSION", infoKey: "env_5", amount: 36000, camLink: "lead" },
          { num: "4", name: "TRAVAUX ÉNERGIE / PEB", infoKey: "env_4", amount: 14000, camLink: "peb" },
          { num: "3", name: "TRAVAUX BRIQUE", infoKey: "env_3", amount: 15000, camLink: "brique" },
          { num: "2", name: "CHARGES", infoKey: "env_2", amount: 10000, camLink: "energie" },
          { num: "1", name: "PRÊT HYPOTHÉCAIRE", infoKey: "env_1", amount: 5000, camLink: "home" }
        ];
        const defaultModelYear = envelopes.reduce((s, e) => s + e.amount, 0);
        const bYear = (appState.customBuildingCostYear && appState.customBuildingCostYear > 0) ? appState.customBuildingCostYear : defaultModelYear;
        const bDay = Math.round(bYear / 365);

        const minTotalDay = Object.values(appState.cams).reduce((s, c) => s + c.minDay, 0);
        const maxTotalDay = Object.values(appState.cams).reduce((s, c) => s + c.maxDay, 0);
        const vicamYear = Math.round((bYear * appState.vicamStage) / 100);

        screen.innerHTML = `
          <div class="studio-digital-cavity v24-hero-cavity" style="margin:12px 12px 10px 12px; padding:14px 16px;">
            <div class="v24-hero-head">
              <div>
                <div class="v24-kicker">RÉVÉLATION TEHA™ · COÛTS DU BÂTIMENT VS PERTES DES ANGLES MORTS</div>
                <div class="v24-title">Le Bâtiment Trophée de Tom — Comparer les coûts et les pertes quotidiennes</div>
              </div>
              <span class="v24-badge" style="color:#f4d58d; border-color:rgba(244,213,141,0.55);">
                ${fmt(bDay)} €/j coûts · ${minTotalDay} € à ${maxTotalDay} €/j pertes
              </span>
            </div>
            <div class="locked-cockpit-grid" style="grid-template-columns:minmax(0, 1fr) minmax(0, 1.15fr); gap:16px; background:transparent;">
            <section class="cockpit-col v123-card" style="padding:16px 18px;">
              <div>
                <div class="col-header">
                  <div>
                    <h2 class="col-main-title" style="display:flex; align-items:center; gap:7px;">
                      <span>LES COÛTS DU BÂTIMENT DE TOM</span>
                      <button type="button" class="info-i-btn" onclick="showGlossary('trophy_building')" title="Qu'est-ce qu'un Bâtiment Trophée ?">i</button>
                    </h2>
                    <div class="col-sub-title">
                      <span>MODÉLISATION TEHA</span>
                      <button type="button" class="info-i-btn" onclick="showGlossary('brique_model')" title="Comprendre la Modélisation TEHA">i</button>
                    </div>
                    <div class="v206-tabs">
                      <button type="button" class="v206-tab-btn ${(window.v206AdnState && window.v206AdnState.activeTab==='adn') ? '' : 'is-active'}" onclick="v206SetMainTab('costs')">Modélisation des Coûts</button>
                      <button type="button" class="v206-tab-btn ${(window.v206AdnState && window.v206AdnState.activeTab==='adn') ? 'is-active' : ''}" onclick="v206SetMainTab('adn')">ADN du Bâtiment</button>
                    </div>
                  </div>
                </div>

${(window.v206AdnState && window.v206AdnState.activeTab==='adn') ? window.v206BuildAdnHtml() : `                <div class="building-wrap" style="margin-top:12px;">
                  <svg viewBox="0 0 440 54" style="width:100%; height:auto; display:block;" preserveAspectRatio="none">
                    <rect x="78" y="3" width="16" height="14" fill="#080c15" stroke="#222b3d" stroke-width="0.9" />
                    <rect x="50" y="9" width="340" height="2" rx="1" fill="#D4AF37" fill-opacity="0.65" />
                    <polygon points="52,11 388,11 440,49 0,49" fill="#0b101b" stroke="#222b3d" stroke-width="1" />
                    <rect x="0" y="49" width="440" height="4" fill="#121826" stroke="#273145" stroke-width="0.75" />
                  </svg>
                  <div class="building-body">
                    ${envelopes.map(env => {
                      const scaledAmt = Math.round((env.amount / defaultModelYear) * bYear);
                      return `
                      <div class="building-floor-row" onclick="appState.selectedCamId='${env.camLink}'; setCockpitMode('cams');">
                        <div class="floor-left">
                          <div class="floor-icon-box">✉</div>
                          <div class="floor-label">
                            <span class="elec-num" style="color:#f3d078;">${env.num}</span>
                            <span>${env.name}</span>
                            <button type="button" class="info-i-btn" onclick="event.stopPropagation(); showGlossary('${env.infoKey}');">i</button>
                          </div>
                        </div>
                        <div class="luxury-led-cavity floor-amount-box elec-num" style="height:auto; min-height:36px; padding:3px 10px; flex-direction:column; align-items:flex-end; justify-content:center; gap:1px;"><span style="line-height:1.1;">${fmt(scaledAmt)} €/an</span><span style="font-size:8.2px; color:#7dd3fc; opacity:0.9; letter-spacing:0.03em; line-height:1.05;">${fmt(scaledAmt / 365)} €/jour</span></div>
                      </div>
                    `;
                    }).join("")}
                  </div>
                  <div class="building-plinth">
                    <div class="plinth-step-1"></div>
                    <div class="plinth-step-2"></div>
                  </div>
                </div>`}
              </div>

              <div class="luxury-led-cavity saison-table-cavity" style="width:100%; max-width:440px; margin:0 auto;">
                <div class="saison-table-header">
                  <span class="saison-metal-title">L'OBJECTIF DE LA SAISON PATRIMONIALE</span>
                  <button type="button" class="info-i-btn" onclick="showGlossary('objectif_saison')" title="Comprendre l'Objectif de la Saison Patrimoniale">i</button>
                </div>
                <div class="right-bottom-3cols" style="grid-template-columns: repeat(2, 1fr);">
                  <div class="rb-col" style="justify-content:center; gap:4px;">
                    <span style="font-size:9px; color:#94a3b8; line-height:1.2;">Coût annuel du bâtiment</span>
                    <span class="elec-num" style="font-size:16px; color:#f3d078; text-shadow:0 0 12px rgba(243,208,120,0.45);">${fmt(bYear)} €/an</span>
                  </div>
                  <div class="rb-col" style="justify-content:center; gap:4px;">
                    <span style="font-size:9px; color:#94a3b8; line-height:1.2;">Coût quotidien du bâtiment</span>
                    <span class="elec-num" style="font-size:16px; color:#f3d078; text-shadow:0 0 12px rgba(243,208,120,0.45);">${fmt(bDay)} €/jour</span>
                  </div>
                </div>
              </div>
            </section>

            <section class="cockpit-col v123-card" style="padding:16px 18px;">
              <div>
                <div class="col-header">
                  <div>
                    <h2 class="col-main-title">LES PERTES DES ANGLES MORTS DE TOM</h2>
                    <div class="col-sub-title">
                      <span>Des pertes et des écarts invisibles en comptabilité, en Excel et en KPI</span>
                      <button type="button" class="info-i-btn" onclick="showGlossary('cam_model')">i</button>
                    </div>
                  </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:5px; margin-top:8px;">
                  ${[
                    { num: "1", title: "PERTES DE", accent: "LECTURE", sub: "Acheter, vendre ou exploiter sans situer sa zone de perte", panelId: "position", panelTag: "Panneau TEHA™ 2", range: "45 € à 95 €/jour" },
                    { num: "2", title: "PERTES DE", accent: "MODÈLE DE PERFORMANCE", sub: "Écarts de trajectoire, surconsommations et primes oubliées (vs Classe A)", panelId: "cam", panelTag: "Panneau TEHA™ 3", range: "38 € à 84 €/jour" },
                    { num: "3", title: "PERTES DE", accent: "JARGON & DE VEILLE", sub: "Modèle caché derrière le jargon, prix, technologies & normes", panelId: "connexion", panelTag: "Panneau TEHA™ 4", range: "55 € à 115 €/jour" },
                    { num: "4", title: "PERTES DE", accent: "DÉCISION", sub: "Décider sous fatigue ou pression (mode Pompier)", panelId: "biopat", panelTag: "Panneau TEHA™ 5", range: "30 € à 68 €/jour" },
                    { num: "5", title: "PERTES DE", accent: "CONVERSION", sub: "Travaux mal phasés et devis sans retour sur investissement", panelId: "reflexion", panelTag: "Panneau TEHA™ 6", range: "42 € à 92 €/jour" }
                  ].map(loss => `
                    <div class="cam-row-entry" onclick="if(typeof v118OpenPanel==='function'){v118OpenPanel('${loss.panelId}');}">
                      <div style="min-width:0;">
                        <div style="font-size:11px; color:#f8fafc; letter-spacing:0.06em; display:flex; align-items:center; gap:6px;">
                          <span><span style="color:#d4af37;">${loss.num}. ${loss.title}</span> <strong style="color:#ffffff; font-weight:500;">${loss.accent}</strong></span>
                        </div>
                        <div style="font-size:9px; color:#8b9bb4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                          ${loss.sub}
                        </div>
                      </div>
                      <div class="luxury-led-cavity cam-cavity-entry">
                        <span class="elec-num" style="font-size:10.5px; color:#f8fafc; text-shadow:0 0 10px rgba(147,197,253,0.65);">
                          ${loss.range}
                        </span>
                        <span style="font-size:9px; color:#f4d58d; font-weight:500;">
                          ${loss.panelTag} →
                        </span>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>

              <div class="vicam-horiz-card">
                <div style="display:flex; flex-direction:column; gap:2px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:10px; flex-wrap:wrap;">
                    <span style="color:#f3d078; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span>SAISON PATRIMONIALE · OBJECTIF : <span class="elec-num" style="color:#fff3c4; font-weight:500; text-shadow:0 0 10px rgba(244,213,141,0.75);">${fmt(bYear)} €/an</span></span>
                      <span style="color:#94a3b8;">|</span>
                      <span>ÉVOLUTION : <span class="elec-num" style="color:#34d399; font-weight:500; text-shadow:0 0 10px rgba(52,211,153,0.65);">${appState.vicamStage}% (${fmt(vicamYear)} €/an)</span></span>
                      <button type="button" class="info-i-btn" onclick="showGlossary('vicam')" title="Comprendre la Saison Patrimoniale">i</button>
                    </span>
                    <span class="elec-num" style="font-weight:200; letter-spacing:0.14em; background:linear-gradient(90deg, #b88928 0%, #f7df94 35%, #fff9db 52%, #dfb448 78%, #9e731c 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; filter:drop-shadow(0 0 8px rgba(244,213,141,0.55));">${appState.vicamStage >= 100 ? "BÂTIMENT TROPHÉE" : "VICAM " + appState.vicamStage}</span>
                  </div>
                  <div style="font-size:9.5px; font-weight:300; letter-spacing:0.05em; color:#cbd5e1;">
                    La saison pour transformer ses pertes en valeur patrimoniale
                  </div>
                </div>

                <div class="vicam-track-wrap">
                  <div class="vicam-bar-container">
                    <div class="vicam-gradient-bar">
                      <div class="vicam-cursor" style="left:${appState.vicamStage}%;"></div>
                    </div>
                    <div class="vicam-ticks">
                      ${[0, 25, 50, 75, 100].map(pct => `
                        <button type="button" class="vicam-tick-btn ${appState.vicamStage===pct?'is-active':''}" onclick="appState.vicamStage=${pct}; renderCockpit();">
                          ${pct}% · VICAM ${pct}
                        </button>
                      `).join("")}
                    </div>
                  </div>
                  <div class="vicam-trophy-img-wrap" title="Trophée Patrimonial (VICAM 100)">
                    <img src="images/teha_img_08.webp" alt="Trophée Patrimonial" />
                  </div>
                </div>
              </div>

              <div class="luxury-led-cavity saison-table-cavity">
                <div class="saison-table-header">
                  <span class="saison-metal-title">TABLEAU DE LA SAISON PATRIMONIALE</span>
                  <button type="button" class="info-i-btn" onclick="showGlossary('tableau_saison')" title="Comprendre à quoi sert le Tableau de la Saison Patrimoniale">i</button>
                </div>
                <div class="right-bottom-3cols">
                  <div class="rb-col">
                    <span style="font-size:8.5px; color:#94a3b8; line-height:1.2;">Pertes invisibles démasquées</span>
                    <span class="elec-num" style="font-size:11.5px; color:#f87171;">${minTotalDay} € à ${maxTotalDay} €/j</span>
                    <span style="font-size:8.5px; color:#cbd5e1;">&gt; ${bDay} €/j bâtiment</span>
                  </div>
                  <div class="rb-col">
                    <span style="font-size:8.5px; color:#94a3b8; line-height:1.2;">Coût du Cockpit TEHA™</span>
                    <span class="elec-num" style="font-size:12.5px; color:#f3d078;">13,70 €/jour</span>
                    <span style="font-size:8px; color:#34d399;">Récupéré dès la 1ʳᵉ bonne décision</span>
                  </div>
                  <div class="rb-col">
                    <span style="font-size:8.5px; color:#94a3b8; line-height:1.2;">Pertes transformées en valeur patrimoniale</span>
                    <span class="elec-num" style="font-size:11.5px; color:#34d399;">${fmt(minTotalDay*365)} € à ${fmt(maxTotalDay*365)} €/an</span>
                    <span style="font-size:8.5px; color:#f3d078;">Évolution VICAM ${appState.vicamStage}%</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
          </div>
          ${typeof window.v156BuildTcvHtml === "function" ? window.v156BuildTcvHtml() : ""}
          ${typeof window.v150BuildSeasonDashboardHtml === "function" ? window.v150BuildSeasonDashboardHtml() : ""}
        `;
        return;
      }

      // -------------------------------------------------------------------
      // 2. DEUX QUADRANTS MIROIRS
      // -------------------------------------------------------------------
      if (appState.cockpitMode === "quadrants") {
        if (heading) heading.textContent = "2. CARTOGRAPHIE DES PERTES DU PATRIMOINE — QUADRANT DU PATRIMOINE (ÉNERGIE × BRIQUE)";

        const patRows = getPatrimoineRowsForRegion(appState.pebRegion);
        const patCols = ["B1", "B2", "B3", "B4", "B5", "B6"];
        const patBriqueNames = ["Brique inexploitée", "Brique mal exploitée", "Brique sous-exploitée", "Brique bien exploitée", "Brique avec services", "Brique avec expériences"];
        const pR = Math.min(appState.selectedPatrimoineRow, patRows.length - 1);
        const pC = appState.selectedPatrimoineCol;
        const pRowObj = patRows[pR];
        const pColCode = patCols[pC];
        const patCode = `${pRowObj.code}·${pColCode}`;
        const patIsFree = isQuadrantCellFreeExample("patrimoine", pRowObj.code, pColCode);
        const patBlockedForVisitor = !patIsFree && !appState.isAdminMode;

        const pilRows = ["E6", "E5", "E4", "E3", "E2", "E1"];
        const pilUnits = ["Conquête", "Maîtrise", "Stabilité", "Instabilité", "Désengagement", "Effondrement"];
        const pilCols = ["C1", "C2", "C3", "C4", "C5", "C6"];
        const pilCompNames = ["Compétences absentes", "Compétences réactives", "Compétences dispersées", "Compétences structurées", "Compétences systémiques", "Compétences de leadership"];
        const dR = Math.min(appState.selectedPiloteRow, 5);
        const dC = appState.selectedPiloteCol;
        const pilRowCode = pilRows[dR];
        const pilColCode = pilCols[dC];
        const pilCode = `${pilRowCode}·${pilColCode}`;
        const pilIsFree = isQuadrantCellFreeExample("pilote", pilRowCode, pilColCode);
        const pilBlockedForVisitor = !pilIsFree && !appState.isAdminMode;

        const patLineLossPerDay = pRowObj.isPos ? 0 : ((pR - (patRows.filter(x => x.isPos).length - 1)) * 14 + 22);
        const patColLossPerDay = pC >= 3 ? (pC === 5 ? 0 : (5 - pC) * 12) : ((3 - pC) * 18 + 16);
        const pilLineLossPerDay = dR <= 2 ? 0 : [0, 0, 0, 38, 64, 92][dR];
        const pilColLossPerDay = dC >= 3 ? 0 : [78, 54, 34, 0, 0, 0][dC];

        screen.innerHTML = `
          <div class="quadrants-mirror-wrap" style="grid-template-columns:1fr; max-width:920px; margin:0 auto;">
            <!-- MIROIR GAUCHE : QUADRANT DU PATRIMOINE (Classe Énergie × Classe Brique) -->
            <div>
              <div class="quadrant-centered-header">
                <div style="font-family:'Inter',sans-serif; font-size:8.5px; font-weight:300; letter-spacing:0.32em; text-transform:uppercase; background:linear-gradient(90deg, #b88928 0%, #f7df94 35%, #fff9db 52%, #dfb448 78%, #9e731c 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:2px;">TEHA™ · ZONE DU PATRIMOINE</div>
                <div class="quadrant-main-name">QUADRANT DU PATRIMOINE</div>
                <div class="quadrant-paren-sub">(Ligne Énergie · Colonne Brique)</div>
                <div style="font-size:10.5px; color:#cbd5e1; margin-top:3px;">Cartographier la position de votre patrimoine avant d'agir</div>
                <div style="display:flex; align-items:center; justify-content:center; gap:6px; margin-top:7px; flex-wrap:wrap;">
                  <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='bruxelles'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='bruxelles'; appState.selectedPatrimoineRow=0; renderCockpit();">Bruxelles</button>
                  <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='wallonie'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='wallonie'; appState.selectedPatrimoineRow=0; renderCockpit();">Wallonie</button>
                  <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='flandre'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='flandre'; appState.selectedPatrimoineRow=0; renderCockpit();">Flandre</button>
                </div>
                <button type="button" class="cockpit-lux-btn quadrant-zoom-corner" onclick="openZoomQuadrantModal('patrimoine')">⤢ Zoomer</button>
              </div>
              ${buildQuadrantHTML("patrimoine", false)}
              <div style="margin-top:12px; padding:11px 14px; border-radius:10px; background:linear-gradient(90deg, rgba(127,29,29,0.22) 0%, rgba(2,8,22,0.92) 55%, rgba(6,78,59,0.22) 100%); border:1px solid rgba(244,213,141,0.38); font-size:11px; color:#e2e8f0; line-height:1.48; text-align:center;">
                <strong style="color:#fda4af;">Tant que votre position ne change pas, elle industrialise automatiquement une perte d’écart face à la Classe A</strong>
                (ex. loyer plafonné, charges subies). Convertir une perte d’écart en trésorerie permet de financer le changement de position vers les <strong style="color:#6ee7b7;">gains</strong> et les <strong style="color:#fde68a;">victoires</strong> (loyer supérieur, actif autofinancé).
              </div>
            </div>

                      </div>
        `;
        return;
      }

      // 3. CAM (CALCULATEURS D'ANGLES MORTS)
      // -------------------------------------------------------------------
      if (appState.cockpitMode === "cams") {
        if (!appState.cams[appState.selectedCamId]) {
          appState.selectedCamId = "energie";
        }
        const curCamSafe = appState.cams[appState.selectedCamId];
        if (appState.selectedTcvIdx >= curCamSafe.tcvs.length) {
          appState.selectedTcvIdx = 0;
        }
        if (heading) heading.textContent = "3. TCV & DISQUES — 10 MODÈLES DE PERFORMANCE & CALCULATEURS";
        const effCam = getEffectiveCam(curCamSafe);
        const isPeb = effCam.id === "peb";
        const isEnergie = effCam.id === "energie";
        const camLedTitle = effCam.displayTitle || (isPeb ? "DISQUE PEB" : `TCV ${effCam.initial}${effCam.rest}`);

        const pebSubBar = isPeb ? `
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding:7px 12px; border-radius:9px; background:#050914; border:1px solid rgba(244,213,141,0.3);">
            <span style="font-size:10px; color:#f4d58d; margin-right:4px;">Région PEB :</span>
            <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='flandre'?'is-active':''}" onclick="appState.pebRegion='flandre'; renderCockpit();">Flandre (7 ann. F→A+)</button>
            <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='bruxelles'?'is-active':''}" onclick="appState.pebRegion='bruxelles'; renderCockpit();">Bruxelles (7 ann. G→A)</button>
            <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='wallonie'?'is-active':''}" onclick="appState.pebRegion='wallonie'; renderCockpit();">Wallonie (9 ann. G→A++)</button>
          </div>
        ` : (isEnergie ? `
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding:7px 12px; border-radius:9px; background:#050914; border:1px solid rgba(244,213,141,0.3);">
            <span style="font-size:10px; color:#f4d58d; margin-right:4px;">TCV Énergie :</span>
            <button type="button" class="cockpit-lux-btn ${appState.energieSub==='installation'?'is-active':''}" onclick="appState.energieSub='installation'; renderCockpit();">TCV Installation</button>
            <button type="button" class="cockpit-lux-btn ${appState.energieSub==='facture'?'is-active':''}" onclick="appState.energieSub='facture'; renderCockpit();">TCV Facture d'énergie</button>
          </div>
        ` : "");

        screen.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 16px; background:#04060b; border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              ${appState.camFocusActive ? `
                <button type="button" class="cockpit-lux-btn" style="border-color:rgba(148,163,184,0.45); color:#cbd5e1;" onclick="appState.camFocusActive=false; renderCockpit();">
                  ← Tous les TCV &amp; Disques
                </button>
                <button type="button" class="cockpit-lux-btn is-active" style="cursor:default;">
                  ${curCamSafe.navLabel || camLedTitle}
                </button>
              ` : Object.values(appState.cams).map(c => `
                <button type="button" class="cockpit-lux-btn ${c.id===curCamSafe.id?'is-active':''}" onclick="appState.selectedCamId='${c.id}'; appState.selectedTcvIdx=0; appState.camFocusActive=true; renderCockpit();">
                  ${c.navLabel || c.displayTitle || ('TCV ' + c.initial + c.rest)}
                </button>
              `).join("")}
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="cockpit-lux-btn" style="border-color:rgba(125,211,252,0.6); color:#7dd3fc;" onclick="openZoomDiscModal()">
                ⤢ Agrandir le disque
              </button>
            </div>
          </div>

          <div class="cam-workspace">
            ${appState.camFocusActive ? pebSubBar : ""}

            <div class="cam-top-split" style="align-items:start;">
              <!-- COLONNE GAUCHE : DISQUE TCV / DISQUE PEB -->
              <div style="display:flex; flex-direction:column; gap:10px; justify-content:space-between;">
                <div class="luxury-led-cavity" style="padding:9px 14px; border-radius:11px; display:flex; align-items:center; justify-content:space-between; gap:10px; border-color:rgba(125,211,252,0.5);">
                  <div style="display:flex; flex-direction:column; gap:2px; min-width:0;">
                    <span style="font-size:12.5px; font-weight:500; letter-spacing:0.16em; text-transform:uppercase; color:#f8fafc; text-shadow:0 0 12px rgba(125,211,252,0.55);">${camLedTitle}</span>
                    <span style="font-size:9.5px; color:#93c5fd; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${effCam.subtitle}</span>
                  </div>
                  <button type="button" class="cockpit-lux-btn" style="padding:5px 10px; font-size:9px; border-color:rgba(125,211,252,0.6); color:#7dd3fc; flex-shrink:0;" onclick="openZoomDiscModal()">
                    ⤢ Agrandir
                  </button>
                </div>

                <div class="disc-stage-wrap">
                  ${buildConcentricDiscSVG(effCam)}
                </div>
                <div style="font-size:9px; color:#94a3b8; text-align:center;">
                  🔒 Cliquez sur un point du disque pour ouvrir ses <strong>10 Modèles de Performance</strong> (accès par abonnement).
                </div>
              </div>

              <!-- COLONNE DROITE : LES 10 MODÈLES DE PERFORMANCE (REMPLACE L'ANCIENNE TCV CLASSE F->A) -->
              <div style="display:flex; flex-direction:column; gap:10px; min-width:0;">
                ${window.v207BuildModelsPanelHtml(effCam)}
              </div>
            </div>
          </div>
        `;
        return;
      }

      // -------------------------------------------------------------------
      // 4. TOURS DE BABEL PHOTORÉALISTES HD + PLAQUETTES ENCASTRÉES PARALLÈLES + ÉCRAN LATÉRAL
      // -------------------------------------------------------------------
      if (appState.cockpitMode === "babel") {
        if (heading) heading.textContent = "4. TOURS DE BABEL — COMMENT LE JARGON TECHNIQUE INDUSTRIALISE LES PERTES";
        appState.babelZoom = "both";
        renderBabelBody(screen, false);
        return;
      }

      // 5. REJOINDRE LA SAISON PATRIMONIALE · 13,70 €/JOUR
      // -------------------------------------------------------------------
      if (appState.cockpitMode === "genesis") {
        if (heading) heading.textContent = "5. SAISON PATRIMONIALE — VIDÉO · INTERFACE DU COCKPIT INDIVIDUEL · CALCUL (RÉVÉLATION · RÉFLEXION · PROMESSE)";
        screen.innerHTML = `
          <div class="cam-workspace" style="gap:14px;">
            <!-- PRÉSENTATION DE LA SAISON PATRIMONIALE & LES 3 PORTES D'ENTRÉE -->
            <div class="luxury-led-cavity" style="padding:18px 20px; border-radius:12px; border-color:rgba(244,213,141,0.55);">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;">
                <span style="font-size:10px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase;">PANNEAU TEHA 5 · LA SAISON PATRIMONIALE (13,70 €/JOUR)</span>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="selectModeView('genesis', 'video')">
                    ▶ 1. Voir la vidéo explicative
                  </button>
                  <button type="button" class="cockpit-lux-btn is-active" onclick="selectModeView('genesis', 'ui')">
                    🖥️ 2. Découvrir l'interface du cockpit individuel
                  </button>
                  <button type="button" class="cockpit-lux-btn" style="border-color:rgba(52,211,153,0.75); color:#6ee7b7;" onclick="selectModeView('genesis', 'calc')">
                    🧮 3. Calculer : Révélation · Réflexion · Promesse
                  </button>
                </div>
              </div>
              <div style="font-size:15px; color:#f8fafc; font-weight:400; line-height:1.45;">
                Avant de vous engager, comprenez <span style="color:#f4d58d;">ce qu'est la Saison Patrimoniale</span>, explorez <span style="color:#7dd3fc;">à quoi ressemble votre cockpit individuel</span>, puis établissez <span style="color:#6ee7b7;">vos propres calculs (Révélation · Réflexion · Promesse)</span>.
              </div>
              <p style="font-size:11.5px; color:#cbd5e1; margin-top:7px; line-height:1.58;">
                La Saison Patrimoniale relie chaque jour votre énergie de pilote (6 Batteries MEP, Assiette &amp; Café) et votre compétence patrimoniale (CAM, Quadrants Miroirs, Tours de Babel) pour transformer les pertes de vos angles morts en capital pour votre Bâtiment Trophée. Vous ne rejoignez la Saison qu'après avoir validé <strong>votre propre Promesse</strong> sur <strong>vos propres chiffres</strong>.
              </p>
            </div>

            <!-- MODULE PERMANENT : RÉVÉLATION · RÉFLEXION · PROMESSE -->
            ${renderSeasonRrpModule()}
          </div>
        `;
      }
    }

    function openPassDiagnosticModal(codeLabel) {
      const modal = document.getElementById("infoModal");
      const card = document.getElementById("modalCardContent");
      if (!modal || !card) return;
      card.className = "modal-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:1px solid rgba(244,213,141,0.3); padding-bottom:10px;">
          <div>
            <div style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d;">PASS DIAGNOSTIC · LECTURE COMPLÈTE DES CADRANS</div>
            <div style="font-size:16px; color:#ffffff; font-weight:400; margin-top:2px;">Débloquer toutes les positions &amp; codes de pertes (${codeLabel || '78 cases'})</div>
          </div>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>

        <div style="font-size:12px; color:#e2e8f0; line-height:1.55;">
          En accès découverte gratuit, <strong>8 cases exemples</strong> (marquées <span style="color:#6ee7b7; font-weight:600;">EX</span>) sont ouvertes pour illustrer la mécanique de la <strong>Double Perte</strong>. Les 70 autres positions (marquées d'un cadenas <strong style="color:#f4d58d;">🔒</strong>) se débloquent avec le <strong>Pass Diagnostic Cadrans</strong> :
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div style="padding:11px 13px; border-radius:10px; background:rgba(15,23,42,0.75); border:1px solid rgba(244,213,141,0.45);">
            <div style="font-size:10px; font-weight:700; color:#f4d58d; text-transform:uppercase; letter-spacing:0.08em;">Pass Diagnostic Cadrans</div>
            <div class="elec-num" style="font-size:20px; color:#ffffff; font-weight:600; margin-top:3px;">250 € <span style="font-size:10px; color:#94a3b8; font-weight:300;">HTVA · paiement unique</span></div>
            <ul style="margin-top:8px; padding-left:16px; font-size:11px; color:#cbd5e1; line-height:1.5;">
              <li>Déverrouillage des <strong>78 cases</strong> des 2 Quadrants Miroirs</li>
              <li>Lecture complète des pertes de <strong>Ligne Énergie</strong> &amp; <strong>Colonne</strong></li>
              <li>Accès aux <strong>6 Calculateurs d'Angles Morts (CAM)</strong></li>
              <li><strong style="color:#34d399;">100 % déduit</strong> si vous rejoignez ensuite la Saison Patrimoniale</li>
            </ul>
          </div>

          <div style="padding:11px 13px; border-radius:10px; background:linear-gradient(135deg, rgba(122,83,11,0.42) 0%, rgba(212,161,42,0.22) 100%); border:1px solid rgba(255,245,204,0.7);">
            <div style="font-size:10px; font-weight:700; color:#fef08a; text-transform:uppercase; letter-spacing:0.08em;">Saison Patrimoniale Complète</div>
            <div class="elec-num" style="font-size:20px; color:#f4d58d; font-weight:600; margin-top:3px;">13,70 €/jour <span style="font-size:10px; color:#fef9c3; font-weight:300;">(5 000 €/an)</span></div>
            <ul style="margin-top:8px; padding-left:16px; font-size:11px; color:#fef9c3; line-height:1.5;">
              <li>Tout le Pass Diagnostic Cadrans inclus</li>
              <li>Programme complet de rechargement des <strong>6 Batteries</strong></li>
              <li><strong>Tours de Babel</strong> (28 acteurs) &amp; connexions qualifiées</li>
              <li>Accompagnement pas-à-pas vers le <strong>Bâtiment Trophée (Classe A)</strong></li>
            </ul>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:9px; flex-wrap:wrap; margin-top:4px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal(); appState.isAdminMode=true; renderCockpit();">
            Continuer en Mode Admin (tout déverrouillé)
          </button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); handleMainKeyClick('genesis');">
            Découvrir la Saison Patrimoniale →
          </button>
        </div>
      `;
      modal.classList.add("is-open");
    }

    document.addEventListener("DOMContentLoaded", () => {

      renderCockpit();
    });


/* ===== V156 / V29 · VIDÉO 2 (BÂTIMENT TROPHÉE) & MODULE INTERACTIF TCV (MIROIR EXACT DU PANNEAU 6) ===== */
(function () {
  window.v156SelectedTcv = window.v156SelectedTcv || "A";

  const V156_TCV_CLASSES = [
    {
      code: "F", clsKey: "f", model: "POMPIER", tier: "red", band: "Basse altitude", bandColor: "#fca5a5",
      border: "rgba(248,113,113,0.55)",
      posture: "Effondrement", postureUp: "EFFONDREMENT",
      building: "Bâtiment gouffre", buildingUp: "BÂTIMENT GOUFFRE",
      chip1Cls: "is-red", chip2Cls: "is-grey",
      why: "Le bâtiment pompe l'énergie, la trésorerie et le mental. Face à l'ampleur des problèmes, l'inaction s'installe et les pertes s'accumulent sans réaction.",
      gap: "Perte d'écart maximale face à la Classe A : chaque mois sans pilotage industrialise des coûts subis et une dévalorisation du bien.",
      next: "Sortir de l'inaction en posant les premières mesures dans la Cartographie des Pertes."
    },
    {
      code: "E", clsKey: "e", model: "POMPIER", tier: "red", band: "Basse altitude", bandColor: "#fca5a5",
      border: "rgba(248,113,113,0.48)",
      posture: "Désengagement", postureUp: "DÉSENGAGEMENT",
      building: "Bâtiment fantôme", buildingUp: "BÂTIMENT FANTÔME",
      chip1Cls: "is-red", chip2Cls: "is-grey",
      why: "Par peur de dépenser, de se tromper ou d'affronter les problèmes, le propriétaire reporte et évite d'agir. Le bien devient fantôme : les dégradations avancent en silence.",
      gap: "L'évitement laisse les pertes s'accumuler sans visibilité et prépare des urgences beaucoup plus coûteuses.",
      next: "Affronter le réel avec un premier état des lieux chiffré pour sortir du report."
    },
    {
      code: "D", clsKey: "d", model: "POMPIER", tier: "red", band: "Basse altitude", bandColor: "#fdba74",
      border: "rgba(251,146,60,0.5)",
      posture: "Instabilité", postureUp: "INSTABILITÉ",
      building: "Bâtiment brasier", buildingUp: "BÂTIMENT BRASIER",
      chip1Cls: "is-red", chip2Cls: "is-grey",
      why: "Il y a toujours une panne ou une urgence à éteindre. Le propriétaire agit en Pompier (CORTISOL++™) : il réagit à chaud et répare sans traiter la cause racine.",
      gap: "Les réparations réactives coûtent plus cher et laissent les angles morts intacts.",
      next: "Hiérarchiser les trajectoires de création de valeur grâce au Calculateur des Angles Morts (CAM)."
    },
    {
      code: "C", clsKey: "c", model: "ARCHITECTE", tier: "green", band: "Transition", bandColor: "#6ee7b7",
      border: "rgba(74,222,128,0.48)",
      posture: "Stabilité", postureUp: "STABILITÉ",
      building: "Bâtiment parasite", buildingUp: "BÂTIMENT PARASITE",
      chip1Cls: "is-grey", chip2Cls: "is-green",
      why: "En apparence tout fonctionne, mais le bien consomme en continu du temps, de l'attention et de la trésorerie qui pourraient financer la croissance.",
      gap: "Perte d'écart discrète : le bien n'est plus un gouffre, mais il freine encore la performance globale.",
      next: "Automatiser la veille et déléguer la préparation grâce au Cockpit Lounge (30 min qualifiées)."
    },
    {
      code: "B", clsKey: "b", model: "ARCHITECTE", tier: "green", band: "Transition", bandColor: "#6ee7b7",
      border: "rgba(52,211,153,0.58)",
      posture: "Maîtrise", postureUp: "MAÎTRISE",
      building: "Bâtiment système", buildingUp: "BÂTIMENT SYSTÈME",
      chip1Cls: "is-grey", chip2Cls: "is-green",
      why: "Le bâtiment cesse d'être une dépense pure : il produit, stocke et pilote sa consommation. L'environnement devient un allié et la valeur patrimoniale progresse.",
      gap: "Dernier palier avant la pleine maîtrise : il reste à convertir les angles morts du quotidien en levier de conquête.",
      next: "Aligner le décideur en Zone de Génie (5–6) pour transformer le système en modèle de performance."
    },
    {
      code: "A", clsKey: "a", model: "CHAMPION", tier: "gold", band: "Haute altitude", bandColor: "#f4d58d",
      border: "rgba(244,213,141,0.78)",
      posture: "Triple conquête", postureUp: "TRIPLE CONQUÊTE",
      building: "Bâtiment trophée", buildingUp: "BÂTIMENT TROPHÉE",
      chip1Cls: "is-green", chip2Cls: "is-gold",
      why: "La Classe A devient un modèle de performance du quotidien. Chaque angle mort éliminé (charges, prêt, travaux, expansion) est converti en valeur patrimoniale.",
      gap: "Référence optimale : tout écart sous la Classe A révèle immédiatement une perte d'écart à récupérer.",
      next: "Maintenir le Pilote dans sa Zone de Génie décisionnelle (Zone 5–6) à chaque Décision-Match."
    }
  ];

  // Coordonnées % identiques au Panneau 6 (altitude_decideur_teha.webp)
  const V29_PLAQUE_POS = [
    { left: 2.7,  width: 13.7, topBlk: 64.0, topC1: 68.8, topC2: 74.0, hitTop: 48, hitH: 34 },
    { left: 19.5, width: 13.4, topBlk: 59.3, topC1: 64.0, topC2: 69.2, hitTop: 42, hitH: 35 },
    { left: 36.2, width: 13.4, topBlk: 53.0, topC1: 57.7, topC2: 62.9, hitTop: 36, hitH: 35 },
    { left: 52.6, width: 13.2, topBlk: 46.2, topC1: 51.0, topC2: 56.2, hitTop: 29, hitH: 35 },
    { left: 68.8, width: 13.2, topBlk: 38.9, topC1: 43.7, topC2: 48.9, hitTop: 22, hitH: 35 },
    { left: 85.4, width: 12.6, topBlk: 31.3, topC1: 36.1, topC2: 41.3, hitTop: 14, hitH: 36 }
  ];

  window.v156OpenTrophyVideoModal = function () {
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "660px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(52,211,153,0.4); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#6ee7b7; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">VIDÉO 2 · SE PROJETER</div>
          <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:600;">Le Bâtiment Trophée — L'Intelligence Patrimoniale &amp; Énergétique</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <div style="padding:18px; border-radius:10px; background:linear-gradient(135deg,#04130f 0%,#0b231b 100%); border:1px solid rgba(52,211,153,0.34); text-align:center;">
        <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase; font-weight:700;">Emplacement capsule vidéo (3 min)</div>
        <p style="font-size:12.5px; color:#e2e8f0; margin-top:8px; line-height:1.55;">
          Pourquoi un bâtiment devient-il <strong>gouffre (F)</strong>, <strong>mirage (D)</strong> ou même <strong>parasite (C)</strong> alors qu'il semble bien tourner ? Et comment le <strong>Bâtiment Trophée (A)</strong> transforme chaque perte éliminée au quotidien en valeur patrimoniale ?
        </p>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px; font-size:11.5px; color:#cbd5e1; line-height:1.45;">
        <div><strong style="color:#f87171;">1. Le piège invisible :</strong> passer d'un immeuble qui draine votre temps et votre trésorerie (<em>parasite</em>) à un système qui produit (<em>flexible</em>).</div>
        <div><strong style="color:#6ee7b7;">2. Le déclic :</strong> utiliser les modèles de performance de la <strong>Classe A</strong> comme référence pour piloter les charges, le prêt, les travaux et l'expansion.</div>
        <div><strong style="color:#f4d58d;">3. Le résultat :</strong> votre bien cesse d'être un coût et devient un <strong>Bâtiment Trophée</strong> — la raison concrète de décider en <strong>Zone de Génie (5–6)</strong>.</div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
        <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); if(typeof v121OpenCreateCockpitModal==='function'){v121OpenCreateCockpitModal();}">+ Créer mon cockpit TEHA™</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v156SelectTcvClass = function (code) {
    window.v156SelectedTcv = code;
    const host = document.getElementById("v156TcvSection");
    if (host) host.outerHTML = window.v156BuildTcvHtml();
  };

  window.v156BuildTcvHtml = function () {
    const selCode = window.v156SelectedTcv || "A";
    const sel = V156_TCV_CLASSES.find(c => c.code === selCode) || V156_TCV_CLASSES[5];

    const overlays = V156_TCV_CLASSES.map((a, i) => {
      const pos = V29_PLAQUE_POS[i];
      const isSel = a.code === sel.code;
      return `
        <button type="button" class="v24-alt-hit ${isSel ? "is-sel" : ""}"
                style="left:${pos.left - 0.6}%; top:${pos.hitTop}%; width:${pos.width + 1.2}%; height:${pos.hitH}%;"
                onclick="v156SelectTcvClass('${a.code}')"
                title="Classe ${a.code} · ${a.postureUp} · ${a.buildingUp} (${a.model})"
                aria-label="Classe ${a.code} ${a.postureUp}"></button>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--blk v24-cls-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topBlk}%;">
          <span class="v24-cls-big">CLASSE ${a.code}</span>
        </div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--att ${a.chip1Cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC1}%;">${a.postureUp}</div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--res v29-bld-res ${a.chip2Cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC2}%;">
          <strong class="v24-res-val v29-bld-val">${a.buildingUp}</strong>
        </div>
      `;
    }).join("");

    return `
      <section id="v156TcvSection" class="studio-digital-cavity v24-hero-cavity" style="margin:0 12px 10px 12px;">
        <div class="v24-hero-head">
          <div>
            <div class="v24-kicker">INGÉNIERIE MIROIR · CLASSE ${sel.code} → MODÈLE ${sel.postureUp} → ${sel.buildingUp}</div>
            <div class="v24-title">Classes Patrimoniales — De l'effondrement (F) à la triple conquête (A)</div>
          </div>
          <span class="v24-badge" style="color:${sel.bandColor}; border-color:${sel.border};">
            Classe ${sel.code} · ${sel.posture} · ${sel.model}
          </span>
        </div>

        <div class="v24-alt-stage">
          <img src="images/altitude_decideur_teha.webp" alt="Classes Patrimoniales TEHA F à A" class="v24-alt-img" />
          ${overlays}
          <div class="v24-alt-bottom-bands v24-alt-bottom-bands--top">
            <div class="v24-band v24-band--red"><em>Modèle de performance</em></div>
            <div class="v24-band v24-band--green"><em>Modèle de performance</em></div>
            <div class="v24-band v24-band--gold"><em>Modèle de performance</em></div>
          </div>
          <div class="v24-alt-gap-labels">
            <div class="v24-gap-word v24-band--red" style="left:25.75%;"><strong>POMPIER</strong><button type="button" class="v37-gap-i v37-gap-i--red" onclick="event.stopPropagation(); v37OpenModelInfo('pompier')" title="En savoir plus sur le modèle Pompier" aria-label="Information modèle Pompier">i</button></div>
            <div class="v24-gap-word v24-band--green" style="left:66.85%;"><strong>ARCHITECTE</strong><button type="button" class="v37-gap-i v37-gap-i--green" onclick="event.stopPropagation(); v37OpenModelInfo('architecte')" title="En savoir plus sur le modèle Architecte" aria-label="Information modèle Architecte">i</button></div>
            <div class="v24-gap-word v24-band--gold" style="left:91.69%;"><strong>CHAMPION</strong><button type="button" class="v37-gap-i v37-gap-i--gold" onclick="event.stopPropagation(); v37OpenModelInfo('champion')" title="En savoir plus sur le modèle Champion" aria-label="Information modèle Champion">i</button></div>
          </div>
        </div>

        <div class="v24-alt-diag" style="border-color:${sel.border}; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; align-items:start;">
          <div>
            <div style="font-size:9px; color:${sel.bandColor}; letter-spacing:0.14em; text-transform:uppercase; font-weight:700;">Classe ${sel.code} · ${sel.band} · ${sel.model}</div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:15px; color:#fff; margin-top:2px;">${sel.building} — <span style="color:#f4d58d;">${sel.posture}</span></div>
            <p style="font-size:11px; color:#cbd5e1; margin-top:5px; line-height:1.48;">${sel.why}</p>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px; font-size:10.5px; line-height:1.42;">
            <div style="padding:7px 10px; border-radius:7px; background:rgba(127,29,29,0.22); border-left:3px solid ${sel.bandColor}; color:#e2e8f0;">
              <strong style="color:${sel.bandColor};">Perte d'écart :</strong> ${sel.gap}
            </div>
            <div style="padding:7px 10px; border-radius:7px; background:rgba(6,78,59,0.22); border-left:3px solid #34d399; color:#e2e8f0;">
              <strong style="color:#6ee7b7;">Cap vers la Classe A :</strong> ${sel.next}
            </div>
          </div>
        </div>
                <div style="margin-top:10px; padding:10px 14px; border-radius:10px; background:linear-gradient(90deg, rgba(6,78,59,0.28) 0%, rgba(2,8,22,0.9) 50%, rgba(180,138,40,0.24) 100%); border:1px solid rgba(244,213,141,0.45); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
            <div style="font-size:11.5px; color:#f8fafc; letter-spacing:0.03em;">
              <strong style="color:#6ee7b7;">Journée de Classe A</strong>
              <span style="color:#f4d58d; margin:0 6px;">→</span>
              <strong style="color:#bae6fd;">Décision de Classe A</strong>
              <span style="color:#f4d58d; margin:0 6px;">→</span>
              <strong style="color:#fde68a;">Bâtiment de Classe A</strong>
            </div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 13px; font-size:9px; font-weight:600;" onclick="if(typeof v118OpenPanel==='function'){v118OpenPanel('biopat');}">
              Comprendre La Triple Conquête →
            </button>
          </div>
</section>
    `;
  };

  function v156InjectTcvIfPanel1() {
    try {
      const screen = document.getElementById("oledScreen");
      if (!screen) return;
      const isFocus = typeof appState !== "undefined" && appState.focusView;
      const mode = (typeof appState !== "undefined" && appState.cockpitMode) ? appState.cockpitMode : "trophy";
      const isPanel1 = !isFocus && (mode === "trophy" || mode === "revelation" || mode === "home");
      if (!isPanel1) return;
      if (document.getElementById("v156TcvSection")) return;
      const wrap = document.createElement("div");
      wrap.innerHTML = window.v156BuildTcvHtml();
      if (wrap.firstElementChild) {
        const seasonEl = screen.querySelector(".v123-season-shell");
        if (seasonEl) {
          screen.insertBefore(wrap.firstElementChild, seasonEl);
        } else {
          screen.appendChild(wrap.firstElementChild);
        }
      }
    } catch (e) {}
  }

  const origRender = window.renderCockpit;
  if (typeof origRender === "function") {
    window.renderCockpit = function () {
      const res = origRender.apply(this, arguments);
      v156InjectTcvIfPanel1();
      return res;
    };
  }
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(v156InjectTcvIfPanel1, 80);
  });
})();

/* ===== V37 · INFOBULLE MODÈLES DE PERFORMANCE (POMPIER / ARCHITECTE / CHAMPION) ===== */
if (typeof window.v37OpenModelInfo !== "function") {
  window.v37OpenModelInfo = function (modelKey) {
    const MODELS = {
      pompier: {
        title: "Modèle POMPIER",
        classes: "Classes F · E · D — Basse altitude",
        color: "#fca5a5",
        border: "rgba(248, 113, 113, 0.55)",
        summary: "Le mode Pompier fonctionne en réaction : face à une urgence ou une perte visible, il intervient à chaud pour éteindre le problème et tenter de réparer ce qui ne va pas.",
        points: [
          "Priorité : se protéger et corriger les dégâts immédiats.",
          "Effet fréquent : les causes profondes et les angles morts restent en place.",
          "Objectif : sortir de l'urgence permanente pour reprendre la main."
        ]
      },
      architecte: {
        title: "Modèle ARCHITECTE",
        classes: "Classes C · B — Transition",
        color: "#6ee7b7",
        border: "rgba(52, 211, 153, 0.55)",
        summary: "Le mode Architecte fonctionne par l'action structurée : il prend du recul, planifie les étapes, coordonne les ressources et exécute avec méthode.",
        points: [
          "Priorité : planifier, sécuriser et exécuter dans le bon ordre.",
          "Effet : les décisions deviennent cohérentes et les gains s'installent.",
          "Objectif : stabiliser le système avant de viser la pleine conquête."
        ]
      },
      champion: {
        title: "Modèle CHAMPION",
        classes: "Classe A — Haute altitude",
        color: "#f4d58d",
        border: "rgba(244, 213, 141, 0.75)",
        summary: "Le mode Champion repose sur le changement d'identité : il ne se contente pas de réparer ou d'améliorer, il adopte une nouvelle posture pour conquérir la meilleure version.",
        points: [
          "Priorité : aligner son identité, son énergie et ses décisions sur la Classe A.",
          "Effet : chaque écart est détecté tôt et converti en levier de valeur.",
          "Objectif : maintenir ce standard durablement au quotidien."
        ]
      }
    };
    const m = MODELS[modelKey] || MODELS.pompier;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "560px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid ${m.border}; padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:${m.color}; letter-spacing:0.16em; text-transform:uppercase; font-weight:600;">${m.classes}</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${m.title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:4px;">${m.summary}</p>
      <div style="display:flex; flex-direction:column; gap:7px; padding:12px 14px; border-radius:10px; background:rgba(2,8,22,0.82); border:1px solid ${m.border}; font-size:11.5px; color:#cbd5e1; line-height:1.45;">
        ${m.points.map(pt => `<div>• ${pt}</div>`).join("")}
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };
}


/* ===== V206 · PANNEAU 1 — ADN DU BÂTIMENT (ENVELOPPE, MITOYENS, TECHNIQUES, DOCS & TICKET EXPERT) ===== */
(function () {
  const LS_KEY = "teha_v206_adn_state";
  const DEFAULT_ADN = {
    activeTab: "costs", // "costs" | "adn"
    adnSub: "enveloppe", // "enveloppe" | "techniques" | "docs" | "couts"
    ticketsSent: 0,
    hoursSaved: 0,
    identite: {
      nom: "Immeuble de Tom",
      type: "Maison mitoyenne / Immeuble",
      surface: 180,
      volume: 486,
      annee: 1965
    },
    walls: [
      { id: "toit", name: "Toiture", surface: 75, b: 1.0, u: 0.45 },
      { id: "facade_av", name: "Façade avant", surface: 55, b: 1.0, u: 1.40 },
      { id: "facade_ar", name: "Façade arrière", surface: 55, b: 1.0, u: 1.40 },
      { id: "chassis", name: "Châssis / Vitrage", surface: 26, b: 1.0, u: 2.20 },
      { id: "mitoyen", name: "Mur mitoyen", surface: 90, b: 0.0, u: 1.20 },
      { id: "sol", name: "Sol / Cave", surface: 75, b: 0.5, u: 1.10 }
    ],
    techniques: {
      chauffage: "Chaudière gaz condensation (2016) — 24 kW",
      ecs: "Boiler électrique 200 L (résistance, COP 1)",
      ventilation: "Naturelle (pas de VMC double flux)",
      electricite: "Tableau conforme · éclairage LED partiel",
      solaire: "Aucun panneau PV / thermique"
    },
    params: {
      dj: 2396,
      tInt: 20,
      tExtBase: -8,
      etaInstal: 0.85,
      prixKwh: 0.12,
      tauxAir: 0.6
    },
    docs: [
      { name: "Certificat PEB actuel", status: "À joindre" },
      { name: "Factures énergie (12 mois)", status: "À joindre" },
      { name: "Photos plaques signalétiques", status: "À joindre" },
      { name: "Carnet d'entretien PEB Bruxelles", status: "À joindre" }
    ],
    customDocName: "",
    ticketRoom: "Salle 2 — Experts Énergie",
    ticketQuestion: ""
  };

  function loadAdn() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULT_ADN, parsed, {
          identite: Object.assign({}, DEFAULT_ADN.identite, parsed.identite || {}),
          techniques: Object.assign({}, DEFAULT_ADN.techniques, parsed.techniques || {}),
          params: Object.assign({}, DEFAULT_ADN.params, parsed.params || {})
        });
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_ADN));
  }

  window.v206AdnState = window.v206AdnState || loadAdn();
  function saveAdn() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(window.v206AdnState)); } catch (e) {}
  }

  window.v206ComputeAdn = function () {
    const st = window.v206AdnState;
    const hT = st.walls.reduce((s, w) => s + (Number(w.u) || 0) * (Number(w.surface) || 0) * (Number(w.b) || 0), 0);
    const vol = Math.max(20, Number(st.identite.volume) || 486);
    const hV = 0.34 * vol * (Number(st.params.tauxAir) || 0.6);
    const H = hT + hV; // W/K
    const dj = Math.max(100, Number(st.params.dj) || 2396);
    const eta = Math.max(0.3, Math.min(4.5, Number(st.params.etaInstal) || 0.85));
    const prix = Math.max(0.01, Number(st.params.prixKwh) || 0.12);
    const kwhAn = Math.round((H * dj * 24) / (1000 * eta));
    const euroAn = Math.round(kwhAn * prix);
    const deltaT = Math.max(5, (Number(st.params.tInt) || 20) - (Number(st.params.tExtBase) || -8));
    const pKw = Math.round(((H * deltaT) / 1000) * 1.15 * 10) / 10;
    return { hT: Math.round(hT), hV: Math.round(hV), H: Math.round(H), kwhAn, euroAn, pKw };
  };

  window.v206SetMainTab = function (tab) {
    window.v206AdnState.activeTab = tab;
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206SetSubTab = function (sub) {
    window.v206AdnState.adnSub = sub;
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206UpdateWall = function (idx, field, val) {
    if (!window.v206AdnState.walls[idx]) return;
    window.v206AdnState.walls[idx][field] = Number(val) || 0;
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206UpdateField = function (group, key, val, isNum) {
    window.v206AdnState[group][key] = isNum ? (Number(val) || 0) : val;
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206ToggleDoc = function (idx) {
    const d = window.v206AdnState.docs[idx];
    if (!d) return;
    d.status = d.status === "Prêt" ? "À joindre" : "Prêt";
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206AddDoc = function () {
    const inp = document.getElementById("v206NewDocInput");
    const name = inp ? inp.value.trim() : "";
    if (!name) return;
    window.v206AdnState.docs.push({ name, status: "Prêt" });
    saveAdn();
    if (typeof renderCockpit === "function") renderCockpit();
  };
  window.v206GenerateTicket = function () {
    const st = window.v206AdnState;
    const c = window.v206ComputeAdn();
    const roomSel = document.getElementById("v206TicketRoom");
    const qEl = document.getElementById("v206TicketQuestion");
    const room = roomSel ? roomSel.value : st.ticketRoom;
    const q = qEl ? qEl.value.trim() : "";
    st.ticketRoom = room;
    st.ticketQuestion = q;
    st.ticketsSent += 1;
    st.hoursSaved += 1.5; // ~1h30 économisée par dossier structuré envoyé
    saveAdn();

    const brief = [
      `TICKET EXPERT PRÉREMPLI · TEHA™`,
      `Salle : ${room}`,
      `Bâtiment : ${st.identite.nom} (${st.identite.surface} m², ${st.identite.volume} m³, année ${st.identite.annee})`,
      `Enveloppe : H=${c.H} W/K (Transmission ${c.hT} + Ventilation ${c.hV})`,
      `Estimation chauffage : ${c.kwhAn} kWh/an (${c.euroAn} €/an à ${st.params.prixKwh} €/kWh) · Puissance base : ${c.pKw} kW`,
      `Techniques : Chauffage [${st.techniques.chauffage}] | ECS [${st.techniques.ecs}] | Ventilation [${st.techniques.ventilation}]`,
      `Question : ${q || "(À préciser)"}`
    ].join("\n");

    const card = document.getElementById("modalCardContent");
    if (card) {
      card.className = "modal-card modal-card--lg";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.12em;">TICKET EXPERT PRÉREMPLI · PRÊT À ENVOYER</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>
        <div style="margin-top:8px; padding:10px 12px; border-radius:8px; background:#020611; border:1px solid rgba(56,189,248,0.4); font-family:'JetBrains Mono',monospace; font-size:10px; color:#e0f2fe; white-space:pre-wrap; line-height:1.5;">${brief}</div>
        <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:9.5px; color:#bef264;">Temps estimé économisé cumulé : <strong>${st.hoursSaved.toFixed(1)} h</strong> (${st.ticketsSent} ticket${st.ticketsSent>1?'s':''})</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="navigator.clipboard && navigator.clipboard.writeText(\`${brief.replace(/`/g, '')}\`); this.textContent='✓ Copié !';">Copier le brief</button>
        </div>
      `;
      const ov = document.getElementById("modalOverlay");
      if (ov) ov.classList.add("is-open");
    }
    if (typeof renderCockpit === "function") renderCockpit();
  };

  window.v206BuildAdnHtml = function () {
    const st = window.v206AdnState;
    const c = window.v206ComputeAdn();
    const f = (n) => (typeof fmt === "function" ? fmt(n) : String(n));

    let body = "";
    if (st.adnSub === "enveloppe") {
      body = `
        <div class="v206-box">
          <div class="v206-grid-3">
            <label class="v206-field">Surface (m²)<input type="number" value="${st.identite.surface}" onchange="v206UpdateField('identite','surface',this.value,true)" /></label>
            <label class="v206-field">Volume (m³)<input type="number" value="${st.identite.volume}" onchange="v206UpdateField('identite','volume',this.value,true)" /></label>
            <label class="v206-field">Année<input type="number" value="${st.identite.annee}" onchange="v206UpdateField('identite','annee',this.value,true)" /></label>
          </div>
          <div style="font-size:7.6px; color:#94a3b8; display:grid; grid-template-columns:1.15fr 0.7fr 0.95fr 0.7fr; gap:5px; padding:0 6px; text-transform:uppercase;">
            <span>Paroi</span><span>m²</span><span>Voisinage (bᵢ)</span><span>U (W/m²K)</span>
          </div>
          ${st.walls.map((w, i) => `
            <div class="v206-wall-row">
              <strong style="color:#e2e8f0;">${w.name}</strong>
              <input type="number" step="1" value="${w.surface}" onchange="v206UpdateWall(${i},'surface',this.value)" />
              <select onchange="v206UpdateWall(${i},'b',this.value)">
                <option value="1" ${Number(w.b)===1?'selected':''}>Extérieur (1,0)</option>
                <option value="0.5" ${Number(w.b)===0.5?'selected':''}>Non chauffé (0,5)</option>
                <option value="0" ${Number(w.b)===0?'selected':''}>Mitoyen (0,0)</option>
              </select>
              <input type="number" step="0.05" value="${w.u}" onchange="v206UpdateWall(${i},'u',this.value)" />
            </div>
          `).join("")}
        </div>
      `;
    } else if (st.adnSub === "techniques") {
      body = `
        <div class="v206-box">
          <label class="v206-field">Chauffage<input type="text" value="${st.techniques.chauffage}" onchange="v206UpdateField('techniques','chauffage',this.value,false)" /></label>
          <label class="v206-field">Eau chaude sanitaire (ECS)<input type="text" value="${st.techniques.ecs}" onchange="v206UpdateField('techniques','ecs',this.value,false)" /></label>
          <label class="v206-field">Ventilation<input type="text" value="${st.techniques.ventilation}" onchange="v206UpdateField('techniques','ventilation',this.value,false)" /></label>
          <label class="v206-field">Électricité<input type="text" value="${st.techniques.electricite}" onchange="v206UpdateField('techniques','electricite',this.value,false)" /></label>
          <label class="v206-field">Solaire / PV<input type="text" value="${st.techniques.solaire}" onchange="v206UpdateField('techniques','solaire',this.value,false)" /></label>
        </div>
      `;
    } else if (st.adnSub === "docs") {
      body = `
        <div class="v206-box">
          ${st.docs.map((d, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 7px; border-radius:6px; background:rgba(15,23,42,0.55); font-size:8.6px;">
              <span style="color:#e2e8f0;">${d.name}</span>
              <button type="button" onclick="v206ToggleDoc(${i})" style="padding:2px 7px; border-radius:999px; font-family:'JetBrains Mono',monospace; font-size:7.6px; cursor:pointer; border:1px solid ${d.status==='Prêt'?'#84cc16':'#64748b'}; background:${d.status==='Prêt'?'rgba(132,204,22,0.2)':'rgba(15,23,42,0.9)'}; color:${d.status==='Prêt'?'#bef264':'#cbd5e1'};">${d.status}</button>
            </div>
          `).join("")}
          <div style="display:flex; gap:5px; margin-top:2px;">
            <input id="v206NewDocInput" type="text" placeholder="Ajouter photo / fiche technique..." style="flex:1; padding:4px 7px; border-radius:6px; background:#020611; border:1px solid rgba(147,197,253,0.28); color:#f8fafc; font-size:8.6px;" />
            <button type="button" onclick="v206AddDoc()" style="padding:4px 10px; border-radius:6px; background:rgba(14,116,144,0.45); border:1px solid rgba(56,189,248,0.65); color:#e0f2fe; font-size:8.4px; font-weight:700; cursor:pointer;">+ Ajouter</button>
          </div>
          <div style="font-size:7.8px; color:#94a3b8;">Mode prototype local : les fiches et statuts sont sauvegardés dans votre navigateur.</div>
        </div>
      `;
    } else {
      body = `
        <div class="v206-box">
          <div class="v206-grid-3">
            <label class="v206-field">Degrés-jours (DJ)<input type="number" value="${st.params.dj}" onchange="v206UpdateField('params','dj',this.value,true)" /></label>
            <label class="v206-field">Prix kWh (€)<input type="number" step="0.01" value="${st.params.prixKwh}" onchange="v206UpdateField('params','prixKwh',this.value,true)" /></label>
            <label class="v206-field">Rendement global<input type="number" step="0.05" value="${st.params.etaInstal}" onchange="v206UpdateField('params','etaInstal',this.value,true)" /></label>
          </div>
          <div class="v206-grid-3">
            <label class="v206-field">T° intérieure (°C)<input type="number" value="${st.params.tInt}" onchange="v206UpdateField('params','tInt',this.value,true)" /></label>
            <label class="v206-field">T° ext. base (°C)<input type="number" value="${st.params.tExtBase}" onchange="v206UpdateField('params','tExtBase',this.value,true)" /></label>
            <label class="v206-field">Air (vol/h)<input type="number" step="0.1" value="${st.params.tauxAir}" onchange="v206UpdateField('params','tauxAir',this.value,true)" /></label>
          </div>
          <div style="font-size:7.7px; color:#94a3b8; line-height:1.35;">
            Hypothèses affichées : H = ${c.hT} (transmission) + ${c.hV} (ventilation) = <strong>${c.H} W/K</strong>. Estimation d’aide à la décision — hors certificat PEB officiel et hors étude EN 12831 pièce par pièce.
          </div>
        </div>
      `;
    }

    return `
      <div class="v206-adn-wrap">
        <div class="v206-kpis">
          <div class="v206-kpi">
            <div class="v206-kpi-l">Chauffage estimé</div>
            <div class="v206-kpi-v" style="color:#fda4af;">${f(c.euroAn)} €/an</div>
            <div style="font-size:7.5px; color:#94a3b8; font-family:'JetBrains Mono',monospace;">${f(c.kwhAn)} kWh/an</div>
          </div>
          <div class="v206-kpi">
            <div class="v206-kpi-l">Puissance chaudière</div>
            <div class="v206-kpi-v" style="color:#fde047;">${c.pKw} kW</div>
            <div style="font-size:7.5px; color:#94a3b8; font-family:'JetBrains Mono',monospace;">H = ${c.H} W/K</div>
          </div>
          <div class="v206-kpi">
            <div class="v206-kpi-l">Temps économisé</div>
            <div class="v206-kpi-v" style="color:#bef264;">${st.hoursSaved.toFixed(1)} h</div>
            <div style="font-size:7.5px; color:#94a3b8; font-family:'JetBrains Mono',monospace;">${st.ticketsSent} ticket${st.ticketsSent>1?'s':''}</div>
          </div>
        </div>

        <div class="v206-subtabs">
          <button type="button" class="v206-subtab ${st.adnSub==='enveloppe'?'is-active':''}" onclick="v206SetSubTab('enveloppe')">Enveloppe</button>
          <button type="button" class="v206-subtab ${st.adnSub==='techniques'?'is-active':''}" onclick="v206SetSubTab('techniques')">Techniques</button>
          <button type="button" class="v206-subtab ${st.adnSub==='docs'?'is-active':''}" onclick="v206SetSubTab('docs')">Docs & Photos</button>
          <button type="button" class="v206-subtab ${st.adnSub==='couts'?'is-active':''}" onclick="v206SetSubTab('couts')">Hypothèses</button>
        </div>

        ${body}

        <div class="v206-box" style="gap:5px;">
          <div class="v206-grid-2">
            <select id="v206TicketRoom" style="padding:4px 6px; border-radius:6px; background:#020611; border:1px solid rgba(244,213,141,0.35); color:#fde68a; font-size:8.4px;">
              <option value="Salle 1 — Experts Brique">Salle 1 — Experts Brique</option>
              <option value="Salle 2 — Experts Énergie" selected>Salle 2 — Experts Énergie</option>
              <option value="Salle 3 — Experts PEB">Salle 3 — Experts PEB</option>
            </select>
            <input id="v206TicketQuestion" type="text" value="${st.ticketQuestion}" placeholder="Votre question à l'expert..." style="padding:4px 6px; border-radius:6px; background:#020611; border:1px solid rgba(147,197,253,0.28); color:#f8fafc; font-size:8.4px;" />
          </div>
          <button type="button" class="v206-ticket-btn" onclick="v206GenerateTicket()">
            Générer le Ticket Expert prérempli (avec l'ADN du bâtiment) →
          </button>
        </div>
      </div>
    `;
  };
})();
