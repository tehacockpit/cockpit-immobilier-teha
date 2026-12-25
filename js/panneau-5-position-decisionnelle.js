/* ===== TEHA MODULE · js/panneau-6-bio.js ===== 
 * Panneau 6 · PILOTAGE BIO-PATRIMONIAL (mode « genesis ») : 6 batteries MEP.
 * Contenu : openBatteriesModal, setBioPreset, toggleBioGain, renderBioPatrimonialFocus, openLegacyBatteriesModal, puis la couche V139 « détail des batteries » (IIFE).
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    function openBatteriesModal() {
      openFocusView({ type: "bio_patrimonial", returnMode: appState.cockpitMode });
    }

    function setBioPreset(preset) {
      const presets = {
        pompier: { sens: 2, vision: 2, serenite: 1, lucidite: 2, cohesion: 2, vitalite: 2 },
        architecte: { sens: 5, vision: 4, serenite: 4, lucidite: 5, cohesion: 4, vitalite: 4 },
        champion: { sens: 6, vision: 6, serenite: 6, lucidite: 6, cohesion: 6, vitalite: 6 }
      };
      if (presets[preset]) {
        appState.mepLevels = { ...presets[preset] };
        renderCockpit();
      }
    }

    function toggleBioGain(idx) {
      const pos = appState.bioGainsChecked.indexOf(idx);
      if (pos >= 0) appState.bioGainsChecked.splice(pos, 1);
      else appState.bioGainsChecked.push(idx);
      renderCockpit();
    }

    
    function renderBioPatrimonialFocus(screen) {
      const avgMep = Object.values(appState.mepLevels).reduce((a, b) => a + b, 0) / 6;
      const isCortisol = avgMep < 3.5;
      const isChampion = avgMep > 5.2;
      const postureLabel = isCortisol ? "POMPIER (CORTISOL++)" : (isChampion ? "CHAMPION (CONQUÊTE)" : "ARCHITECTE (GEDOSANA™)");
      const postureColor = isCortisol ? "#ff6b6b" : (isChampion ? "#f4d58d" : "#34d399");

      const tab = appState.bioTab || "home";
      const selBat = appState.selectedOfferBattery || "vision";
      const leftPaneView = appState.offerLeftPaneView || "batteries"; // 'batteries' | 'trophy'
      const dayObj = BIO_SEMAINIER[appState.bioDayIdx || 0];
      const hormObj = BIO_HORMONES[appState.bioHormoneIdx || 2];
      const fondationDone = Boolean(appState.bioPromiseAccepted);

      const selAltIdx = Math.min(5, Math.max(0, Number(appState.selectedAltitudeIdx ?? 2)));
      const selAlt = ALTITUDES_6[selAltIdx];
      const trophyAlt = ALTITUDES_6[5];

      // Les 6 Batteries MEP & ce que le Cockpit donne pour maximiser chacune afin de transformer le bâtiment en Trophée
      const offerBatteries = [
        {
          id: "sens",
          num: "01",
          name: "SENS",
          sub: "Pourquoi agir · Coût réel",
          color: "#f4d58d",
          cockpitTool: "Modélisation du Coût Bâtiment & Bâtiment Trophée (déclenche le sens d'agir)",
          declicKey: "declic1",
          declicLabel: "Déclic 1",
          actionLabel: "Modéliser →",
          actionJs: "appState.focusView=null; setCockpitMode('trophy');"
        },
        {
          id: "lucidite",
          num: "02",
          name: "LUCIDITÉ",
          sub: "Voir clair · 0 angle mort",
          color: "#38bdf8",
          cockpitTool: "Les Cadrans TCV & 6 CAM (voir ses pertes de ligne, colonne & pouvoir)",
          declicKey: "declic3",
          declicLabel: "Déclic 3",
          actionLabel: "Cadrans CAM →",
          actionJs: "openFocusView({ type: 'cam_tcv', camId: 'energie', tcvIdx: 0, returnMode: 'genesis' })"
        },
        {
          id: "vision",
          num: "03",
          name: "VISION",
          sub: "Cap & Position E5/E6",
          color: "#7dd3fc",
          cockpitTool: "Quadrants Miroirs TEHA™ (lire sa position et verrouiller la Zone de Conquête)",
          declicKey: "declic2",
          declicLabel: "Déclic 2",
          actionLabel: "Quadrants →",
          actionJs: "openZoomQuadrantModal('pilote')"
        },
        {
          id: "serenite",
          num: "04",
          name: "SÉRÉNITÉ",
          sub: "Arbitrer à froid",
          color: "#6ee7b7",
          cockpitTool: "Veille Marché, Réglementation PEB & Ingénieur TEHA™ (zéro panique)",
          declicKey: "declic3",
          declicLabel: "Déclic 3",
          actionLabel: "Veille PEB →",
          actionJs: "openZoomQuadrantModal('patrimoine')"
        },
        {
          id: "cohesion",
          num: "05",
          name: "COHÉSION",
          sub: "Déléguer aux experts",
          color: "#34d399",
          cockpitTool: "Tours de Babel (28 Acteurs décryptés · déléguer au bon expert sans jargon)",
          declicKey: "declic4",
          declicLabel: "Déclic 4",
          actionLabel: "Tours Babel →",
          actionJs: "appState.focusView=null; setCockpitMode('babel');"
        },
        {
          id: "vitalite",
          num: "06",
          name: "VITALITÉ",
          sub: "Rester en Zone Conquête",
          color: "#fde68a",
          cockpitTool: "Assiette & Café Bio-Patrimonial (maintenir les 6 batteries en zone verte)",
          declicKey: "declic5",
          declicLabel: "Déclic 5",
          actionLabel: "Semainier →",
          actionJs: "appState.bioTab='batteries'; renderCockpit();"
        }
      ];

      let mainContentHtml = "";

      if (tab === "home") {
        // TITRE EN DEHORS DE LA CAVITÉ DIGITALE : BÂTIMENT TROPHÉE + 6 BATTERIES MEP
        const outsideHeaderHtml = `
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:2px 2px 4px;">
            <div>
              <h2 style="font-size:17px; font-weight:400; letter-spacing:0.06em; text-transform:uppercase; color:#ffffff; margin-top:2px;">
                CHARGEZ VOS <span style="color:#6ee7b7; font-weight:700;">6 BATTERIES</span> POUR DÉCIDER EN <span style="color:#f4d58d; font-weight:700;">CLASSE A (BÂTIMENT TROPHÉE)</span>
              </h2>
            </div>
          </div>
        `;

        // CAVITÉ PRINCIPALE : INTERFACE À GAUCHE + PANNEAU / TABLEAU DES 6 BATTERIES À DROITE
        const leftInterfaceHtml = leftPaneView === "batteries"
          ? `
            <div style="padding:12px 14px; border-radius:13px; background:#030816; border:1px solid rgba(125,211,252,0.48); display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-size:9.5px; letter-spacing:0.15em; text-transform:uppercase; color:#7dd3fc; font-weight:700;">
                  INTERFACE · VOS 6 BATTERIES MEP (CLIQUEZ POUR TESTER)
                </span>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="cockpit-lux-btn is-active" style="padding:3px 8px; font-size:8.5px;" onclick="appState.offerLeftPaneView='batteries'; renderCockpit();">6 Batteries</button>
                  <button type="button" class="cockpit-lux-btn" style="padding:3px 8px; font-size:8.5px;" onclick="appState.offerLeftPaneView='trophy'; renderCockpit();">Bâtiment Trophée</button>
                </div>
              </div>

              <div class="bio-mep-stage" id="bioMepStage" style="--mep-u: clamp(6.4px, 0.68vw, 9.4px); gap:13px; width:100%;">
                <mep-battery battery="sens" level="${appState.mepLevels.sens}"></mep-battery>
                <mep-battery battery="vision" level="${appState.mepLevels.vision}"></mep-battery>
                <mep-battery battery="serenite" level="${appState.mepLevels.serenite}"></mep-battery>
                <mep-battery battery="lucidite" level="${appState.mepLevels.lucidite}"></mep-battery>
                <mep-battery battery="cohesion" level="${appState.mepLevels.cohesion}"></mep-battery>
                <mep-battery battery="vitalite" level="${appState.mepLevels.vitalite}"></mep-battery>
              </div>

              <!-- BARRE RAPIDE DES 6 BATTERIES + 3 MODES DE PILOTAGE -->
              <div style="display:flex; flex-direction:column; gap:7px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.08);">
                <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:4px;">
                  ${offerBatteries.map(b => `
                    <button type="button" class="cockpit-lux-btn ${selBat === b.id ? 'cockpit-lux-btn--gold' : ''}" style="padding:5px 3px; font-size:8.5px; font-weight:${selBat === b.id ? '700' : '500'};" onclick="appState.selectedOfferBattery='${b.id}'; renderCockpit();">
                      ${b.name}
                    </button>
                  `).join('')}
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" class="bio-pill-btn" style="padding:4px 8px; font-size:8.5px; border-color:#f87171; color:#fca5a5;" onclick="setBioPreset('pompier')">Pompier</button>
                    <button type="button" class="bio-pill-btn" style="padding:4px 8px; font-size:8.5px; border-color:#34d399; color:#6ee7b7;" onclick="setBioPreset('architecte')">Architecte</button>
                    <button type="button" class="bio-pill-btn" style="padding:4px 8px; font-size:8.5px; border-color:#f4d58d; color:#f4d58d;" onclick="setBioPreset('champion')">Champion 6/6</button>
                  </div>
                  <button type="button" class="cockpit-lux-btn" style="padding:4px 9px; font-size:8.5px; border-color:rgba(244,213,141,0.5); color:#f4d58d;" onclick="appState.bioTab='batteries'; renderCockpit();">
                    Assiette &amp; Café (${dayObj.day}) →
                  </button>
                </div>
              </div>
            </div>
          `
          : `
            <div style="padding:12px 14px; border-radius:13px; background:#030816; border:1px solid rgba(244,213,141,0.55); display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-size:9.5px; letter-spacing:0.15em; text-transform:uppercase; color:#f4d58d; font-weight:700;">
                  INTERFACE · CIBLE BÂTIMENT TROPHÉE (5 ENVELOPPES &amp; VICAM)
                </span>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="cockpit-lux-btn" style="padding:3px 8px; font-size:8.5px;" onclick="appState.offerLeftPaneView='batteries'; renderCockpit();">6 Batteries</button>
                  <button type="button" class="cockpit-lux-btn is-active" style="padding:3px 8px; font-size:8.5px;" onclick="appState.offerLeftPaneView='trophy'; renderCockpit();">Bâtiment Trophée</button>
                </div>
              </div>

              <!-- TABLEAU COMPACT DES 5 ENVELOPPES DU BÂTIMENT TROPHÉE -->
              <div style="display:flex; flex-direction:column; gap:5px;">
                ${[
                  { env: "5 · EXPANSION", bat: "VISION & COHÉSION", val: "36 000 €/an", col: "#f4d58d" },
                  { env: "4 · TRAVAUX ÉNERGIE / PEB", bat: "LUCIDITÉ (CAM PEB)", val: "14 000 €/an", col: "#7dd3fc" },
                  { env: "3 · TRAVAUX BRIQUE", bat: "SÉRÉNITÉ (CAM BRIQUE)", val: "15 000 €/an", col: "#6ee7b7" },
                  { env: "2 · CHARGES", bat: "LUCIDITÉ (CAM ÉNERGIE)", val: "10 000 €/an", col: "#38bdf8" },
                  { env: "1 · PRÊT HYPOTHÉCAIRE", bat: "SENS & VITALITÉ", val: "5 000 €/an", col: "#fde68a" }
                ].map(row => `
                  <div style="display:grid; grid-template-columns: 155px 1fr 98px; gap:6px; align-items:center; padding:8px 10px; border-radius:8px; background:#060d1f; border:1px solid rgba(244,213,141,0.28); font-size:10.5px;">
                    <strong style="color:${row.col};">${row.env}</strong>
                    <span style="color:#cbd5e1; font-size:9.5px;">Maximisé par : <strong style="color:#fff;">${row.bat}</strong></span>
                    <span class="elec-num" style="text-align:right; color:#f4d58d; font-weight:700;">${row.val}</span>
                  </div>
                `).join('')}
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; border-radius:8px; background:rgba(244,213,141,0.14); border:1px solid #f4d58d; font-size:11px;">
                <span style="color:#fff; font-weight:600;">AUTOFINANCEMENT TROPHÉE (VICAM 100 %)</span>
                <span class="elec-num" style="color:#f4d58d; font-weight:700;">80 000 €/an · 219 €/jour</span>
              </div>
            </div>
          `;

        const offerCavityHtml = `
          <div class="luxury-led-cavity" style="padding:16px 18px; border-radius:16px; border:1.5px solid #f4d58d; box-shadow:0 0 32px rgba(244,213,141,0.16), inset 0 1px 18px rgba(125,211,252,0.26); display:flex; flex-direction:column; gap:16px;">
            <!-- RANGÉE 1 : LES 6 BATTERIES MEP SUR TOUTE LA LARGEUR -->
            <div style="width:100%;">
              ${leftInterfaceHtml}
            </div>

            <!-- RANGÉE 2 : ANALYSE BATTERIE PAR BATTERIE (GHEDOZANA · GRILLE DE LECTURE DE LA NEUROPERFORMANCE) -->
            <div id="v139BatteryDetailRoot" class="v139-detail-shell"></div>
          </div>
        `;

        mainContentHtml = outsideHeaderHtml + offerCavityHtml;

      } else {
        // VUES D'ACTION DÉTAILLÉES OUVERTES DEPUIS LE PANNEAU DE L'OFFRE (AVEC RETOUR DIRECT)
        const backToOfferBtn = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:8px 12px; border-radius:10px; background:#030816; border:1px solid rgba(244,213,141,0.38);">
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 13px; font-size:9.5px;" onclick="appState.bioTab='home'; renderCockpit();">
              ← Revenir à l'Offre · Bâtiment Trophée &amp; 6 Batteries
            </button>
            <div style="font-size:10.5px; color:#cbd5e1;">
              Posture active : <strong id="bioPostureTag" style="color:${postureColor};">${postureLabel}</strong>
            </div>
          </div>
        `;

        if (tab === "deja_prouve") {
          mainContentHtml = backToOfferBtn + `
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="luxury-led-cavity" style="padding:12px 16px; border-radius:12px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
                <span style="font-size:10px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d; font-weight:700;">LES 3 MODÈLES DE PERFORMANCE DÉJÀ PROUVÉS</span>
                <button type="button" class="cockpit-lux-btn" onclick="openDejaProuveModal()">Voir les 3 preuves vidéo (Airbus · Soulier d'Ébène · PEB) →</button>
              </div>

              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:14px;">
                <div class="luxury-led-cavity" style="padding:15px; border-radius:13px; border-color:rgba(125,211,252,0.45);">
                  <div style="font-size:9.5px; letter-spacing:0.15em; color:#7dd3fc; text-transform:uppercase; font-weight:700; margin-bottom:5px;">01 · LE PILOTE (AIRBUS)</div>
                  <h4 style="font-size:14px; color:#fff; font-weight:500; margin-bottom:5px;">Cadrans d'altitude &amp; cap</h4>
                  <div style="font-size:11px; color:#cbd5e1;">Lecture des instruments avant turbulence · Pilotage en haute altitude.</div>
                </div>
                <div class="luxury-led-cavity" style="padding:15px; border-radius:13px; border-color:rgba(52,211,153,0.45);">
                  <div style="font-size:9.5px; letter-spacing:0.15em; color:#34d399; text-transform:uppercase; font-weight:700; margin-bottom:5px;">02 · L'INGÉNIEUR CLASSE A</div>
                  <h4 style="font-size:14px; color:#fff; font-weight:500; margin-bottom:5px;">Énergie gratuite &amp; 0 perte</h4>
                  <div style="font-size:11px; color:#cbd5e1;">Suppression des ponts thermiques &amp; angles morts par ingénierie miroir.</div>
                </div>
                <div class="luxury-led-cavity" style="padding:15px; border-radius:13px; border-color:rgba(244,213,141,0.55);">
                  <div style="font-size:9.5px; letter-spacing:0.15em; color:#f4d58d; text-transform:uppercase; font-weight:700; margin-bottom:5px;">03 · LE CHAMPION</div>
                  <h4 style="font-size:14px; color:#fff; font-weight:500; margin-bottom:5px;">Batteries hautes + CAM</h4>
                  <div style="font-size:11px; color:#cbd5e1;">Réflexes automatiques en zone verte GEDOSANA™ face à chaque défi.</div>
                </div>
              </div>
            </div>
          `;
        } else if (tab === "competence") {
          const selectedBioCam = appState.cams[appState.bioCamId] || appState.cams.energie;
          mainContentHtml = backToOfferBtn + `
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px;">
                <div style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d; margin-bottom:8px;">
                  AXE HORIZONTAL DU QUADRANT · ÉCHELLE DE COMPÉTENCE (CAM)
                </div>
                <div class="bio-comp-ladder">
                  ${BIO_COMP_LEVELS.map(st => `
                    <div class="bio-comp-step ${appState.bioCompStage === st.n ? 'is-active' : ''}" onclick="appState.bioCompStage=${st.n}; renderCockpit();">
                      <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="elec-num" style="font-size:11px; color:#f4d58d; font-weight:700;">NIVEAU ${st.n}</span>
                        <span style="font-size:8.5px; color:#34d399;">${st.auto.split('·')[0]}</span>
                      </div>
                      <div style="font-size:12px; font-weight:600; color:#fff;">${st.title}</div>
                      <div style="font-size:10px; color:#94a3b8;">${st.desc}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="bio-2col">
                <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; display:flex; flex-direction:column; gap:10px;">
                  <div style="font-size:9.5px; letter-spacing:0.16em; text-transform:uppercase; color:#7dd3fc;">
                    ENTRAÎNEMENT AUX 6 CAM (AXE HORIZONTAL)
                  </div>
                  <div style="display:flex; flex-wrap:wrap; gap:6px;">
                    ${Object.values(appState.cams).map(c => `
                      <button type="button" class="bio-pill-btn ${appState.bioCamId === c.id ? 'is-active' : ''}" onclick="appState.bioCamId='${c.id}'; renderCockpit();">
                        CAM ${c.initial}${c.rest}
                      </button>
                    `).join('')}
                  </div>
                  <div style="padding:12px; border-radius:9px; background:#030816; border:1px solid rgba(244,213,141,0.35);">
                    <div style="font-size:11px; font-weight:600; color:#f4d58d; text-transform:uppercase;">CAM ${selectedBioCam.initial}${selectedBioCam.rest} — ${selectedBioCam.subtitle}</div>
                    <div style="font-size:11.5px; color:#e2e8f0; margin-top:4px;">Perte sans pilotage : <strong class="elec-num" style="color:#ff6b6b;">${selectedBioCam.minDay} à ${selectedBioCam.maxDay} € / jour</strong></div>
                    <div style="margin-top:9px; display:flex; flex-wrap:wrap; gap:8px;">
                      <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="openFocusView({ type: 'cam_tcv', camId: '${selectedBioCam.id}', tcvIdx: 0, returnMode: 'genesis' })">
                        Trajectoire CAM (${selectedBioCam.initial}${selectedBioCam.rest}) →
                      </button>
                      <button type="button" class="cockpit-lux-btn" onclick="openCalculatorModal('batteries')">
                        Simulateur chiffré
                      </button>
                    </div>
                  </div>
                </div>

                <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; display:flex; flex-direction:column; gap:8px;">
                  <div style="font-size:9.5px; letter-spacing:0.16em; text-transform:uppercase; color:#34d399;">
                    ÉQUATION DU PILOTE TEHA™
                  </div>
                  <div style="padding:9px 11px; border-radius:8px; background:rgba(16,185,129,0.1); border-left:3px solid #10b981; font-size:11px; color:#e2e8f0;">
                    <strong>Axe Vertical :</strong> 6 Batteries MEP en zone verte GEDOSANA™
                  </div>
                  <div style="padding:9px 11px; border-radius:8px; background:rgba(244,213,141,0.1); border-left:3px solid #f4d58d; font-size:11px; color:#e2e8f0;">
                    <strong>Axe Horizontal :</strong> Répétition quotidienne des 6 CAM
                  </div>
                  <div style="padding:9px 11px; border-radius:8px; background:rgba(56,189,248,0.1); border-left:3px solid #38bdf8; font-size:11px; color:#e2e8f0;">
                    <strong>Résultat :</strong> Bascule en Conquête &amp; Bâtiment Trophée
                  </div>
                </div>
              </div>
            </div>
          `;
        } else if (tab === "vicam") {
          mainContentHtml = backToOfferBtn + renderSeasonRrpModule();
        } else {
          mainContentHtml = backToOfferBtn + `
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="luxury-led-cavity" style="padding:12px 14px; border-radius:12px; display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
                  <span style="font-size:9.5px; letter-spacing:0.16em; text-transform:uppercase; color:#f4d58d; font-weight:700;">1. AXE VERTICAL · VOS 6 BATTERIES MEP</span>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="bio-pill-btn" style="border-color:#f87171; color:#fca5a5;" onclick="setBioPreset('pompier')">Zone Cortisol++</button>
                    <button type="button" class="bio-pill-btn" style="border-color:#34d399; color:#6ee7b7;" onclick="setBioPreset('architecte')">Mode Architecte</button>
                    <button type="button" class="bio-pill-btn" style="border-color:#f4d58d; color:#f4d58d;" onclick="setBioPreset('champion')">Mode Champion</button>
                  </div>
                </div>

                <div class="bio-mep-stage" id="bioMepStage">
                  <mep-battery battery="sens" level="${appState.mepLevels.sens}"></mep-battery>
                  <mep-battery battery="vision" level="${appState.mepLevels.vision}"></mep-battery>
                  <mep-battery battery="serenite" level="${appState.mepLevels.serenite}"></mep-battery>
                  <mep-battery battery="lucidite" level="${appState.mepLevels.lucidite}"></mep-battery>
                  <mep-battery battery="cohesion" level="${appState.mepLevels.cohesion}"></mep-battery>
                  <mep-battery battery="vitalite" level="${appState.mepLevels.vitalite}"></mep-battery>
                </div>
              </div>

              <div class="bio-2col">
                <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; display:flex; flex-direction:column; gap:10px;">
                  <span style="font-size:9.5px; letter-spacing:0.16em; text-transform:uppercase; color:#6ee7b7; font-weight:700;">2. SEMAINIER ASSIETTE, CAFÉ &amp; PATRIMOINE</span>

                  <div class="bio-week-grid">
                    ${BIO_SEMAINIER.map((d, idx) => `
                      <button type="button" class="bio-day-card ${appState.bioDayIdx === idx ? 'is-active' : ''}" onclick="appState.bioDayIdx=${idx}; renderCockpit();">
                        <span style="font-size:8.5px; letter-spacing:0.14em; text-transform:uppercase; color:${d.color};">${d.day}</span>
                        <strong style="font-size:11px; color:#fff;">${d.battery}</strong>
                        <span style="font-size:8.5px; color:#94a3b8; line-height:1.2;">${d.nature.split('&')[0]}</span>
                      </button>
                    `).join('')}
                  </div>

                  <div style="padding:12px; border-radius:10px; background:#030816; border:1px solid rgba(244,213,141,0.32); display:flex; flex-direction:column; gap:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                      <strong style="font-size:12.5px; color:#f4d58d;">${dayObj.day.toUpperCase()} · ${dayObj.nature} (${dayObj.battery})</strong>
                      <span class="elec-num" style="font-size:10.5px; color:#6ee7b7;">-${dayObj.lossSaved} €/j évités</span>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                      <div style="padding:8px 10px; border-radius:8px; background:rgba(244,213,141,0.08); border:1px solid rgba(244,213,141,0.28); font-size:11px; color:#f8fafc;">
                        <div style="font-size:9px; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase; margin-bottom:2px;">🍽️ Assiette Bio-Patrimoniale</div>
                        ${dayObj.plate}
                      </div>
                      <div style="padding:8px 10px; border-radius:8px; background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.28); font-size:11px; color:#f8fafc;">
                        <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.12em; text-transform:uppercase; margin-bottom:2px;">☕ Café Pilote &amp; Compétence</div>
                        ${dayObj.coffee}
                      </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.08);">
                      <span style="font-size:10.5px; color:#cbd5e1;">${dayObj.camPrompt}</span>
                      <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 10px; font-size:9px;" onclick="openFocusView({ type: 'cam_tcv', camId: '${dayObj.camId}', tcvIdx: 0, returnMode: 'genesis' })">
                        CAM du jour →
                      </button>
                    </div>
                  </div>
                </div>

                <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; display:flex; flex-direction:column; gap:10px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <span style="font-size:9.5px; letter-spacing:0.16em; text-transform:uppercase; color:#f4d58d; font-weight:700;">3. FLEUR GEDOSANA™ VS CORTISOL++™</span>
                    <span style="font-size:9.5px; padding:4px 8px; border-radius:6px; background:rgba(2,6,16,0.9); border:1px solid ${postureColor}; color:${postureColor}; font-weight:600;">
                      ${postureLabel}
                    </span>
                  </div>

                  <div style="max-width:290px; margin:0 auto; border-radius:12px; overflow:hidden; border:1px solid rgba(244,213,141,0.45);">
                    <img src="${BIO_FLEUR_B64}" alt="Fleur GEDOSANA™" style="width:100%; display:block;" />
                  </div>

                  <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px;">
                    ${BIO_HORMONES.map((h, i) => `
                      <button type="button" class="bio-pill-btn ${appState.bioHormoneIdx === i ? 'is-active' : ''}" style="padding:5px 4px; font-size:8.5px; text-align:center;" onclick="appState.bioHormoneIdx=${i}; renderCockpit();">
                        [${h.code}] ${h.name}
                      </button>
                    `).join('')}
                  </div>

                  <div style="padding:8px 10px; border-radius:8px; background:#030816; border-left:3px solid #f4d58d; font-size:10.5px; color:#e2e8f0;">
                    <strong style="color:#f4d58d;">${hormObj.name} (${hormObj.role}) :</strong> ${hormObj.impact}
                  </div>
                </div>
              </div>
            </div>
          `;
        }
      }

      screen.innerHTML = `
        <div class="bio-cockpit-wrap">
          <!-- CHAÎNE VISUELLE COMPLÈTE DU PILOTAGE BIO-PATRIMONIAL (EN HAUT DU PANNEAU 7) -->
          <div style="display:flex; flex-direction:column; align-items:center; gap:10px; padding:14px 18px; border-radius:14px; background:radial-gradient(85% 60% at 50% 0%, #0d121d 0%, #05070c 62%, #020306 100%); border:1px solid rgba(244,213,141,0.38); box-shadow:inset 0 6px 14px rgba(0,0,0,0.92);">
            <div style="font-size:9px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:#f4d58d;">
              Parcours complet · Pilotage bio-patrimonial
            </div>
            <div style="display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap; width:100%;">
              <button type="button" onclick="handleRitualSelection('declic_series')" style="background:transparent; border:none; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="width:74px; height:74px; border-radius:50%; background:radial-gradient(circle at 32% 26%, #181a1f 0%, #050507 78%, #000 100%); border:2px solid #e6be53; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#f4d58d" style="margin-left:2px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
                  <span style="font-family:'Cormorant Garamond',serif; font-size:10.5px; font-style:italic; color:#f4d58d;">Déclic PEB</span>
                </div>
                <span style="font-size:8.5px; font-weight:500; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">Série hebdomadaire</span>
              </button>

              <div style="display:flex; align-items:center; width:38px; margin-bottom:18px;">
                <div style="height:1px; flex:1; background:linear-gradient(90deg, rgba(212,175,55,0.08), rgba(244,213,141,0.88));"></div>
                <span style="width:4px; height:4px; border-radius:50%; background:#fff9db; box-shadow:0 0 6px #f4d58d;"></span>
              </div>

              <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="height:74px; display:flex; align-items:center; justify-content:center; background:transparent;">
                  <img src="images/assiette_narrative.webp" alt="Pilot &amp; Food" style="height:68px; width:auto; max-width:110px; object-fit:contain; display:block; filter:drop-shadow(0 5px 12px rgba(0,0,0,0.88));" />
                </div>
                <span style="font-size:8.5px; font-weight:500; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">Pilot &amp; Food</span>
              </div>

              <div style="display:flex; align-items:center; width:38px; margin-bottom:18px;">
                <div style="height:1px; flex:1; background:linear-gradient(90deg, rgba(212,175,55,0.08), rgba(244,213,141,0.88));"></div>
                <span style="width:4px; height:4px; border-radius:50%; background:#fff9db; box-shadow:0 0 6px #f4d58d;"></span>
              </div>

              <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="height:74px; display:flex; align-items:center; justify-content:center;">
                  <img src="images/teha_img_03.webp" alt="Pilot &amp; Coffee" style="height:72px; width:auto; object-fit:contain;" />
                </div>
                <span style="font-size:8.5px; font-weight:500; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">Pilot &amp; Coffee</span>
              </div>

              <div style="display:flex; align-items:center; width:38px; margin-bottom:18px;">
                <div style="height:1px; flex:1; background:linear-gradient(90deg, rgba(212,175,55,0.08), rgba(244,213,141,0.88));"></div>
                <span style="width:4px; height:4px; border-radius:50%; background:#fff9db; box-shadow:0 0 6px #f4d58d;"></span>
              </div>

              <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="height:74px; display:flex; align-items:center; justify-content:center;">
                  <img src="images/cockpit_immobilier.webp" alt="Patrimoine" style="height:70px; width:70px; object-fit:contain; display:block; filter:drop-shadow(0 4px 10px rgba(212,175,55,0.32));" />
                </div>
                <span style="font-size:8.5px; font-weight:500; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">Patrimoine</span>
              </div>
            </div>
          </div>
          ${mainContentHtml}
        </div>
      `;

      const stage = document.getElementById("bioMepStage");
      if (stage) {
        stage.addEventListener("mep-change", (e) => {
          if (e.detail && e.detail.battery) {
            appState.mepLevels[e.detail.battery] = e.detail.level;
            const newAvg = Object.values(appState.mepLevels).reduce((a, b) => a + b, 0) / 6;
            const tag = document.getElementById("bioPostureTag");
            if (tag) {
              const pLabel = newAvg < 3.5 ? "POMPIER (CORTISOL++)" : (newAvg > 5.2 ? "CHAMPION (CONQUÊTE)" : "ARCHITECTE (GEDOSANA™)");
              const pColor = newAvg < 3.5 ? "#ff6b6b" : (newAvg > 5.2 ? "#f4d58d" : "#34d399");
              tag.textContent = pLabel;
              tag.style.color = pColor;
            }
          }
        });
      }
    }

    function openLegacyBatteriesModal() {
      const avgMep = (Object.values(appState.mepLevels).reduce((a, b) => a + b, 0) / 6).toFixed(1);
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card modal-card--batteries";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">POSTE DE DÉCISION · LES 6 BATTERIES MEP (MENTAL · ÉMOTION · PHYSIOLOGIE)</span>
            <div style="font-size:12px; color:#cbd5e1; margin-top:2px;">Charge décisionnelle actuelle : <strong id="mepAvgScore" class="elec-num" style="color:#34d399;">${avgMep} / 6</strong> — Regardez la capsule puis ajustez vos 6 batteries.</div>
          </div>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>

        <div class="mep-modal-stage" id="mepModalStage">
          <mep-battery battery="sens" level="${appState.mepLevels.sens}"></mep-battery>
          <mep-battery battery="vision" level="${appState.mepLevels.vision}"></mep-battery>
          <mep-battery battery="serenite" level="${appState.mepLevels.serenite}"></mep-battery>
          <mep-battery battery="lucidite" level="${appState.mepLevels.lucidite}"></mep-battery>
          <mep-battery battery="cohesion" level="${appState.mepLevels.cohesion}"></mep-battery>
          <mep-battery battery="vitalite" level="${appState.mepLevels.vitalite}"></mep-battery>
        </div>

        <div class="luxury-led-cavity" style="padding:12px 15px; border-radius:10px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <span style="font-size:11px; color:#e2e8f0;">
            C'est le niveau de charge de vos 6 batteries qui détermine votre altitude de décision sur le Quadrant du Pilote Patrimonial.
          </span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); openZoomQuadrantModal('pilote');">
            Voir mon Quadrant du Pilote →
          </button>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
      const stage = document.getElementById("mepModalStage");
      if (stage) {
        stage.addEventListener("mep-change", (e) => {
          if (e.detail && e.detail.battery) {
            appState.mepLevels[e.detail.battery] = e.detail.level;
            const avgEl = document.getElementById("mepAvgScore");
            if (avgEl) {
              avgEl.textContent = (Object.values(appState.mepLevels).reduce((a, b) => a + b, 0) / 6).toFixed(1) + " / 6";
            }
          }
        });
      }
    }


    (function () {
      const BAT_META = [
        {
          id: "sens",
          name: "Sens",
          sub: "Direction intérieure",
          accent: "#f4d58d",
          rc: "Pourquoi j'agis sur ce bâtiment cette saison ?",
          patrimoineLow: "Décisions réactives : on subit les devis, les urgences PEB et les délais sans cap patrimonial.",
          patrimoineMid: "Cap clair : chaque dépense est reliée à la valeur finale du bâtiment et à sa classe cible.",
          patrimoineHigh: "Trajectoire de conquête : le bien devient un actif cohérent avec un récit d'investissement limpide.",
          regen: "Assiette stable (glycémie maîtrisée), marche calme avant décision clé, revue hebdomadaire du sens."
        },
        {
          id: "vision",
          name: "Vision",
          sub: "Clarté",
          accent: "#7dd3fc",
          rc: "Quelle est la vraie position de mon bien aujourd'hui ?",
          patrimoineLow: "Tunnel cognitif : on confond prix affiché, travaux urgents et coût réel par jour.",
          patrimoineMid: "Lecture nette des Quadrants Miroirs (Classe Énergie × Classe Brique).",
          patrimoineHigh: "Vision panoramique : anticipation des évolutions marché/PEB avant de s'engager.",
          regen: "Café dosé avec créneau clair, lumière naturelle le matin, réunion structurée sans surcharge écran."
        },
        {
          id: "serenite",
          name: "Sérénité",
          sub: "Stabilité émotionnelle",
          accent: "#34d399",
          rc: "Est-ce que je décide à froid ou sous pression ?",
          patrimoineLow: "Dette de régénération (cortisol élevé) : décisions précipitées, sur-coûts négociés sous stress.",
          patrimoineMid: "Arbitrage posé : délais vérifiés, risques chiffrés, zéro panique face aux imprévus.",
          patrimoineHigh: "Calme de champion : capacité à dire non à un mauvais devis et à sécuriser les marges.",
          regen: "Musique basse fréquence / respiration avant signature, sommeil protégé, repas du soir léger."
        },
        {
          id: "lucidite",
          name: "Lucidité",
          sub: "Vitesse mentale",
          accent: "#93c5fd",
          rc: "Quel angle mort coûte le plus cher chaque jour ?",
          patrimoineLow: "Brouillard mental : confusion entre termes techniques (jargon) et impacts financiers réels.",
          patrimoineMid: "Décryptage rapide des CAM et des offres techniques sans se noyer dans les détails.",
          patrimoineHigh: "Précision chirurgicale : arbitrage rapide entre plusieurs scénarios de travaux et de financement.",
          regen: "Hydratation + café intelligent (sans pic de fatigue), pauses courtes entre deux lectures techniques."
        },
        {
          id: "cohesion",
          name: "Relation",
          sub: "Cohésion",
          accent: "#c084fc",
          rc: "Avec quels acteurs je construis la valeur ?",
          patrimoineLow: "Dialogue de sourds avec les corps de métier (Tour de Babel) et friction sur le chantier.",
          patrimoineMid: "Brief clair et alignement partagé autour des objectifs chiffrés du cockpit.",
          patrimoineHigh: "Écosystème fluide : partenaires responsabilisés, réunions efficaces et confiance durable.",
          regen: "Événements Pilot & Food : repas partagés hors urgence, climat d'écoute et rythme de réunion sain."
        },
        {
          id: "vitalite",
          name: "Vitalité",
          sub: "Force & endurance",
          accent: "#fbbf24",
          rc: "Ai-je l'énergie pour tenir toute la saison ?",
          patrimoineLow: "Épuisement : projets mis en pause, perte de rythme et dérive silencieuse du coût quotidien.",
          patrimoineMid: "Endurance régulière : avancée semaine après semaine sans brûler ses réserves.",
          patrimoineHigh: "Élan durable : pilotage fluide de la saison jusqu'au palier trophée.",
          regen: "Assiette Pilot & Food équilibrée, sommeil réparateur, rituels de régénération programmés."
        }
      ];

      function levelProfile(n) {
        if (n <= 2) return { zone: "Zone rouge · Décrochage", mode: "POMPIER", badge: "#fca5a5", bg: "rgba(127,29,29,0.34)", bio: "Dette de régénération marquée (lecture Ghedozana : stress / cortisol dominant). La décision risque d'être réactive." };
        if (n === 3) return { zone: "Zone grise · Instabilité", mode: "POMPIER", badge: "#fde68a", bg: "rgba(120,80,10,0.32)", bio: "Énergie fluctuante (lecture Ghedozana : vigilance partielle). Mieux vaut stabiliser avant un arbitrage engageant." };
        if (n <= 5) return { zone: "Zone verte · Performance", mode: "ARCHITECTE", badge: "#6ee7b7", bg: "rgba(6,78,59,0.34)", bio: "Biochimie de décision favorable (lecture Ghedozana : clarté & stabilité). Bonne zone pour piloter et négocier." };
        return { zone: "Zone or · Conquête", mode: "CHAMPION", badge: "#fff3c4", bg: "rgba(166,120,25,0.38)", bio: "Alignement optimal (lecture Ghedozana : pleine disponibilité cognitive). Zone idéale pour les décisions structurantes." };
      }

      window.v139SelectedBattery = window.v139SelectedBattery || "sens";
      window.v139SelectBattery = function (id) {
        window.v139SelectedBattery = id;
        window.v139RenderBatteryDetail();
      };
      window.v139SetLevel = function (id, lvl) {
        if (window.appState && appState.mepLevels) {
          appState.mepLevels[id] = lvl;
        }
        const el = document.querySelector('#bioMepStage mep-battery[battery="' + id + '"]');
        if (el) el.setAttribute('level', String(lvl));
        window.v139RenderBatteryDetail();
      };

      window.v139RenderBatteryDetail = function () {
        const root = document.getElementById("v139BatteryDetailRoot");
        if (!root) return;
        const activeId = window.v139SelectedBattery || "sens";
        const meta = BAT_META.find(b => b.id === activeId) || BAT_META[0];
        const lvl = (window.appState && appState.mepLevels && Number(appState.mepLevels[activeId])) || 4;
        const prof = levelProfile(lvl);
        const patText = lvl <= 3 ? meta.patrimoineLow : (lvl <= 5 ? meta.patrimoineMid : meta.patrimoineHigh);

        root.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; border-bottom:1px solid rgba(147,197,253,0.2); padding-bottom:10px;">
            <div>
              <div style="font-size:8.8px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d;">
                EXPLORATEUR BATTERIE PAR BATTERIE · GRILLE GHEDOZANA
              </div>
              <div style="font-size:14px; font-weight:400; color:#f8fafc; margin-top:2px;">
                Lien entre <span style="color:#f4d58d;">l'assiette</span>, <span style="color:#7dd3fc;">le café</span>, la <span style="color:#6ee7b7;">régénération</span> et vos décisions patrimoniales
              </div>
            </div>
            <span style="font-size:9px; color:#94a3b8; border:1px solid rgba(148,163,184,0.3); border-radius:999px; padding:4px 10px;">
              Grille de lecture neuroperformance · Non médicale
            </span>
          </div>

          <div class="v139-bat-tabs">
            ${BAT_META.map(b => {
              const bl = (window.appState && appState.mepLevels && Number(appState.mepLevels[b.id])) || 4;
              return `<button type="button" class="v139-bat-tab ${b.id === activeId ? 'is-active' : ''}" onclick="v139SelectBattery('${b.id}')">
                <div>${b.name}</div>
                <div style="font-size:8px; opacity:0.8; margin-top:1px;">Niveau ${bl}/6</div>
              </button>`;
            }).join("")}
          </div>

          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
            <div style="font-size:11px; color:#cbd5e1;">
              Question directrice : <strong style="color:${meta.accent};">${meta.rc}</strong>
            </div>
            <div class="v139-lvl-row">
              <span style="font-size:9px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">Tester la charge :</span>
              ${[1,2,3,4,5,6].map(n => `<button type="button" class="v139-lvl-btn ${n === lvl ? 'is-active' : ''}" onclick="v139SetLevel('${activeId}', ${n})">Niv. ${n}</button>`).join("")}
            </div>
          </div>

          <table class="v139-matrix">
            <thead>
              <tr>
                <th>Batterie &amp; Zone de décision</th>
                <th>Énergie &amp; Biochimie (Ghedozana)</th>
                <th>Impact sur les décisions &amp; le bâtiment</th>
                <th>Régénération (Assiette, Café, Sommeil, Musique)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="width:21%;">
                  <div style="font-size:13px; font-weight:600; color:${meta.accent};">${meta.name}</div>
                  <div style="font-size:9.5px; color:#94a3b8; margin-bottom:7px;">${meta.sub} · Niveau ${lvl}/6</div>
                  <span style="display:inline-block; padding:3px 8px; border-radius:999px; font-size:9px; font-weight:600; color:${prof.badge}; background:${prof.bg}; border:1px solid ${prof.badge};">${prof.zone}</span>
                  <div style="font-size:8.8px; color:#cbd5e1; margin-top:6px;">Mode : <strong>${prof.mode}</strong></div>
                </td>
                <td style="width:27%;">${prof.bio}</td>
                <td style="width:27%;">${patText}</td>
                <td style="width:25%;">${meta.regen}</td>
              </tr>
            </tbody>
          </table>

          <div class="v139-regen-strip">
            <div style="font-size:11px; color:#e2e8f0; line-height:1.4; max-width:760px;">
              <strong style="color:#f4d58d;">Événements Ghedozana · Pilot &amp; Food :</strong>
              programmes dédiés à la régénération (repas adaptés, café dosé, musique, sommeil et hygiène de réunion) pour sortir de la dette de régénération et décider en zone de performance &amp; de conquête.
            </div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:7px 14px; font-size:9px; text-transform:none;" onclick="handleRitualSelection('pilot_food')">
              Découvrir Pilot &amp; Food
            </button>
          </div>
        `;
      };

      const v139Obs = new MutationObserver(() => {
        const root = document.getElementById("v139BatteryDetailRoot");
        if (root && !root.innerHTML.trim()) {
          window.v139RenderBatteryDetail();
        }
        const stage = document.getElementById("bioMepStage");
        if (stage && !stage.dataset.v139Bound) {
          stage.dataset.v139Bound = "1";
          stage.addEventListener("mep-change", (e) => {
            if (e.detail && e.detail.battery) {
              window.v139SelectedBattery = e.detail.battery;
            }
            window.v139RenderBatteryDetail();
          });
        }
      });
      document.addEventListener("DOMContentLoaded", () => {
        const oled = document.getElementById("oledScreen");
        if (oled) v139Obs.observe(oled, { childList: true, subtree: true });
        window.v139RenderBatteryDetail();
      });
    })();


/* ===== V24 LUXE · PANNEAU 6 — ALTITUDE DÉCISIONNELLE (MIROIR TROPHÉE) & CAVITÉS LUMINEUSES INTERACTIVES ===== */
(function () {
  window.v154BioTab = window.v154BioTab || "triple"; // 'carto' | 'balance' | 'resultats' | 'competence' | 'journee' | 'staff'
  window.v24AltIdx = (typeof window.v24AltIdx === "number") ? window.v24AltIdx : 5; // 0..5 (Effondrement -> Conquête)
  window.v23ResMode = window.v23ResMode || "champion";   // 'pompier' | 'architecte' | 'champion'
  window.v23CompTier = window.v23CompTier || "n56";       // 'n13' | 'n4' | 'n56'
  window.v23JourPhase = window.v23JourPhase || "match";   // 'ouverture' | 'match' | 'recup'
  window.v23BnFormat = window.v23BnFormat || "Schéma";
  window.v23BnActivation = (typeof window.v23BnActivation === "number") ? window.v23BnActivation : 8;

  const V24_ALTITUDES = [
    {
      idx: 0, cls: "F", clsKey: "f", num: 1, attitude: "Effondrement", attitudeUp: "EFFONDREMENT",
      journee: "Crash", journeeUp: "JOURNÉE CRASH",
      decision: "Absente", decisionUp: "DÉCISION ABSENTE",
      batiment: "Gouffre", batimentUp: "BÂTIMENT GOUFFRE",
      phrase: "Une journée crash fabrique une décision absente, qui construit un bâtiment gouffre.",
      resultUp: "PERTES", model: "POMPIER", tier: "red",
      bio: "CORTISOL++™", story: "DANGERSTORY · Survie", outcome: "PERTES · Décision absente",
      chip1: { txt: "EFFONDREMENT", cls: "is-red" },
      chip2: { txt: "DÉCISION ABSENTE", cls: "is-grey" },
      chip3: { txt: "JOURNÉE CRASH", cls: "is-grey" },
      desc: "Surcharge critique : le cerveau bascule en mode protection immédiate. Une journée crash fabrique une décision absente, qui construit un bâtiment gouffre.",
      mirror: "Miroir du Bâtiment Gouffre (Classe F)"
    },
    {
      idx: 1, cls: "E", clsKey: "e", num: 2, attitude: "Désengagement", attitudeUp: "DÉSENGAGEMENT",
      journee: "Décrochée", journeeUp: "JOURNÉE DÉCROCHÉE",
      decision: "Bridées", decisionLabel: "Bridée", decisionUp: "DÉCISION BRIDÉE",
      batiment: "Fantôme", batimentUp: "BÂTIMENT FANTÔME",
      phrase: "Une journée décrochée fabrique une décision bridée, qui construit un bâtiment fantôme.",
      resultUp: "PERTES", model: "POMPIER", tier: "red",
      bio: "CORTISOL++™", story: "DANGERSTORY · Survie", outcome: "PERTES · Décision bridée",
      chip1: { txt: "DÉSENGAGEMENT", cls: "is-red" },
      chip2: { txt: "DÉCISION BRIDÉE", cls: "is-grey" },
      chip3: { txt: "JOURNÉE DÉCROCHÉE", cls: "is-grey" },
      desc: "Fatigue décisionnelle : on reporte les arbitrages ou on subit le jargon. Une journée décrochée fabrique une décision bridée, qui construit un bâtiment fantôme.",
      mirror: "Miroir du Bâtiment Fantôme (Classe E)"
    },
    {
      idx: 2, cls: "D", clsKey: "d", num: 3, attitude: "Instabilité", attitudeUp: "INSTABILITÉ",
      journee: "Réactive", journeeUp: "JOURNÉE RÉACTIVE",
      decision: "Impulsive", decisionUp: "DÉCISION IMPULSIVE",
      batiment: "Brasier", batimentUp: "BÂTIMENT BRASIER",
      phrase: "Une journée réactive fabrique une décision impulsive, qui construit un bâtiment brasier.",
      resultUp: "PERTES", model: "POMPIER", tier: "red",
      bio: "CORTISOL++™", story: "DANGERSTORY · Survie", outcome: "PERTES · Décision impulsive",
      chip1: { txt: "INSTABILITÉ", cls: "is-red" },
      chip2: { txt: "DÉCISION IMPULSIVE", cls: "is-grey" },
      chip3: { txt: "JOURNÉE RÉACTIVE", cls: "is-grey" },
      desc: "Actions dans l'urgence : on répare à chaud sans vision globale. Une journée réactive fabrique une décision impulsive, qui construit un bâtiment brasier.",
      mirror: "Miroir du Bâtiment Brasier (Classe D)"
    },
    {
      idx: 3, cls: "C", clsKey: "c", num: 4, attitude: "Stabilité", attitudeUp: "STABILITÉ",
      journee: "Cadrée", journeeUp: "JOURNÉE CADRÉE",
      decision: "Raisonnée", decisionUp: "DÉCISION RAISONNÉE",
      batiment: "Parasite", batimentUp: "BÂTIMENT PARASITE",
      phrase: "Une journée cadrée fabrique une décision raisonnée, qui construit un bâtiment parasite.",
      resultUp: "GAINS", model: "ARCHITECTE", tier: "green",
      bio: "GEDOSANA™", story: "BUILDSTORY · Transition", outcome: "GAINS · Décision raisonnée",
      chip1: { txt: "STABILITÉ", cls: "is-grey" },
      chip2: { txt: "DÉCISION RAISONNÉE", cls: "is-green" },
      chip3: { txt: "JOURNÉE CADRÉE", cls: "is-green" },
      desc: "Équilibre retrouvé : les 6 Batteries MEP passent en zone verte. Une journée cadrée fabrique une décision raisonnée, qui construit un bâtiment parasite.",
      mirror: "Miroir du Bâtiment Parasite (Classe C)"
    },
    {
      idx: 4, cls: "B", clsKey: "b", num: 5, attitude: "Maîtrise", attitudeUp: "MAÎTRISE",
      journee: "Alignée", journeeUp: "JOURNÉE ALIGNÉE",
      decision: "Stratégique", decisionUp: "DÉCISION STRATÉGIQUE",
      batiment: "Système", batimentUp: "BÂTIMENT SYSTÈME",
      phrase: "Une journée alignée fabrique une décision stratégique, qui construit un bâtiment système.",
      resultUp: "GAINS", model: "ARCHITECTE", tier: "green",
      bio: "GEDOSANA™", story: "BUILDSTORY · Transition", outcome: "GAINS · Décision stratégique",
      chip1: { txt: "MAÎTRISE", cls: "is-grey" },
      chip2: { txt: "DÉCISION STRATÉGIQUE", cls: "is-green" },
      chip3: { txt: "JOURNÉE ALIGNÉE", cls: "is-green" },
      desc: "Pilotage fluide : arbitrages coordonnés à 360°. Une journée alignée fabrique une décision stratégique, qui construit un bâtiment système.",
      mirror: "Miroir du Bâtiment Système (Classe B)"
    },
    {
      idx: 5, cls: "A", clsKey: "a", num: 6, attitude: "Triple conquête", attitudeUp: "TRIPLE CONQUÊTE",
      journee: "Étoilée", journeeUp: "JOURNÉE ÉTOILÉE",
      decision: "Visionnaire", decisionUp: "DÉCISION VISIONNAIRE",
      batiment: "Trophée", batimentUp: "BÂTIMENT TROPHÉE",
      phrase: "Une journée étoilée fabrique une décision visionnaire, qui construit un bâtiment trophée.",
      resultUp: "VICTOIRES", model: "CHAMPION", tier: "gold",
      bio: "GEDOSANA™", story: "CONQUESTSTORY · Croisière", outcome: "VICTOIRES · Décision visionnaire",
      chip1: { txt: "TRIPLE CONQUÊTE", cls: "is-green" },
      chip2: { txt: "DÉCISION VISIONNAIRE", cls: "is-gold" },
      chip3: { txt: "JOURNÉE ÉTOILÉE", cls: "is-gold" },
      desc: "Haute altitude souveraine : Énergie 5–6 × Compétence 5–6. Une journée étoilée fabrique une décision visionnaire, qui construit un bâtiment trophée.",
      mirror: "Miroir du Bâtiment Trophée (Classe A)"
    }
  ];

  // Coordonnées % calées sur l'image Alitude TEHA-VF.png (altitude_decideur_teha.webp)
  const V24_PLAQUE_POS = [
    { left: 2.7,  width: 13.7, topBlk: 64.0, topC1: 68.8, topC2: 74.0, hitTop: 48, hitH: 34 },
    { left: 19.5, width: 13.4, topBlk: 59.3, topC1: 64.0, topC2: 69.2, hitTop: 42, hitH: 35 },
    { left: 36.2, width: 13.4, topBlk: 53.0, topC1: 57.7, topC2: 62.9, hitTop: 36, hitH: 35 },
    { left: 52.6, width: 13.2, topBlk: 46.2, topC1: 51.0, topC2: 56.2, hitTop: 29, hitH: 35 },
    { left: 68.8, width: 13.2, topBlk: 38.9, topC1: 43.7, topC2: 48.9, hitTop: 22, hitH: 35 },
    { left: 85.4, width: 12.6, topBlk: 31.3, topC1: 36.1, topC2: 41.3, hitTop: 14, hitH: 36 }
  ];

  const V24_BATTERIES = [
    { key: "sens",     name: "Sens",     sub: "Direction intérieure" },
    { key: "vision",   name: "Vision",   sub: "Clarté" },
    { key: "serenite", name: "Sérénité", sub: "Stabilité émotionnelle" },
    { key: "lucidite", name: "Lucidité", sub: "Vitesse mentale" },
    { key: "cohesion", name: "Relation", sub: "Cohésion" },
    { key: "vitalite", name: "Vitalité", sub: "Force & endurance" }
  ];

  const V24_FORMATS = [
    { name: "Discours",  act: 4, bonus: 0, idx: { cadre: 0, cognitif: 0, emotionnel: 1, message: 0, intention: 0 } },
    { name: "Texte",     act: 5, bonus: 1, idx: { cadre: 0, cognitif: 1, emotionnel: 0, message: 1, intention: 0 } },
    { name: "Schéma",    act: 8, bonus: 3, idx: { cadre: 1, cognitif: 1, emotionnel: 0, message: 1, intention: 1 } },
    { name: "Histoire",  act: 8, bonus: 3, idx: { cadre: 1, cognitif: 0, emotionnel: 1, message: 1, intention: 1 } },
    { name: "Jeu",       act: 9, bonus: 4, idx: { cadre: 1, cognitif: 1, emotionnel: 1, message: 1, intention: 1 } },
    { name: "Image",     act: 7, bonus: 2, idx: { cadre: 1, cognitif: 1, emotionnel: 1, message: 1, intention: 0 } },
    { name: "Métaphore", act: 7, bonus: 2, idx: { cadre: 1, cognitif: 1, emotionnel: 1, message: 0, intention: 1 } },
    { name: "Repas",     act: 8, bonus: 3, idx: { cadre: 1, cognitif: 0, emotionnel: 1, message: 0, intention: 1 } },
    { name: "TROPHÉE",   act: 9, bonus: 4, idx: { cadre: 1, cognitif: 1, emotionnel: 1, message: 1, intention: 1 } },
    { name: "Décor",     act: 6, bonus: 1, idx: { cadre: 1, cognitif: 0, emotionnel: 1, message: 0, intention: 0 } },
    { name: "Son",       act: 7, bonus: 2, idx: { cadre: 0, cognitif: 0, emotionnel: 1, message: 1, intention: 1 } },
    { name: "Cadeau",    act: 7, bonus: 2, idx: { cadre: 1, cognitif: 0, emotionnel: 1, message: 0, intention: 1 } }
  ];

  const V24_STAFF = [
    { role: "Préparateur mental & Décision", focus: "Maintenir le décideur en Zone A sous pression" },
    { role: "Coach sommeil & récupération",   focus: "Éviter le basculement en mode Pompier (1–3)" },
    { role: "Spécialiste nutrition cognitive", focus: "Traduire le thème du jour dans l'assiette" },
    { role: "Spécialiste mouvement & posture", focus: "Vitalité, respiration et endurance de match" },
    { role: "Pairs décideurs TEHA™",          focus: "Échanger à la même altitude entre Champions" }
  ];

  function getLevels() {
    if (typeof appState !== "undefined" && appState.mepLevels) return appState.mepLevels;
    return { sens: 5, vision: 5, serenite: 4, lucidite: 5, cohesion: 4, vitalite: 4 };
  }

  // ===== V65 · REGISTRE RÉEL DES PERTES & CONVERSIONS VICAM (PERSISTANT + PRÊT POUR SUPABASE) =====
  window.v65LoadLedger = function () {
    try {
      const raw = localStorage.getItem("teha_loss_ledger_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return { entries: {}, flameState: {} };
  };

  window.tehaLossLedger = window.tehaLossLedger || window.v65LoadLedger();

  window.v65SaveLedger = function () {
    try {
      localStorage.setItem("teha_loss_ledger_v1", JSON.stringify(window.tehaLossLedger));
    } catch (e) {}
  };

  window.v65LedgerTotals = function () {
    const entries = (window.tehaLossLedger && window.tehaLossLedger.entries) || {};
    let activeLossTotal = 0;
    let vicamTotal = 0;
    let activeCount = 0;
    let vicamCount = 0;
    let flameLoss = 0, flameVicam = 0, batLoss = 0, batVicam = 0;
    Object.values(entries).forEach(item => {
      if (!item) return;
      const loss = Math.max(0, Number(item.lossEur) || 0);
      const gain = Math.max(0, Number(item.gainEur) || 0);
      if (item.status === "vicam") {
        vicamTotal += gain > 0 ? gain : loss;
        vicamCount += 1;
        if (item.type === "flamme") flameVicam += (gain > 0 ? gain : loss);
        else batVicam += (gain > 0 ? gain : loss);
      } else if (loss > 0) {
        activeLossTotal += loss;
        activeCount += 1;
        if (item.type === "flamme") flameLoss += loss;
        else batLoss += loss;
      }
    });
    const hasData = activeCount > 0 || vicamCount > 0;
    return { activeLossTotal, vicamTotal, activeCount, vicamCount, hasData, flameLoss, flameVicam, batLoss, batVicam };
  };

  window.v65FmtEur = function (n) {
    return Math.round(Number(n) || 0).toLocaleString("fr-FR") + " €";
  };

  window.v65SetFlameLit = function (id, isLit) {
    if (!window.tehaLossLedger.flameState) window.tehaLossLedger.flameState = {};
    window.tehaLossLedger.flameState[id] = Boolean(isLit);
    window.v65SaveLedger();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "flammes") window.renderBioPatrimonialFocus(screen);
  };

  window.v65RecordEntry = function (type, key, label, targetStatus) {
    const prefix = "v65_" + type + "_" + key + "_";
    const lossEl = document.getElementById(prefix + "loss");
    const gainEl = document.getElementById(prefix + "gain");
    const noteEl = document.getElementById(prefix + "note");
    const freqEl = document.getElementById(prefix + "freq");
    const lossEur = Math.max(0, Number((lossEl && lossEl.value) || 0));
    const gainEur = Math.max(0, Number((gainEl && gainEl.value) || 0));
    const note = noteEl ? noteEl.value.trim() : "";
    const freq = freqEl ? freqEl.value : "an";

    if (targetStatus === "perte" && lossEur <= 0) {
      if (lossEl) { lossEl.focus(); lossEl.style.borderColor = "#f87171"; }
      return;
    }
    if (targetStatus === "vicam" && gainEur <= 0 && lossEur <= 0) {
      if (gainEl) { gainEl.focus(); gainEl.style.borderColor = "#34d399"; }
      return;
    }

    const id = type + ":" + key;
    if (!window.tehaLossLedger.entries) window.tehaLossLedger.entries = {};
    window.tehaLossLedger.entries[id] = {
      id,
      type,
      key,
      label,
      lossEur,
      gainEur: gainEur > 0 ? gainEur : (targetStatus === "vicam" ? lossEur : 0),
      freq,
      note,
      status: targetStatus,
      updatedAt: new Date().toISOString()
    };
    if (type === "flamme") {
      if (!window.tehaLossLedger.flameState) window.tehaLossLedger.flameState = {};
      window.tehaLossLedger.flameState[key] = (targetStatus === "vicam");
    }
    window.v65SaveLedger();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v65ClearEntry = function (type, key) {
    const id = type + ":" + key;
    if (window.tehaLossLedger && window.tehaLossLedger.entries) {
      delete window.tehaLossLedger.entries[id];
      window.v65SaveLedger();
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v65ResetAllLedger = function () {
    window.tehaLossLedger = { entries: {}, flameState: {} };
    window.v65SaveLedger();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  function computeBalance() {
    const t = window.v65LedgerTotals();
    if (!t.hasData) {
      return {
        res: 0,
        con: 0,
        delta: 0,
        angle: 0,
        mode: "neutral",
        badge: "À l’équilibre — encodez vos pertes ou gains réels",
        cls: "is-gold"
      };
    }
    const diff = t.vicamTotal - t.activeLossTotal;
    const scaleMax = Math.max(1000, t.activeLossTotal + t.vicamTotal);
    const angle = Math.max(-15, Math.min(15, (diff / scaleMax) * 26));
    if (diff > 0) {
      return {
        res: t.vicamTotal,
        con: t.activeLossTotal,
        delta: diff,
        angle,
        mode: "champion",
        badge: "GEDOSANA™ · Gains / VICAM supérieurs (+" + window.v65FmtEur(diff) + ")",
        cls: "is-green"
      };
    }
    if (diff < 0) {
      return {
        res: t.vicamTotal,
        con: t.activeLossTotal,
        delta: diff,
        angle,
        mode: "pompier",
        badge: "CORTISOL++™ · Pertes de décision actives (" + window.v65FmtEur(t.activeLossTotal) + ")",
        cls: "is-red"
      };
    }
    return {
      res: t.vicamTotal,
      con: t.activeLossTotal,
      delta: 0,
      angle: 0,
      mode: "architecte",
      badge: "À l’équilibre réel (pertes = gains convertis)",
      cls: "is-gold"
    };
  }

  function syncBnSvgDom() {
    const b = computeBalance();
    window.v23ResMode = b.mode === "neutral" ? "architecte" : b.mode;
    const beam = document.getElementById("v24BnBeam");
    const leftPan = document.getElementById("v24BnLeftPan");
    const rightPan = document.getElementById("v24BnRightPan");
    if (beam && leftPan && rightPan) {
      beam.setAttribute("transform", "rotate(" + b.angle.toFixed(1) + " 200 56)");
      const rad = b.angle * Math.PI / 180;
      const dy = Math.sin(rad) * 108;
      const dx = 108 - Math.cos(rad) * 108;
      leftPan.setAttribute("transform", "translate(" + dx.toFixed(1) + ", " + (-dy).toFixed(1) + ")");
      rightPan.setAttribute("transform", "translate(" + (-dx).toFixed(1) + ", " + dy.toFixed(1) + ")");
    }
    const aEl = document.getElementById("v24BnActVal");
    const sEl = document.getElementById("v24BnStory");
    const gSync = v62ComputeGlobalActivation();
    if (aEl) aEl.textContent = gSync.sum + "/" + gSync.max + " (" + gSync.avg.toFixed(1) + "/6)";
    const totBar = document.getElementById("v62GlobalActBar");
    if (totBar) totBar.style.width = Math.round((gSync.sum / gSync.max) * 100) + "%";
    if (sEl) {
      sEl.textContent = b.badge;
      sEl.className = "v24-status-pill " + b.cls;
    }
    const levels = getLevels();
    V24_BATTERIES.forEach(bat => {
      const v = Math.max(1, Math.min(6, Number(levels[bat.key]) || 4));
      const el = document.getElementById("v24BatLbl_" + bat.key);
      if (el) el.textContent = v + "/6";
      const rng = document.getElementById("v24BatRng_" + bat.key);
      if (rng && String(rng.value) !== String(v)) rng.value = String(v);
      const mb = document.querySelector('#v65BatPageStage mep-battery[battery="' + bat.key + '"]');
      if (mb && String(mb.getAttribute("level")) !== String(v)) mb.setAttribute("level", String(v));
    });
  }

  const V60_FLAMMES_MEP = [
    { id: "sens", pillar: "M", pillarName: "MENTAL", axis: "La direction", num: "1", name: "Le Sens", color: "#fb923c", text: "Là où il n'y a pas de sens, il n'y a pas de persévérance. Avec un sens profond, vous n'abandonnez plus face aux obstacles." },
    { id: "vision", pillar: "M", pillarName: "MENTAL", axis: "La direction", num: "2", name: "La Vision", color: "#f97316", text: "Là où il n'y a pas de vision inspirante, il n'y a pas de discipline. Avec une vision inspirante, vous ne déviez pas face aux tentations." },
    { id: "cap", pillar: "M", pillarName: "MENTAL", axis: "La direction", num: "3", name: "Le Cap", color: "#ea580c", text: "Quand le cap n'est pas clair, vous n'osez pas avancer. Quand le cap est clair, vous n'hésitez pas face à l'incertitude." },
    { id: "desir", pillar: "E", pillarName: "ÉMOTION", axis: "L'engagement", num: "1", name: "Le Désir", color: "#f87171", text: "Un faible désir donne un faible résultat. Un désir brûlant change la dimension de vos résultats." },
    { id: "securite", pillar: "E", pillarName: "ÉMOTION", axis: "L'engagement", num: "2", name: "La Sécurité", color: "#ef4444", text: "L'insécurité bloque vos initiatives. En sécurité, vous osez plus fort, vous décidez sans crainte." },
    { id: "confiance", pillar: "E", pillarName: "ÉMOTION", axis: "L'engagement", num: "3", name: "La Confiance", color: "#dc2626", text: "Sans confiance : pas d'engagement. Avec confiance : l'engagement se libère." },
    { id: "energie", pillar: "P", pillarName: "PHYSIOLOGIE", axis: "L'action", num: "1", name: "L'Énergie", color: "#34d399", text: "Un corps fatigué pense mal et agit peu. Un corps énergisé pense clairement, agit avec force." },
    { id: "puissance", pillar: "P", pillarName: "PHYSIOLOGIE", axis: "L'action", num: "2", name: "La Puissance", color: "#10b981", text: "Un corps faible limite votre ambition. Un corps puissant augmente votre impact." },
    { id: "endurance", pillar: "P", pillarName: "PHYSIOLOGIE", axis: "L'action", num: "3", name: "L'Endurance", color: "#059669", text: "Sans endurance, vous abandonnez avant les résultats. Avec endurance, vous performez jusqu'au bout." }
  ];

  const V60_INDICES = [
    { key: "cadre", name: "Cadre narratif", short1: "Cadre", short2: "narratif", desc: "Contexte et histoire qui donnent du sens au défi.", detail: "Un cadre narratif fort transforme une contrainte technique abstraite en enjeu concret et compréhensible. Plus il est clair, plus le décideur se projette sans blocage." },
    { key: "cognitif", name: "Charge cognitive", short1: "Charge", short2: "cognitive", desc: "Clarté et effort mental demandé au décideur.", detail: "Réduire la charge cognitive consiste à remplacer les longs textes ou chiffres bruts par des repères visuels simples (schémas, images, synthèse) pour éviter la fatigue décisionnelle." },
    { key: "emotionnel", name: "Charge émotionnelle", short1: "Charge", short2: "émotionnelle", desc: "Pression et intensité ressenties face à l'enjeu.", detail: "Une charge émotionnelle maîtrisée (via le décor, le son, le trophée, le cadeau ou le récit) stimule l'engagement sans déclencher le cortisol ni la réaction de panique." },
    { key: "message", name: "Fidélité du message", short1: "Fidélité", short2: "message", desc: "Précision et compréhension sans perte ni jargon.", detail: "La fidélité du message garantit que l'information transmise par les experts reste intacte jusqu'au décideur, sans déformation liée au jargon technique." },
    { key: "intention", name: "Fidélité de l'intention", short1: "Fidélité", short2: "intention", desc: "Alignement entre la décision et l'objectif final.", detail: "La fidélité de l'intention veille à ce que chaque action choisie serve réellement l'objectif patrimonial visé (monter vers la Classe A) et non une urgence passagère." }
  ];

  window.v62IndexValues = window.v62IndexValues || {
    cadre: 5,
    cognitif: 4,
    emotionnel: 4,
    message: 5,
    intention: 5
  };

  window.v64FlamePillars = window.v64FlamePillars || {
    M: 5,
    E: 4,
    P: 5
  };

  window.v64SetFlamePillar = function (code, val) {
    const num = Math.max(1, Math.min(6, Number(val) || 4));
    window.v64FlamePillars[code] = num;
    const lbl = document.getElementById("v64FlameLbl_" + code);
    if (lbl) lbl.textContent = num + "/6";
    syncBnSvgDom();
  };

  function v62ComputeGlobalActivation() {
    const vals = V60_INDICES.map(ix => Math.max(1, Math.min(6, Number(window.v62IndexValues[ix.key]) || 4)));
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = Math.round((sum / vals.length) * 10) / 10;
    return { sum, max: vals.length * 6, avg };
  }

  window.v62SetIndexValue = function (key, val) {
    const num = Math.max(1, Math.min(6, Number(val) || 1));
    window.v62IndexValues[key] = num;
    const g = v62ComputeGlobalActivation();
    window.v23BnActivation = Math.round((g.avg / 6) * 10);
    const vEl = document.getElementById("v62IdxVal_" + key);
    if (vEl) vEl.textContent = num + "/6";
    const bar = document.getElementById("v60IdxBar_" + key);
    if (bar) bar.style.width = Math.round((num / 6) * 100) + "%";
    const sumEl = document.getElementById("v24BnActVal");
    if (sumEl) sumEl.textContent = g.sum + "/" + g.max + " (" + g.avg.toFixed(1) + "/6)";
    const totBar = document.getElementById("v62GlobalActBar");
    if (totBar) totBar.style.width = Math.round((g.sum / g.max) * 100) + "%";
    const sumEl2 = document.getElementById("v64ModalActVal");
    if (sumEl2) sumEl2.textContent = g.sum + "/" + g.max + " (" + g.avg.toFixed(1) + "/6)";
    syncBnSvgDom();
  };

  window.v64ApplyPresetFormat = function (presetKey) {
    if (presetKey === "texte") {
      window.v23BnFormat = "Texte";
      window.v62IndexValues = { cadre: 2, cognitif: 2, emotionnel: 1, message: 2, intention: 2 };
    } else if (presetKey === "illustre") {
      window.v23BnFormat = "Schéma";
      window.v62IndexValues = { cadre: 5, cognitif: 5, emotionnel: 4, message: 5, intention: 5 };
    } else {
      window.v23BnFormat = "Trophée";
      window.v62IndexValues = { cadre: 6, cognitif: 6, emotionnel: 6, message: 6, intention: 6 };
    }
    V60_INDICES.forEach(ix => {
      const v = window.v62IndexValues[ix.key];
      const rng = document.getElementById("v62IdxRng_" + ix.key);
      if (rng) rng.value = String(v);
      const vEl = document.getElementById("v62IdxVal_" + ix.key);
      if (vEl) vEl.textContent = v + "/6";
      const bar = document.getElementById("v60IdxBar_" + ix.key);
      if (bar) bar.style.width = Math.round((v / 6) * 100) + "%";
    });
    const g = v62ComputeGlobalActivation();
    window.v23BnActivation = Math.round((g.avg / 6) * 10);
    syncBnSvgDom();
    const modal = document.getElementById("infoModal");
    if (modal && modal.classList.contains("is-open")) {
      window.v62OpenZoomBlock("indices");
    }
  };

  window.v62OpenIndexInfo = function (key) {
    const ix = V60_INDICES.find(x => x.key === key) || V60_INDICES[0];
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "520px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.45); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">INDICE D'ACTIVATION (1 → 6)</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${ix.name}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:6px;">${ix.detail}</p>
      <div style="margin-top:12px; display:flex; justify-content:flex-end;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v62OpenSingleBatteryModal = function (batKey) {
    const bat = V24_BATTERIES.find(b => b.key === batKey) || V24_BATTERIES[0];
    const levels = getLevels();
    const val = Math.max(1, Math.min(6, Number(levels[bat.key]) || 4));
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "460px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(52,211,153,0.45); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#6ee7b7; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">BATTERIE MEP · DÉTAIL</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${bat.name} · <span style="color:#f4d58d; font-size:14px;">${bat.sub}</span></h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <div id="v62SingleBatWrap" style="max-width:250px; margin:14px auto; --mep-u: 6.4px;">
        <mep-battery battery="${bat.key}" level="${val}"></mep-battery>
      </div>
      <p style="font-size:11.5px; color:#cbd5e1; text-align:center; line-height:1.5;">
        Cliquez sur un niveau (1 à 6) pour ajuster cette batterie : la <strong>Balance Narrative</strong> se met à jour en direct.
      </p>
      <div style="margin-top:10px; display:flex; justify-content:flex-end;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
    const wrap = document.getElementById("v62SingleBatWrap");
    if (wrap) {
      wrap.addEventListener("mep-change", function (e) {
        if (e.detail && e.detail.battery) {
          window.v24SetBnBattery(e.detail.battery, e.detail.level);
        }
      });
    }
  };

  window.v64OpenAllBatteriesModal = function () {
    const levels = getLevels();
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card modal-card--batteries";
    content.style.maxWidth = "960px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(52,211,153,0.45); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#6ee7b7; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">RESSOURCES · VUE DÉTAILLÉE</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">Les 6 Batteries MEP (or brossé)</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <div id="v64AllBatsStage" class="bio-mep-stage" style="--mep-u: clamp(4.6px, 0.5vw, 6.2px); gap:10px; margin-top:12px;">
        ${V24_BATTERIES.map(bat => {
          const val = Math.max(1, Math.min(6, Number(levels[bat.key]) || 4));
          return `<mep-battery battery="${bat.key}" level="${val}"></mep-battery>`;
        }).join("")}
      </div>
      <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="bio-pill-btn" style="padding:4px 9px; font-size:8.4px; border-color:#f87171; color:#fca5a5;" onclick="setBioPreset('pompier'); closeModal();">Pompier</button>
          <button type="button" class="bio-pill-btn" style="padding:4px 9px; font-size:8.4px; border-color:#34d399; color:#6ee7b7;" onclick="setBioPreset('architecte'); closeModal();">Architecte</button>
          <button type="button" class="bio-pill-btn" style="padding:4px 9px; font-size:8.4px; border-color:#f4d58d; color:#f4d58d;" onclick="setBioPreset('champion'); closeModal();">Champion 6/6</button>
        </div>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
    const stage = document.getElementById("v64AllBatsStage");
    if (stage) {
      stage.addEventListener("mep-change", function (e) {
        if (e.detail && e.detail.battery) {
          window.v24SetBnBattery(e.detail.battery, e.detail.level);
        }
      });
    }
  };

  window.v62OpenZoomBlock = function (blockKey) {
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    if (blockKey === "flammes") {
      content.style.maxWidth = "820px";
      const sf = V60_FLAMMES_MEP.find(x => x.id === (window.v60SelectedFlame || "sens")) || V60_FLAMMES_MEP[0];
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(251,146,60,0.45); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#fdba74; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">MÉCANISME 1 · VUE DÉTAILLÉE</div>
            <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">Les 9 flammes du MEP</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:16px; margin-top:12px; align-items:center;">
          <div style="display:flex; flex-direction:column; gap:7px;">
            <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:5px;">
              ${V60_FLAMMES_MEP.map(f => `<button type="button" data-flame="${f.id}" class="v60-flame-btn ${f.id===sf.id?'is-on':''}" onclick="v60SelectFlame('${f.id}')" style="padding:5px 6px; border-radius:7px; border:1px solid ${f.color}88; background:rgba(2,6,16,0.88); color:#fff; font-size:8.2px; cursor:pointer;">${f.pillar} · ${f.name}</button>`).join("")}
            </div>
            <div id="v62ZoomFlameReadout" style="padding:10px 12px; border-radius:9px; background:rgba(2,6,16,0.92); border:1px solid ${sf.color};">
              <div style="font-size:10px; font-weight:700; color:${sf.color}; letter-spacing:0.1em; text-transform:uppercase;">${sf.pillar} · ${sf.pillarName} (${sf.axis}) — ${sf.num}. ${sf.name}</div>
              <div style="font-size:12px; color:#f1f5f9; line-height:1.45; margin-top:4px;">${sf.text}</div>
            </div>
            <div style="font-size:10.5px; color:#94a3b8; line-height:1.4;">
              Cliquez sur chacune des 9 flammes ci-dessus pour lire son rôle sur la direction (<strong>M</strong>), l’engagement (<strong>E</strong>) et l’action (<strong>P</strong>).
            </div>
          </div>
        </div>
        <div style="margin-top:12px; display:flex; justify-content:flex-end;">
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
        </div>
      `;
    } else if (blockKey === "indices") {
      content.style.maxWidth = "720px";
      const g = v62ComputeGlobalActivation();
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.45); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">INDICES D'ACTIVATION & FORMATS · TOTAL <span id="v64ModalActVal">${g.sum}/${g.max} (${g.avg.toFixed(1)}/6)</span></div>
            <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">Régler les 5 indices (1 → 6) & choisir un format</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">
          <button type="button" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.6px; border-color:rgba(248,113,113,0.55); color:#fecaca;" onclick="v64ApplyPresetFormat('texte')">Texte seul</button>
          <button type="button" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.6px; border-color:rgba(52,211,153,0.55); color:#a7f3d0;" onclick="v64ApplyPresetFormat('illustre')">Message illustré (Schéma + Métaphore)</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 10px; font-size:8.6px;" onclick="v64ApplyPresetFormat('trophee')">Trophée (activation totale)</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
          ${V60_INDICES.map(ix => {
            const v = Math.max(1, Math.min(6, Number(window.v62IndexValues[ix.key]) || 4));
            return `<div style="padding:8px 10px; border-radius:9px; background:rgba(2,6,16,0.85); border:1px solid rgba(248,113,113,0.28);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <strong style="color:#fecaca; font-size:11.5px;">${ix.name}</strong>
                  <button type="button" onclick="v62OpenIndexInfo('${ix.key}')" style="width:14px; height:14px; border-radius:50%; border:1px solid rgba(244,213,141,0.65); background:rgba(15,23,42,0.9); color:#f4d58d; font-size:8.5px; font-weight:700; line-height:1; cursor:pointer; padding:0;">i</button>
                </span>
                <strong id="v62IdxVal_${ix.key}" style="color:#f4d58d; font-size:11px;">${v}/6</strong>
              </div>
              <input id="v62IdxRng_${ix.key}" type="range" min="1" max="6" value="${v}" oninput="v62SetIndexValue('${ix.key}', this.value)" style="width:100%; height:4px; margin-top:5px; accent-color:#f4d58d; cursor:pointer;" />
            </div>`;
          }).join("")}
        </div>
        <div style="overflow-x:auto; margin-top:12px; border-radius:9px; border:1px solid rgba(248,113,113,0.3);">
          <table style="width:100%; border-collapse:collapse; font-size:10.5px; text-align:center;">
            <thead>
              <tr style="background:rgba(127,29,29,0.32); color:#fecaca; border-bottom:1px solid rgba(248,113,113,0.35);">
                <th style="text-align:left; padding:6px 8px;">Format</th>
                ${V60_INDICES.map(ix => `<th style="padding:6px 4px; line-height:1.15; font-size:9px;">${ix.short1}<br/>${ix.short2}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${V24_FORMATS.map(f => {
                const isOn = window.v23BnFormat === f.name;
                const chk = v => v ? '<span style="color:#6ee7b7; font-weight:700;">✓</span>' : '<span style="color:rgba(148,163,184,0.35);">·</span>';
                return `<tr onclick="v24SetBnFormat('${f.name}', ${f.act}); v62OpenZoomBlock('indices');" style="cursor:pointer; border-bottom:1px solid rgba(255,255,255,0.06); background:${isOn ? 'rgba(244,213,141,0.18)' : 'rgba(2,6,16,0.65)'};">
                  <td style="text-align:left; padding:5px 8px; color:${isOn ? '#fde68a' : '#fff'}; font-weight:${isOn ? '700' : '500'};">${f.name}</td>
                  <td>${chk(f.idx.cadre)}</td>
                  <td>${chk(f.idx.cognitif)}</td>
                  <td>${chk(f.idx.emotionnel)}</td>
                  <td>${chk(f.idx.message)}</td>
                  <td>${chk(f.idx.intention)}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
        <div style="margin-top:12px; display:flex; justify-content:flex-end;">
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
        </div>
      `;
    }
    modal.classList.add("is-open");
  };

  window.v60SelectedFlame = window.v60SelectedFlame || "sens";
  window.v60SelectFlame = function (id) {
    window.v60SelectedFlame = id;
    const f = V60_FLAMMES_MEP.find(x => x.id === id) || V60_FLAMMES_MEP[0];
    const box = document.getElementById("v60FlameReadout");
    const htmlContent = `<div style="font-size:8.6px; font-weight:700; color:${f.color}; letter-spacing:0.1em; text-transform:uppercase;">${f.pillar} · ${f.pillarName} (${f.axis}) — ${f.num}. ${f.name}</div><div style="font-size:9.6px; color:#f1f5f9; line-height:1.38; margin-top:2px;">${f.text}</div>`;
    if (box) { box.style.borderColor = f.color; box.innerHTML = htmlContent; }
    const zbox = document.getElementById("v62ZoomFlameReadout");
    if (zbox) { zbox.style.borderColor = f.color; zbox.innerHTML = htmlContent; }
    document.querySelectorAll(".v60-flame-btn").forEach(el => {
      const on = el.dataset.flame === id;
      el.classList.toggle("is-on", on);
      if (el.tagName && el.tagName.toLowerCase() === "text") {
        el.setAttribute("fill", on ? "#fff7d6" : "#e2f0ff");
        el.setAttribute("font-weight", on ? "700" : "500");
        el.style.filter = on ? "drop-shadow(0 0 6px #fb923c)" : "drop-shadow(0 0 3px rgba(56,189,248,0.65))";
      }
    });
  };

  function v60FlameIconSvg(color, size) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0; filter:drop-shadow(0 0 5px ${color}88);" aria-hidden="true"><path d="M12 2C12 2 7 7.2 7 12.6C7 16.3 9.2 19.6 12 21C14.8 19.6 17 16.3 17 12.6C17 9.8 15.6 7.5 14.3 6C14.2 7.8 13.4 9 12.5 9.5C13.1 6.7 12 2 12 2Z" fill="${color}" fill-opacity="0.92"/><path d="M12 11.2C10.5 13 9.8 14.6 9.8 16.1C9.8 17.8 10.8 19.2 12 19.9C13.2 19.2 14.2 17.8 14.2 16.1C14.2 14.6 13.5 13 12 11.2Z" fill="#fff7d6"/></svg>`;
  }

  window.v59BindBalanceMep = function () {
    const band = document.getElementById("v59BalanceMepBand");
    if (!band || band.dataset.v59Bound) return;
    band.dataset.v59Bound = "1";
    band.addEventListener("mep-change", function (e) {
      if (e.detail && e.detail.battery) {
        window.v24SetBnBattery(e.detail.battery, e.detail.level);
      }
    });
  };

  window.v24SelectAltitude = function (idx) {
    window.v24AltIdx = Math.max(0, Math.min(5, Number(idx)));
    const alt = V24_ALTITUDES[window.v24AltIdx];
    window.v23ResMode = alt.model === "POMPIER" ? "pompier" : alt.model === "ARCHITECTE" ? "architecte" : "champion";
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v24SetBnFormat = function (name, act) {
    window.v23BnFormat = name;
    const fObj = V24_FORMATS.find(x => x.name === name);
    if (fObj && fObj.idx) {
      V60_INDICES.forEach(ix => {
        const v = fObj.idx[ix.key] ? Math.max(4, Math.min(6, Math.round((act / 10) * 6))) : Math.max(1, Math.min(3, Math.round((act / 10) * 2.8)));
        window.v62IndexValues[ix.key] = v;
        const rng = document.getElementById("v62IdxRng_" + ix.key);
        if (rng) rng.value = String(v);
        const vEl = document.getElementById("v62IdxVal_" + ix.key);
        if (vEl) vEl.textContent = v + "/6";
        const bar = document.getElementById("v60IdxBar_" + ix.key);
        if (bar) bar.style.width = Math.round((v / 6) * 100) + "%";
      });
    }
    const g = v62ComputeGlobalActivation();
    window.v23BnActivation = Math.round((g.avg / 6) * 10);
    document.querySelectorAll(".v24-fmt-chip, .v61-fmt-row").forEach(el => {
      const target = el.dataset.fmt || el.textContent.trim();
      el.classList.toggle("is-on", target === name);
    });
    syncBnSvgDom();
  };

  window.v24SetBnActivation = function (val) {
    window.v23BnActivation = Number(val) || 8;
    syncBnSvgDom();
  };

  window.v24SetBnBattery = function (key, val) {
    if (typeof appState !== "undefined" && appState.mepLevels) {
      appState.mepLevels[key] = Math.max(1, Math.min(6, Number(val) || 4));
    }
    syncBnSvgDom();
  };

  window.v154SetBioTab = function (tab) {
    window.v154BioTab = tab;
    if (document.body) {
      document.body.classList.toggle("is-p5-subpage-focus", tab !== "triple");
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); }
  };

  window.v154SetBatteryLevel = function (key, val) {
    if (typeof appState !== "undefined" && appState.mepLevels) {
      appState.mepLevels[key] = Math.max(1, Math.min(6, Number(val) || 4));
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v23SelectResMode = function (mode) {
    window.v23ResMode = mode;
    window.v24AltIdx = mode === "pompier" ? 0 : mode === "architecte" ? 4 : 5;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v23SelectCompTier = function (tier) {
    window.v23CompTier = tier;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v23SelectJourPhase = function (phase) {
    window.v23JourPhase = phase;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.openBalanceNarrativeFullscreen = function () {
    window.v154SetBioTab("balance");
  };

  function buildAltitudeHeroHtml() {
    const sel = V24_ALTITUDES[window.v24AltIdx] || V24_ALTITUDES[5];
    const overlays = V24_ALTITUDES.map((a, i) => {
      const pos = V24_PLAQUE_POS[i];
      const isSel = i === window.v24AltIdx;
      return `
        <button type="button" class="v24-alt-hit ${isSel ? "is-sel" : ""}"
                style="left:${pos.left - 0.6}%; top:${pos.hitTop}%; width:${pos.width + 1.2}%; height:${pos.hitH}%;"
                onclick="v24SelectAltitude(${i})"
                title="Classe ${a.cls} · ${a.attitudeUp} · ${a.resultUp} (${a.model})"
                aria-label="Classe ${a.cls} ${a.attitudeUp}"></button>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--blk v24-cls-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topBlk}%;">
          <span class="v24-cls-big">CLASSE ${a.cls}</span>
        </div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--att ${a.chip1.cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC1}%;">${a.attitudeUp}</div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--res v29-bld-res ${a.chip2.cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC2}%;">
          <strong class="v24-res-val v29-bld-val">${a.chip2.txt}</strong>
        </div>
        <div class="v189-plaque-gng ${a.num <= 3 ? 'v189-plaque-gng--nogo' : 'v189-plaque-gng--go'}"
             style="left:${(pos.left + pos.width / 2).toFixed(2)}%; top:${(pos.topC2 + 4.8).toFixed(2)}%;">
          ${a.num <= 3 ? 'NO-GO' : 'GO'}
        </div>
      `;
    }).join("");

    const accentColor = sel.tier === "red" ? "#fca5a5" : sel.tier === "green" ? "#6ee7b7" : "#f4d58d";
    return `
      <div class="studio-digital-cavity v24-hero-cavity">
        <div class="v24-hero-head">
          <div>
            <div class="v24-kicker">MIROIR DU BÂTIMENT TROPHÉE · JOURNÉE DE CLASSE ${sel.cls} → DÉCISION DE CLASSE ${sel.cls} → BÂTIMENT DE CLASSE ${sel.cls}</div>
            <div class="v24-title">Classes de Décision — De l'effondrement (1) à la triple conquête (6) · C’est la classe de la journée qui crée la classe de la décision</div>
          </div>
          <span class="v24-badge" style="color:${accentColor}; border-color:${accentColor};">
            Classe ${sel.cls} · ${sel.attitude} · ${sel.model}
          </span>
        </div>

        <div class="v24-alt-stage">
          <img src="images/altitude_decideur_teha.webp" alt="Classes de décision du pilote TEHA™" class="v24-alt-img" />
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

        <div class="v24-alt-diag">
          <div>
            <span class="v24-diag-label" style="color:${accentColor};">Classe ${sel.cls} · ${sel.num}. ${sel.attitude}</span>
            <span class="v24-diag-meta">Produite par une <strong style="color:${accentColor};">journée de Classe ${sel.cls}</strong> · ${sel.mirror} · ${sel.bio} · ${sel.story}</span>
            <p class="v24-diag-text">${sel.desc}</p>
          </div>
          <div class="v24-diag-right">
            <div class="v24-diag-outcome" style="color:${accentColor};">${sel.outcome}</div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="font-size:8.6px; padding:5px 11px;" onclick="v154SetBioTab('balance')">
              Piloter ma Balance Narrative →
            </button>
          </div>
        </div>
      </div>
    `;
  }


  function buildJourneeHeroHtml() {
    const sel = V24_ALTITUDES[window.v24AltIdx] || V24_ALTITUDES[5];
    const overlays = V24_ALTITUDES.map((a, i) => {
      const pos = V24_PLAQUE_POS[i];
      const isSel = i === window.v24AltIdx;
      return `
        <button type="button" class="v24-alt-hit ${isSel ? "is-sel" : ""}"
                style="left:${pos.left - 0.6}%; top:${pos.hitTop}%; width:${pos.width + 1.2}%; height:${pos.hitH}%;"
                onclick="v24SelectAltitude(${i})"
                title="Classe ${a.cls} · ${a.attitudeUp} · ${a.journeeUp} (${a.model})"
                aria-label="Classe ${a.cls} ${a.journeeUp}"></button>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--blk v24-cls-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topBlk}%;">
          <span class="v24-cls-big">CLASSE ${a.cls}</span>
        </div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--att ${a.chip1.cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC1}%;">${a.attitudeUp}</div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--res v29-bld-res ${a.chip3.cls} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC2}%;">
          <strong class="v24-res-val v29-bld-val">${a.chip3.txt}</strong>
        </div>
        <div class="v189-plaque-gng ${a.num <= 3 ? 'v189-plaque-gng--nogo' : 'v189-plaque-gng--go'}"
             style="left:${(pos.left + pos.width / 2).toFixed(2)}%; top:${(pos.topC2 + 4.8).toFixed(2)}%;">
          ${a.num <= 3 ? 'NO-GO' : 'GO'}
        </div>
      `;
    }).join("");

    const accentColor = sel.tier === "red" ? "#fca5a5" : sel.tier === "green" ? "#6ee7b7" : "#f4d58d";
    return `
      <div class="studio-digital-cavity v24-hero-cavity" style="margin-bottom:4px;">
        <div class="v24-hero-head">
          <div>
            <div class="v24-kicker">CLASSES DE JOURNÉES · DE LA JOURNÉE CRASH (F) À LA JOURNÉE ÉTOILÉE (A)</div>
            <div class="v24-title">${sel.phrase}</div>
          </div>
          <span class="v24-badge" style="color:${accentColor}; border-color:${accentColor};">
            Classe ${sel.cls} · ${sel.journeeUp}
          </span>
        </div>

        <div class="v24-alt-stage">
          <img src="images/altitude_decideur_teha.webp" alt="Classes de journées du pilote TEHA™" class="v24-alt-img" />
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

        <div class="v24-alt-diag">
          <div>
            <span class="v24-diag-label" style="color:${accentColor};">Classe ${sel.cls} · ${sel.journeeUp}</span>
            <span class="v24-diag-meta">→ ${sel.decisionUp} → ${sel.batimentUp}</span>
            <p class="v24-diag-text">« ${sel.phrase} »</p>
          </div>
          <div class="v24-diag-right">
            <div class="v24-diag-outcome" style="color:${accentColor};">${sel.bio} · ${sel.model}</div>
          </div>
        </div>
      </div>
    `;
  }

  function v61BuildFlameTriangleHtml(pillarCode, pillarName, axisLabel, color, bgRgba, flames, isZoom) {
    const fLeft = flames[0], fRight = flames[1], fBase = flames[2];
    const uid = pillarCode + (isZoom ? "_z" : "_s");
    const selId = window.v60SelectedFlame || "sens";
    const h = isZoom ? 198 : 138;
    const textFill = (f) => (f.id === selId ? "#fff7d6" : "#e2f0ff");
    const textWeight = (f) => (f.id === selId ? "700" : "500");
    const textFilter = (f) => (f.id === selId ? `filter:drop-shadow(0 0 6px #fb923c);` : `filter:drop-shadow(0 0 3px rgba(56,189,248,0.65));`);
    const fontSize = isZoom ? "10.6" : "9.8";

    return `
      <div style="width:100%; height:${h}px; margin:0 auto;">
        <svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMid meet" style="width:100%; height:100%; display:block; overflow:visible;" aria-label="Triangle ${pillarName}">
          <defs>
            <filter id="v63GlowOrange_${uid}" x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="3.4" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="v63GlowBlue_${uid}" x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="2.2" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <linearGradient id="v63TriFill_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f2544" stop-opacity="0.92"/>
              <stop offset="55%" stop-color="#050b18" stop-opacity="0.96"/>
              <stop offset="100%" stop-color="${bgRgba}" stop-opacity="0.92"/>
            </linearGradient>
            <linearGradient id="v63EdgeGrad_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="32%" stop-color="#fb923c"/>
              <stop offset="68%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#f97316"/>
            </linearGradient>
            <linearGradient id="v63FlameOrange_${uid}" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#ea580c" stop-opacity="0.88"/>
              <stop offset="52%" stop-color="#fb923c" stop-opacity="0.62"/>
              <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="v63FlameBlue_${uid}" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#0284c7" stop-opacity="0.85"/>
              <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0"/>
            </linearGradient>
            <!-- Chemins de texte parallèles et collés aux 3 côtés exacts du triangle (130,22) (46,128) (214,128) -->
            <path id="v63PathLeft_${uid}" d="M 34,121 L 120,13" />
            <path id="v63PathRight_${uid}" d="M 140,13 L 226,121" />
            <path id="v63PathBase_${uid}" d="M 46,143 L 214,143" />
          </defs>

          <!-- Flammes organiques bleues et oranges autour des arêtes du triangle -->
          <g style="pointer-events:none;">
            <path d="M130,20 C123,9 126,1 130,0 C134,1 137,9 130,20 Z" fill="url(#v63FlameOrange_${uid})" opacity="0.95"/>
            <path d="M126,24 C118,15 119,8 124,5 C127,9 129,16 126,24 Z" fill="url(#v63FlameBlue_${uid})" opacity="0.85"/>
            <path d="M134,24 C142,15 141,8 136,5 C133,9 131,16 134,24 Z" fill="url(#v63FlameBlue_${uid})" opacity="0.85"/>
            <!-- Volutes latérales gauches -->
            <path d="M88,75 C79,64 78,52 84,46 C86,55 92,65 88,75 Z" fill="url(#v63FlameOrange_${uid})" opacity="0.72"/>
            <path d="M68,100 C59,90 59,78 65,73 C66,82 72,91 68,100 Z" fill="url(#v63FlameBlue_${uid})" opacity="0.70"/>
            <!-- Volutes latérales droites -->
            <path d="M172,75 C181,64 182,52 176,46 C174,55 168,65 172,75 Z" fill="url(#v63FlameOrange_${uid})" opacity="0.72"/>
            <path d="M192,100 C201,90 201,78 195,73 C194,82 188,91 192,100 Z" fill="url(#v63FlameBlue_${uid})" opacity="0.70"/>
          </g>

          <!-- Halo externe orange + contour principal incandescent + liseré interne bleu électrique -->
          <polygon points="130,22 46,128 214,128" fill="none" stroke="#f97316" stroke-width="5.5" stroke-linejoin="round" opacity="0.30" filter="url(#v63GlowOrange_${uid})"/>
          <polygon points="130,22 46,128 214,128" fill="url(#v63TriFill_${uid})" stroke="url(#v63EdgeGrad_${uid})" stroke-width="2.1" stroke-linejoin="round"/>
          <polygon points="130,30 56,123 204,123" fill="none" stroke="#38bdf8" stroke-width="0.95" stroke-linejoin="round" opacity="0.82" filter="url(#v63GlowBlue_${uid})"/>

          <!-- Titre central sobre -->
          <text x="130" y="79" text-anchor="middle" fill="${color}" font-family="Inter,sans-serif" font-size="22" font-weight="700" letter-spacing="1.4" style="filter:drop-shadow(0 0 8px ${color}88);">${pillarCode}</text>
          <text x="130" y="96" text-anchor="middle" fill="#f8fafc" font-family="Inter,sans-serif" font-size="9.5" font-weight="600" letter-spacing="1.8">${pillarName}</text>
          <text x="130" y="111" text-anchor="middle" fill="#bae6fd" font-family="Inter,sans-serif" font-size="8" font-style="italic">${axisLabel}</text>

          <!-- 3 textes de flammes écrits DIRECTEMENT le long des 3 côtés (sans cadre ni fond) -->
          <text data-flame="${fLeft.id}" class="v60-flame-btn ${fLeft.id===selId?'is-on':''}" onclick="v60SelectFlame('${fLeft.id}')" font-family="Inter,sans-serif" font-size="${fontSize}" font-weight="${textWeight(fLeft)}" fill="${textFill(fLeft)}" letter-spacing="0.4" style="cursor:pointer; ${textFilter(fLeft)}">
            <textPath href="#v63PathLeft_${uid}" startOffset="50%" text-anchor="middle">🔥 ${fLeft.num}. ${fLeft.name}</textPath>
          </text>
          <text data-flame="${fRight.id}" class="v60-flame-btn ${fRight.id===selId?'is-on':''}" onclick="v60SelectFlame('${fRight.id}')" font-family="Inter,sans-serif" font-size="${fontSize}" font-weight="${textWeight(fRight)}" fill="${textFill(fRight)}" letter-spacing="0.4" style="cursor:pointer; ${textFilter(fRight)}">
            <textPath href="#v63PathRight_${uid}" startOffset="50%" text-anchor="middle">🔥 ${fRight.num}. ${fRight.name}</textPath>
          </text>
          <text data-flame="${fBase.id}" class="v60-flame-btn ${fBase.id===selId?'is-on':''}" onclick="v60SelectFlame('${fBase.id}')" font-family="Inter,sans-serif" font-size="${fontSize}" font-weight="${textWeight(fBase)}" fill="${textFill(fBase)}" letter-spacing="0.4" style="cursor:pointer; ${textFilter(fBase)}">
            <textPath href="#v63PathBase_${uid}" startOffset="50%" text-anchor="middle">🔥 ${fBase.num}. ${fBase.name}</textPath>
          </text>
        </svg>
      </div>
    `;
  }


  // ===== V92 · CONSOLE DE COMMANDE BIOCHIMIQUE — 8 INTERRUPTEURS BRANCHÉS SUR LA BALANCE NARRATIVE =====
  //         (Modélisation · Récit · Expérience · Trophée · Classement · Automatisation · Pilotage · Identification)
  //         + Échelle d'activation 1 → 6 (1 Blocage · 2 Friction · 3 Surcharge · 4 Équilibre · 5 Fluide · 6 Boost)
  //         + 6 Indices MEP (2 Mental · 2 Émotion · 2 Physiologie)
  //         + 6 Mini-batteries vertes uniformes quand elles sont chargées (Tout brancher 8/8 = tout au vert)
  window.v89SwitchesCatalog = [
    {
      id: "modelisation",
      num: "01",
      name: "MODÉLISATION",
      short: "Flou → €/an & €/jour",
      effect: "Garantit la fidélité du message : rend le complexe lisible en un regard, sans jargon ni angle mort.",
      color: "#38bdf8",
      mep: { cog: 1, msg: 1, emo: 0, int: 1, nrg: 0, end: 0 },
      bats: ["sens", "lucidite"]
    },
    {
      id: "recit",
      num: "02",
      name: "RÉCIT",
      short: "Travaux subis → Trajectoire",
      effect: "Garantit la fidélité du message et de l’intention : fait basculer vers BUILDSTORY / CONQUESTSTORY.",
      color: "#a78bfa",
      mep: { cog: 0, msg: 1, emo: 1, int: 1, nrg: 0, end: 1 },
      bats: ["sens", "serenite"]
    },
    {
      id: "experience",
      num: "03",
      name: "EXPÉRIENCE",
      short: "PDF seul → Rituels concrets",
      effect: "Pilot & Food, Coffee & Lounge 30 min : ancrage et cohésion.",
      color: "#34d399",
      mep: { cog: 0, msg: 1, emo: 1, int: 0, nrg: 1, end: 1 },
      bats: ["cohesion", "vitalite"]
    },
    {
      id: "trophee",
      num: "04",
      name: "Trophée",
      short: "Obligation → Cible désirable",
      effect: "Bâtiment Trophée Classe A : allume la dopamine et le cap.",
      color: "#f4d58d",
      mep: { cog: 1, msg: 0, emo: 1, int: 1, nrg: 1, end: 0 },
      bats: ["vision", "sens"]
    },
    {
      id: "classement",
      num: "05",
      name: "CLASSEMENT",
      short: "Progrès flou → Paliers visibles",
      effect: "VICAM, Zones 1→6 & C1→C6 : verrouille la confiance (Zone A).",
      color: "#a3e635",
      mep: { cog: 0, msg: 1, emo: 0, int: 1, nrg: 1, end: 1 },
      bats: ["vision", "cohesion"]
    },
    {
      id: "automatisation",
      num: "06",
      name: "AUTOMATISATION · RÉPÉTITION & RITUELS",
      short: "Effort manuel → Rituels & Modèles automatiques",
      effect: "Double effet sportif : réduit la charge mentale & la peur de l’inconnu, et configure vos modèles de fonctionnement à la bonne altitude.",
      color: "#2dd4bf",
      mep: { cog: 1, msg: 0, emo: 1, int: 0, nrg: 1, end: 1 },
      bats: ["lucidite", "serenite", "vitalite"]
    },
    {
      id: "pilotage",
      num: "07",
      name: "PILOTAGE",
      short: "Écarts subis → Arbitrage humain",
      effect: "Garantit la fidélité de l’intention par un cadre transparent ; lire les écarts et trancher GO / NO-GO.",
      color: "#fbbf24",
      mep: { cog: 1, msg: 1, emo: 0, int: 1, nrg: 0, end: 1 },
      bats: ["vision", "lucidite", "serenite"]
    },
    {
      id: "identification",
      num: "08",
      name: "IDENTIFICATION",
      short: "Théorie froide → Incarnation",
      effect: "Garantit la fidélité du message et de l’intention : aligne le défi sur l’identité réelle du décideur.",
      color: "#fb7185",
      mep: { cog: 1, msg: 0, emo: 1, int: 0, nrg: 1, end: 0 },
      bats: ["sens", "cohesion", "vitalite"]
    }
  ];

  window.v92ScaleLabels = {
    1: { name: "Blocage",   color: "#ef4444" },
    2: { name: "Friction",  color: "#f87171" },
    3: { name: "Surcharge", color: "#fb923c" },
    4: { name: "Équilibre", color: "#10b981" },
    5: { name: "Fluide",    color: "#34d399" },
    6: { name: "Boost",     color: "#a3e635" }
  };

  window.v94OpenSubscriberLockModal = function (type, targetId) {
    const isAdmin = typeof appState !== "undefined" && appState.isAdminMode && document.body.classList.contains("is-teha-admin");
    if (isAdmin && type === "flammes" && typeof window.v154SetBioTab === "function") {
      window.v154SetBioTab("flammes");
      return;
    }
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;

    let kicker = "ACCÈS RÉSERVÉ AUX ABONNÉS TEHA™";
    let title = "Contenu verrouillé";
    let body = "Cette analyse détaillée est réservée aux abonnés du Panneau 5 (Piloter ses décisions).";

    if (type === "flammes") {
      kicker = "MÉCANISME 1 · RÉSERVÉ AUX ABONNÉS";
      title = "Détail des 9 Flammes du MEP";
      body = "Accédez au diagnostic complet des 9 flammes (Mental : Sens, Vision, Cap · Émotion : Désir, Sécurité, Confiance · Physiologie : Énergie, Puissance, Endurance) et à l’encodage de vos pertes réelles / conversions VICAM.";
    } else if (type === "switch") {
      const sw = (window.v89SwitchesCatalog || []).find(x => x.id === targetId);
      if (sw) {
        kicker = "INTERRUPTEUR BIOCHIMIQUE " + sw.num + " · RÉSERVÉ AUX ABONNÉS";
        title = sw.name;
        body = "<strong>" + sw.short + "</strong> — " + sw.effect + "<br/><br/>Le guide complet, la méthode d’activation pas-à-pas et l’impact détaillé sur vos 6 batteries et vos 6 indices MEP sont disponibles dans l’espace abonné.";
      }
    } else if (type === "echelle") {
      const EC_MAP = {
        cog: { t: "M · Charge cognitive (allégée)", b: "Mesure la légèreté mentale face à un défi. De <strong>1 (Blocage)</strong> à <strong>6 (Boost)</strong> : plus la charge cognitive est allégée grâce à la modélisation, l’automatisation et le récit, plus vous voyez clair sans fatigue." },
        msg: { t: "M · Fidélité du message", b: "Garantit que l’information stratégique reste intacte du terrain jusqu’à votre décision, sans déformation liée au jargon technique des 28 acteurs." },
        emo: { t: "E · Charge émotionnelle (allégée)", b: "Évalue le niveau de pression et de stress perçus. Stabilisée par les 8 interrupteurs biochimiques, elle permet de sortir de la réaction de survie (CORTISOL++™)." },
        int: { t: "E · Fidélité de l’intention", b: "Assure l’alignement constant entre vos décisions quotidiennes et votre destination finale : le Bâtiment Trophée en Classe A." },
        nrg: { t: "P · Énergie disponible", b: "Reflète l’énergie corporelle libérée quand le cerveau cesse de brûler ses réserves dans le stress et le contrôle manuel répétitif." },
        end: { t: "P · Endurance / Passage à l’action", b: "Mesure votre capacité à passer à l’action avec puissance et à tenir le cap sur toute la durée de la saison patrimoniale sans épuisement." }
      };
      const item = EC_MAP[targetId] || EC_MAP.cog;
      kicker = "ÉCHELLE D’ACTIVATION MEP (1 → 6) · RÉSERVÉ AUX ABONNÉS";
      title = item.t;
      body = item.b + "<br/><br/>Le protocole complet pour faire passer cet indice de <strong>1 (Blocage)</strong> à <strong>6 (Boost)</strong> est réservé aux abonnés du Panneau 5.";
    }

    content.className = "modal-card";
    content.style.cssText = "max-width:520px;";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.42); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700; display:inline-flex; align-items:center; gap:6px;">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span>${kicker}</span>
          </div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:19px; color:#ffffff; margin-top:4px; font-weight:400; letter-spacing:0.06em; text-transform:uppercase;">${title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.6; margin:4px 0 8px;">${body}</p>
      <div style="padding:10px 12px; border-radius:9px; background:rgba(120,83,16,0.2); border:1px solid rgba(244,213,141,0.42); font-size:11px; color:#fef3c7; line-height:1.45;">
        Activez le <strong>Panneau 5 · Piloter ses décisions</strong> pour déverrouiller tous les interrupteurs biochimiques.
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
        <button type="button" class="cockpit-lux-btn" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">Fermer</button>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="font-weight:700;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal(); if(typeof v121AddPanelAction==='function'){v121AddPanelAction('biopat');}">Débloquer (Panneau 5) →</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v89LoadSwitches = function () {
    try {
      const raw = localStorage.getItem("teha_v92_bio_switches");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return {
      modelisation: false,
      recit: false,
      experience: false,
      trophee: false,
      classement: false,
      automatisation: false,
      pilotage: false,
      identification: false
    };
  };
  window.v89BioSwitches = window.v89BioSwitches || window.v89LoadSwitches();


  // ===== V3.1 · 3 ÉCHELLES INTERACTIVES A1 → A6 (REMPLACEMENT DES 9 FLAMMES) =====
  window.v152Charges = window.v152Charges || (function () {
    try {
      const raw = localStorage.getItem("teha_v152_charges_a1_a6");
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { M: 3, E: 3, P: 3 };
  })();

  window.v152ChargeLabels = {
    M: {
      1: "Saturation",
      2: "Charge lourde",
      3: "Dispersion",
      4: "Sens",
      5: "Cap clair",
      6: "Vision"
    },
    E: {
      1: "Insécurité",
      2: "Méfiance",
      3: "Doute & impatience",
      4: "Sécurité",
      5: "Désir",
      6: "Confiance"
    },
    P: {
      1: "Épuisement",
      2: "Fatigue installée",
      3: "Sur-régime nerveux",
      4: "Stabilisation",
      5: "Vitalité active",
      6: "Récup. maîtrisée"
    }
  };

  window.v152SetCharge = function (pillar, val) {
    const num = Math.max(1, Math.min(6, Math.round(Number(val) || 3)));
    window.v152Charges[pillar] = num;
    try {
      localStorage.setItem("teha_v152_charges_a1_a6", JSON.stringify(window.v152Charges));
    } catch (e) {}
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v152SyncChargesFromSwitches = function () {
    const sw = window.v89BioSwitches || {};
    const onCount = window.v89SwitchesCatalog.filter(s => Boolean(sw[s.id])).length;
    const base = onCount === 0 ? 1 : (onCount === 8 ? 6 : Math.max(1, Math.min(6, Math.round(1 + (onCount / 8) * 5))));
    const mBonus = (sw.modelisation ? 1 : 0) + (sw.recit ? 1 : 0) + (sw.automatisation ? 1 : 0);
    const eBonus = (sw.recit ? 1 : 0) + (sw.pilotage ? 1 : 0) + (sw.identification ? 1 : 0);
    const pBonus = (sw.experience ? 1 : 0) + (sw.automatisation ? 1 : 0);
    window.v152Charges = {
      M: onCount === 0 ? 1 : (onCount === 8 ? 6 : Math.max(1, Math.min(6, Math.round((base + Math.min(2, mBonus)) / 1.25)))),
      E: onCount === 0 ? 1 : (onCount === 8 ? 6 : Math.max(1, Math.min(6, Math.round((base + Math.min(2, eBonus)) / 1.25)))),
      P: onCount === 0 ? 1 : (onCount === 8 ? 6 : Math.max(1, Math.min(6, Math.round((base + Math.min(2, pBonus)) / 1.25))))
    };
    try {
      localStorage.setItem("teha_v152_charges_a1_a6", JSON.stringify(window.v152Charges));
    } catch (e) {}
  };


  // ===== V155 · SOCLE BATTERIES (AVANT) + EFFET AMORTISSEUR + IMPACT DÉFI (APRÈS) → RÉCIT FONDATEUR =====
  window.v155BatView = window.v155BatView || "apres"; // 'avant' | 'apres'

  window.v155SetBatView = function (mode) {
    window.v155BatView = (mode === "avant") ? "avant" : "apres";
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v155AdjustBaseBat = function (batKey, step) {
    if (typeof appState === "undefined" || !appState.mepLevels) return;
    const cur = Math.max(1, Math.min(6, Number(appState.mepLevels[batKey]) || 4));
    appState.mepLevels[batKey] = Math.max(1, Math.min(6, cur + Number(step)));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v155ApplyBasePreset = function (preset) {
    if (typeof appState === "undefined" || !appState.mepLevels) return;
    const map = {
      pompier:    { sens: 2, vision: 2, serenite: 1, lucidite: 2, cohesion: 2, vitalite: 2 },
      architecte: { sens: 5, vision: 4, serenite: 4, lucidite: 5, cohesion: 4, vitalite: 4 },
      champion:   { sens: 6, vision: 6, serenite: 6, lucidite: 6, cohesion: 6, vitalite: 6 }
    };
    if (map[preset]) {
      appState.mepLevels = { ...map[preset] };
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v155DeltaForScale = function (scaleVal, baseLvl) {
    const a = Math.max(1, Math.min(6, Number(scaleVal) || 3));
    const b = Math.max(1, Math.min(6, Number(baseLvl) || 4));
    // Effet amortisseur : un socle déjà chargé (5-6/6) encaisse mieux les défis bas
    if (a === 1) return b >= 6 ? -1 : -2;
    if (a === 2) return b <= 2 ? 0 : -1;
    if (a === 3) return b >= 5 ? 0 : -1;
    if (a === 4) return b < 4 ? (4 - b) : 0; // sortie de zone rouge
    if (a === 5) return 1;
    return 2; // A6
  };

  window.v155ComputeBatteriesImpact = function () {
    const base = getLevels();
    const ch = window.v152Charges || { M: 3, E: 3, P: 3 };
    const mVal = Number(ch.M) || 3;
    const eVal = Number(ch.E) || 3;
    const pVal = Number(ch.P) || 3;

    // Correspondance directe Pilier du défi -> Batteries MEP
    const mapping = {
      sens:     mVal,
      vision:   mVal,
      lucidite: pVal === 1 ? Math.min(mVal, 2) : mVal, // Épuisement physiologique tire aussi la lucidité
      serenite: eVal,
      cohesion: eVal, // Doute / confiance impactent la relation
      vitalite: pVal
    };

    const before = {};
    const after = {};
    const deltas = {};
    let sumBefore = 0;
    let sumAfter = 0;

    V24_BATTERIES.forEach(bat => {
      const bLvl = Math.max(1, Math.min(6, Number(base[bat.key]) || 4));
      const d = window.v155DeltaForScale(mapping[bat.key], bLvl);
      const aLvl = Math.max(1, Math.min(6, bLvl + d));
      before[bat.key] = bLvl;
      after[bat.key] = aLvl;
      deltas[bat.key] = aLvl - bLvl;
      sumBefore += bLvl;
      sumAfter += aLvl;
    });

    const avgBefore = sumBefore / 6;
    const avgAfter = sumAfter / 6;
    return { before, after, deltas, avgBefore, avgAfter };
  };

  window.v155StoryFromAvg = function (avg) {
    if (avg < 3.5) {
      return {
        id: "danger",
        name: "DANGERSTORY",
        bio: "CORTISOL++™",
        color: "#ef4444",
        pillCls: "is-red",
        desc: "Le défi domine vos ressources. La tension interne monte et déclenche la biochimie de la survie.",
        bioDesc: "Détermine une biochimie CORTISOL++™ (alerte, frein cognitif, perte de vision globale)."
      };
    }
    if (avg < 5.0) {
      return {
        id: "build",
        name: "BUILDSTORY",
        bio: "TRANSITION · T",
        color: "#fbbf24",
        pillCls: "is-gold",
        desc: "Équilibre en construction : le défi est partiellement absorbé et la reprise de contrôle est engagée.",
        bioDesc: "Détermine une biochimie en TRANSITION · T (stabilisation progressive vers la clarté)."
      };
    }
    return {
      id: "conquest",
      name: "CONQUESTSTORY",
      bio: "GEDOSANA™",
      color: "#a3e635",
      pillCls: "is-green",
      desc: "Vos ressources dominent le défi. Clarté, sérénité et élan ouvrent la voie à des décisions à faibles pertes.",
      bioDesc: "Détermine une biochimie GEDOSANA™ (disponibilité mentale, calme et endurance)."
    };
  };

  window.v89ToggleSwitch = function (id) {
    if (!window.v89BioSwitches || typeof window.v89BioSwitches !== "object") {
      window.v89BioSwitches = window.v89LoadSwitches();
    }
    window.v89BioSwitches[id] = !window.v89BioSwitches[id];
    try {
      localStorage.setItem("teha_v92_bio_switches", JSON.stringify(window.v89BioSwitches));
    } catch (e) {}
    if (typeof window.v152SyncChargesFromSwitches === "function") window.v152SyncChargesFromSwitches();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v89SetAllSwitches = function (onFlag) {
    const val = Boolean(onFlag);
    window.v89BioSwitches = {
      modelisation: val,
      recit: val,
      experience: val,
      trophee: val,
      classement: val,
      automatisation: val,
      pilotage: val,
      identification: val
    };
    try {
      localStorage.setItem("teha_v92_bio_switches", JSON.stringify(window.v89BioSwitches));
    } catch (e) {}
    if (typeof window.v152SyncChargesFromSwitches === "function") window.v152SyncChargesFromSwitches();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "balance") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v89GetSwitchStats = function () {
    const sw = window.v89BioSwitches || {};
    const onSwitches = window.v89SwitchesCatalog.filter(s => Boolean(sw[s.id]));
    const onCount = onSwitches.length;

    // Progressive charge level (1..6) for each of the 6 batteries based on plugged switches (0..8)
    const batLevels = { sens: 1, vision: 1, serenite: 1, lucidite: 1, cohesion: 1, vitalite: 1 };
    const bonusBase = onCount === 0 ? 0 : (onCount === 8 ? 5 : Math.floor((onCount / 8) * 4));
    Object.keys(batLevels).forEach(k => { batLevels[k] = 1 + bonusBase; });
    onSwitches.forEach(s => {
      (s.bats || []).forEach(bk => {
        if (batLevels[bk] !== undefined) batLevels[bk] = Math.min(6, batLevels[bk] + 1);
      });
    });
    if (onCount === 8) {
      Object.keys(batLevels).forEach(k => { batLevels[k] = 6; });
    }
    if (onCount === 0) {
      Object.keys(batLevels).forEach(k => { batLevels[k] = 1; });
    }

    // Flame states (9 flames: 3 M, 3 E, 3 P)
    const flameLitMap = {
      sens:      Boolean(sw.modelisation || sw.trophee || sw.identification),
      vision:    Boolean(sw.trophee || sw.classement || sw.pilotage),
      cap:       Boolean(sw.pilotage || (sw.modelisation && sw.trophee)),
      desir:     Boolean(sw.trophee || sw.recit || sw.identification),
      securite:  Boolean(sw.recit || sw.automatisation),
      confiance: Boolean(sw.classement || sw.experience || sw.pilotage),
      energie:   Boolean(sw.experience || sw.automatisation),
      puissance: Boolean(sw.automatisation && (sw.modelisation || sw.pilotage)),
      endurance: Boolean(onCount >= 6 || (sw.automatisation && sw.identification))
    };
    if (onCount === 8) {
      Object.keys(flameLitMap).forEach(k => { flameLitMap[k] = true; });
    } else if (onCount === 0) {
      Object.keys(flameLitMap).forEach(k => { flameLitMap[k] = false; });
    }
    const litFlamesCount = Object.values(flameLitMap).filter(Boolean).length;

    // 6 MEP Activation indices on the 1..6 scale (1 = Blocage .. 6 = Boost)
    const mepScores = { cog: 1, msg: 1, emo: 1, int: 1, nrg: 1, end: 1 };
    onSwitches.forEach(s => {
      Object.keys(mepScores).forEach(k => {
        if (s.mep && s.mep[k]) mepScores[k] = Math.min(6, mepScores[k] + s.mep[k]);
      });
    });
    if (onCount === 8) {
      Object.keys(mepScores).forEach(k => { mepScores[k] = 6; });
    } else if (onCount === 0) {
      Object.keys(mepScores).forEach(k => { mepScores[k] = 1; });
    }

    if (onCount <= 2) {
      return {
        onCount, batLevels, flameLitMap, litFlamesCount, mepScores,
        angle: -15 + onCount * 3,
        bioLabel: "CORTISOL++™",
        bioColor: "#ef4444",
        bioSub: "Défi qui DÉCHARGE les batteries",
        storyLabel: "DANGERSTORY · Pompier",
        storyColor: "#fca5a5",
        impactLabel: "Pertes primaires ACTIVES",
        impactSub: "Industrialisent les pertes secondaires (finances, matériel, temps, relations)",
        impactColor: "#f87171",
        badgeCls: "is-red",
        badgeTxt: "DANGERSTORY · Le poids du défi domine (" + onCount + "/8 interrupteurs)"
      };
    }
    if (onCount <= 5) {
      return {
        onCount, batLevels, flameLitMap, litFlamesCount, mepScores,
        angle: -4 + (onCount - 3) * 4,
        bioLabel: "TRANSITION · T",
        bioColor: "#fbbf24",
        bioSub: "Équilibre en progression · Continuez à brancher",
        storyLabel: "BUILDSTORY · Architecte",
        storyColor: "#6ee7b7",
        impactLabel: "Pertes primaires FREINÉES",
        impactSub: "La charge cognitive s’allège : décisions plus posées",
        impactColor: "#fde68a",
        badgeCls: "is-gold",
        badgeTxt: "BUILDSTORY · Transition active (" + onCount + "/8 interrupteurs)"
      };
    }
    return {
      onCount, batLevels, flameLitMap, litFlamesCount, mepScores,
      angle: onCount === 6 ? 9 : (onCount === 7 ? 12 : 15),
      bioLabel: "GEDOSANA™",
      bioColor: "#a3e635",
      bioSub: onCount === 8 ? "Plein Boost · Toutes les batteries chargées au vert" : "Défi qui RECHARGE les batteries",
      storyLabel: "CONQUESTSTORY · Champion",
      storyColor: "#f4d58d",
      impactLabel: "Pertes primaires COUPÉES (Zone A)",
      impactSub: "Décisions à faibles pertes → Bâtiment à faibles pertes",
      impactColor: "#a3e635",
      badgeCls: "is-green",
      badgeTxt: "CONQUESTSTORY · Zone A verrouillée (" + onCount + "/8 interrupteurs)"
    };
  };

  function v90BuildFlameSvg(lit, color, label) {
    const outerFill = lit ? color : "#1e293b";
    const innerFill = lit ? "#fff9db" : "#334155";
    const glowStyle = lit ? `filter:drop-shadow(0 0 8px ${color}) drop-shadow(0 0 14px ${color}88);` : "opacity:0.42;";
    return `
      <div style="display:flex; flex-direction:column; align-items:center; gap:3px; padding:5px 2px; border-radius:8px; background:${lit ? 'rgba(255,255,255,0.04)' : 'rgba(2,6,16,0.65)'}; border:1px solid ${lit ? color + '66' : 'rgba(148,163,184,0.14)'}; transition:all 0.35s ease;">
        <svg width="24" height="28" viewBox="0 0 24 28" fill="none" style="${glowStyle} transition:all 0.35s ease;" aria-hidden="true">
          <path d="M12 1.5C12 1.5 5 8.5 5 16C5 20.8 8.1 25 12 26.5C15.9 25 19 20.8 19 16C19 12 17 8.8 15.2 6.8C15 9.2 14 10.6 12.8 11.4C13.6 7.8 12 1.5 12 1.5Z" fill="${outerFill}"/>
          <path d="M12 12.5C9.8 15 9 17.3 9 19.3C9 21.6 10.4 23.6 12 24.5C13.6 23.6 15 21.6 15 19.3C15 17.3 14.2 15 12 12.5Z" fill="${innerFill}"/>
        </svg>
        <span style="font-size:8px; font-weight:${lit ? '700' : '400'}; color:${lit ? '#f8fafc' : '#64748b'}; letter-spacing:0.03em; text-align:center; line-height:1.1;">${label}</span>
      </div>
    `;
  }

  function v90BuildMiniBatteryHtml(name, lvl, opts) {
    const o = opts || {};
    const v = Math.max(1, Math.min(6, Number(lvl) || 1));
    const isCharged = v >= 4;
    const isFull = v === 6;
    const fillHex = isFull ? "#22c55e" : (v === 5 ? "#10b981" : (v === 4 ? "#059669" : (v === 3 ? "#f59e0b" : "#ef4444")));
    const glowHex = isCharged ? "#34d399" : fillHex;
    const borderColor = isFull ? "#4ade80" : (isCharged ? "rgba(52,211,153,0.72)" : "rgba(248,113,113,0.58)");
    const segs = [6, 5, 4, 3, 2, 1].map(n => {
      const on = n <= v;
      return `<div style="height:8.5px; border-radius:2px; transition:all 0.3s ease; background:${on ? fillHex : 'rgba(30,41,59,0.55)'}; box-shadow:${on ? '0 0 7px ' + glowHex + 'cc' : 'none'};"></div>`;
    }).join("");

    let badgeHtml = "";
    if (typeof o.delta === "number") {
      const d = o.delta;
      const dTxt = d > 0 ? ("+" + d) : String(d);
      const dCol = d > 0 ? "#a3e635" : (d < 0 ? "#f87171" : "#94a3b8");
      const dBg  = d > 0 ? "rgba(77,124,15,0.32)" : (d < 0 ? "rgba(127,29,29,0.42)" : "rgba(30,41,59,0.65)");
      badgeHtml = `<span class="elec-num" style="position:absolute; top:4px; right:4px; font-size:7.6px; font-weight:700; padding:1px 4px; border-radius:4px; color:${dCol}; background:${dBg}; border:1px solid ${dCol}88;">${dTxt}</span>`;
    }

    const controlsHtml = (o.editable && o.batKey) ? `
      <div style="display:flex; gap:4px; width:100%; justify-content:center; margin-top:1px;">
        <button type="button" onclick="v155AdjustBaseBat('${o.batKey}', -1)" style="width:18px; height:16px; border-radius:4px; border:1px solid rgba(248,113,113,0.55); background:#170a0d; color:#fca5a5; font-size:10px; line-height:1; cursor:pointer;">−</button>
        <button type="button" onclick="v155AdjustBaseBat('${o.batKey}', 1)" style="width:18px; height:16px; border-radius:4px; border:1px solid rgba(52,211,153,0.55); background:#061a14; color:#6ee7b7; font-size:10px; line-height:1; cursor:pointer;">+</button>
      </div>
    ` : "";

    return `
      <div style="position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; padding:8px 5px 7px; border-radius:9px; background:rgba(2,6,16,0.88); border:1px solid ${borderColor}; box-shadow:${isFull ? '0 0 16px rgba(34,197,94,0.34)' : 'none'}; transition:all 0.3s ease;">
        ${badgeHtml}
        <div style="width:16px; height:4px; border-radius:2px 2px 0 0; background:${borderColor}; margin-bottom:-2px;"></div>
        <div style="width:32px; padding:3px; border-radius:5px; border:1.5px solid ${borderColor}; background:#010308; display:flex; flex-direction:column; gap:2.5px;">
          ${segs}
        </div>
        <div style="font-size:8.6px; font-weight:700; color:${isFull ? '#86efac' : '#e2e8f0'}; letter-spacing:0.04em; text-align:center;">${name}</div>
        <div class="elec-num" style="font-size:8.4px; font-weight:700; color:${fillHex};">${v}/6${isFull ? ' ✓' : ''}</div>
        ${controlsHtml}
      </div>
    `;
  }

  function buildBalanceSectionHtml() {
    const t = window.v65LedgerTotals();
    const swStats = window.v89GetSwitchStats();
    const swState = window.v89BioSwitches || {};
    const b = computeBalance();

    const v155Impact = window.v155ComputeBatteriesImpact();
    const storyBefore = window.v155StoryFromAvg(v155Impact.avgBefore);
    const storyAfter  = window.v155StoryFromAvg(v155Impact.avgAfter);
    const batViewMode = window.v155BatView === "avant" ? "avant" : "apres";

    const avgCharge = ((Number(window.v152Charges.M)||3) + (Number(window.v152Charges.E)||3) + (Number(window.v152Charges.P)||3)) / 3;
    const balanceAngleFromBat = (v155Impact.avgAfter - 3.5) * 6; // -15° .. +15°
    const effectiveAngle = t.hasData
      ? Math.max(-15, Math.min(15, (b.angle * 0.3) + (balanceAngleFromBat * 0.7)))
      : Math.max(-15, Math.min(15, balanceAngleFromBat));

    const flameGroups = [
      {
        code: "M", name: "Mental", axis: "Direction", color: "#fb923c",
        items: [
          { id: "sens", label: "Sens" },
          { id: "vision", label: "Vision" },
          { id: "cap", label: "Cap" }
        ]
      },
      {
        code: "E", name: "Émotion", axis: "Engagement", color: "#f87171",
        items: [
          { id: "desir", label: "Désir" },
          { id: "securite", label: "Sécurité" },
          { id: "confiance", label: "Confiance" }
        ]
      },
      {
        code: "P", name: "Physiologie", axis: "Action", color: "#34d399",
        items: [
          { id: "energie", label: "Énergie" },
          { id: "puissance", label: "Puissance" },
          { id: "endurance", label: "Endurance" }
        ]
      }
    ];

    const flamesBlockHtml = flameGroups.map(fg => {
      const litInGroup = fg.items.filter(it => swStats.flameLitMap[it.id]).length;
      return `
        <div style="padding:7px 9px; border-radius:9px; background:rgba(2,6,16,0.82); border:1px solid ${litInGroup > 0 ? fg.color + '55' : 'rgba(148,163,184,0.16)'}; display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:9.2px; font-weight:700; color:${fg.color}; letter-spacing:0.06em;">${fg.code} · ${fg.name} <span style="color:#94a3b8; font-weight:400; font-size:8px;">(${fg.axis})</span></span>
            <span class="elec-num" style="font-size:8.4px; color:${litInGroup === 3 ? '#f4d58d' : '#cbd5e1'};">${litInGroup}/3</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:5px;">
            ${fg.items.map(it => v90BuildFlameSvg(Boolean(swStats.flameLitMap[it.id]), fg.color, it.label)).join("")}
          </div>
        </div>
      `;
    }).join("");

    // 2 rows x 4 columns grid for the 8 switches
    const switchesRailHtml = window.v89SwitchesCatalog.map(sw => {
      const isOn = Boolean(swState[sw.id]);
      const swVal = isOn ? 6 : 1;
      const swValCol = isOn ? "#a3e635" : "#ef4444";
      const mepTags = [
        { lbl: "M · Charge mentale",       val: swVal, col: swValCol },
        { lbl: "E · Charge émotionnelle",  val: swVal, col: swValCol },
        { lbl: "P · Charge physiologique", val: swVal, col: swValCol }
      ];
      return `
        <button type="button" class="v154-switch-cavity ${isOn ? 'is-on' : ''}" onclick="v89ToggleSwitch('${sw.id}')"
                style="${isOn ? '--sw-col:' + sw.color + ';' : ''}">
          <!-- Câble lumineux relié à la Balance Narrative -->
          <span style="position:absolute; top:-11px; left:50%; transform:translateX(-50%); width:2.5px; height:10px; background:${isOn ? sw.color : 'rgba(148,163,184,0.26)'}; box-shadow:${isOn ? '0 0 9px ' + sw.color : 'none'}; pointer-events:none;"></span>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; width:100%;">
            <span class="elec-num" style="font-size:8.6px; font-weight:700; color:${isOn ? sw.color : '#64748b'}; letter-spacing:0.08em;">INT. BIOCHIMIQUE ${sw.num}</span>
            <span style="display:inline-flex; align-items:center; gap:4px; padding:2.5px 9px; border-radius:999px; font-size:7.8px; font-weight:800; letter-spacing:0.08em;
                         background:${isOn ? sw.color : 'rgba(30,41,59,0.9)'}; color:${isOn ? '#04070d' : '#94a3b8'};">
              ${isOn ? 'ON' : 'OFF'}
            </span>
          </div>

          <div>
            <div style="font-size:12.5px; font-weight:300; letter-spacing:0.09em; text-transform:uppercase; color:${isOn ? '#ffffff' : '#cbd5e1'}; line-height:1.2;">${sw.name}</div>
            <div style="font-size:9.2px; color:${isOn ? '#fde68a' : '#7dd3fc'}; font-weight:500; margin-top:2px;">${sw.short}</div>
            <div style="font-size:8.8px; color:${isOn ? '#e2e8f0' : '#94a3b8'}; line-height:1.36; margin-top:4px;">${sw.effect}</div>
          </div>

          <!-- Les 6 indices d'activation MEP sur chaque interrupteur (OFF = 1/6 · ON = 6/6) -->
          <div style="display:flex; flex-direction:column; gap:4px; padding-top:7px; border-top:1px solid rgba(255,255,255,0.08); width:100%;">
            ${mepTags.map(tg => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:3px; padding:3px 6px; border-radius:5px; background:rgba(2,6,16,0.82); border:1px solid ${isOn ? 'rgba(163,230,53,0.45)' : 'rgba(239,68,68,0.34)'};">
                <span style="font-size:7.1px; font-weight:500; color:${isOn ? '#e2e8f0' : '#94a3b8'}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${tg.lbl}</span>
                <strong class="elec-num" style="font-size:7.5px; color:${tg.col}; flex-shrink:0;">${tg.val}/6</strong>
              </div>
            `).join("")}
          </div>

          <!-- Bouton verrouillé Abonnés : Comprendre cet interrupteur biochimique -->
          <div onclick="event.stopPropagation(); v94OpenSubscriberLockModal('switch', '${sw.id}');"
               title="Contenu réservé aux abonnés TEHA™"
               style="margin-top:4px; width:100%; display:flex; align-items:center; justify-content:center; gap:6px; padding:5px 8px; border-radius:6px;
                      background:rgba(2,6,16,0.92); border:1px solid rgba(244,213,141,0.45); color:#f4d58d; font-size:8px; font-weight:500; letter-spacing:0.06em; text-transform:uppercase; cursor:pointer; transition:all 0.16s ease;">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
            <span>Comprendre · Abonnés</span>
          </div>
        </button>
      `;
    }).join("");

    // 6 MEP activation indices on the 1..6 scale (1 Blocage -> 6 Boost)
    const indexMeters = [
      { key: "cog", pillar: "M", label: "Charge cognitive (allégée)", score: swStats.mepScores.cog },
      { key: "msg", pillar: "M", label: "Fidélité du message",        score: swStats.mepScores.msg },
      { key: "emo", pillar: "E", label: "Charge émotionnelle (allégée)", score: swStats.mepScores.emo },
      { key: "int", pillar: "E", label: "Fidélité de l’intention",    score: swStats.mepScores.int },
      { key: "nrg", pillar: "P", label: "Énergie disponible",         score: swStats.mepScores.nrg },
      { key: "end", pillar: "P", label: "Endurance / Passage à l’action", score: swStats.mepScores.end }
    ];

    return `
      <div class="v24-section-wrap" style="gap:14px;">
        <!-- TITRE PUISSANT -->
        <div class="v24-section-head">
          <h2>Balance Narrative (Contraintes perçues vs Ressources perçues) &amp; 8 Interrupteurs TEHA™</h2>
          <p>La comptabilité ne voit que les <strong>pertes secondaires</strong> (factures, retards, surcoûts). Le Cockpit TEHA™ agit sur les <strong>pertes primaires</strong> — celles qui naissent dans vos batteries, absentes de vos KPI.</p>
        </div>

        <!-- PORTE GO / NO-GO · BALANCE NARRATIVE -->
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:12px; background:${storyAfter.id === 'danger' ? 'rgba(127,29,29,0.28)' : 'rgba(6,78,59,0.28)'}; border:1.5px solid ${storyAfter.id === 'danger' ? 'rgba(248,113,113,0.68)' : 'rgba(52,211,153,0.68)'}; box-shadow:inset 0 2px 12px rgba(0,0,0,0.6);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:240px;">
            <span style="display:inline-flex; align-items:center; justify-content:center; padding:3px 7px; border-radius:6px; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; line-height:1.2; color:${storyAfter.id === 'danger' ? '#fca5a5' : '#bef264'}; background:${storyAfter.id === 'danger' ? 'rgba(220,38,38,0.18)' : 'rgba(132,204,22,0.18)'}; border:1px solid ${storyAfter.id === 'danger' ? '#f87171' : '#a3e635'}; box-shadow:0 0 10px ${storyAfter.id === 'danger' ? 'rgba(220,38,38,0.26)' : 'rgba(132,204,22,0.24)'}; white-space:nowrap;">
              ${storyAfter.id === 'danger' ? 'NO-GO' : 'GO'}
            </span>
            <div style="font-size:11px; color:#f1f5f9; line-height:1.45;">
              <strong style="color:${storyAfter.id === 'danger' ? '#fca5a5' : '#6ee7b7'}; letter-spacing:0.06em; text-transform:uppercase; font-size:9.8px;">CHECK-LIST GO / NO-GO</strong><br/>
              ${storyAfter.id === 'danger'
                ? 'Les contraintes perçues dominent vos ressources (<em>DANGERSTORY</em>). <strong>Activez d’abord les 8 interrupteurs biochimiques</strong> ci-dessous pour rééquilibrer la balance avant de trancher.'
                : 'Balance favorable (<em>' + storyAfter.name + '</em>). La biochimie (<strong>' + storyAfter.bio + '</strong>) suit automatiquement : elle vous sert de lecture, pas de commande.'
              }
            </div>
          </div>
          <span style="font-size:9px; color:#cbd5e1; padding:4px 9px; border-radius:999px; border:1px solid rgba(255,255,255,0.16); background:rgba(2,6,16,0.65); white-space:nowrap;">Protection · Pas une sanction</span>
        </div>

        <!-- ZONE 1 : LA CHAÎNE DE VÉRITÉ (PERTES PRIMAIRES → PERTES SECONDAIRES) -->
        <div class="studio-digital-cavity" style="padding:11px 16px; border-radius:12px; border:1px solid rgba(244,213,141,0.42); display:grid; grid-template-columns:1fr auto 1fr; gap:12px; align-items:center;">
          <div style="padding:8px 12px; border-radius:9px; background:rgba(127,29,29,0.22); border:1px solid rgba(248,113,113,0.48);">
            <div style="font-size:7.8px; color:#fca5a5; letter-spacing:0.14em; text-transform:uppercase; font-weight:700;">Zone Cockpit · Absent de vos KPI</div>
            <div style="font-size:11.5px; color:#ffffff; margin-top:2px;"><strong>Pertes primaires :</strong> Batteries MEP déchargées → Décisions sous pression</div>
          </div>
          <div style="font-size:9px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#f4d58d; text-align:center; white-space:nowrap;">
            industrialisent ➔
          </div>
          <div style="padding:8px 12px; border-radius:9px; background:rgba(15,23,42,0.78); border:1px solid rgba(147,197,253,0.32);">
            <div style="font-size:7.8px; color:#93c5fd; letter-spacing:0.14em; text-transform:uppercase; font-weight:700;">Zone Comptabilité &amp; Terrain</div>
            <div style="font-size:11.5px; color:#e2e8f0; margin-top:2px;"><strong>Pertes secondaires :</strong> Finances · Matériel · Temps · Relations</div>
          </div>
        </div>

        <!-- ZONE 2 : 9 FLAMMES (GAUCHE) · BALANCE NARRATIVE (CENTRE) · 6 BATTERIES VERTES (DROITE) -->
        <div class="v24-grid-3" style="grid-template-columns: minmax(265px, 1fr) minmax(305px, 1.18fr) minmax(265px, 1fr); gap:14px; align-items:stretch;">

          <!-- COLONNE 1 : LE DÉFI · 3 ÉCHELLES INTERACTIVES D'ACTIVATION (A1 → A6) -->
          <div class="studio-digital-cavity v24-col" style="gap:10px; padding:14px;">
            <div class="v24-col-head is-red">1. Le Défi · Échelle d’activation (A1 → A6)</div>
            <div style="display:flex; flex-direction:column; gap:10px; flex:1; justify-content:center;">
              ${[
                { code: "M", name: "M · Mental", sub: "(Charge mentale → Vision)" },
                { code: "E", name: "E · Émotion", sub: "(Charge émotionnelle → Confiance)" },
                { code: "P", name: "P · Physiologie", sub: "(Charge physiologique → Récup.)" }
              ].map(p => {
                const val = Math.max(1, Math.min(6, Number((window.v152Charges || {})[p.code]) || 3));
                const lbl = (window.v152ChargeLabels[p.code] && window.v152ChargeLabels[p.code][val]) || "";
                const bCol = val <= 2 ? "#f87171" : (val === 3 ? "#fbbf24" : (val <= 5 ? "#34d399" : "#ebd28b"));
                return `
                  <div style="padding:11px 12px; border-radius:11px; background:rgba(4,7,14,0.92); border:1px solid rgba(255,255,255,0.12); display:flex; flex-direction:column; gap:7px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                      <div style="font-size:10.5px; font-weight:700; color:#f8fafc;">
                        ${p.name} <span style="font-weight:400; font-size:9px; color:#94a3b8;">${p.sub}</span>
                      </div>
                      <span class="elec-num" style="font-size:8.6px; font-weight:700; padding:2px 8px; border-radius:6px; background:rgba(2,6,16,0.95); border:1px solid ${bCol}88; color:${bCol}; white-space:nowrap;">
                        A${val} · ${lbl}
                      </span>
                    </div>
                    <input type="range" min="1" max="6" step="1" value="${val}"
                           oninput="v152SetCharge('${p.code}', this.value)"
                           style="width:100%; height:7px; -webkit-appearance:none; appearance:none; border-radius:999px; outline:none; cursor:pointer;
                                  background:linear-gradient(90deg, #5c030a 0%, #bd0f1b 22%, #d95b0b 40%, #044726 62%, #54ab1d 80%, #ebd28b 100%);" />
                    <div style="display:flex; justify-content:space-between; font-family:'JetBrains Mono',monospace; font-size:8px; color:#94a3b8; padding:0 2px;">
                      ${[1,2,3,4,5,6].map(n => `<span style="${n===val ? 'color:' + bCol + '; font-weight:700;' : ''}">A${n}</span>`).join("")}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
            <div class="v24-foot is-red">
              Moyenne contrainte : <strong class="elec-num" style="color:#fde68a;">A${Math.round(((window.v152Charges.M + window.v152Charges.E + window.v152Charges.P) / 3))}</strong>
              (${((window.v152Charges.M + window.v152Charges.E + window.v152Charges.P) / 3) < 4 ? "Récupération" : "Régénération"})
            </div>
          </div>

          <!-- COLONNE 2 : BALANCE NARRATIVE INTERACTIVE -->
          <div class="studio-digital-cavity v24-col v24-col--center" style="padding:16px; border:1px solid rgba(244,213,141,0.52); box-shadow:inset 0 0 32px rgba(0,0,0,0.88), 0 0 28px rgba(212,175,55,0.16); justify-content:space-between;">
            <div class="v24-col-head is-gold">Balance Narrative · ${swStats.onCount}/8 branchés</div>

            <svg viewBox="0 0 400 280" class="v24-scale-svg" style="max-width:420px; width:100%; margin:0 auto; filter:drop-shadow(0 12px 26px rgba(0,0,0,0.88));" aria-label="Balance narrative interactive haute précision">
              <defs>
                <linearGradient id="v59GoldPillar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#52390b"/>
                  <stop offset="22%" stop-color="#c99a32"/>
                  <stop offset="48%" stop-color="#fff9db"/>
                  <stop offset="68%" stop-color="#e5be53"/>
                  <stop offset="100%" stop-color="#4d3509"/>
                </linearGradient>
                <linearGradient id="v59GoldBeam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#fff8d6"/>
                  <stop offset="35%" stop-color="#e8c362"/>
                  <stop offset="72%" stop-color="#9e721e"/>
                  <stop offset="100%" stop-color="#5c410d"/>
                </linearGradient>
                <radialGradient id="v59BaseGlow" cx="50%" cy="20%" r="75%">
                  <stop offset="0%" stop-color="#1e293b"/>
                  <stop offset="55%" stop-color="#0a1220"/>
                  <stop offset="100%" stop-color="#020409"/>
                </radialGradient>
                <linearGradient id="v59PanRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#dc2626"/>
                  <stop offset="45%" stop-color="#991b1b"/>
                  <stop offset="100%" stop-color="#450a0a"/>
                </linearGradient>
                <linearGradient id="v59PanGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#10b981"/>
                  <stop offset="45%" stop-color="#047857"/>
                  <stop offset="100%" stop-color="#022c22"/>
                </linearGradient>
                <linearGradient id="v61WeightRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#ef4444"/>
                  <stop offset="50%" stop-color="#7f1d1d"/>
                  <stop offset="100%" stop-color="#3b0707"/>
                </linearGradient>
                <linearGradient id="v61WeightGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#34d399"/>
                  <stop offset="50%" stop-color="#065f46"/>
                  <stop offset="100%" stop-color="#022c22"/>
                </linearGradient>
                <linearGradient id="v61MetalThin" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#cbd5e1"/>
                  <stop offset="45%" stop-color="#ffffff"/>
                  <stop offset="100%" stop-color="#94a3b8"/>
                </linearGradient>
              </defs>

              <ellipse cx="200" cy="262" rx="112" ry="8" fill="rgba(0,0,0,0.75)"/>
              <rect x="116" y="242" width="168" height="16" rx="4" fill="url(#v59BaseGlow)" stroke="url(#v59GoldBeam)" stroke-width="1.3"/>
              <rect x="140" y="233" width="120" height="10" rx="3" fill="url(#v59GoldPillar)" stroke="#fff4cc" stroke-width="0.6"/>
              <rect x="193" y="54" width="14" height="181" rx="3" fill="url(#v59GoldPillar)"/>
              <rect x="184" y="148" width="32" height="6" rx="3" fill="url(#v59GoldBeam)"/>
              <circle cx="200" cy="40" r="7" fill="url(#v59GoldBeam)" stroke="#fff8d6" stroke-width="0.8"/>

              <g id="v24BnBeam" transform="rotate(${effectiveAngle.toFixed(1)} 200 56)" style="transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);">
                <path d="M84,55 Q200,46 316,55 L316,59 Q200,53 84,59 Z" fill="url(#v59GoldBeam)" stroke="#fff3c4" stroke-width="0.5"/>
                <circle cx="92" cy="56" r="4.5" fill="#fff8d6" stroke="#7a530b" stroke-width="1.2"/>
                <circle cx="308" cy="56" r="4.5" fill="#fff8d6" stroke="#7a530b" stroke-width="1.2"/>
              </g>

              <circle cx="200" cy="56" r="10.5" fill="url(#v59GoldPillar)" stroke="#fff8d6" stroke-width="1.3"/>
              <circle cx="200" cy="56" r="4" fill="#090c14"/>

              <g id="v24BnLeftPan" transform="translate(${(108 - Math.cos(effectiveAngle * Math.PI / 180) * 108).toFixed(1)}, ${(-Math.sin(effectiveAngle * Math.PI / 180) * 108).toFixed(1)})" style="transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);">
                <line x1="92" y1="58" x2="48" y2="116" stroke="#e8c362" stroke-width="1.25" stroke-dasharray="3 1.5"/>
                <line x1="92" y1="58" x2="136" y2="116" stroke="#e8c362" stroke-width="1.25" stroke-dasharray="3 1.5"/>
                <rect x="58" y="94" width="68" height="22" rx="4" fill="url(#v61WeightRed)" stroke="#fca5a5" stroke-width="1"/>
                <text x="92" y="103" text-anchor="middle" fill="#ffe4e6" font-family="Inter,sans-serif" font-size="8.2" font-weight="600" letter-spacing="0.04em">CONTRAINTES</text>
                <text x="92" y="112" text-anchor="middle" fill="#fecaca" font-family="Inter,sans-serif" font-size="7.4" font-weight="400" letter-spacing="0.05em">PERÇUES</text>
                <path d="M44,116 L140,116 Q92,142 44,116 Z" fill="url(#v59PanRed)" stroke="#fca5a5" stroke-width="1.15"/>
                <text x="92" y="154" text-anchor="middle" fill="url(#v61MetalThin)" font-family="Inter,sans-serif" font-size="11" font-weight="200" letter-spacing="2.2">LE DÉFI</text>
              </g>

              <g id="v24BnRightPan" transform="translate(${(-(108 - Math.cos(effectiveAngle * Math.PI / 180) * 108)).toFixed(1)}, ${(Math.sin(effectiveAngle * Math.PI / 180) * 108).toFixed(1)})" style="transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);">
                <line x1="308" y1="58" x2="264" y2="116" stroke="#e8c362" stroke-width="1.25" stroke-dasharray="3 1.5"/>
                <line x1="308" y1="58" x2="352" y2="116" stroke="#e8c362" stroke-width="1.25" stroke-dasharray="3 1.5"/>
                <rect x="274" y="94" width="68" height="22" rx="4" fill="url(#v61WeightGreen)" stroke="#6ee7b7" stroke-width="1"/>
                <text x="308" y="103" text-anchor="middle" fill="#d1fae5" font-family="Inter,sans-serif" font-size="8.2" font-weight="600" letter-spacing="0.04em">RESSOURCES</text>
                <text x="308" y="112" text-anchor="middle" fill="#a7f3d0" font-family="Inter,sans-serif" font-size="7.4" font-weight="400" letter-spacing="0.05em">PERÇUES</text>
                <path d="M260,116 L356,116 Q308,142 260,116 Z" fill="url(#v59PanGreen)" stroke="#6ee7b7" stroke-width="1.15"/>
                <text x="308" y="154" text-anchor="middle" fill="url(#v61MetalThin)" font-family="Inter,sans-serif" font-size="10.2" font-weight="200" letter-spacing="1.8">BATTERIES MEP</text>
              </g>
            </svg>

            <div class="v24-recit" style="margin-top:4px;">
              <div id="v24BnStory" class="v24-status-pill ${storyAfter.pillCls}">${storyAfter.name} · Moy. après défi : ${v155Impact.avgAfter.toFixed(1).replace(".", ",")}/6</div>
            </div>

            <div style="display:flex; gap:6px; width:100%; margin-top:8px; flex-wrap:wrap; justify-content:center;">
              <button type="button" class="cockpit-lux-btn" style="flex:1; font-size:8.4px; padding:7px 8px; border-color:rgba(248,113,113,0.48); color:#fecaca;" onclick="v89SetAllSwitches(false)">
                Tout couper (0/8)
              </button>
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="flex:1; font-size:8.4px; padding:7px 8px; font-weight:700;" onclick="v89SetAllSwitches(true)">
                Tout brancher (8/8)
              </button>
            </div>
          </div>

          <!-- COLONNE 3 : LES 6 BATTERIES MEP · AVANT / APRÈS LE DÉFI -->
          <div class="studio-digital-cavity v24-col" style="gap:8px; padding:14px;">
            <div class="v24-col-head is-green">2. Batteries MEP (ressources)</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">
              <button type="button" class="cockpit-lux-btn ${batViewMode==='avant' ? 'is-active' : ''}" style="padding:5px 6px; font-size:8.2px; font-weight:${batViewMode==='avant'?'700':'500'};" onclick="v155SetBatView('avant')">
                Avant le défi (${v155Impact.avgBefore.toFixed(1).replace(".", ",")})
              </button>
              <button type="button" class="cockpit-lux-btn ${batViewMode==='apres' ? 'cockpit-lux-btn--gold' : ''}" style="padding:5px 6px; font-size:8.2px; font-weight:${batViewMode==='apres'?'700':'500'};" onclick="v155SetBatView('apres')">
                Après le défi (${v155Impact.avgAfter.toFixed(1).replace(".", ",")})
              </button>
            </div>
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:7px; flex:1; align-content:center;">
              ${V24_BATTERIES.map(bat => batViewMode === "avant"
                ? v90BuildMiniBatteryHtml(bat.name, v155Impact.before[bat.key], { editable: true, batKey: bat.key })
                : v90BuildMiniBatteryHtml(bat.name, v155Impact.after[bat.key], { delta: v155Impact.deltas[bat.key] })
              ).join("")}
            </div>
            ${batViewMode === "avant" ? `
              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:4px;">
                <button type="button" class="cockpit-lux-btn" style="padding:4px; font-size:7.6px; border-color:rgba(248,113,113,0.5); color:#fecaca;" onclick="v155ApplyBasePreset('pompier')">Socle Bas</button>
                <button type="button" class="cockpit-lux-btn" style="padding:4px; font-size:7.6px; border-color:rgba(52,211,153,0.5); color:#6ee7b7;" onclick="v155ApplyBasePreset('architecte')">Socle Moyen</button>
                <button type="button" class="cockpit-lux-btn" style="padding:4px; font-size:7.6px; border-color:rgba(244,213,141,0.55); color:#fde68a;" onclick="v155ApplyBasePreset('champion')">Socle Haut</button>
              </div>
            ` : `
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="width:100%; padding:7px 10px; font-size:8.6px; font-weight:600;" onclick="v154SetBioTab('batteries_page')">
                ⚡ Ouvrir les 6 Batteries →
              </button>
            `}
            <div class="v24-foot is-green">
              ${batViewMode === "avant"
                ? `Socle quotidien : <strong style="color:#fde68a;">${v155Impact.avgBefore.toFixed(1).replace(".", ",")}/6</strong>`
                : `Après défi (amortisseur inclus) : <strong style="color:${storyAfter.color};">${v155Impact.avgAfter.toFixed(1).replace(".", ",")}/6</strong>`
              }
            </div>
          </div>
        </div>

        <!-- BANDEAU RÉCUPÉRATION VS RÉGÉNÉRATION (V3) -->
        <div class="studio-digital-cavity" style="padding:11px 16px; border-radius:12px; border:1px solid rgba(52,211,153,0.42); display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div style="padding:8px 12px; border-radius:9px; background:rgba(127,29,29,0.2); border-left:3px solid #f59e0b;">
            <div style="font-size:8.2px; color:#fde68a; letter-spacing:0.12em; text-transform:uppercase; font-weight:700;">1. Récupération (A1–A3 → A4)</div>
            <div style="font-size:10.5px; color:#e2e8f0; margin-top:2px;">Évacue les 3 surcharges (<strong>Mental · Émotion · Physiologie</strong>) pour couper le frein <strong>CORTISOL++™</strong>.</div>
          </div>
          <div style="padding:8px 12px; border-radius:9px; background:rgba(6,78,59,0.24); border-left:3px solid #34d399;">
            <div style="font-size:8.2px; color:#6ee7b7; letter-spacing:0.12em; text-transform:uppercase; font-weight:700;">2. Régénération (A4 → A5–A6)</div>
            <div style="font-size:10.5px; color:#e2e8f0; margin-top:2px;">Recharge activement les 6 Batteries MEP via <strong>GEDOSANA™</strong> et élève l’altitude décisionnelle (<strong>E5–E6</strong>).</div>
          </div>
        </div>

        <!-- CONSOLE DE COMMANDE BIOCHIMIQUE (2 LIGNES × 4 COLONNES) -->
        <div class="studio-digital-cavity" style="padding:15px 16px; border-radius:14px; border:1px solid rgba(125,211,252,0.42); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="font-size:9.8px; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; color:#a3e635;">
              Les 8 Interrupteurs Biochimiques TEHA™ (outil propriétaire · miroir Classe A) · Formater le défi &amp; alléger la contrainte
            </span>
            <span class="elec-num" style="font-size:10.5px; color:#f4d58d;">${swStats.onCount} / 8 activé(s)</span>
          </div>
          <div class="v154-switches-grid">
            ${switchesRailHtml}
          </div>
        </div>

        <!-- ZONE 3 : LE RÉCIT FONDATEUR DES RÉSULTATS (AVANT → APRÈS · DÉTERMINE LA BIOCHIMIE) -->
        <div class="studio-digital-cavity" style="padding:16px 18px; border-radius:14px; border:1px solid rgba(244,213,141,0.48); display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
            <div>
              <div style="font-size:8.6px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">Résultat de la Balance Narrative</div>
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:2px;">
                <h3 style="font-family:'Cinzel',Georgia,serif; font-size:17px; color:#ffffff; font-weight:600; letter-spacing:0.06em; margin:0;">
                  Le Récit Fondateur des Résultats
                </h3>
                <span class="v189-bat-gng-badge">CHECK-LIST GO / NO-GO</span>
              </div>
              <p style="font-size:10.5px; color:#cbd5e1; margin-top:2px;">
                Compare vos batteries <strong>avant</strong> et <strong>après</strong> le défi pour déterminer le récit actif — celui qui déclenche votre <strong>biochimie de décision</strong>.
              </p>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="padding:5px 10px; border-radius:8px; background:rgba(2,6,16,0.92); border:1px solid ${storyBefore.color}66; font-size:9.2px; color:#e2e8f0;">
                Avant le défi : <strong style="color:${storyBefore.color};">${storyBefore.name}</strong> <span class="elec-num">(${v155Impact.avgBefore.toFixed(1).replace(".", ",")}/6)</span>
              </span>
              <span style="color:#f4d58d; font-weight:700; font-size:12px;">➔</span>
              <span style="padding:5px 10px; border-radius:8px; background:rgba(2,6,16,0.92); border:1px solid ${storyAfter.color}; font-size:9.2px; color:#f8fafc; box-shadow:0 0 12px ${storyAfter.color}33;">
                Après le défi : <strong style="color:${storyAfter.color};">${storyAfter.name}</strong> <span class="elec-num">(${v155Impact.avgAfter.toFixed(1).replace(".", ",")}/6)</span>
              </span>
            </div>
          </div>

          <div class="v24-grid-3" style="gap:12px;">
            ${[
              {
                id: "danger", name: "DANGERSTORY", threshold: "Moyenne après défi < 3,5/6",
                bio: "CORTISOL++™", color: "#ef4444", bgOn: "rgba(127,29,29,0.28)",
                desc: "Le défi domine vos ressources : le récit actif est celui de la survie et de la tension.",
                bioLine: "Déclenche la biochimie CORTISOL++™ (alerte, frein cognitif, perte de vision globale)."
              },
              {
                id: "build", name: "BUILDSTORY", threshold: "Moyenne après défi : 3,5 à 4,9/6",
                bio: "TRANSITION · T", color: "#fbbf24", bgOn: "rgba(120,83,16,0.26)",
                desc: "Équilibre en construction : le défi est amorti et la reprise de contrôle est engagée.",
                bioLine: "Déclenche une biochimie en TRANSITION · T (stabilisation progressive vers la clarté)."
              },
              {
                id: "conquest", name: "CONQUESTSTORY", threshold: "Moyenne après défi ≥ 5,0/6",
                bio: "GEDOSANA™", color: "#a3e635", bgOn: "rgba(6,78,59,0.32)",
                desc: "Vos ressources dominent le défi : le récit actif est celui de la conquête et de la maîtrise.",
                bioLine: "Déclenche la biochimie GEDOSANA™ (disponibilité mentale, calme et endurance)."
              }
            ].map(st => {
              const isActive = (storyAfter.id === st.id);
              return `
                <div class="v156-story-cavity is-${st.id} ${isActive ? 'is-active' : ''}"
                     style="--st-col:${st.color};">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                      <span style="font-size:7.8px; color:${st.color}; letter-spacing:0.1em; text-transform:uppercase; font-weight:700;">${st.threshold}</span>
                      ${isActive
                        ? `<span style="padding:2px 8px; border-radius:999px; font-size:7.6px; font-weight:800; letter-spacing:0.08em; background:${st.color}; color:#07090e;">ACTIF</span>`
                        : `<span style="font-size:7.6px; color:#64748b; text-transform:uppercase;">Inactif</span>`
                      }
                    </div>
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                      <div style="font-family:'Cinzel',Georgia,serif; font-size:17px; font-weight:700; color:${isActive ? '#ffffff' : '#cbd5e1'}; letter-spacing:0.06em;">
                        ${st.name}
                      </div>
                      <span class="v187-bat-gng-badge ${st.id === 'danger' ? 'v187-bat-gng-badge--nogo' : 'v187-bat-gng-badge--go'}">
                        ${st.id === 'danger' ? 'NO-GO' : 'GO'}
                      </span>
                    </div>
                    <p style="font-size:10.4px; color:#e2e8f0; line-height:1.42; margin-top:5px;">
                      ${st.desc}
                    </p>
                  </div>
                  <div style="padding:7px 9px; border-radius:7px; background:rgba(2,6,16,0.86); border-left:3px solid ${st.color}; font-size:9.6px; color:#f1f5f9; line-height:1.38;">
                    <strong style="color:${st.color};">Biochimie → ${st.bio}</strong><br/>
                    <span style="color:#cbd5e1;">${st.bioLine}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08);">
            <span style="font-size:10.5px; color:#cbd5e1;">
              Étape suivante : découvrir comment <strong style="color:${storyAfter.color};">${storyAfter.bio}</strong> façonne votre attitude décisionnelle.
            </span>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:9px 18px; font-size:9.5px; font-weight:700;" onclick="v154SetBioTab('biochimie')">
              Voir la Biochimie de la Décision (CORTISOL++™ ⇄ GEDOSANA™) →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ===== V65 · PAGE DÉDIÉE : LES 9 FLAMMES DU MEP (VISUEL HD + ENCODAGE PERTES / VICAM) =====
  function buildFlammesPageHtml() {
    const t = window.v65LedgerTotals();
    const entries = (window.tehaLossLedger && window.tehaLossLedger.entries) || {};
    const fStates = (window.tehaLossLedger && window.tehaLossLedger.flameState) || {};
    const pillars = [
      { code: "M", name: "MENTAL", axis: "La direction", color: "#f4d58d", ids: ["sens", "vision", "cap"] },
      { code: "E", name: "ÉMOTION", axis: "L'engagement", color: "#fb923c", ids: ["desir", "securite", "confiance"] },
      { code: "P", name: "PHYSIOLOGIE", axis: "L'action", color: "#34d399", ids: ["energie", "puissance", "endurance"] }
    ];

    return `
      <div class="v24-section-wrap" style="gap:14px;">
        <div class="studio-digital-cavity" style="padding:16px 18px; border-radius:14px; border:1px solid rgba(244,213,141,0.45); display:grid; grid-template-columns: 1fr; gap:18px; align-items:center;">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <div style="font-size:9px; color:#f4d58d; letter-spacing:0.2em; text-transform:uppercase; font-weight:700;">MÉCANISME 1 · DIAGNOSTIC &amp; ENCODAGE RÉEL</div>
              <h2 style="font-size:20px; color:#ffffff; margin-top:4px; font-weight:500;">Les 9 flammes du MEP</h2>
              <p style="font-size:12px; color:#cbd5e1; line-height:1.55; margin-top:4px;">
                Chaque capsule <em>Déclic PEB</em> avec Tom vous aide à repérer une flamme éteinte dans vos réunions ou vos décisions. Encodez uniquement <strong>vos montants réels constatés</strong> : ils inclinent immédiatement la <strong>Balance Narrative</strong> et alimentent vos compteurs <strong>Pertes / VICAM</strong>.
              </p>
            </div>
            <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px;">
              <div style="padding:10px 12px; border-radius:10px; background:rgba(127,29,29,0.26); border:1px solid rgba(248,113,113,0.45);">
                <div style="font-size:8.4px; color:#fca5a5; text-transform:uppercase; letter-spacing:0.1em;">Pertes flammes</div>
                <div class="elec-num" style="font-size:16px; color:#f87171; font-weight:700; margin-top:2px;">${window.v65FmtEur(t.flameLoss)}</div>
              </div>
              <div style="padding:10px 12px; border-radius:10px; background:rgba(6,78,59,0.28); border:1px solid rgba(52,211,153,0.48);">
                <div style="font-size:8.4px; color:#6ee7b7; text-transform:uppercase; letter-spacing:0.1em;">Converties VICAM</div>
                <div class="elec-num" style="font-size:16px; color:#34d399; font-weight:700; margin-top:2px;">${window.v65FmtEur(t.flameVicam)}</div>
              </div>
              <div style="padding:10px 12px; border-radius:10px; background:rgba(2,6,16,0.86); border:1px solid rgba(244,213,141,0.42);">
                <div style="font-size:8.4px; color:#fde68a; text-transform:uppercase; letter-spacing:0.1em;">Flammes allumées</div>
                <div class="elec-num" style="font-size:16px; color:#f4d58d; font-weight:700; margin-top:2px;">${V60_FLAMMES_MEP.filter(f => Boolean(fStates[f.id])).length} / 9</div>
              </div>
            </div>
          </div>
        </div>

        ${pillars.map(p => `
          <div class="studio-digital-cavity" style="padding:14px 16px; border-radius:14px; border:1px solid ${p.color}55; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:6px;">
              <span style="font-size:12px; font-weight:700; color:${p.color}; letter-spacing:0.12em;">${p.code} · ${p.name} <span style="color:#cbd5e1; font-weight:400; font-style:italic; font-size:11px;">— ${p.axis}</span></span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">
              ${p.ids.map(id => {
                const f = V60_FLAMMES_MEP.find(x => x.id === id);
                const ent = entries["flamme:" + f.id] || {};
                const isLit = Boolean(fStates[f.id]);
                const badge = ent.status === "vicam"
                  ? `<span style="padding:2px 7px; border-radius:999px; background:rgba(6,78,59,0.48); border:1px solid #34d399; color:#6ee7b7; font-size:8px; font-weight:700;">VICAM +${window.v65FmtEur(ent.gainEur)}</span>`
                  : ent.status === "perte"
                  ? `<span style="padding:2px 7px; border-radius:999px; background:rgba(127,29,29,0.48); border:1px solid #f87171; color:#fca5a5; font-size:8px; font-weight:700;">PERTE -${window.v65FmtEur(ent.lossEur)}</span>`
                  : `<span style="padding:2px 7px; border-radius:999px; background:rgba(15,23,42,0.8); border:1px solid rgba(148,163,184,0.35); color:#94a3b8; font-size:8px;">${isLit ? 'Allumée' : 'À vérifier'}</span>`;
                return `
                  <div style="padding:11px 12px; border-radius:10px; background:rgba(2,6,16,0.88); border:1px solid ${ent.status==='vicam'?'rgba(52,211,153,0.55)':ent.status==='perte'?'rgba(248,113,113,0.55)':'rgba(255,255,255,0.12)'}; display:flex; flex-direction:column; gap:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                      <strong style="color:${p.color}; font-size:12px;">${f.num}. ${f.name}</strong>
                      ${badge}
                    </div>
                    <p style="font-size:10px; color:#cbd5e1; line-height:1.42; margin:0;">${f.text}</p>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                      <div>
                        <label style="display:block; font-size:8px; color:#fca5a5; margin-bottom:2px;">Perte réelle (€)</label>
                        <input id="v65_flamme_${f.id}_loss" type="number" min="0" placeholder="ex. 1200" value="${ent.lossEur || ''}" style="width:100%; padding:5px 7px; border-radius:6px; border:1px solid rgba(248,113,113,0.38); background:#030816; color:#fff; font-size:10.5px;" />
                      </div>
                      <div>
                        <label style="display:block; font-size:8px; color:#6ee7b7; margin-bottom:2px;">Gain / VICAM (€)</label>
                        <input id="v65_flamme_${f.id}_gain" type="number" min="0" placeholder="ex. 1200" value="${ent.gainEur || ''}" style="width:100%; padding:5px 7px; border-radius:6px; border:1px solid rgba(52,211,153,0.38); background:#030816; color:#fff; font-size:10.5px;" />
                      </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 90px; gap:6px;">
                      <input id="v65_flamme_${f.id}_note" type="text" placeholder="Contexte (ex. réunion sans cap)" value="${(ent.note || '').replace(/"/g, '&quot;')}" style="width:100%; padding:5px 7px; border-radius:6px; border:1px solid rgba(148,163,184,0.28); background:#030816; color:#e2e8f0; font-size:9.8px;" />
                      <select id="v65_flamme_${f.id}_freq" style="padding:5px 4px; border-radius:6px; border:1px solid rgba(148,163,184,0.28); background:#030816; color:#cbd5e1; font-size:9.4px;">
                        <option value="an" ${ent.freq==='an'||!ent.freq?'selected':''}>/ an</option>
                        <option value="mois" ${ent.freq==='mois'?'selected':''}>/ mois</option>
                        <option value="jour" ${ent.freq==='jour'?'selected':''}>/ jour</option>
                        <option value="reunion" ${ent.freq==='reunion'?'selected':''}>/ réunion</option>
                      </select>
                    </div>
                    <div style="display:flex; gap:5px; flex-wrap:wrap;">
                      <button type="button" class="cockpit-lux-btn" style="flex:1; padding:5px 6px; font-size:7.8px; border-color:rgba(248,113,113,0.6); color:#fecaca;" onclick="v65RecordEntry('flamme','${f.id}','${f.name.replace(/'/g,"\'")}','perte')">
                        Enregistrer Perte →
                      </button>
                      <button type="button" class="cockpit-lux-btn" style="flex:1; padding:5px 6px; font-size:7.8px; border-color:rgba(52,211,153,0.65); color:#6ee7b7;" onclick="v65RecordEntry('flamme','${f.id}','${f.name.replace(/'/g,"\'")}','vicam')">
                        Convertir VICAM →
                      </button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // ===== V71 · PAGE DÉDIÉE : LES 6 BATTERIES MEP · L'ACTIF PRIMAIRE (INTERACTIVE + LIENS) =====
  window.v71BatteryMeta = [
    { key: "sens",     name: "SENS",     day: "Lundi",    sub: "Sens & Cap",        role: "Savoir pourquoi agir sur ce bâtiment cette saison.", low: "Décisions réactives, perte de direction et abandon face aux obstacles.", high: "Cap clair et persévérance : chaque décision sert le Bâtiment Trophée." },
    { key: "vision",   name: "VISION",   day: "Mardi",    sub: "Clarté & Plan",     role: "Voir la vraie position du bien (F → A) et planifier à 15 ans.", low: "Tunnel cognitif : confusion entre prix affiché et coût réel/jour.", high: "Lecture panoramique et anticipation marché / PEB." },
    { key: "serenite", name: "SÉRÉNITÉ", day: "Mercredi", sub: "Calme & Recul",     role: "Arbitrer à froid sans céder au stress ni à la pression.", low: "Cortisol élevé : devis signés dans l'urgence et surcoûts.", high: "Calme de dirigeant : capacité à dire non et sécuriser les marges." },
    { key: "lucidite", name: "LUCIDITÉ", day: "Jeudi",    sub: "Vitesse & Décision",role: "Détecter les angles morts chiffrés avant de signer.", low: "Brouillard mental : jargon technique subi sans compréhension.", high: "Précision chirurgicale : arbitrage rapide entre scénarios." },
    { key: "cohesion", name: "RELATION", day: "Vendredi", sub: "Cohésion & Équipe", role: "Fédérer son Staff et déléguer sans friction.", low: "Isolement, dialogue de sourds et tensions d'équipe.", high: "Écosystème fluide et confiance durable autour du projet." },
    { key: "vitalite", name: "VITALITÉ", day: "Samedi",   sub: "Force & Endurance", role: "Tenir toute la saison sans s'épuiser.", low: "Fatigue chronique, procrastination et projets mis en pause.", high: "Élan durable jusqu'à la Zone A et au Bâtiment Trophée." }
  ];

  window.v71SetBatLevel = function (key, lvl) {
    const num = Math.max(1, Math.min(6, Number(lvl) || 4));
    if (typeof appState !== "undefined" && appState.mepLevels) {
      appState.mepLevels[key] = num;
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "batteries_page") window.renderBioPatrimonialFocus(screen);
  };

  window.v75LevelPerturbations = function (batKey, lvl) {
    const LEVEL_META = {
      1: {
        name: "EFFONDREMENT", zone: "CORTISOL++™ · Dette critique", color: "#ef4444", bg: "rgba(127,29,29,0.28)",
        perturb: "Paralysie décisionnelle, panique ou inaction totale. Le cerveau bascule en mode survie pure.",
        impact: "Pertes maximales : devis subis, chantiers bloqués, décisions reportées ou signées dans l'urgence.",
        conseil: "Stopper tout arbitrage engageant et recharger d'urgence le socle physiologique (sommeil, calme, recul)."
      },
      2: {
        name: "DÉSENGAGEMENT", zone: "CORTISOL++™ · Dette forte", color: "#f87171", bg: "rgba(153,27,27,0.24)",
        perturb: "Fatigue décisionnelle marquée, évitement des chiffres, perte de vigilance et doute constant.",
        impact: "Dérives silencieuses : angles morts ignorés, retards de suivi et surcoûts non détectés.",
        conseil: "Simplifier la lecture avec un tableau clair et reprendre une seule priorité patrimoniale chiffrée."
      },
      3: {
        name: "INSTABILITÉ", zone: "CORTISOL++™ · Dette modérée", color: "#fb923c", bg: "rgba(154,52,18,0.24)",
        perturb: "Réactions à chaud, vision rétrécie au court terme, stress face aux imprévus et aux pressions.",
        impact: "Arbitrages incohérents : mode Pompier, réparations isolées sans trajectoire globale vers la Classe A.",
        conseil: "Différer les signatures de 24h et consulter la Balance Narrative avant de trancher."
      },
      4: {
        name: "STABILITÉ", zone: "T · Transition (Équilibre)", color: "#059669", bg: "rgba(6,78,59,0.32)",
        perturb: "Sortie de la zone rouge, mais équilibre encore fragile face à un imprévu ou une forte charge.",
        impact: "Décisions correctes en routine ; risque de rebasculer vers le niveau 3 sous pression intense.",
        conseil: "Consolider les routines (Assiette, Café, revue hebdomadaire) pour franchir la Zone A."
      },
      5: {
        name: "MAÎTRISE", zone: "GEDOSANA™ · Régénération haute", color: "#a3e635", bg: "rgba(77,124,15,0.26)",
        perturb: "Aucune perturbation critique : esprit calme, clarté mentale et vision systémique active.",
        impact: "Décisions à faibles pertes : arbitrage à froid, coordination fluide avec le Staff et les 28 métiers.",
        conseil: "Maintenir le rythme et déléguer les tâches techniques pour protéger ce niveau."
      },
      6: {
        name: "CONQUÊTE", zone: "GEDOSANA™ · Pleine disponibilité", color: "#f4d58d", bg: "rgba(180,138,40,0.24)",
        perturb: "Zéro brouillard mental ni stress parasite : alignement total entre énergie, vision et action.",
        impact: "Décisions visionnaires : chaque écart est converti en valeur patrimoniale (Bâtiment Trophée Classe A).",
        conseil: "Utiliser ce pic pour les décisions structurantes, négociations clés et arbitrages long terme."
      }
    };
    const BAT_SPECIFIC = {
      sens: {
        1: "Perte totale de direction : vous ne voyez plus pourquoi investir dans ce bâtiment.",
        2: "Démotivation : les travaux et obligations PEB paraissent absurdes.",
        3: "Cap flou : vous agissez pour faire joli plutôt que pour la rentabilité.",
        4: "Direction retrouvée, mais encore sensible au doute face aux obstacles.",
        5: "Cap limpide : chaque euro investi sert la trajectoire Bâtiment Trophée.",
        6: "Sens profond et persévérance : aucun obstacle ne dévie votre cap."
      },
      vision: {
        1: "Tunnel cognitif : incapacité à voir l'état réel du patrimoine.",
        2: "Confusion entre prix affiché, travaux urgents et coût réel par jour.",
        3: "Lecture court terme uniquement, sans anticipation PEB à 15 ans.",
        4: "Lecture correcte du présent, mais anticipation encore partielle.",
        5: "Vision panoramique des Quadrants Miroirs (Énergie × Brique).",
        6: "Anticipation complète des cycles marché, PEB et opportunités."
      },
      serenite: {
        1: "Surcharge émotionnelle et panique face aux imprévus de chantier.",
        2: "Anxiété diffuse : procrastination et évitement des décisions difficiles.",
        3: "Irritabilité et décisions précipitées sous pression commerciale.",
        4: "Calme relatif en situation normale, tension en cas d'imprévu.",
        5: "Arbitrage posé à froid : délais vérifiés, risques maîtrisés.",
        6: "Sang-froid de champion : capacité à dire non et sécuriser les marges."
      },
      lucidite: {
        1: "Brouillard mental : impossible de décrypter un devis ou un diagnostic.",
        2: "Lenteur cognitive : les angles morts techniques passent inaperçus.",
        3: "Focus dispersé : vous confondez urgence et priorité financière.",
        4: "Compréhension claire des chiffres simples, fatigue sur les dossiers complexes.",
        5: "Décryptage rapide des CAM et du jargon des 28 acteurs.",
        6: "Précision chirurgicale : arbitrage instantané entre plusieurs scénarios."
      },
      cohesion: {
        1: "Isolement complet et rupture de confiance avec les intervenants.",
        2: "Méfiance : vous essayez de tout faire seul par crainte d'être trompé.",
        3: "Dialogue de sourds (Tour de Babel) et tensions en réunion.",
        4: "Relations correctes avec quelques acteurs, mais encore en silo.",
        5: "Staff 360° aligné autour d'objectifs chiffrés clairs.",
        6: "Leadership fluide : partenaires responsabilisés et confiance durable."
      },
      vitalite: {
        1: "Épuisement physique et mental : arrêt complet du pilotage.",
        2: "Fatigue chronique : les projets restent en pause pendant des mois.",
        3: "Énergie en dents de scie : coups de feu suivis de rechutes.",
        4: "Endurance suffisante au quotidien, baisse d'énergie en fin de semaine.",
        5: "Force constante : avancée régulière sans brûler vos réserves.",
        6: "Élan durable jusqu'au palier Bâtiment Trophée."
      }
    };
    const meta = LEVEL_META[lvl] || LEVEL_META[4];
    const specific = (BAT_SPECIFIC[batKey] && BAT_SPECIFIC[batKey][lvl]) || meta.perturb;
    return { ...meta, specific };
  };


  // ===== V78 · CALCULATEURS PICAM / DICAM / GICAM / VICAM (BATTERIES & CLASSES COMPÉTENCES) =====
  window.v78LoadCamLedger = function () {
    try {
      const raw = localStorage.getItem("teha_v78_cam_ledger");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return {};
  };
  window.v78CamLedger = window.v78CamLedger || window.v78LoadCamLedger();

  window.v78SaveCamEntry = function (scope, key) {
    const id = scope + ":" + key;
    const prefix = "v78_" + scope + "_" + key + "_";
    const picam = Math.max(0, Number((document.getElementById(prefix + "picam") || {}).value) || 0);
    const dicam = Math.max(0, Number((document.getElementById(prefix + "dicam") || {}).value) || 0);
    const gicam = Math.max(0, Number((document.getElementById(prefix + "gicam") || {}).value) || 0);
    const vicam = Math.max(0, Number((document.getElementById(prefix + "vicam") || {}).value) || 0);
    const hasLossEl = document.getElementById(prefix + "hasloss");
    const hasLoss = hasLossEl ? hasLossEl.value : "oui";
    const noteEl = document.getElementById(prefix + "note");
    const note = noteEl ? noteEl.value.trim() : "";

    window.v78CamLedger[id] = {
      picam, dicam, gicam, vicam, hasLoss, note,
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem("teha_v78_cam_ledger", JSON.stringify(window.v78CamLedger));
    } catch (e) {}

    // Mirror to Balance Narrative ledger total so everything stays connected
    if (window.tehaLossLedger && window.tehaLossLedger.entries) {
      const totalLoss = picam + dicam;
      const totalGain = gicam + vicam;
      if (totalLoss > 0 || totalGain > 0) {
        window.tehaLossLedger.entries["v78:" + id] = {
          id: "v78:" + id,
          type: scope === "bat" ? "batterie" : "competence",
          key,
          label: (scope === "bat" ? "Batterie " : "Compétence C") + key,
          lossEur: totalLoss,
          gainEur: totalGain,
          freq: "an",
          note,
          status: totalGain > totalLoss ? "vicam" : "perte",
          updatedAt: new Date().toISOString()
        };
        if (typeof window.v65SaveLedger === "function") window.v65SaveLedger();
      }
    }

    const msg = document.getElementById(prefix + "status");
    if (msg) {
      msg.innerHTML = `<span style="color:#6ee7b7; font-weight:700;">✓ Enregistré et appliqué</span> — Pertes (PICAM+DICAM) : <strong style="color:#fca5a5;">${(picam + dicam).toLocaleString("fr-FR")} €</strong> · Gains/Victoires (GICAM+VICAM) : <strong style="color:#f4d58d;">${(gicam + vicam).toLocaleString("fr-FR")} €</strong>`;
    }
    const sumEl = document.getElementById(prefix + "net");
    if (sumEl) {
      const net = (gicam + vicam) - (picam + dicam);
      sumEl.style.color = net >= 0 ? "#6ee7b7" : "#f87171";
      sumEl.textContent = (net >= 0 ? "+" : "") + net.toLocaleString("fr-FR") + " €";
    }
    if (typeof window.v79RefreshSeasonDashboard === "function") {
      window.v79RefreshSeasonDashboard();
    }
    if (typeof window.v84RefreshPanelStrip === "function") {
      window.v84RefreshPanelStrip();
    }
  };


  window.v88ToggleCamMode = function (prefix, mode) {
    const isGuided = mode === "guided";
    const gBox = document.getElementById(prefix + "guidedBox");
    const fBox = document.getElementById(prefix + "freeBox");
    const btnG = document.getElementById(prefix + "btnGuided");
    const btnF = document.getElementById(prefix + "btnFree");
    if (gBox) gBox.style.display = isGuided ? "flex" : "none";
    if (fBox) fBox.style.display = isGuided ? "none" : "grid";
    if (btnG) {
      btnG.classList.toggle("cockpit-lux-btn--gold", isGuided);
      btnG.style.fontWeight = isGuided ? "700" : "400";
    }
    if (btnF) {
      btnF.classList.toggle("cockpit-lux-btn--gold", !isGuided);
      btnF.style.fontWeight = !isGuided ? "700" : "400";
    }
    if (isGuided) window.v88RecomputeGuided(prefix);
  };

  window.v88RecomputeGuided = function (prefix) {
    const hrs = Math.max(0, Number((document.getElementById(prefix + "g_hrs") || {}).value) || 0);
    const rate = Math.max(0, Number((document.getElementById(prefix + "g_rate") || {}).value) || 0);
    const wks = Math.max(0, Number((document.getElementById(prefix + "g_wks") || {}).value) || 48);
    const monthlyDorm = Math.max(0, Number((document.getElementById(prefix + "g_dorm") || {}).value) || 0);
    const gainPct = Math.max(0, Math.min(100, Number((document.getElementById(prefix + "g_gpct") || {}).value) || 50));
    const vicamBonus = Math.max(0, Number((document.getElementById(prefix + "g_vbonus") || {}).value) || 0);

    const picam = Math.round(hrs * rate * wks);
    const dicam = Math.round(monthlyDorm * 12);
    const gicam = Math.round((picam + dicam) * (gainPct / 100));
    const vicam = Math.round(vicamBonus);

    const pEl = document.getElementById(prefix + "picam");
    const dEl = document.getElementById(prefix + "dicam");
    const gEl = document.getElementById(prefix + "gicam");
    const vEl = document.getElementById(prefix + "vicam");
    if (pEl) pEl.value = picam;
    if (dEl) dEl.value = dicam;
    if (gEl) gEl.value = gicam;
    if (vEl) vEl.value = vicam;

    const gp = document.getElementById(prefix + "gp_out");
    const gd = document.getElementById(prefix + "gd_out");
    const gg = document.getElementById(prefix + "gg_out");
    const gv = document.getElementById(prefix + "gv_out");
    if (gp) gp.textContent = picam.toLocaleString("fr-FR") + " €/an";
    if (gd) gd.textContent = dicam.toLocaleString("fr-FR") + " €/an";
    if (gg) gg.textContent = gicam.toLocaleString("fr-FR") + " €/an";
    if (gv) gv.textContent = vicam.toLocaleString("fr-FR") + " €";

    const sumEl = document.getElementById(prefix + "net");
    if (sumEl) {
      const net = (gicam + vicam) - (picam + dicam);
      sumEl.style.color = net >= 0 ? "#6ee7b7" : "#f87171";
      sumEl.textContent = (net >= 0 ? "+" : "") + net.toLocaleString("fr-FR") + " €";
    }
  };

  window.v78BuildCamCalcHtml = function (scope, key, titleLabel) {
    const id = scope + ":" + key;
    const prefix = "v78_" + scope + "_" + key + "_";
    const ent = (window.v78CamLedger && window.v78CamLedger[id]) || { picam: "", dicam: "", gicam: "", vicam: "", hasLoss: "oui", note: "" };
    const pVal = Number(ent.picam) || 0;
    const dVal = Number(ent.dicam) || 0;
    const gVal = Number(ent.gicam) || 0;
    const vVal = Number(ent.vicam) || 0;
    const net = (gVal + vVal) - (pVal + dVal);
    const hasSaved = (ent.picam !== "" || ent.dicam !== "" || ent.gicam !== "" || ent.vicam !== "");

    return `
      <div style="margin-top:8px; padding:14px 16px; border-radius:12px; background:rgba(3,9,22,0.92); border:1px solid rgba(244,213,141,0.42); display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:8px;">
          <div>
            <div style="font-size:8.6px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">
              CALCULATEUR D'ANGLES MORTS · ${titleLabel}
            </div>
            <div style="font-size:10px; color:#cbd5e1; margin-top:2px;">
              <strong>I</strong> = Industrialisé · <strong>A</strong> = Angles · <strong>M</strong> = Morts &nbsp;|&nbsp;
              <span style="color:#f87171;"><strong>P</strong> = Pertes</span> ·
              <span style="color:#fb923c;"><strong>D</strong> = Dormance</span> ·
              <span style="color:#6ee7b7;"><strong>G</strong> = Gains</span> ·
              <span style="color:#f4d58d;"><strong>V</strong> = Victoires</span>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:8px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.08em;">Solde net estimé</div>
            <div id="${prefix}net" class="elec-num" style="font-size:15px; font-weight:700; color:${net >= 0 ? '#6ee7b7' : '#f87171'};">${(net >= 0 ? "+" : "") + net.toLocaleString("fr-FR")} €</div>
          </div>
        </div>

        <!-- SÉLECTEUR DOUBLE MODE : MODE GUIDÉ (FORMULES AUTO) / MODE LIBRE (SAISIE DIRECTE) -->
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="display:inline-flex; gap:6px; padding:3px; border-radius:9px; background:rgba(2,6,16,0.9); border:1px solid rgba(147,197,253,0.28);">
            <button id="${prefix}btnGuided" type="button" class="cockpit-lux-btn" style="padding:5px 12px; font-size:8.6px; font-weight:400;" onclick="v88ToggleCamMode('${prefix}','guided')">
              Mode Guidé (formules auto)
            </button>
            <button id="${prefix}btnFree" type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 12px; font-size:8.6px; font-weight:700;" onclick="v88ToggleCamMode('${prefix}','free')">
              Mode Libre (saisie directe)
            </button>
          </div>
          <span style="font-size:9px; color:#94a3b8;">Passez d'un mode à l'autre : les montants restent synchronisés.</span>
        </div>

        <!-- MODE GUIDÉ : FORMULES AUTOMATIQUES -->
        <div id="${prefix}guidedBox" style="display:none; flex-direction:column; gap:8px; padding:10px 12px; border-radius:10px; background:rgba(6,16,34,0.86); border:1px solid rgba(125,211,252,0.34);">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px;">
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Heures perdues / semaine
              <input id="${prefix}g_hrs" type="number" min="0" step="0.5" value="2" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(248,113,113,0.45); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Coût horaire (€/h)
              <input id="${prefix}g_rate" type="number" min="0" step="5" value="75" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(248,113,113,0.45); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Semaines / an
              <input id="${prefix}g_wks" type="number" min="1" max="52" value="48" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(248,113,113,0.45); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Dormance / opportunité (€/mois)
              <input id="${prefix}g_dorm" type="number" min="0" step="50" value="250" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(251,146,60,0.45); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Part récupérable (% GICAM)
              <input id="${prefix}g_gpct" type="number" min="0" max="100" step="5" value="55" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(52,211,153,0.45); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
            <label style="display:flex; flex-direction:column; gap:3px; font-size:8.6px; color:#cbd5e1;">
              Victoire / gain capté (€ VICAM)
              <input id="${prefix}g_vbonus" type="number" min="0" step="50" value="0" oninput="v88RecomputeGuided('${prefix}')" style="padding:6px 8px; border-radius:6px; border:1px solid rgba(244,213,141,0.52); background:#02060f; color:#fff; font-size:11.5px; font-family:'JetBrains Mono',monospace;" />
            </label>
          </div>
          <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:7px; text-align:center; padding-top:4px; border-top:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:8.6px; color:#fca5a5;">PICAM auto : <strong id="${prefix}gp_out" class="elec-num">—</strong></div>
            <div style="font-size:8.6px; color:#fdba74;">DICAM auto : <strong id="${prefix}gd_out" class="elec-num">—</strong></div>
            <div style="font-size:8.6px; color:#6ee7b7;">GICAM auto : <strong id="${prefix}gg_out" class="elec-num">—</strong></div>
            <div style="font-size:8.6px; color:#f4d58d;">VICAM auto : <strong id="${prefix}gv_out" class="elec-num">—</strong></div>
          </div>
        </div>

        <!-- MODE LIBRE : SAISIE DIRECTE DES 4 MONTANTS EN EUROS -->
        <div id="${prefix}freeBox" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:9px;">
          <label style="display:flex; flex-direction:column; gap:4px; padding:8px 10px; border-radius:9px; background:rgba(127,29,29,0.22); border:1px solid rgba(248,113,113,0.48);">
            <span style="font-size:9px; font-weight:700; color:#fca5a5; letter-spacing:0.08em;">PICAM (€)</span>
            <span style="font-size:7.8px; color:#fecdd3;">Pertes industrialisées</span>
            <input id="${prefix}picam" type="number" min="0" step="10" placeholder="ex. 1200" value="${ent.picam === 0 ? 0 : (ent.picam || '')}" style="width:100%; padding:6px 8px; border-radius:6px; border:1px solid rgba(248,113,113,0.48); background:#02060f; color:#fff; font-size:12px; font-family:'JetBrains Mono',monospace;" />
          </label>

          <label style="display:flex; flex-direction:column; gap:4px; padding:8px 10px; border-radius:9px; background:rgba(154,52,18,0.22); border:1px solid rgba(251,146,60,0.48);">
            <span style="font-size:9px; font-weight:700; color:#fdba74; letter-spacing:0.08em;">DICAM (€)</span>
            <span style="font-size:7.8px; color:#ffedd5;">Dormance industrialisée</span>
            <input id="${prefix}dicam" type="number" min="0" step="10" placeholder="ex. 800" value="${ent.dicam === 0 ? 0 : (ent.dicam || '')}" style="width:100%; padding:6px 8px; border-radius:6px; border:1px solid rgba(251,146,60,0.48); background:#02060f; color:#fff; font-size:12px; font-family:'JetBrains Mono',monospace;" />
          </label>

          <label style="display:flex; flex-direction:column; gap:4px; padding:8px 10px; border-radius:9px; background:rgba(6,78,59,0.24); border:1px solid rgba(52,211,153,0.52);">
            <span style="font-size:9px; font-weight:700; color:#6ee7b7; letter-spacing:0.08em;">GICAM (€)</span>
            <span style="font-size:7.8px; color:#d1fae5;">Gains industrialisés</span>
            <input id="${prefix}gicam" type="number" min="0" step="10" placeholder="ex. 1500" value="${ent.gicam === 0 ? 0 : (ent.gicam || '')}" style="width:100%; padding:6px 8px; border-radius:6px; border:1px solid rgba(52,211,153,0.52); background:#02060f; color:#fff; font-size:12px; font-family:'JetBrains Mono',monospace;" />
          </label>

          <label style="display:flex; flex-direction:column; gap:4px; padding:8px 10px; border-radius:9px; background:rgba(120,83,16,0.24); border:1px solid rgba(244,213,141,0.58);">
            <span style="font-size:9px; font-weight:700; color:#f4d58d; letter-spacing:0.08em;">VICAM (€)</span>
            <span style="font-size:7.8px; color:#fef3c7;">Victoires industrialisées</span>
            <input id="${prefix}vicam" type="number" min="0" step="10" placeholder="ex. 2500" value="${ent.vicam === 0 ? 0 : (ent.vicam || '')}" style="width:100%; padding:6px 8px; border-radius:6px; border:1px solid rgba(244,213,141,0.58); background:#02060f; color:#fff; font-size:12px; font-family:'JetBrains Mono',monospace;" />
          </label>
        </div>

        <div style="display:grid; grid-template-columns:190px minmax(0, 1fr) auto; gap:8px; align-items:center;">
          <select id="${prefix}hasloss" style="padding:7px 9px; border-radius:7px; border:1px solid rgba(147,197,253,0.35); background:#02060f; color:#e2e8f0; font-size:10.5px;">
            <option value="oui" ${ent.hasLoss === "oui" ? "selected" : ""}>Pertes actives à ce niveau</option>
            <option value="non" ${ent.hasLoss === "non" ? "selected" : ""}>Aucune perte à ce niveau</option>
          </select>
          <input id="${prefix}note" type="text" placeholder="Note / exemple concret constaté..." value="${String(ent.note || '').replace(/"/g, '&quot;')}" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid rgba(147,197,253,0.3); background:#02060f; color:#e2e8f0; font-size:10.8px;" />
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:8px 16px; font-size:9.8px; font-weight:700; white-space:nowrap;" onclick="v78SaveCamEntry('${scope}', '${key}')">
            Enregistrer dans mon Tableau de bord TEHA™ →
          </button>
        </div>

        <div id="${prefix}status" style="font-size:10px; color:#94a3b8; min-height:14px;">
          ${hasSaved ? `<span style="color:#6ee7b7;">✓ Valeurs enregistrées</span> — Pertes : <strong style="color:#fca5a5;">${(pVal + dVal).toLocaleString("fr-FR")} €</strong> · Gains/Victoires : <strong style="color:#f4d58d;">${(gVal + vVal).toLocaleString("fr-FR")} €</strong>` : `Met à jour automatiquement votre <strong>Révélation TEHA™</strong> et votre <strong>liste des Conversions</strong>.`}
        </div>
      </div>
    `;
  };

  window.v75RenderZoomBatScreen = function (key, lvl) {
    const b = window.v71BatteryMeta.find(x => x.key === key) || window.v71BatteryMeta[0];
    const cur = Math.max(1, Math.min(6, Number(lvl) || 4));
    const info = window.v75LevelPerturbations(b.key, cur);
    const panel = document.getElementById("v75BatInfoScreen");
    if (!panel) return;
    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid ${info.color}55; padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:${info.color}; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">${info.zone}</div>
          <div style="font-family:'Cinzel',Georgia,serif; font-size:19px; color:#ffffff; font-weight:700; margin-top:2px;">
            NIVEAU ${cur}/6 · ${info.name}
          </div>
        </div>
        <span style="padding:4px 10px; border-radius:999px; font-size:9.5px; font-weight:700; color:${info.color}; background:${info.bg}; border:1px solid ${info.color}88;">
          ${b.name}
        </span>
      </div>

      <div style="display:flex; flex-direction:column; gap:9px; margin-top:2px;">
        <div style="padding:11px 13px; border-radius:10px; background:${info.bg}; border-left:3px solid ${info.color};">
          <div style="font-size:8.6px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:${info.color}; margin-bottom:3px;">
            Perturbations &amp; état à ce niveau (${b.name} · Niv. ${cur})
          </div>
          <div style="font-size:12.5px; color:#f8fafc; line-height:1.48;">${info.specific}</div>
          <div style="font-size:11px; color:#cbd5e1; line-height:1.42; margin-top:4px;">${info.perturb}</div>
        </div>

        <div style="padding:11px 13px; border-radius:10px; background:rgba(2,8,22,0.82); border:1px solid rgba(125,211,252,0.28);">
          <div style="font-size:8.6px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#7dd3fc; margin-bottom:3px;">
            Ce qui se passe sur vos décisions &amp; le bâtiment
          </div>
          <div style="font-size:12px; color:#e2e8f0; line-height:1.48;">${info.impact}</div>
        </div>

        <div style="padding:11px 13px; border-radius:10px; background:rgba(6,78,59,0.2); border:1px solid rgba(52,211,153,0.34);">
          <div style="font-size:8.6px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#6ee7b7; margin-bottom:3px;">
            Action de pilotage recommandée
          </div>
          <div style="font-size:12px; color:#ecfdf5; line-height:1.48;">${info.conseil}</div>
        </div>
      </div>

      ${window.v78BuildCamCalcHtml('bat', b.key, 'BATTERIE ' + b.name)}

      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-top:auto; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
          <span style="font-size:9px; color:#94a3b8; margin-right:3px;">Tester un niveau :</span>
          ${[1,2,3,4,5,6].map(n => {
            const bg = n <= 3 ? (n === 1 ? '#991b1b' : n === 2 ? '#dc2626' : '#d97706') : (n === 4 ? '#059669' : (n === 5 ? '#65a30d' : '#c8962e'));
            return `<button type="button" onclick="v71SetBatLevel('${b.key}', ${n}); v75SyncZoomBat('${b.key}', ${n});" style="width:28px; height:28px; border-radius:7px; border:1px solid ${n===cur?'#fff8d6':'rgba(148,163,184,0.32)'}; background:${n===cur?bg:'#071120'}; color:#fff; font-weight:700; font-size:11px; cursor:pointer;">${n}</button>`;
          }).join("")}
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.6px;" onclick="closeModal(); v154SetBioTab('balance');">Balance Narrative →</button>
      </div>
    `;
  };

  window.v75SyncZoomBat = function (key, lvl) {
    const bat = document.querySelector('#v75ZoomBatWrap mep-battery');
    if (bat && String(bat.getAttribute('level')) !== String(lvl)) {
      bat.setAttribute('level', String(lvl));
    }
    window.v75RenderZoomBatScreen(key, lvl);
  };

  window.v71OpenBatModal = function (key) {
    const b = window.v71BatteryMeta.find(x => x.key === key) || window.v71BatteryMeta[0];
    const levels = getLevels();
    const cur = Math.max(1, Math.min(6, Number(levels[b.key]) || 4));
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.cssText = "width:calc(100vw - 20px); max-width:none; height:calc(100vh - 20px); max-height:calc(100vh - 20px); padding:18px 24px; display:flex; flex-direction:column; gap:14px; overflow:auto;";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-bottom:1px solid rgba(244,213,141,0.38); padding-bottom:12px; flex-shrink:0;">
        <div>
          <div style="font-size:10px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">ZOOM PLEIN ÉCRAN · BATTERIE MEP · DIAGNOSTIC INTERACTIF</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:22px; color:#ffffff; margin-top:2px; font-weight:700;">${b.name} (${b.sub}) — Cliquez sur un niveau (1 → 6)</h3>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          ${window.v71BatteryMeta.map(x => `
            <button type="button" class="cockpit-lux-btn ${x.key === b.key ? 'is-active' : ''}" style="padding:6px 12px; font-size:9.5px;" onclick="v71OpenBatModal('${x.key}')">${x.name}</button>
          `).join("")}
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:7px 15px; font-size:10.5px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕ Fermer</button>
        </div>
      </div>

      <div style="flex:1; min-height:0; display:grid; grid-template-columns:minmax(340px, 430px) minmax(0, 1fr); gap:24px; align-items:stretch;">
        <!-- CAVITÉ INDÉPENDANTE ALLONGÉE POUR LA BATTERIE (DROITE, NON APLATIE, GRAND FORMAT) -->
        <div class="studio-digital-cavity" style="padding:20px 26px; border-radius:16px; border:1px solid rgba(244,213,141,0.38); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; overflow:auto;">
          <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700; text-align:center;">
            BATTERIE INDÉPENDANTE · VUE GRAND FORMAT
          </div>
          <div id="v75ZoomBatWrap" style="width:100%; max-width:340px; --mep-u: clamp(8.2px, 1.15vh, 11.2px); display:flex; align-items:center; justify-content:center; margin:auto 0;">
            <mep-battery battery="${b.key}" level="${cur}"></mep-battery>
          </div>
        </div>

        <!-- PANNEAU SÉPARÉ À DROITE : DIAGNOSTIC & EXPLICATIONS -->
        <div id="v75BatInfoScreen" class="studio-digital-cavity" style="padding:24px 28px; border-radius:16px; display:flex; flex-direction:column; gap:16px; overflow:auto;"></div>
      </div>
    `;
    modal.classList.add("is-open");
    window.v75RenderZoomBatScreen(b.key, cur);

    const wrap = document.getElementById("v75ZoomBatWrap");
    if (wrap) {
      wrap.addEventListener("mep-change", function (e) {
        if (e.detail && e.detail.battery) {
          v71SetBatLevel(e.detail.battery, e.detail.level);
          window.v75RenderZoomBatScreen(e.detail.battery, e.detail.level);
        }
      });
      wrap.addEventListener("mep-lock-click", function (e) {
        if (e.detail && e.detail.battery) {
          window.v75RenderZoomBatScreen(e.detail.battery, e.detail.level);
        }
      });
      wrap.addEventListener("mep-zone-info", function (e) {
        if (e.detail && e.detail.zone && typeof window.v74OpenZoneInfoModal === "function") {
          window.v74OpenZoneInfoModal(e.detail.zone);
        }
      });
    }
  };

  window.v71OpenBatCardInfo = function (cardKey) {
    const MAP = {
      socle: {
        kicker: "ÉTAPE 01 · AVANT LE DÉFI",
        title: "Socle d'énergie quotidien (Profil quotidien)",
        color: "#6ee7b7",
        body: "Avant qu'un défi n'arrive, vos 6 batteries reflètent déjà votre profil énergétique quotidien (Lundi : Sens · Mardi : Vision · Mercredi : Sérénité · Jeudi : Lucidité · Vendredi : Relation · Samedi : Vitalité). C'est l'état de départ de vos batteries.",
        cta: "Ouvrir les Journées →",
        action: "closeModal(); v154SetBioTab('journee');"
      },
      balance: {
        kicker: "ÉTAPE 02 · BALANCE NARRATIVE",
        title: "Crée le récit fondateur des résultats",
        color: "#f4d58d",
        body: "Le défi arrive et agit sur vos 6 batteries (avant → après). Les <strong>8 interrupteurs biochimiques</strong> formatent le défi et la Balance Narrative crée le <strong>Récit fondateur des résultats</strong> (DANGERSTORY, BUILDSTORY ou CONQUESTSTORY).",
        cta: "Ouvrir la Balance Narrative →",
        action: "closeModal(); v154SetBioTab('balance');"
      },
      biochimie: {
        kicker: "ÉTAPE 03 · BIOCHIMIE DE LA DÉCISION",
        title: "Crée l'altitude décisionnelle",
        color: "#7dd3fc",
        body: "Le récit fondateur active directement votre biochimie interne : <strong>CORTISOL++™</strong> (alerte & survie), <strong>TRANSITION · T</strong> (stabilisation) ou <strong>GEDOSANA™</strong> (clarté & endurance). C'est cette biochimie qui crée l'altitude décisionnelle — visible sur vos 6 batteries.",
        cta: "Ouvrir la Biochimie →",
        action: "closeModal(); v154SetBioTab('biochimie');"
      },
      attitude: {
        kicker: "ÉTAPE 04 · ALTITUDE DÉCISIONNELLE",
        title: "Active un modèle de fonctionnement",
        color: "#fb923c",
        body: "Votre <strong>altitude décisionnelle</strong> (Classes F → A) active directement un modèle de fonctionnement : <strong>Pompier</strong> (réaction & protection), <strong>Architecte</strong> (plan & action) ou <strong>Champion</strong> (identité & conquête).",
        cta: "Ouvrir Altitude Décisionnelle →",
        action: "closeModal(); v154SetBioTab('altitude');"
      },
      resultats: {
        kicker: "ÉTAPE 05 · CLASSE DE RÉSULTATS",
        title: "Produite par le modèle de fonctionnement",
        color: "#a3e635",
        body: "Chaque modèle de fonctionnement produit sa classe de résultats : <strong>Pertes</strong> (Zones 1–3 · F–D, mode Pompier), <strong>Gains</strong> (Zone 4 · C–B, mode Architecte) ou <strong>Victoires</strong> (Zone A · Classe A, mode Champion).",
        cta: "Ouvrir 05 · Classe de résultats →",
        action: "closeModal(); v154SetBioTab('classe_resultats');"
      }
    };
    const d = MAP[cardKey] || MAP.socle;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "540px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid ${d.color}66; padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:${d.color}; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">${d.kicker}</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${d.title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:10px;">${d.body}</p>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:14px;">
        <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="${d.action}">${d.cta}</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v74OpenZoneInfoModal = function (zone) {
    const ZMAP = {
      gedosana: {
        kicker: "ZONE A · RÉGÉNÉRATION HAUTE",
        title: "GEDOSANA™ — Biochimie de la performance",
        color: "#a3e635",
        body: "Les niveaux <strong>5 et 6</strong> placent le pilote en zone <strong>GEDOSANA™</strong> : clarté mentale, calme émotionnel, vision panoramique et endurance décisionnelle. C’est la zone qui produit des <strong>décisions à faibles pertes</strong> et un Bâtiment Trophée.",
        cta: "Voir la Biochimie complète →",
        action: "closeModal(); v154SetBioTab('biochimie');"
      },
      transition: {
        kicker: "NIVEAU 4 · ZONE DE TRANSITION",
        title: "T — Transition (Équilibre instable)",
        color: "#059669",
        body: "Le niveau <strong>4 (T · Transition)</strong> marque la frontière entre la dette de régénération (CORTISOL++™) et la pleine performance (GEDOSANA™). Un arbitrage sous pression peut faire rebasculer vers les niveaux 1–3 ; une bonne préparation fait monter vers la <strong>Zone A</strong>.",
        cta: "Ouvrir la Balance Narrative →",
        action: "closeModal(); v154SetBioTab('balance');"
      },
      cortisol: {
        kicker: "NIVEAUX 1–3 · DETTE DE RÉGÉNÉRATION",
        title: "CORTISOL++™ — Biochimie de la survie",
        color: "#ef4444",
        body: "Aux niveaux <strong>1, 2 et 3</strong>, la dette de régénération déclenche un état <strong>CORTISOL++™</strong> : stress chronique, vision rétrécie, fatigue décisionnelle et réactions à chaud. Ce sont les <strong>pertes primaires</strong> qui industrialisent les pertes financières, matérielles, de temps et relationnelles.",
        cta: "Diagnostiquer sur la Balance →",
        action: "closeModal(); v154SetBioTab('balance');"
      }
    };
    const d = ZMAP[zone] || ZMAP.gedosana;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "520px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid ${d.color}66; padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:${d.color}; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">${d.kicker}</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${d.title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:10px;">${d.body}</p>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:14px;">
        <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="${d.action}">${d.cta}</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v72UpdateBatLocks = function (batKey, lvl) {
    const col = document.querySelector('.v72-bat-col[data-bat="' + batKey + '"]');
    if (!col) return;
    const cur = Math.max(1, Math.min(6, Number(lvl) || 4));
    col.querySelectorAll('.v72-lock-cell').forEach(cell => {
      const n = Number(cell.dataset.n);
      const isOpen = n <= cur;
      const colHex = n >= 5 ? "#6ee7b7" : (n === 4 ? "#fde68a" : "#fca5a5");
      cell.classList.toggle("is-open", isOpen);
      cell.classList.toggle("is-active", n === cur);
      cell.innerHTML = isOpen
        ? `<svg width="11" height="12" viewBox="0 0 24 24" fill="none" stroke="${colHex}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/></svg>`
        : `<svg width="11" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(148,163,184,0.55)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
    });
  };

  function buildBatteriesPageHtml() {
    const levels = getLevels();
    const lockSvg = (isOpen, n) => {
      const colHex = n >= 5 ? "#6ee7b7" : (n === 4 ? "#fde68a" : "#fca5a5");
      return isOpen
        ? `<svg width="11" height="12" viewBox="0 0 24 24" fill="none" stroke="${colHex}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/></svg>`
        : `<svg width="11" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(148,163,184,0.55)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
    };

    const colsHtml = window.v71BatteryMeta.map(b => {
      const cur = Math.max(1, Math.min(6, Number(levels[b.key]) || 4));
      const locksHtml = [6, 5, 4, 3, 2, 1].map(n => {
        const isOpen = n <= cur;
        const zoneCls = n >= 5 ? "is-g" : (n === 4 ? "is-y" : "is-r");
        return `<button type="button" class="v72-lock-cell ${zoneCls} ${isOpen ? 'is-open' : ''} ${n === cur ? 'is-active' : ''}" data-n="${n}" onclick="v71SetBatLevel('${b.key}', ${n})" title="${b.name} · Niveau ${n}/6">${lockSvg(isOpen, n)}</button>`;
      }).join("");

      return `
        <div class="v72-bat-col" data-bat="${b.key}">
          <div class="v185-bat-gng-row" style="gap:5px; margin-bottom:4px;">
            <span class="v189-bat-gng-badge">CHECK-LIST GO / NO-GO</span>
            <button type="button" class="v88-inline-i-btn" style="margin-left:0; width:16px; height:16px; min-width:16px; font-size:9.5px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatModal('${b.key}')" title="${b.name} : Check-list GO / NO-GO (1–3 = NO-GO · 4–6 = GO)">i</button>
          </div>
          <div class="v72-bat-top" style="justify-content:center;">
            <button type="button" class="v71-zoom-btn" onclick="v71OpenBatModal('${b.key}')">⌕ ZOOM</button>
          </div>

          <div class="v72-bat-shell">
            <!-- VRAIE BATTERIE <mep-battery> : GEDOSANA/T/CORTISOL++ & cadenas INTÉGRÉS à l'intérieur -->
            <div class="v72-real-bat">
              <mep-battery battery="${b.key}" level="${cur}"></mep-battery>
            </div>
          </div>


        </div>
      `;
    }).join("");

    return `
      <style>
        .v71-wrap { display:flex; flex-direction:column; gap:14px; padding:6px 2px 4px; }
        .v71-head { text-align:center; padding:4px 8px 6px; }
        .v71-head h2 {
          font-family:'Cinzel',Georgia,serif; font-size:clamp(19px, 2.2vw, 27px); font-weight:700;
          letter-spacing:0.08em; margin:0;
          background:linear-gradient(125deg, #c99a32 0%, #f7df94 35%, #fff8db 55%, #dfb448 80%, #b38424 100%);
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
        }
        .v71-head p { font-size:12px; color:#e2e8f0; margin-top:5px; line-height:1.4; }
        .v72-bat-stage {
          display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:12px;
          padding:16px 12px; border-radius:14px;
          background:linear-gradient(180deg, rgba(14,20,32,0.94) 0%, rgba(4,8,16,0.99) 100%);
          border:1px solid rgba(148,163,184,0.28);
          box-shadow:inset 0 2px 16px rgba(0,0,0,0.9);
          align-items:start;
        }
        @media (max-width: 1200px) { .v72-bat-stage { grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px; } }
        @media (max-width: 680px)  { .v72-bat-stage { grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; } }
        .v72-bat-col { display:flex; flex-direction:column; align-items:center; gap:7px; min-width:0; }
        .v72-bat-top { width:100%; display:flex; justify-content:space-between; align-items:center; gap:6px; padding:0 2px; }
        .v71-zoom-btn {
          padding:2px 10px; border-radius:999px; font-family:'Inter',sans-serif; font-size:8.6px; font-weight:700;
          letter-spacing:0.06em; color:#1a1102; cursor:pointer;
          background:linear-gradient(180deg, #fff3c4 0%, #e5be53 55%, #b88928 100%);
          border:1px solid rgba(255,248,220,0.8);
        }
        .v72-bat-shell {
          width:100%; max-width:215px; margin:0 auto;
          display:flex; align-items:stretch; justify-content:center;
        }
        .v72-zone-rail {
          display:grid; grid-template-rows:2fr 1fr 3fr; gap:3px;
          padding:76px 0 66px;
        }
        .v72-zr {
          writing-mode:vertical-rl; transform:rotate(180deg);
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          border-radius:5px; padding:3px 1px; cursor:pointer; text-align:center; overflow:hidden;
          border:1px solid rgba(255,255,255,0.18);
          transition:filter 0.15s ease;
        }
        .v72-zr:hover { filter:brightness(1.18); }
        .v72-zr span { font-size:6.2px; font-weight:800; letter-spacing:0.03em; color:#fff; line-height:1; white-space:nowrap; }
        .v72-zr small { font-size:4.4px; letter-spacing:0.02em; color:rgba(255,255,255,0.86); margin-top:2px; line-height:1; white-space:nowrap; }
        .v72-zr--g { background:linear-gradient(180deg, #059669 0%, #022c22 100%); border-color:rgba(110,231,183,0.58); }
        .v72-zr--y { background:linear-gradient(180deg, #b45309 0%, #451a03 100%); border-color:rgba(253,230,138,0.58); }
        .v72-zr--r { background:linear-gradient(180deg, #b91c1c 0%, #450a0a 100%); border-color:rgba(252,165,165,0.58); }
        .v72-real-bat {
          min-width:0; width:100%; display:flex; align-items:center; justify-content:center;
          --mep-u: clamp(4.8px, 0.52vw, 6.2px);
        }
        .v72-real-bat mep-battery { width:100%; }
        .v72-lock-rail {
          display:grid; grid-template-rows:repeat(6, 1fr); gap:3px;
          padding:76px 0 66px;
        }
        .v72-lock-cell {
          display:flex; align-items:center; justify-content:center;
          border-radius:5px; cursor:pointer;
          background:rgba(10,14,24,0.85);
          border:1px solid rgba(255,255,255,0.09);
          transition:transform 0.12s ease, border-color 0.15s ease, background 0.15s ease;
        }
        .v72-lock-cell:hover { transform:scale(1.06); }
        .v72-lock-cell.is-open.is-g { background:rgba(6,78,59,0.48); border-color:rgba(52,211,153,0.55); }
        .v72-lock-cell.is-open.is-y { background:rgba(120,53,15,0.45); border-color:rgba(251,191,36,0.55); }
        .v72-lock-cell.is-open.is-r { background:rgba(127,29,29,0.45); border-color:rgba(248,113,113,0.55); }
        .v72-lock-cell.is-active { box-shadow:0 0 8px rgba(255,255,255,0.38); border-color:#fff8d6 !important; }
        .v72-bat-meta { text-align:center; line-height:1.25; }
        .v71-bat-name { font-family:'Cinzel',Georgia,serif; font-size:13px; font-weight:700; color:#f4d58d; letter-spacing:0.06em; }
        .v71-bat-day { font-size:9.5px; color:#cbd5e1; margin-top:1px; }
        .v71-bat-sub { font-size:9px; color:#94a3b8; }
        .v71-cards-cavity {
          padding:12px; border-radius:15px;
          background:linear-gradient(180deg, rgba(6,10,18,0.96) 0%, rgba(2,4,9,0.99) 100%);
          border:1px solid rgba(148,163,184,0.24);
          box-shadow:inset 0 4px 16px rgba(0,0,0,0.94), 0 1px 0 rgba(255,255,255,0.06);
        }
        .v71-cards-4 { display:grid; grid-template-columns:1fr 1.25fr 1fr 1fr; gap:12px; }
        .v71-cards-5 { display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:10px; }
        @media (max-width: 1280px) { .v71-cards-5 { grid-template-columns:repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 780px)  { .v71-cards-5 { grid-template-columns:1fr; } }
        @media (max-width: 1080px) { .v71-cards-4 { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 640px)  { .v71-cards-4 { grid-template-columns:1fr; } }
        .v71-info-card {
          position:relative; display:flex; flex-direction:column; justify-content:space-between; gap:10px;
          padding:14px 10px 13px 12px; border-radius:12px; overflow:hidden;
          background-color:#040d1d;
          background-image:
            radial-gradient(88% 58% at 50% 0%, rgba(56,189,248,0.16) 0%, rgba(14,70,115,0.06) 58%, rgba(2,6,15,0.97) 100%),
            linear-gradient(rgba(100,175,235,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,175,235,0.06) 1px, transparent 1px);
          background-size:100% 100%, 20px 20px, 20px 20px;
          border:1px solid rgba(125,211,252,0.34);
          box-shadow:inset 0 3px 14px rgba(0,0,0,0.88), inset 0 1px 0 rgba(186,230,253,0.14), 0 10px 24px rgba(0,0,0,0.68);
          transition:transform 0.16s ease, border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .v71-info-card::before {
          content:""; position:absolute; top:0; left:14%; right:14%; height:1.4px;
          background:linear-gradient(90deg, transparent, rgba(125,211,252,0.85), #ffffff, rgba(125,211,252,0.85), transparent);
          box-shadow:0 1px 10px rgba(56,189,248,0.72);
          pointer-events:none;
        }
        .v71-info-card::after {
          content:""; position:absolute; left:0; top:16%; bottom:16%; width:3px; border-radius:0 3px 3px 0;
          background:linear-gradient(180deg, #fff5cc 0%, #e5be53 50%, #8c6414 100%);
          opacity:0.88; pointer-events:none;
        }
        .v71-info-card:hover {
          transform:translateY(-2px);
          border-color:rgba(244,213,141,0.65);
          box-shadow:inset 0 3px 14px rgba(0,0,0,0.88), 0 0 20px rgba(56,189,248,0.16), 0 14px 28px rgba(0,0,0,0.8);
        }
        .v71-ic-head { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding-bottom:7px; border-bottom:1px solid rgba(147,197,253,0.16); }
        .v71-ic-title { font-family:'Cinzel',Georgia,serif; font-size:clamp(6.8px, 0.56vw, 8.2px); font-weight:700; letter-spacing:0.01em; line-height:1.25; white-space:nowrap;
          background:linear-gradient(125deg, #d4a12a 0%, #f7df94 42%, #fff8db 62%, #d4a12a 100%);
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
          display:inline;
        }
        .v88-inline-i-btn {
          display:inline-flex; align-items:center; justify-content:center;
          width:17px; height:17px; min-width:17px; border-radius:50%;
          margin-left:6px; padding:0; vertical-align:middle;
          background:#02050c; border:1.2px solid #f4d58d; color:#f4d58d;
          font-family:Georgia,serif; font-style:italic; font-weight:700; font-size:10.5px; line-height:1;
          cursor:pointer; box-shadow:0 0 8px rgba(244,213,141,0.28);
          transition:transform 0.14s ease, background 0.14s ease, color 0.14s ease;
          -webkit-text-fill-color:#f4d58d;
        }
        .v88-inline-i-btn:hover {
          background:#f4d58d; color:#05070c; -webkit-text-fill-color:#05070c; transform:scale(1.12);
        }
        .v71-ic-sub { font-size:9.4px; color:#93c5fd; margin-top:2px; font-weight:500; }
        .v71-ic-body { font-size:10.3px; color:#e2e8f0; line-height:1.48; }
        .v71-ic-body ul { margin:0; padding-left:14px; display:flex; flex-direction:column; gap:3.5px; }
        .v71-ic-foot { display:flex; justify-content:flex-end; margin-top:2px; padding-top:7px; border-top:1px solid rgba(255,255,255,0.06); }
        .v71-page-btn {
          padding:5px 13px; border-radius:7px; font-family:'Inter',sans-serif; font-size:9.8px; font-weight:700;
          color:#1a1102; cursor:pointer;
          background:linear-gradient(180deg, #fff3c4 0%, #e5be53 50%, #b88928 100%);
          border:1px solid rgba(255,248,220,0.85);
          box-shadow:0 3px 10px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.75);
        }
        .v71-days-mini { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:4px 8px; font-size:9.2px; color:#e2e8f0; }
        .v71-days-mini strong { color:#f4d58d; display:block; font-size:8.6px; }
      </style>

      <div class="v71-wrap">
        <div class="v71-head">
          <h2>LES 6 BATTERIES MEP</h2>
          <div style="font-size:13px; font-weight:400; color:#f4d58d; letter-spacing:0.06em; margin-top:4px;">Votre ingénierie intérieure qui fabrique les résultats</div>
          <p>Dans un bâtiment, l’ingénieur conçoit le modèle de performance une fois pour toutes (lu sur le disque).<br/>Chez l’humain, les modèles de performance sont recalculés <strong>à tout moment</strong> : ce sont vos batteries qui activent, qui désactivent — et qui décident si vous perdez ou si vous gagnez.</p>
        </div>

        <div id="v72BatPageStage" class="v72-bat-stage">
          ${colsHtml}
        </div>

        <div class="v71-cards-cavity">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; padding:8px 13px; margin-bottom:10px; border-radius:9px; background:rgba(4,12,28,0.88); border:1px solid rgba(244,213,141,0.34); font-size:9.4px; color:#cbd5e1; letter-spacing:0.03em;">
            <span style="color:#f4d58d; font-weight:700; letter-spacing:0.1em; text-transform:uppercase;">⚡ Comment ces résultats naissent — La Fabrique des Résultats</span>
            <span>Du socle quotidien à la classe de résultats, voici le mécanisme que vos <strong>6 batteries</strong> rendent lisible <strong>à tout moment</strong> :</span>
          </div>
          <div class="v71-cards-5">
          <!-- 01 · SOCLE QUOTIDIEN -->
          <div class="v71-info-card">
            <div>
              <div class="v71-ic-head">
                <div>
                  <div style="display:flex; align-items:center; flex-wrap:nowrap; gap:4px;"><span class="v71-ic-title">01 · SOCLE QUOTIDIEN TEHA™</span></div>
                  <div class="v71-ic-sub">Profil quotidien · Batteries avant le défi</div>
                  <div style="margin-top:5px; display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><span class="v189-card-gng-badge">CHECK-LIST GO / NO-GO</span><button type="button" class="v88-inline-i-btn" style="margin-left:0; width:15px; height:15px; min-width:15px; font-size:9px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatCardInfo('socle')" title="En savoir plus">i</button></div>
                </div>
              </div>
              <div class="v71-days-mini" style="margin-top:8px;">
                <div><strong>01 · Repas</strong>Totale</div>
                <div><strong>02 · Repos</strong>Profonde</div>
                <div><strong>03 · Réconfort</strong>Émotionnelle</div>
                <div><strong>04 · Relaxation</strong>Nerveuse</div>
                <div><strong>05 · Rangement</strong>Cognitive</div>
                <div><strong>06 · Relations</strong>Affective</div>
                <div style="grid-column:span 3;"><strong>07 · Ressources</strong>Régénération financière</div>
              </div>
            </div>
            <div class="v71-ic-foot">
              <button type="button" class="v71-page-btn" onclick="v154SetBioTab('journee')">Page →</button>
            </div>
          </div>

          <!-- 02 · BALANCE NARRATIVE -->
          <div class="v71-info-card">
            <div>
              <div class="v71-ic-head">
                <div>
                  <div style="display:flex; align-items:center; flex-wrap:nowrap; gap:4px;"><span class="v71-ic-title">02 · BALANCE NARRATIVE TEHA™</span></div>
                  <div class="v71-ic-sub">Crée le récit fondateur des résultats</div>
                  <div style="margin-top:5px; display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><span class="v189-card-gng-badge">CHECK-LIST GO / NO-GO</span><button type="button" class="v88-inline-i-btn" style="margin-left:0; width:15px; height:15px; min-width:15px; font-size:9px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatCardInfo('balance')" title="En savoir plus">i</button></div>
                </div>
              </div>
              <div class="v71-ic-body" style="margin-top:8px;">
                <ul>
                  <li>Mesure l’impact du défi sur vos <strong>6 batteries</strong> (avant → après).</li>
                  <li>Génère <em>DANGERSTORY</em>, <em>BUILDSTORY</em> ou <em>CONQUESTSTORY</em>.</li>
                </ul>
              </div>
            </div>
            <div class="v71-ic-foot">
              <button type="button" class="v71-page-btn" onclick="v154SetBioTab('balance')">Page →</button>
            </div>
          </div>

          <!-- 03 · BIOCHIMIE DE LA DÉCISION -->
          <div class="v71-info-card">
            <div>
              <div class="v71-ic-head">
                <div>
                  <div style="display:flex; align-items:center; flex-wrap:nowrap; gap:4px;"><span class="v71-ic-title">03 · BIOCHIMIE DE LA DÉCISION TEHA™</span></div>
                  <div class="v71-ic-sub">Crée l’altitude décisionnelle</div>
                  <div style="margin-top:5px; display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><span class="v189-card-gng-badge">LECTURE</span><button type="button" class="v88-inline-i-btn" style="margin-left:0; width:15px; height:15px; min-width:15px; font-size:9px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatCardInfo('biochimie')" title="En savoir plus">i</button></div>
                </div>
              </div>
              <div class="v71-ic-body" style="margin-top:8px;">
                <ul>
                  <li><strong style="color:#f87171;">CORTISOL++™</strong> : alerte &amp; survie.</li>
                  <li><strong style="color:#fbbf24;">TRANSITION · T</strong> : stabilisation.</li>
                  <li><strong style="color:#a3e635;">GEDOSANA™</strong> : clarté &amp; endurance.</li>
                </ul>
              </div>
            </div>
            <div class="v71-ic-foot">
              <button type="button" class="v71-page-btn" onclick="v154SetBioTab('biochimie')">Page →</button>
            </div>
          </div>

          <!-- 04 · ALTITUDE DÉCISIONNELLE -->
          <div class="v71-info-card">
            <div>
              <div class="v71-ic-head">
                <div>
                  <div style="display:flex; align-items:center; flex-wrap:nowrap; gap:4px;"><span class="v71-ic-title">04 · ALTITUDE DE LA DÉCISION TEHA™</span></div>
                  <div class="v71-ic-sub">Active un modèle de fonctionnement</div>
                  <div style="margin-top:5px; display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><span class="v189-card-gng-badge">CHECK-LIST GO / NO-GO</span><button type="button" class="v88-inline-i-btn" style="margin-left:0; width:15px; height:15px; min-width:15px; font-size:9px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatCardInfo('attitude')" title="En savoir plus">i</button></div>
                </div>
              </div>
              <div class="v71-ic-body" style="margin-top:8px;">
                <ul>
                  <li><strong>Pompier</strong> : réaction &amp; protection.</li>
                  <li><strong>Architecte</strong> : plan &amp; action.</li>
                  <li><strong>Champion</strong> : identité &amp; conquête.</li>
                </ul>
              </div>
            </div>
            <div class="v71-ic-foot">
              <button type="button" class="v71-page-btn" onclick="v154SetBioTab('altitude')">Page →</button>
            </div>
          </div>

          <!-- 05 · CLASSE DE RÉSULTATS -->
          <div class="v71-info-card">
            <div>
              <div class="v71-ic-head">
                <div>
                  <div style="display:flex; align-items:center; flex-wrap:nowrap; gap:4px;"><span class="v71-ic-title">05 · CLASSE DE RÉSULTATS TEHA™</span></div>
                  <div class="v71-ic-sub">Produite par le modèle de fonctionnement</div>
                  <div style="margin-top:5px; display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><span class="v189-card-gng-badge">BILAN</span><button type="button" class="v88-inline-i-btn" style="margin-left:0; width:15px; height:15px; min-width:15px; font-size:9px; border-color:#a3e635; color:#bef264; -webkit-text-fill-color:#bef264;" onclick="v71OpenBatCardInfo('resultats')" title="En savoir plus">i</button></div>
                </div>
              </div>
              <div class="v71-ic-body" style="margin-top:8px;">
                <ul>
                  <li><strong style="color:#f87171;">Pertes</strong> (Zones 1–3 · F–D).</li>
                  <li><strong style="color:#6ee7b7;">Gains</strong> (Zone 4 · C–B).</li>
                  <li><strong style="color:#f4d58d;">Victoires</strong> (Zone A · Classe A).</li>
                </ul>
              </div>
            </div>
            <div class="v71-ic-foot">
              <button type="button" class="v71-page-btn" onclick="v154SetBioTab('classe_resultats')">Page →</button>
            </div>
          </div>
        </div></div>

        <div class="v69-banner">
          LA TRIPLE CONQUÊTE : ZONE A (BATTERIES MEP) → DÉCISIONS À FAIBLES PERTES → BÂTIMENT À FAIBLES PERTES
        </div>
      </div>
    `;
  }

  // ===== V66 · DONNÉES OFFICIELLES BIOCHIMIE MEP (GEDOSANA™ vs CORTISOL++™) =====
  const V66_GEDOSANA = [
    { code: "G", name: "GABA", role: "Calme intérieur, réduction du stress", low: "Pas de calme intérieur, surcharge et effondrement sous la pression.", high: "Frein intérieur qui permet de relâcher la pression, rester calme et garder la maîtrise." },
    { code: "E", name: "Endorphines", role: "Euphorie, résistance, endurance", low: "Pas de plaisir dans l'effort, fatigue, abandon prématuré.", high: "Transforme l'effort en endurance et aide à franchir les obstacles sans s'épuiser." },
    { code: "D", name: "Dopamine", role: "Projection, motivation, poursuite", low: "Manque de motivation, perte de désir et d'action.", high: "Carburant du désir d'agir : déclenche l'impulsion et pousse à viser l'objectif." },
    { code: "O", name: "Ocytocine", role: "Confiance, appartenance, loyauté", low: "Perte de confiance, isolement émotionnel et social.", high: "Ciment des relations fortes : permet de fédérer, inspirer confiance et déléguer." },
    { code: "S", name: "Sérotonine", role: "Stabilité, statut, leadership", low: "Décisions biaisées, leadership affaibli, instabilité émotionnelle.", high: "Stabilise l'humeur, régule le stress et sécurise la posture de dirigeant." },
    { code: "A", name: "Acétylcholine", role: "Cognition, précision, prise de décision", low: "Pas de décision stratégique, lenteur et perte d'opportunités.", high: "Aiguise les raisonnements, accélère l'apprentissage et la clarté de décision." },
    { code: "N", name: "Noradrénaline", role: "Vigilance, focus, stratégie", low: "Perte de vigilance et de focus sur l'enjeu prioritaire.", high: "Garde l'esprit en état d'alerte maîtrisé et focalisé sur l'instant décisif." },
    { code: "A", name: "Adrénaline", role: "Passage à l'action, intensité", low: "Manque d'énergie immédiate : on reste spectateur de l'action.", high: "Déclenche la puissance instantanée pour passer concrètement à l'action." }
  ];

  const V66_CORTISOL_BRAKES = [
    { title: "Manque de motivation", desc: "Baisse significative de la motivation, perte de désir et d'engagement." },
    { title: "Isolement social", desc: "Méfiance exacerbée, isolement émotionnel et social." },
    { title: "Instabilité émotionnelle", desc: "Anxiété, irritabilité, colère, déprime." },
    { title: "Manque de vision d'ensemble", desc: "Focalisation excessive sur les détails, perte de la vision globale." },
    { title: "Manque de confiance", desc: "Augmentation du doute, perte de confiance en soi et en autrui." },
    { title: "Moins de plaisir dans l'effort", desc: "Fatigue physique et mentale, sentiment d'épuisement." }
  ];

  window.v66BioVisual = window.v66BioVisual || "fleur";
  window.v66SelHormIdx = (typeof window.v66SelHormIdx === "number") ? window.v66SelHormIdx : 2; // Dopamine

  window.v66SetBioVisual = function (mode) {
    window.v66BioVisual = mode === "roue" ? "roue" : "fleur";
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "biochimie") window.renderBioPatrimonialFocus(screen);
  };

  window.v66SelectHormone = function (idx) {
    window.v66SelHormIdx = Math.max(0, Math.min(V66_GEDOSANA.length - 1, Number(idx) || 0));
    const h = V66_GEDOSANA[window.v66SelHormIdx];
    const box = document.getElementById("v66HormDetailBox");
    if (box) {
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong style="color:#f4d58d; font-size:14px;">[${h.code}] ${h.name}</strong>
          <span style="font-size:9px; color:#6ee7b7; border:1px solid rgba(52,211,153,0.45); border-radius:999px; padding:2px 8px;">${h.role}</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
          <div style="padding:8px 10px; border-radius:8px; background:rgba(127,29,29,0.22); border:1px solid rgba(248,113,113,0.35); font-size:10.5px; color:#fecaca; line-height:1.42;">
            <strong style="display:block; font-size:8.4px; text-transform:uppercase; letter-spacing:0.1em; color:#f87171; margin-bottom:2px;">Sans / en déficit</strong>
            ${h.low}
          </div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(6,78,59,0.24); border:1px solid rgba(52,211,153,0.4); font-size:10.5px; color:#d1fae5; line-height:1.42;">
            <strong style="display:block; font-size:8.4px; text-transform:uppercase; letter-spacing:0.1em; color:#34d399; margin-bottom:2px;">En zone haute GEDOSANA™</strong>
            ${h.high}
          </div>
        </div>
      `;
    }
    document.querySelectorAll(".v66-horm-pill").forEach((btn, i) => {
      btn.classList.toggle("is-on", i === window.v66SelHormIdx);
      btn.style.borderColor = i === window.v66SelHormIdx ? "#f4d58d" : "rgba(52,211,153,0.35)";
      btn.style.background = i === window.v66SelHormIdx ? "rgba(180,138,40,0.26)" : "rgba(2,6,16,0.86)";
    });
  };

  /* ===== V171 · DOUBLE DISQUE BIOCHIMIQUE EMPILÉ (P1–P3 / G4–G5 / V6 + PANNEAUX FACE-À-FACE + POLICES AGRANDIES) ===== */
  const V168_ALTITUDES = [
    {
      idx: 1, side: "cortisol", code: "P1", name: "Survie critique", shortDesc: "Paralysie / Subir",
      bio: "CORTISOL++™ (critique)", color: "#4d0208", gradStart: "#69040c", gradMid: "#4d0208", gradEnd: "#300105",
      glow: "#d91626", textDark: false, r: 200,
      nature: "Paralysie, subir, burn-out ou réaction de panique",
      consequence: "Gaspillage maximal → Pertes maximales (PICAM / JICAM / DICAM)"
    },
    {
      idx: 2, side: "cortisol", code: "P2", name: "Survie passive", shortDesc: "Évitement / Reporter",
      bio: "CORTISOL++™ (forte)", color: "#9c0913", gradStart: "#bd0f1b", gradMid: "#9c0913", gradEnd: "#70040c",
      glow: "#ff3b49", textDark: false, r: 280,
      nature: "Évitement, procrastination et laisser-aller silencieux",
      consequence: "Ressources non exploitées → Pertes fortes"
    },
    {
      idx: 3, side: "cortisol", code: "P3", name: "Survie réactive", shortDesc: "Décision à chaud",
      bio: "CORTISOL++™ (active)", color: "#d95b0b", metallic: "orange",
      glow: "#ff9c54", textDark: true, r: 360,
      nature: "Urgence permanente, décisions à chaud sous stress",
      consequence: "Gaspillage opérationnel → Pertes actives"
    },
    {
      idx: 4, side: "gedosana", code: "G4", name: "Stabilisation", shortDesc: "Transition (T)",
      bio: "Transition (T) · Équilibre", color: "#04361c", gradStart: "#074f2a", gradMid: "#04361c", gradEnd: "#022412",
      glow: "#17b566", textDark: false, r: 200,
      nature: "Structurer, planifier et contenir l’hémorragie",
      consequence: "Valorisation partielle → Pertes freinées, gains partiels"
    },
    {
      idx: 5, side: "gedosana", code: "G5", name: "Performance", shortDesc: "Maîtrise / Déléguer",
      bio: "GEDOSANA™ (élevée)", color: "#54ab1d", metallic: "appleGreen",
      glow: "#9cf257", textDark: true, r: 280,
      nature: "Optimiser, arbitrer à froid et déléguer 360°",
      consequence: "Faibles pertes d’écart → Gains élevés (VICAM)"
    },
    {
      idx: 6, side: "gedosana", code: "V6", name: "Croisière optimale", shortDesc: "Conquête / Classe A",
      bio: "GEDOSANA™ (optimale)", color: "#c99626", metallic: "gold",
      glow: "#ffe680", textDark: true, r: 360,
      nature: "Anticiper sur 15 ans et industrialiser les gains",
      consequence: "Point zéro de l’écart → Bâtiment Trophée (Classe A)"
    }
  ];

  const V168_BATTERIES = [
    {
      code: "01", name: "SENS",
      cortisolShort: "Baisse de motivation",
      cortisolEffect: "Baisse significative de la motivation, perte de désir et d’engagement.",
      cortisolBody: "Le cortisol chronique émousse le circuit de la récompense et oriente l’énergie vers la protection immédiate plutôt que vers la projection.",
      cortisolDecision: "Procrastination coûteuse : vous laissez traîner un audit PEB ou un dossier de primes pendant des mois, laissant les pertes s’accumuler.",
      gedosanaHormone: "Dopamine",
      sansRule: "Pas de dopamine → Pas de motivation → Pas d’action → Pas de résultat",
      gedosanaEffect: "Projection vers le Bâtiment Trophée, désir d’agir et poursuite de l’objectif jusqu’au bout.",
      gedosanaDecision: {
        4: "Vous reprenez en main votre dossier patrimonial et planifiez la première étape concrète.",
        5: "Vous lancez avec élan les travaux les plus rentables en suivant un cap clair.",
        6: "Votre vision Classe A nourrit une discipline constante : chaque perte identifiée devient un levier d’autofinancement."
      }
    },
    {
      code: "02", name: "VISION",
      cortisolShort: "Vision en tunnel",
      cortisolEffect: "Rétrécissement du champ attentionnel, focalisation excessive sur les détails et perte de la vision globale.",
      cortisolBody: "En mode alerte prolongé, le cerveau privilégie le détail immédiat perçu comme menaçant au détriment de la planification à long terme (cortex préfrontal).",
      cortisolDecision: "Mauvaise priorité : vous négociez 150 € sur une petite finition pendant 3 heures tout en oubliant une déperdition majeure sur l’enveloppe ou la régulation.",
      gedosanaHormone: "Noradrénaline",
      sansRule: "Pas de noradrénaline → Pas de vigilance → Perte de la vision d’ensemble",
      gedosanaEffect: "Vigilance calibrée, focus chirurgical et capacité à garder une lecture stratégique à 360°.",
      gedosanaDecision: {
        4: "Vous reprenez de la hauteur pour cartographier vos 6 trajectoires techniques sans vous noyer dans les détails.",
        5: "Vous anticipez les dérapages de budget et hiérarchisez vos investissements selon leur retour réel.",
        6: "Vous pilotez votre patrimoine avec une vision d’ensemble sur 15 ans, chaque arbitrage rapprochant l’actif de la Classe A."
      }
    },
    {
      code: "03", name: "SÉRÉNITÉ",
      cortisolShort: "Instabilité émotionnelle",
      cortisolEffect: "Anxiété, irritabilité, colère ou découragement face aux imprévus et à la pression.",
      cortisolBody: "Sur-activation de l’amygdale et baisse de régulation du cortex préfrontal : les émotions prennent le dessus sur la capacité de recul.",
      cortisolDecision: "Décision à chaud : face à un devis imprévu ou à une remarque d’entrepreneur, vous réagissez impulsivement (blocage, conflit ou accord précipité).",
      gedosanaHormone: "Sérotonine & GABA",
      sansRule: "Pas de sérotonine → Pas de stabilité émotionnelle → Décisions biaisées → Leadership affaibli | Pas de GABA → Pas de calme intérieur → Surcharge → Effondrement sous la pression",
      gedosanaEffect: "Calme intérieur sous pression (GABA) et stabilité émotionnelle / leadership naturel (Sérotonine).",
      gedosanaDecision: {
        4: "Vous imposez un délai de recul avant de signer ou de répondre sous le coup de la tension.",
        5: "Vous négociez sereinement avec les entrepreneurs et la banque, chiffres en main.",
        6: "Votre stabilité émotionnelle sécurise l’ensemble des 28 acteurs du projet et maintient une exécution fluide."
      }
    },
    {
      code: "04", name: "LUCIDITÉ",
      cortisolShort: "Doute & biais",
      cortisolEffect: "Montée du doute, perte de confiance en soi et en autrui, baisse de vitesse et de précision d’analyse.",
      cortisolBody: "La charge de cortisol prolongée réduit l’efficacité de la mémoire de travail et amplifie les biais cognitifs.",
      cortisolDecision: "Paralysie ou erreur d’arbitrage : vous hésitez sur des chiffres pourtant clairs, ou vous signez un devis technique mal compris par fatigue mentale.",
      gedosanaHormone: "Acétylcholine",
      sansRule: "Pas d’acétylcholine → Pas de décision stratégique → Perte d’opportunité",
      gedosanaEffect: "Cognition aiguisée, précision d’analyse et vitesse de décision stratégique.",
      gedosanaDecision: {
        4: "Vous décryptez clairement vos devis et les écarts réels par rapport aux recommandations PEB.",
        5: "Vous repérez vite les angles morts techniques et arbitrez avec justesse entre coût et rendement.",
        6: "Vous transformez des données complexes en décisions patrimoniales nettes à fort effet de levier (VICAM)."
      }
    },
    {
      code: "05", name: "COHÉSION",
      cortisolShort: "Isolement social",
      cortisolEffect: "Méfiance exacerbée, isolement émotionnel et social, difficulté à faire confiance.",
      cortisolBody: "Le mode survie pousse le système nerveux à percevoir les interlocuteurs comme des risques potentiels plutôt que comme des alliés.",
      cortisolDecision: "Délégation cassée : vous gérez tout seul face aux corps de métier au lieu de vous appuyer sur un réseau fiable → devis subis et erreurs d’exécution.",
      gedosanaHormone: "Ocytocine",
      sansRule: "Pas d’ocytocine → Pas de lien humain → Perte de la confiance → Isolement stratégique",
      gedosanaEffect: "Confiance, appartenance, loyauté et capacité à fédérer les professionnels autour d’un cap.",
      gedosanaDecision: {
        4: "Vous identifiez clairement les acteurs fiables et posez des attentes transparentes.",
        5: "Vous déléguez les tâches techniques avec confiance tout en gardant un pilotage clair.",
        6: "Vous orchestrez une alliance solide et loyale autour de votre Bâtiment Trophée Classe A."
      }
    },
    {
      code: "06", name: "VITALITÉ",
      cortisolShort: "Épuisement",
      cortisolEffect: "Fatigue physique et mentale, sentiment d’épuisement, perte du plaisir dans l’effort.",
      cortisolBody: "Un cortisol chronique perturbe le sommeil, bloque la récupération biologique et vide progressivement les réserves métaboliques.",
      cortisolDecision: "Abandon prématuré : vous lâchez prise avant d’aller au bout des démarches administratives ou de la mise en conformité Classe A.",
      gedosanaHormone: "Endorphines & Adrénaline",
      sansRule: "Pas d’endorphines → Pas de plaisir dans l’effort → Fatigue → Abandon prématuré | Pas d’adrénaline → Pas d’énergie immédiate",
      gedosanaEffect: "Endurance et résistance (Endorphines) + énergie immédiate de passage à l’action (Adrénaline).",
      gedosanaDecision: {
        4: "Vous protégez votre récupération (sommeil, pauses) pour stopper l’hémorragie d’énergie.",
        5: "Vous passez rapidement à l’action sur les dossiers prioritaires sans vous épuiser.",
        6: "Votre endurance durable vous permet de mener le projet jusqu’à la livraison finale en Classe A."
      }
    }
  ];

  window.v168BioState = window.v168BioState || {
    sync: true,
    cortisolBattery: 0,
    gedosanaBattery: 0,
    cortisolAlt: 2,
    gedosanaAlt: 6
  };

  function v168Polar(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function v168SectorPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const p1 = v168Polar(cx, cy, rOuter, startAngle);
    const p2 = v168Polar(cx, cy, rOuter, endAngle);
    const p3 = v168Polar(cx, cy, rInner, endAngle);
    const p4 = v168Polar(cx, cy, rInner, startAngle);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
  }
  function v168TextArc(cx, cy, r, startAngle, endAngle, reverse) {
    const a1 = reverse ? endAngle : startAngle;
    const a2 = reverse ? startAngle : endAngle;
    const p1 = v168Polar(cx, cy, r, a1);
    const p2 = v168Polar(cx, cy, r, a2);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 ${reverse ? 0 : 1} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  function v168BuildDiscSvg(uid, side, ringList, activeBattery, activeAlt, coreLine1, coreLine2, coreStroke) {
    const cx = 500, cy = 500, rCore = 122, rOuter = 478, rBezel = 489;
    const sectorAngle = 60, startOffset = -120;

    let defs = `<defs>
      <pattern id="${uid}-brushed" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <line x1="0" y1="0" x2="6" y2="0" stroke="rgba(255,255,255,0.045)" stroke-width="0.7"/>
        <line x1="0" y1="3" x2="6" y2="3" stroke="rgba(0,0,0,0.28)" stroke-width="0.8"/>
      </pattern>
      <linearGradient id="${uid}-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11"/>
        <stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
      </linearGradient>
      <linearGradient id="${uid}-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="50%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
      <linearGradient id="${uid}-glass" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#111622"/>
        <stop offset="50%" stop-color="#06080d"/>
        <stop offset="100%" stop-color="#111622"/>
      </linearGradient>`;

    ringList.forEach(rg => {
      if (rg.metallic === "gold") {
        defs += `<linearGradient id="${uid}-rg-${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#8c6414"/><stop offset="18%" stop-color="#e8c766"/><stop offset="30%" stop-color="#fff4cc"/>
          <stop offset="44%" stop-color="#c99626"/><stop offset="65%" stop-color="#7a530b"/><stop offset="82%" stop-color="#e3be59"/><stop offset="100%" stop-color="#6b4808"/>
        </linearGradient>`;
      } else if (rg.metallic === "appleGreen") {
        defs += `<linearGradient id="${uid}-rg-${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#295909"/><stop offset="18%" stop-color="#6cc72c"/><stop offset="30%" stop-color="#d4fcb3"/>
          <stop offset="44%" stop-color="#4da116"/><stop offset="65%" stop-color="#224a07"/><stop offset="82%" stop-color="#65bd28"/><stop offset="100%" stop-color="#1b3d05"/>
        </linearGradient>`;
      } else if (rg.metallic === "orange") {
        defs += `<linearGradient id="${uid}-rg-${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#7d2f04"/><stop offset="18%" stop-color="#eb7323"/><stop offset="30%" stop-color="#ffd5b3"/>
          <stop offset="44%" stop-color="#c95308"/><stop offset="65%" stop-color="#6b2602"/><stop offset="82%" stop-color="#e36c1e"/><stop offset="100%" stop-color="#591f01"/>
        </linearGradient>`;
      } else {
        defs += `<linearGradient id="${uid}-rg-${rg.idx}" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="${rg.gradStart}"/><stop offset="50%" stop-color="${rg.gradMid}"/><stop offset="100%" stop-color="${rg.gradEnd}"/>
        </linearGradient>`;
      }
    });

    let sectorsMarkup = "", spokesMarkup = "", pointsMarkup = "";
    V168_BATTERIES.forEach((bat, idx) => {
      const sAngle = startOffset + idx * sectorAngle;
      const eAngle = sAngle + sectorAngle;
      const midAngle = (sAngle + eAngle) / 2;
      const normAngle = ((midAngle % 360) + 360) % 360;
      const isBottom = normAngle > 22 && normAngle < 158;
      const titleRadius = isBottom ? 446 : 434;
      const subRadius = isBottom ? 412 : 402;

      defs += `<path id="${uid}-sec-${idx}" d="${v168TextArc(cx, cy, titleRadius, sAngle + 2.0, eAngle - 2.0, isBottom)}" />`;
      defs += `<path id="${uid}-sub-${idx}" d="${v168TextArc(cx, cy, subRadius, sAngle + 1.0, eAngle - 1.0, isBottom)}" />`;

      const sp = v168SectorPath(cx, cy, rCore, rOuter, sAngle, eAngle);
      const isSel = idx === activeBattery;
      const subLabel = side === "cortisol" ? bat.cortisolShort : bat.gedosanaHormone;

      sectorsMarkup += `<g class="v168-sector-group" onclick="v168BioSelectBattery('${side}', ${idx})">
        <path d="${sp}" fill="url(#${uid}-glass)" />
        <path d="${sp}" fill="url(#${uid}-brushed)" />
        <path class="v168-sector-hover" d="${sp}" fill="rgba(255,255,255,0.06)" />
        ${isSel ? `<path d="${sp}" fill="${side === 'cortisol' ? 'rgba(239,68,68,0.18)' : 'rgba(235,210,139,0.18)'}" />` : ""}
        <text fill="${isSel ? '#fff3c4' : '#f8fafc'}" font-family="Inter, sans-serif" font-size="25" font-weight="800" letter-spacing="1.2">
          <textPath href="#${uid}-sec-${idx}" startOffset="50%" text-anchor="middle"><tspan fill="#ebd28b" font-size="18.5">${bat.code} </tspan>${bat.name}</textPath>
        </text>
        <text fill="${side === 'cortisol' ? '#fca5a5' : '#bef264'}" font-family="Inter, sans-serif" font-size="16" font-style="italic" font-weight="600">
          <textPath href="#${uid}-sub-${idx}" startOffset="50%" text-anchor="middle">${subLabel}</textPath>
        </text>
      </g>`;

      const pIn = v168Polar(cx, cy, rCore, sAngle);
      const pOut = v168Polar(cx, cy, rOuter, sAngle);
      spokesMarkup += `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(2)}" stroke="rgba(255,255,255,0.24)" stroke-width="1.2" pointer-events="none"/>`;

      const normSpoke = ((sAngle % 360) + 360) % 360;
      const rev = normSpoke > 38 && normSpoke < 142;

      ringList.forEach(rg => {
        const pos = v168Polar(cx, cy, rg.r, sAngle);
        const deltaStartDeg = (18 / rg.r) * (180 / Math.PI);
        const deltaSpanDeg = (86 / rg.r) * (180 / Math.PI);
        const rLabel = rev ? rg.r - 4.5 : rg.r - 14.5;
        const isPtSelected = idx === activeBattery && rg.idx === activeAlt;

        defs += `<path id="${uid}-pt-${idx}-${rg.idx}" d="${v168TextArc(cx, cy, rLabel, sAngle + deltaStartDeg, sAngle + deltaStartDeg + deltaSpanDeg, rev)}" />`;

        pointsMarkup += `<g class="v168-point-node" onclick="v168BioSelectPoint(event, '${side}', ${idx}, ${rg.idx})">
          ${isPtSelected ? `<circle class="v168-pt-pulse" cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="18" fill="none" stroke="#ffffff" stroke-width="2.4"/>` : ""}
          <circle class="v168-pt-halo" cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="15" fill="${rg.glow}" opacity="0"/>
          <circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isPtSelected ? 11 : 8.5}" fill="url(#${uid}-rg-${rg.idx})" stroke="rgba(255,255,255,0.92)" stroke-width="${isPtSelected ? 2.4 : 1.4}"/>
          <text fill="${rg.textDark ? '#080a0f' : '#f8fafc'}" font-family="JetBrains Mono, sans-serif" font-size="16" font-weight="800">
            <textPath href="#${uid}-pt-${idx}-${rg.idx}" startOffset="${rev ? '100%' : '0%'}" text-anchor="${rev ? 'end' : 'start'}">${rg.code}</textPath>
          </text>
        </g>`;
      });
    });

    defs += `</defs>`;
    let ringsMarkup = "";
    for (let i = ringList.length - 1; i >= 0; i--) {
      const rg = ringList[i];
      const stroke = rg.metallic === "gold" ? ' stroke="rgba(255,243,196,0.65)" stroke-width="1.3"' : ' stroke="rgba(255,255,255,0.28)" stroke-width="1.1"';
      ringsMarkup += `<circle cx="${cx}" cy="${cy}" r="${rg.r}" fill="url(#${uid}-rg-${rg.idx})"${stroke} pointer-events="none"/>`;
    }
    const coreMarkup = `<circle cx="${cx}" cy="${cy}" r="${rCore}" fill="#05070b" stroke="${coreStroke}" stroke-width="2.8" pointer-events="none"/>
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="${coreStroke}" font-family="Cinzel, Georgia, serif" font-size="22.5" font-weight="700" letter-spacing="1.2" pointer-events="none">${coreLine1}</text>
      <text x="${cx}" y="${cy + 24}" text-anchor="middle" fill="#e2e8f0" font-family="Inter, sans-serif" font-size="16" font-weight="700" pointer-events="none">${coreLine2}</text>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" style="width:100%; height:100%; display:block;">${defs}<circle cx="${cx}" cy="${cy}" r="${rBezel}" fill="#070a10" stroke="url(#${uid}-rim)" stroke-width="2.5"/>${sectorsMarkup}${ringsMarkup}<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="url(#${uid}-sheen)" pointer-events="none"/>${coreMarkup}${spokesMarkup}${pointsMarkup}</svg>`;
  }

  window.v168BioSelectBattery = function (side, idx) {
    const st = window.v168BioState;
    if (st.sync) {
      st.cortisolBattery = idx;
      st.gedosanaBattery = idx;
    } else if (side === "cortisol") {
      st.cortisolBattery = idx;
    } else {
      st.gedosanaBattery = idx;
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "biochimie") window.renderBioPatrimonialFocus(screen);
  };

  window.v168BioSelectPoint = function (ev, side, idx, altIdx) {
    if (ev) ev.stopPropagation();
    const st = window.v168BioState;
    if (st.sync) {
      st.cortisolBattery = idx;
      st.gedosanaBattery = idx;
    } else if (side === "cortisol") {
      st.cortisolBattery = idx;
    } else {
      st.gedosanaBattery = idx;
    }
    if (side === "cortisol") st.cortisolAlt = altIdx;
    else st.gedosanaAlt = altIdx;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "biochimie") window.renderBioPatrimonialFocus(screen);
  };

  window.v168BioApplyAltitude = function (altIdx) {
    const st = window.v168BioState;
    if (altIdx <= 3) st.cortisolAlt = altIdx;
    else st.gedosanaAlt = altIdx;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "biochimie") window.renderBioPatrimonialFocus(screen);
  };

  window.v168BioToggleSync = function () {
    const st = window.v168BioState;
    st.sync = !st.sync;
    if (st.sync) st.gedosanaBattery = st.cortisolBattery;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "biochimie") window.renderBioPatrimonialFocus(screen);
  };

  function buildBiochimiePageHtml() {
    const st = window.v168BioState;
    const cAlt = V168_ALTITUDES.find(a => a.idx === st.cortisolAlt) || V168_ALTITUDES[1];
    const gAlt = V168_ALTITUDES.find(a => a.idx === st.gedosanaAlt) || V168_ALTITUDES[5];
    const cBat = V168_BATTERIES[st.cortisolBattery] || V168_BATTERIES[0];
    const gBat = V168_BATTERIES[st.gedosanaBattery] || V168_BATTERIES[0];

    const cSvg = v168BuildDiscSvg("v168cort", "cortisol", V168_ALTITUDES.slice(0, 3), st.cortisolBattery, st.cortisolAlt, "CORTISOL++™", "Frein · Survie", "#fca5a5");
    const gSvg = v168BuildDiscSvg("v168gedo", "gedosana", V168_ALTITUDES.slice(3, 6), st.gedosanaBattery, st.gedosanaAlt, "GEDOSANA™", "Moteur · Valeur", "#ebd28b");
    const gBadgeBg = gAlt.metallic === "gold"
      ? "linear-gradient(135deg,#8c6414,#fff4cc,#c99626)"
      : (gAlt.metallic === "appleGreen" ? "linear-gradient(135deg,#295909,#6cc72c)" : gAlt.color);

    return `
      <style>
        .v168-wrap { display:flex; flex-direction:column; gap:16px; }
        .v168-card { background:rgba(11,15,23,0.96); border:1px solid rgba(235,210,139,0.28); border-radius:16px; box-shadow:0 18px 42px rgba(0,0,0,0.82), inset 0 1px 0 rgba(255,248,225,0.08); }
        .v168-top { padding:12px 18px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
        .v172-duo { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px; align-items:stretch; }
        @media (max-width: 1080px) { .v172-duo { grid-template-columns:1fr; } }
        .v172-horm-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
        @media (max-width: 640px) { .v172-horm-grid { grid-template-columns:1fr; } }
        .v168-pair-row { display:grid; grid-template-columns:minmax(0, 1.04fr) minmax(0, 0.96fr); gap:16px; align-items:stretch; }
        @media (max-width: 1080px) { .v168-pair-row { grid-template-columns:1fr; } }
        .v168-sector-group { cursor:pointer; }
        .v168-sector-hover { opacity:0; transition:opacity 0.2s ease; }
        .v168-sector-group:hover .v168-sector-hover { opacity:1; }
        .v168-point-node { cursor:pointer; }
        .v168-pt-halo { transform-box:fill-box; transform-origin:center; transition:all 0.2s ease; }
        .v168-point-node:hover .v168-pt-halo { opacity:0.95; transform:scale(1.45); }
        @keyframes v168Pulse { 0%, 100% { transform:scale(1); opacity:0.95; } 50% { transform:scale(1.42); opacity:0.3; } }
        .v168-pt-pulse { transform-box:fill-box; transform-origin:center; animation:v168Pulse 1.9s infinite ease-in-out; }
        .v168-row { cursor:pointer; transition:background 0.16s ease; }
        .v168-row:hover { background:rgba(235,210,139,0.08); }
        .v168-row.is-sel { background:rgba(235,210,139,0.14); box-shadow:inset 3px 0 0 #ebd28b; }
      </style>

      <div class="v24-section-wrap v168-wrap">
        <!-- EN-TÊTE -->
        <div class="v168-card v168-top">
          <div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:16.5px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#ebd28b;">
              TEHA™ · Biochimie de la Décision
            </div>
            <div style="font-size:11.5px; color:#cbd5e1; margin-top:3px; line-height:1.45;">
              La <strong style="color:#fff3c4;">Balance Narrative</strong> compare les <strong style="color:#fca5a5;">contraintes perçues</strong> aux <strong style="color:#bef264;">ressources perçues</strong> (vos 6 Batteries MEP).
              Les ressources extérieures (trésorerie, experts, Staff, délégation) n’entrent pas sur la balance : elles agissent en amont sur la charge cognitive et émotionnelle pour protéger ou recharger vos batteries.
            </div>
          </div>
        </div>

        <!-- ==================== PARTIE 1 : LES 2 BALANCES NARRATIVES (DISTRESS VS EUSTRESS) ==================== -->
        <div style="display:flex; align-items:center; gap:10px; padding:0 4px;">
          <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#ebd28b; padding:3px 9px; border-radius:6px; border:1px solid rgba(235,210,139,0.4); background:rgba(120,83,16,0.22);">Partie 1</span>
          <span style="font-size:13px; font-weight:600; color:#f8fafc;">Deux Balances Narratives : ce qui déclenche la biochimie de survie ou de performance</span>
        </div>

        <div class="v172-duo">
          <!-- CARTE GAUCHE : DISTRESS / CORTISOL++™ / POMPIER -->
          <div class="v168-card" style="padding:18px 20px; border-color:rgba(239,68,68,0.48); background:linear-gradient(180deg, rgba(28,7,10,0.96), rgba(11,15,23,0.98)); display:flex; flex-direction:column; align-items:center; gap:12px;">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:10px; border-bottom:1px solid rgba(239,68,68,0.25);">
              <div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; letter-spacing:0.14em; color:#fca5a5; font-weight:700;">Distress · Stress subi</div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:18px; font-weight:700; color:#fff; margin-top:2px;">CORTISOL++™ · <span style="color:#fca5a5;">Survie</span></div>
              </div>
              <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; padding:4px 11px; border-radius:999px; background:#7f1d1d; border:1px solid rgba(248,113,113,0.62); color:#fee2e2;">POMPIER · P1 → P3</span>
            </div>

            <!-- Balance penchée vers le plateau ROUGE (Contrainte perçue > Ressources perçues) -->
            <svg viewBox="0 0 380 210" style="width:100%; max-width:390px; display:block; filter:drop-shadow(0 10px 22px rgba(0,0,0,0.85));" aria-label="Balance Narrative en mode survie : Contrainte perçue supérieure aux ressources perçues">
              <defs>
                <linearGradient id="v173GoldRed" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#5c410d"/><stop offset="35%" stop-color="#e8c362"/><stop offset="55%" stop-color="#fff9db"/><stop offset="100%" stop-color="#6b4808"/>
                </linearGradient>
                <linearGradient id="v173PanRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#ef4444"/><stop offset="55%" stop-color="#991b1b"/><stop offset="100%" stop-color="#450a0a"/>
                </linearGradient>
                <linearGradient id="v173PanGreenDim" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#10b981"/><stop offset="60%" stop-color="#065f46"/><stop offset="100%" stop-color="#022c22"/>
                </linearGradient>
              </defs>
              <ellipse cx="190" cy="196" rx="92" ry="7" fill="rgba(0,0,0,0.7)"/>
              <rect x="122" y="182" width="136" height="12" rx="4" fill="#0b0f17" stroke="url(#v173GoldRed)" stroke-width="1.2"/>
              <rect x="184" y="42" width="12" height="142" rx="3" fill="url(#v173GoldRed)"/>
              <circle cx="190" cy="34" r="6" fill="url(#v173GoldRed)"/>
              <!-- Fléau incliné à -12° (gauche plus bas = contrainte plus lourde) -->
              <g transform="rotate(-12 190 46)">
                <rect x="78" y="43" width="224" height="6" rx="3" fill="url(#v173GoldRed)"/>
                <circle cx="84" cy="46" r="4" fill="#fff8d6" stroke="#7a530b" stroke-width="1"/>
                <circle cx="296" cy="46" r="4" fill="#fff8d6" stroke="#7a530b" stroke-width="1"/>
              </g>
              <circle cx="190" cy="46" r="8.5" fill="url(#v173GoldRed)" stroke="#fff8d6" stroke-width="1"/>
              <circle cx="190" cy="46" r="3" fill="#090c14"/>
              <!-- Plateau GAUCHE (plus bas : Contrainte perçue) -->
              <g transform="translate(0, 22)">
                <line x1="86" y1="47" x2="46" y2="96" stroke="#e8c362" stroke-width="1.2"/>
                <line x1="86" y1="47" x2="126" y2="96" stroke="#e8c362" stroke-width="1.2"/>
                <rect x="38" y="68" width="96" height="28" rx="5" fill="url(#v173PanRed)" stroke="#fca5a5" stroke-width="1.1"/>
                <text x="86" y="80" text-anchor="middle" fill="#fff1f2" font-family="Inter,sans-serif" font-size="8.6" font-weight="700">CONTRAINTES</text>
                <text x="86" y="90" text-anchor="middle" fill="#fecaca" font-family="Inter,sans-serif" font-size="7.8" font-weight="600">PERÇUES</text>
                <path d="M36,96 L136,96 Q86,120 36,96 Z" fill="url(#v173PanRed)" stroke="#fca5a5" stroke-width="1.1"/>
                <text x="86" y="132" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">LE DÉFI</text>
              </g>
              <!-- Plateau DROITE (plus haut : Ressources perçues) -->
              <g transform="translate(0, -20)">
                <line x1="294" y1="47" x2="256" y2="92" stroke="#e8c362" stroke-width="1.2"/>
                <line x1="294" y1="47" x2="332" y2="92" stroke="#e8c362" stroke-width="1.2"/>
                <rect x="248" y="64" width="92" height="28" rx="5" fill="url(#v173PanGreenDim)" stroke="#6ee7b7" stroke-width="1"/>
                <text x="294" y="76" text-anchor="middle" fill="#ecfdf5" font-family="Inter,sans-serif" font-size="8.4" font-weight="700">RESSOURCES</text>
                <text x="294" y="86" text-anchor="middle" fill="#a7f3d0" font-family="Inter,sans-serif" font-size="7.6" font-weight="600">PERÇUES</text>
                <path d="M248,92 L340,92 Q294,112 248,92 Z" fill="url(#v173PanGreenDim)" stroke="#6ee7b7" stroke-width="1"/>
                <text x="294" y="126" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="600">BATTERIES MEP</text>
              </g>
            </svg>

            <div style="width:100%; padding:10px 14px; border-radius:10px; background:rgba(69,10,10,0.42); border:1px solid rgba(239,68,68,0.34); text-align:center; font-size:11.8px; color:#fef2f2; line-height:1.5;">
              <strong>Contraintes perçues &gt; Ressources perçues</strong><br/>
              <span style="color:#fca5a5;"><em>DANGERSTORY</em> → <strong>CORTISOL++™</strong> (chroniquement élevé) → <strong>POMPIER</strong></span>
            </div>
          </div>

          <!-- CARTE DROITE : EUSTRESS / GEDOSANA™ / ARCHITECTE & CHAMPION -->
          <div class="v168-card" style="padding:18px 20px; border-color:rgba(163,230,53,0.42); background:linear-gradient(180deg, rgba(7,26,18,0.96), rgba(11,15,23,0.98)); display:flex; flex-direction:column; align-items:center; gap:12px;">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:10px; border-bottom:1px solid rgba(16,185,129,0.25);">
              <div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; letter-spacing:0.14em; color:#bef264; font-weight:700;">Eustress · Stress stimulant</div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:18px; font-weight:700; color:#fff; margin-top:2px;">GEDOSANA™ · <span style="color:#ebd28b;">Performance</span></div>
              </div>
              <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; padding:4px 11px; border-radius:999px; background:linear-gradient(135deg,#065f46,#15803d); border:1px solid rgba(163,230,53,0.62); color:#ecfccb;">G4–G5 · V6</span>
            </div>

            <!-- Balance penchée vers le plateau VERT/OR (Ressources perçues ≥ Contrainte perçue) -->
            <svg viewBox="0 0 380 210" style="width:100%; max-width:390px; display:block; filter:drop-shadow(0 10px 22px rgba(0,0,0,0.85));" aria-label="Balance Narrative en mode performance : Ressources perçues supérieures ou égales à la contrainte perçue">
              <defs>
                <linearGradient id="v173GoldGreen" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#5c410d"/><stop offset="35%" stop-color="#e8c362"/><stop offset="55%" stop-color="#fff9db"/><stop offset="100%" stop-color="#6b4808"/>
                </linearGradient>
                <linearGradient id="v173PanRedDim" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#dc2626"/><stop offset="55%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#450a0a"/>
                </linearGradient>
                <linearGradient id="v173PanGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#84cc16"/><stop offset="55%" stop-color="#15803d"/><stop offset="100%" stop-color="#052e16"/>
                </linearGradient>
              </defs>
              <ellipse cx="190" cy="196" rx="92" ry="7" fill="rgba(0,0,0,0.7)"/>
              <rect x="122" y="182" width="136" height="12" rx="4" fill="#0b0f17" stroke="url(#v173GoldGreen)" stroke-width="1.2"/>
              <rect x="184" y="42" width="12" height="142" rx="3" fill="url(#v173GoldGreen)"/>
              <circle cx="190" cy="34" r="6" fill="url(#v173GoldGreen)"/>
              <!-- Fléau incliné à +12° (droite plus bas = ressources dominantes) -->
              <g transform="rotate(12 190 46)">
                <rect x="78" y="43" width="224" height="6" rx="3" fill="url(#v173GoldGreen)"/>
                <circle cx="84" cy="46" r="4" fill="#fff8d6" stroke="#7a530b" stroke-width="1"/>
                <circle cx="296" cy="46" r="4" fill="#fff8d6" stroke="#7a530b" stroke-width="1"/>
              </g>
              <circle cx="190" cy="46" r="8.5" fill="url(#v173GoldGreen)" stroke="#fff8d6" stroke-width="1"/>
              <circle cx="190" cy="46" r="3" fill="#090c14"/>
              <!-- Plateau GAUCHE (plus haut : Contrainte perçue) -->
              <g transform="translate(0, -20)">
                <line x1="86" y1="47" x2="48" y2="92" stroke="#e8c362" stroke-width="1.2"/>
                <line x1="86" y1="47" x2="124" y2="92" stroke="#e8c362" stroke-width="1.2"/>
                <rect x="38" y="64" width="96" height="28" rx="5" fill="url(#v173PanRedDim)" stroke="#fca5a5" stroke-width="1"/>
                <text x="86" y="76" text-anchor="middle" fill="#ffe4e6" font-family="Inter,sans-serif" font-size="8.4" font-weight="700">CONTRAINTES</text>
                <text x="86" y="86" text-anchor="middle" fill="#fecaca" font-family="Inter,sans-serif" font-size="7.6" font-weight="600">PERÇUES</text>
                <path d="M40,92 L132,92 Q86,112 40,92 Z" fill="url(#v173PanRedDim)" stroke="#fca5a5" stroke-width="1"/>
                <text x="86" y="126" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="600">LE DÉFI</text>
              </g>
              <!-- Plateau DROITE (plus bas : Ressources perçues) -->
              <g transform="translate(0, 22)">
                <line x1="294" y1="47" x2="254" y2="96" stroke="#e8c362" stroke-width="1.2"/>
                <line x1="294" y1="47" x2="334" y2="96" stroke="#e8c362" stroke-width="1.2"/>
                <rect x="248" y="68" width="92" height="28" rx="5" fill="url(#v173PanGold)" stroke="#ebd28b" stroke-width="1.2"/>
                <text x="294" y="80" text-anchor="middle" fill="#fffdf0" font-family="Inter,sans-serif" font-size="8.6" font-weight="700">RESSOURCES</text>
                <text x="294" y="90" text-anchor="middle" fill="#d9f99d" font-family="Inter,sans-serif" font-size="7.8" font-weight="600">PERÇUES</text>
                <path d="M244,96 L344,96 Q294,120 244,96 Z" fill="url(#v173PanGold)" stroke="#ebd28b" stroke-width="1.15"/>
                <text x="294" y="132" text-anchor="middle" fill="#bef264" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">BATTERIES MEP</text>
              </g>
            </svg>

            <div style="width:100%; padding:10px 14px; border-radius:10px; background:rgba(6,78,59,0.42); border:1px solid rgba(163,230,53,0.34); text-align:center; font-size:11.8px; color:#ecfdf5; line-height:1.5;">
              <strong>Ressources perçues ≥ Contraintes perçues</strong><br/>
              <span style="color:#bef264;"><em>BUILDSTORY / CONQUESTSTORY</em> → <strong>GEDOSANA™</strong> → <strong>ARCHITECTE · CHAMPION</strong></span>
            </div>
          </div>
        </div>

        <!-- ==================== PARTIE 2 : LES 2 DISQUES (P1 → V6) ==================== -->
        <div style="display:flex; align-items:center; gap:10px; padding:6px 4px 0;">
          <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#ebd28b; padding:3px 9px; border-radius:6px; border:1px solid rgba(235,210,139,0.4); background:rgba(120,83,16,0.22);">Partie 2</span>
          <span style="font-size:13px; font-weight:600; color:#f8fafc;">Comment la biochimie détermine l’altitude décisionnelle (P1 → V6)</span>
        </div>

        <!-- RANGÉE 1 (HAUT) : DISQUE CORTISOL++™ + SON PANNEAU D'AFFICHAGE FACE À FACE -->
        <div class="v168-pair-row">
          <div class="v168-card" style="padding:14px 16px; border-color:rgba(153,27,27,0.5); display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:8px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.08);">
              <div>
                <div style="font-size:13px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#fca5a5;">1. Disque CORTISOL++™ · Frein à la performance</div>
                <div style="font-size:10.5px; color:#94a3b8;">Biochimie de la survie · Zones pertes P1 → P3</div>
              </div>
              <span style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; padding:4px 11px; border-radius:999px; border:1px solid rgba(248,113,113,0.55); background:${cAlt.color}; color:${cAlt.textDark ? '#070a10' : '#ffffff'}; white-space:nowrap;">${cAlt.code} · ${cAlt.name}</span>
            </div>
            <div style="width:100%; max-width:560px; aspect-ratio:1/1;">${cSvg}</div>
          </div>

          <div class="v168-card" style="padding:20px 22px; border-color:rgba(239,68,68,0.42); background:linear-gradient(180deg, rgba(26,7,10,0.95), rgba(11,15,23,0.98)); display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:10px; border-bottom:1px solid rgba(239,68,68,0.24);">
                <div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; letter-spacing:0.14em; color:#fca5a5; font-weight:700;">Frein à la performance · Batterie ${cBat.code}</div>
                  <div style="font-family:'Cinzel',Georgia,serif; font-size:19px; font-weight:700; color:#fff; margin-top:2px;">CORTISOL++™ sur <span style="color:#fca5a5;">${cBat.name}</span></div>
                </div>
                <span style="font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:700; padding:4px 11px; border-radius:999px; border:1px solid rgba(255,255,255,0.28); background:${cAlt.color}; color:${cAlt.textDark ? '#070a10' : '#ffffff'};">${cAlt.code} · ${cAlt.name}</span>
              </div>
              <div style="padding:12px 14px; border-radius:10px; background:rgba(69,10,10,0.42); border:1px solid rgba(239,68,68,0.3);">
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; color:#fca5a5; font-weight:700; margin-bottom:4px;">Effet du cortisol chronique</div>
                <div style="font-size:12.5px; color:#fef2f2; line-height:1.48;">${cBat.cortisolEffect}</div>
              </div>
              <div style="padding:12px 14px; border-radius:10px; background:rgba(0,0,0,0.42); border:1px solid rgba(255,255,255,0.09);">
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:4px;">Mécanique corps / cerveau</div>
                <div style="font-size:12.2px; color:#e2e8f0; line-height:1.48;">${cBat.cortisolBody}</div>
              </div>
              <div style="padding:12px 14px; border-radius:10px; background:rgba(0,0,0,0.42); border:1px solid rgba(255,255,255,0.09);">
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; color:#fdba74; font-weight:700; margin-bottom:4px;">Nature des décisions &amp; exemple concret</div>
                <div style="font-size:12.2px; color:#e2e8f0; line-height:1.48;">${cBat.cortisolDecision}</div>
              </div>
            </div>
            <div style="padding:10px 14px; border-radius:10px; background:rgba(69,10,10,0.52); border:1px solid rgba(239,68,68,0.34); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:11.5px;">
              <span style="color:#fecaca; font-weight:600;">Conséquence patrimoniale :</span>
              <span style="font-family:'JetBrains Mono',monospace; font-weight:700; color:#fee2e2;">Pertes secondaires (PICAM, JICAM, DICAM)</span>
            </div>
          </div>
        </div>

        <!-- RANGÉE 2 (BAS) : DISQUE GEDOSANA™ + SON PANNEAU D'AFFICHAGE FACE À FACE -->
        <div class="v168-pair-row">
          <div class="v168-card" style="padding:14px 16px; border-color:rgba(16,185,129,0.45); display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:8px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.08);">
              <div>
                <div style="font-size:13px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#bef264;">2. Disque GEDOSANA™ · Moteur de la performance</div>
                <div style="font-size:10.5px; color:#94a3b8;">Biochimie globale · Gains G4–G5 &amp; Victoire V6</div>
              </div>
              <span style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; padding:4px 11px; border-radius:999px; border:1px solid rgba(255,244,204,0.7); background:${gBadgeBg}; color:${gAlt.textDark ? '#070a10' : '#ffffff'}; white-space:nowrap;">${gAlt.code} · ${gAlt.name}</span>
            </div>
            <div style="width:100%; max-width:560px; aspect-ratio:1/1;">${gSvg}</div>
            <div style="font-size:10.5px; color:#94a3b8; font-style:italic; text-align:center;">
              Tout est <strong style="color:#ebd28b;">GEDOSANA™</strong> — le levier biochimique dominant est affiché sur chaque batterie.
            </div>
          </div>

          <div class="v168-card" style="padding:20px 22px; border-color:rgba(163,230,53,0.36); background:linear-gradient(180deg, rgba(7,26,18,0.95), rgba(11,15,23,0.98)); display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:10px; border-bottom:1px solid rgba(16,185,129,0.24);">
                <div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; letter-spacing:0.14em; color:#bef264; font-weight:700;">Moteur de la performance · Batterie ${gBat.code}</div>
                  <div style="font-family:'Cinzel',Georgia,serif; font-size:19px; font-weight:700; color:#fff; margin-top:2px;">GEDOSANA™ sur <span style="color:#ebd28b;">${gBat.name}</span></div>
                </div>
                <span style="font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:700; padding:4px 11px; border-radius:999px; border:1px solid rgba(255,255,255,0.28); background:${gAlt.color}; color:${gAlt.textDark ? '#070a10' : '#ffffff'};">${gAlt.code} · ${gAlt.name}</span>
              </div>
              <div style="padding:10px 14px; border-radius:10px; background:rgba(6,78,59,0.4); border:1px solid rgba(235,210,139,0.34); font-size:12.2px; color:#f1f5f9;">
                Réservoir global <strong style="color:#ebd28b;">GEDOSANA™</strong> · Levier biochimique dominant : <strong style="color:#bef264;">${gBat.gedosanaHormone}</strong>
              </div>
              <div style="padding:12px 14px; border-radius:10px; background:rgba(0,0,0,0.48); border:1px solid rgba(163,230,53,0.38);">
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; color:#bef264; font-weight:700; margin-bottom:4px;">Règle exacte · SANS → PAS DE</div>
                <div style="font-size:12.5px; font-weight:600; color:#fff3c4; line-height:1.48;">${gBat.sansRule}</div>
              </div>
              <div style="padding:12px 14px; border-radius:10px; background:rgba(0,0,0,0.42); border:1px solid rgba(255,255,255,0.09);">
                <div style="font-family:'JetBrains Mono',monospace; font-size:9.5px; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:4px;">Ce que cette batterie libère à ${gAlt.code} (${gAlt.name})</div>
                <div style="font-size:12.2px; color:#e2e8f0; line-height:1.48; margin-bottom:5px;">${gBat.gedosanaEffect}</div>
                <div style="font-size:12px; color:#d9f99d; line-height:1.48;"><strong>Exemple terrain :</strong> ${gBat.gedosanaDecision[gAlt.idx]}</div>
              </div>
            </div>
            <div style="padding:10px 14px; border-radius:10px; background:rgba(6,78,59,0.5); border:1px solid rgba(163,230,53,0.34); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:11.5px;">
              <span style="color:#d9f99d; font-weight:600;">Conséquence patrimoniale :</span>
              <span style="font-family:'JetBrains Mono',monospace; font-weight:700; color:#fff3c4;">Faibles pertes d’écart → VICAM / Classe A</span>
            </div>
          </div>
        </div>

        <!-- TABLEAU DES 6 ATTITUDES / ALTITUDES DÉCISIONNELLES (P1 → V6) -->
        <div class="v168-card" style="overflow:hidden;">
          <div style="padding:12px 16px; border-bottom:1px solid rgba(255,255,255,0.09); background:rgba(0,0,0,0.32); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <div style="font-family:'Cinzel',Georgia,serif; font-size:13.5px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#ebd28b;">Les 6 Attitudes &amp; Altitudes décisionnelles (P1 → V6)</div>
              <div style="font-size:10.5px; color:#94a3b8;">Cliquez sur une ligne pour positionner instantanément le disque correspondant.</div>
            </div>
            <span style="font-family:'JetBrains Mono',monospace; font-size:9.5px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.08em;">Pertes · Gains · Victoire</span>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; text-align:left; font-size:11.5px; min-width:720px;">
              <thead>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.09); background:rgba(255,255,255,0.02); font-family:'JetBrains Mono',monospace; font-size:9px; text-transform:uppercase; color:#94a3b8;">
                  <th style="padding:9px 14px;">Palier</th>
                  <th style="padding:9px 14px;">Altitude décisionnelle</th>
                  <th style="padding:9px 14px;">Biochimie</th>
                  <th style="padding:9px 14px;">Nature de la décision</th>
                  <th style="padding:9px 14px;">Conséquence patrimoniale</th>
                </tr>
              </thead>
              <tbody>
                ${V168_ALTITUDES.map(a => {
                  const isSel = a.idx === st.cortisolAlt || a.idx === st.gedosanaAlt;
                  return `<tr class="v168-row ${isSel ? 'is-sel' : ''}" onclick="v168BioApplyAltitude(${a.idx})" style="border-bottom:1px solid rgba(255,255,255,0.05);">
                    <td style="padding:9px 14px;"><span style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; padding:3px 8px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:${a.color}; color:${a.textDark ? '#070a10' : '#ffffff'};">${a.code}</span></td>
                    <td style="padding:9px 14px; font-weight:600; color:#fff; white-space:nowrap;">${a.name}</td>
                    <td style="padding:9px 14px; font-family:'JetBrains Mono',monospace; font-size:10px; color:${a.side === 'cortisol' ? '#fca5a5' : (a.idx === 4 ? '#6ee7b7' : '#bef264')}; white-space:nowrap;">${a.bio}</td>
                    <td style="padding:9px 14px; color:#cbd5e1;">${a.nature}</td>
                    <td style="padding:9px 14px; color:#f1f5f9; font-weight:500;">${a.consequence}</td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }


  function buildAltitudePageHtml() {
    const sel = V24_ALTITUDES[window.v24AltIdx] || V24_ALTITUDES[5];
    const models = [
      {
        id: "pompier", title: "POMPIER", classes: "Classes F · E · D (Zones 1–3)",
        bio: "CORTISOL++™", color: "#fca5a5", border: "rgba(248,113,113,0.48)", bg: "rgba(69,10,10,0.34)",
        desc: "Priorité : réaction & protection. Décisions prises dans l’urgence, l’évitement ou la paralysie.",
        res: "Classe de résultats : PERTES", altIdx: 1
      },
      {
        id: "architecte", title: "ARCHITECTE", classes: "Classes C · B (Zone 4)",
        bio: "TRANSITION · T / GEDOSANA™", color: "#6ee7b7", border: "rgba(52,211,153,0.48)", bg: "rgba(6,78,59,0.34)",
        desc: "Priorité : plan & action. Structuration, arbitrage à froid et coordination progressive des acteurs.",
        res: "Classe de résultats : GAINS", altIdx: 4
      },
      {
        id: "champion", title: "CHAMPION", classes: "Classe A (Zones 5–6)",
        bio: "GEDOSANA™ (optimale)", color: "#f4d58d", border: "rgba(244,213,141,0.58)", bg: "rgba(120,83,16,0.28)",
        desc: "Priorité : identité & conquête. Décisions visionnaires, systémiques et à faibles pertes.",
        res: "Classe de résultats : VICTOIRES", altIdx: 5
      }
    ];
    return `
      <div class="v24-section-wrap" style="gap:16px;">
        <div class="v24-section-head" style="text-align:left; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2>04 · Altitude Décisionnelle — Classes de Décision (F → A)</h2>
            <p>Visualisez comment votre biochimie positionne votre attitude décisionnelle, active un <strong>modèle de fonctionnement</strong> et produit votre <strong>classe de résultats</strong>.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px;" onclick="v154SetBioTab('batteries_page')">← 02 · Batteries MEP</button>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 12px; font-size:8.8px;" onclick="v154SetBioTab('classe_resultats')">05 · Classe de résultats →</button>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:12px; background:${sel.model === 'POMPIER' ? 'rgba(127,29,29,0.28)' : 'rgba(6,78,59,0.28)'}; border:1.5px solid ${sel.model === 'POMPIER' ? 'rgba(248,113,113,0.68)' : 'rgba(52,211,153,0.68)'}; box-shadow:inset 0 2px 12px rgba(0,0,0,0.6);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:240px;">
            <span style="display:inline-flex; align-items:center; justify-content:center; padding:3px 7px; border-radius:6px; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; line-height:1.2; color:${sel.model === 'POMPIER' ? '#fca5a5' : '#bef264'}; background:${sel.model === 'POMPIER' ? 'rgba(220,38,38,0.18)' : 'rgba(132,204,22,0.18)'}; border:1px solid ${sel.model === 'POMPIER' ? '#f87171' : '#a3e635'}; box-shadow:0 0 10px ${sel.model === 'POMPIER' ? 'rgba(220,38,38,0.26)' : 'rgba(132,204,22,0.24)'}; white-space:nowrap;">
              ${sel.model === 'POMPIER' ? 'NO-GO' : 'GO'}
            </span>
            <div style="font-size:11px; color:#f1f5f9; line-height:1.45;">
              <strong style="color:${sel.model === 'POMPIER' ? '#fca5a5' : '#6ee7b7'}; letter-spacing:0.06em; text-transform:uppercase; font-size:9.8px;">CHECK-LIST GO / NO-GO</strong><br/>
              ${sel.model === 'POMPIER'
                ? 'Mode <strong>POMPIER</strong> actif (Classes F–D · Zones 1–3). <strong>Aucune décision patrimoniale structurante</strong> à cette altitude : stabilisez d’abord pour remonter en Architecte ou Champion.'
                : 'Mode <strong>' + sel.model + '</strong> actif (Classe ' + sel.cls + '). Altitude validée pour planifier, arbitrer à froid et engager votre patrimoine.'
              }
            </div>
          </div>
          <span style="font-size:9px; color:#cbd5e1; padding:4px 9px; border-radius:999px; border:1px solid rgba(255,255,255,0.16); background:rgba(2,6,16,0.65); white-space:nowrap;">Miroir PEB · Décider à froid</span>
        </div>

        ${buildAltitudeHeroHtml()}

        <div class="v24-grid-3" style="gap:14px;">
          ${models.map(m => {
            const isAct = sel.model === m.title;
            return `
              <div class="studio-digital-cavity v24-clickable" onclick="v24SelectAltitude(${m.altIdx})"
                   style="padding:15px 16px; border-radius:13px; border:1px solid ${isAct ? m.color : m.border}; background:${m.bg}; box-shadow:${isAct ? '0 0 18px ' + m.color + '44' : 'none'}; display:flex; flex-direction:column; justify-content:space-between; gap:8px;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span style="font-family:'Cinzel',Georgia,serif; font-size:15px; font-weight:700; color:${m.color};">${m.title}</span>
                    ${isAct ? `<span style="font-size:8px; font-weight:800; padding:2px 8px; border-radius:999px; background:${m.color}; color:#07090e;">ACTIF</span>` : ''}
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#cbd5e1; margin-top:2px;">${m.classes} · ${m.bio}</div>
                  <p style="font-size:11px; color:#e2e8f0; line-height:1.45; margin-top:6px;">${m.desc}</p>
                </div>
                <div style="padding-top:7px; border-top:1px solid rgba(255,255,255,0.09); font-family:'JetBrains Mono',monospace; font-size:9.8px; font-weight:700; color:${m.color};">
                  ${m.res}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }


  function buildClasseResultatsPageHtml() {
    const sel = V24_ALTITUDES[window.v24AltIdx] || V24_ALTITUDES[5];
    const ledger = (window.v78CamLedger && typeof window.v78CamLedger === "object") ? window.v78CamLedger : {};
    const levels = getLevels();

    let totP = 0, totD = 0, totG = 0, totV = 0;
    const rows = (window.v71BatteryMeta || []).map(b => {
      const ent = ledger["bat:" + b.key] || {};
      const p = Math.max(0, Number(ent.picam) || 0);
      const d = Math.max(0, Number(ent.dicam) || 0);
      const g = Math.max(0, Number(ent.gicam) || 0);
      const v = Math.max(0, Number(ent.vicam) || 0);
      const net = (g + v) - (p + d);
      totP += p; totD += d; totG += g; totV += v;
      const lvl = Math.max(1, Math.min(6, Number(levels[b.key]) || 4));
      return { ...b, lvl, p, d, g, v, net, hasData: (p + d + g + v) > 0 };
    });

    const totLoss = totP + totD;
    const totGain = totG + totV;
    const totNet = totGain - totLoss;
    const fmt = n => Math.round(Number(n) || 0).toLocaleString("fr-FR") + " €";
    const fmtSigned = n => (n >= 0 ? "+" : "") + fmt(n);

    // Determine active class from model (mirror of 04 · Altitude)
    const activeCls = sel.model === "POMPIER" ? "pertes" : (sel.model === "ARCHITECTE" ? "gains" : "victoires");

    const classCards = [
      {
        id: "pertes", title: "PERTES", sub: "Zones 1–3 · F–D · Pompier",
        feed: "Alimentée par PICAM + DICAM",
        amount: fmt(totLoss),
        amountSub: `PICAM ${fmt(totP)} · DICAM ${fmt(totD)}`,
        color: "#fca5a5", border: "rgba(248,113,113,0.48)", bg: "rgba(69,10,10,0.34)",
        desc: "Pertes actives et dormance générées par un état énergétique en déficit (CORTISOL++™)."
      },
      {
        id: "gains", title: "GAINS", sub: "Zone 4 · C–B · Architecte",
        feed: "Alimentée par GICAM",
        amount: fmt(totG),
        amountSub: "Gains récupérés sur les 6 batteries",
        color: "#6ee7b7", border: "rgba(52,211,153,0.48)", bg: "rgba(6,78,59,0.34)",
        desc: "Gains récupérés lorsque vos batteries se stabilisent et sortent de l’urgence (Transition · T)."
      },
      {
        id: "victoires", title: "VICTOIRES", sub: "Zones 5–6 · Classe A · Champion",
        feed: "Alimentée par VICAM",
        amount: fmt(totV),
        amountSub: "Victoires industrialisées (Classe A)",
        color: "#f4d58d", border: "rgba(244,213,141,0.58)", bg: "rgba(120,83,16,0.28)",
        desc: "Valeur durable créée lorsque vos 6 batteries opèrent en pleine disponibilité (GEDOSANA™)."
      }
    ];

    const tableRowsHtml = rows.map(r => `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:9px 12px; font-weight:600; color:#f8fafc; white-space:nowrap;">
          ${r.name}
          <span style="display:block; font-size:9px; color:#94a3b8; font-weight:400;">Niv. ${r.lvl}/6 · ${r.sub}</span>
        </td>
        <td class="elec-num" style="padding:9px 10px; text-align:right; color:#fca5a5;">${fmt(r.p)}</td>
        <td class="elec-num" style="padding:9px 10px; text-align:right; color:#fdba74;">${fmt(r.d)}</td>
        <td class="elec-num" style="padding:9px 10px; text-align:right; color:#6ee7b7;">${fmt(r.g)}</td>
        <td class="elec-num" style="padding:9px 10px; text-align:right; color:#f4d58d;">${fmt(r.v)}</td>
        <td class="elec-num" style="padding:9px 10px; text-align:right; font-weight:700; color:${r.net >= 0 ? '#6ee7b7' : '#f87171'};">${fmtSigned(r.net)}</td>
        <td style="padding:9px 10px; text-align:right; white-space:nowrap;">
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px; font-size:8.4px; border-color:rgba(244,213,141,0.5); color:#fde68a;" onclick="v71OpenBatModal('${r.key}')">
            Modifier le calcul →
          </button>
        </td>
      </tr>
    `).join("");

    return `
      <div class="v24-section-wrap" style="gap:16px;">
        <!-- EN-TÊTE -->
        <div class="v24-section-head" style="text-align:left; display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
          <div style="max-width:760px;">
            <h2>05 · Classe de résultats — Bilan des 6 Batteries MEP</h2>
            <p>Résultats générés par votre état énergétique (<strong>6 Batteries MEP</strong>) — croisez ensuite avec votre <strong>Classe Compétence</strong> pour voir votre zone finale sur le Quadrant.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px;" onclick="v154SetBioTab('altitude')">← 04 · Altitude Décisionnelle</button>
          </div>
        </div>

        <!-- BLOC 1 : LES 3 CLASSES DE RÉSULTATS EN MIROIR DE 04 · ALTITUDE -->
        <div class="v24-grid-3" style="gap:14px;">
          ${classCards.map(c => {
            const isAct = activeCls === c.id;
            return `
              <div class="studio-digital-cavity" style="padding:16px 18px; border-radius:14px; border:1px solid ${isAct ? c.color : c.border}; background:${c.bg}; box-shadow:${isAct ? '0 0 22px ' + c.color + '44' : 'none'}; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span style="font-family:'Cinzel',Georgia,serif; font-size:17px; font-weight:700; color:${c.color};">${c.title}</span>
                    ${isAct ? `<span style="font-size:8px; font-weight:800; padding:2px 8px; border-radius:999px; background:${c.color}; color:#07090e;">ACTIF</span>` : ''}
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#cbd5e1; margin-top:2px;">${c.sub}</div>
                  <div style="font-size:10.5px; color:#e2e8f0; line-height:1.45; margin-top:7px;">${c.desc}</div>
                </div>
                <div style="padding-top:10px; border-top:1px solid rgba(255,255,255,0.1);">
                  <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:${c.color}; text-transform:uppercase; letter-spacing:0.08em;">${c.feed}</div>
                  <div class="elec-num" style="font-size:21px; font-weight:700; color:#ffffff; margin-top:2px;">${c.amount}</div>
                  <div style="font-size:9.2px; color:#94a3b8; margin-top:1px;">${c.amountSub}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <!-- BLOC 2 : COMPTEUR CONSOLIDÉ DES 6 BATTERIES (LECTURE SEULE) -->
        <div class="studio-digital-cavity" style="padding:16px 18px; border-radius:14px; border:1px solid rgba(244,213,141,0.38); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
            <div>
              <div style="font-size:8.8px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">Consolidation automatique · Lecture seule</div>
              <div style="font-size:14px; color:#f8fafc; font-weight:600; margin-top:2px;">Détail PICAM · DICAM · GICAM · VICAM par batterie</div>
            </div>
            <div style="padding:8px 14px; border-radius:10px; background:rgba(2,6,16,0.92); border:1px solid ${totNet >= 0 ? 'rgba(52,211,153,0.55)' : 'rgba(248,113,113,0.55)'}; text-align:right;">
              <div style="font-size:8px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">Solde net (6 batteries)</div>
              <div class="elec-num" style="font-size:17px; font-weight:700; color:${totNet >= 0 ? '#6ee7b7' : '#f87171'};">${fmtSigned(totNet)}</div>
            </div>
          </div>

          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:11.2px; text-align:left; min-width:680px;">
              <thead>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.12); background:rgba(255,255,255,0.02); font-family:'JetBrains Mono',monospace; font-size:8.8px; text-transform:uppercase; color:#94a3b8;">
                  <th style="padding:8px 12px;">Batterie MEP</th>
                  <th style="padding:8px 10px; text-align:right; color:#fca5a5;">PICAM</th>
                  <th style="padding:8px 10px; text-align:right; color:#fdba74;">DICAM</th>
                  <th style="padding:8px 10px; text-align:right; color:#6ee7b7;">GICAM</th>
                  <th style="padding:8px 10px; text-align:right; color:#f4d58d;">VICAM</th>
                  <th style="padding:8px 10px; text-align:right;">Solde net</th>
                  <th style="padding:8px 10px; text-align:right;">Calcul</th>
                </tr>
              </thead>
              <tbody>
                ${tableRowsHtml}
              </tbody>
              <tfoot>
                <tr style="border-top:1px solid rgba(244,213,141,0.42); background:rgba(120,83,16,0.16); font-weight:700;">
                  <td style="padding:10px 12px; color:#f4d58d; font-size:10.5px; text-transform:uppercase; letter-spacing:0.06em;">Total consolidé</td>
                  <td class="elec-num" style="padding:10px 10px; text-align:right; color:#fca5a5;">${fmt(totP)}</td>
                  <td class="elec-num" style="padding:10px 10px; text-align:right; color:#fdba74;">${fmt(totD)}</td>
                  <td class="elec-num" style="padding:10px 10px; text-align:right; color:#6ee7b7;">${fmt(totG)}</td>
                  <td class="elec-num" style="padding:10px 10px; text-align:right; color:#f4d58d;">${fmt(totV)}</td>
                  <td class="elec-num" style="padding:10px 10px; text-align:right; color:${totNet >= 0 ? '#6ee7b7' : '#f87171'};">${fmtSigned(totNet)}</td>
                  <td style="padding:10px 10px;"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style="font-size:10.2px; color:#94a3b8; line-height:1.45;">
            Aucun montant n’est ressaisi ici : cette page additionne automatiquement ce que vous enregistrez dans les calculateurs de vos <strong>6 Batteries MEP</strong>.
          </div>
        </div>

        <!-- BLOC 3 : PONT VERS LA SUITE -->
        <div class="studio-digital-cavity" style="padding:14px 18px; border-radius:14px; border:1px solid rgba(125,211,252,0.34); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div style="font-size:11.5px; color:#e2e8f0; max-width:560px; line-height:1.45;">
            Pour obtenir votre <strong>zone finale de décision</strong>, croisez maintenant ces résultats énergétiques avec votre <strong>Classe Compétence</strong> sur le Quadrant 6×6.
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:8px 15px; font-size:9.2px; font-weight:700;" onclick="v154SetBioTab('competence')">
              Passer à 03 · Classe Compétence →
            </button>
            <button type="button" class="cockpit-lux-btn" style="padding:8px 14px; font-size:9.2px; border-color:rgba(125,211,252,0.55); color:#bae6fd;" onclick="v154SetBioTab('carto')">
              Voir le Quadrant 6×6 →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function buildResultatsSectionHtml() {
    const rm = window.v23ResMode || "champion";
    const t = window.v65LedgerTotals();
    const b = computeBalance();
    return `
      <div class="v24-section-wrap" style="gap:14px;">
        <div class="v24-section-head">
          <h2>La Fabrique des Résultats : de la Balance Narrative à la Classe de Résultats (V3)</h2>
          <p><strong>Balance Narrative</strong> <em>(Contrainte vs Ressources)</em> → <strong>MEPSTORY</strong> → <strong>MEPACTOR</strong> → <strong>MEPENERGY</strong> → <strong>Altitude décisionnelle (E1–E6)</strong> → <strong>Modèle de fonctionnement</strong> → <strong>Classe de Résultats (N1–N6 / Classe A)</strong>.</p>
        </div>

        <!-- CHAÎNE INTERACTIVE EN 4 ÉTAPES -->
        <div class="v24-grid-4">
          <div class="studio-digital-cavity v24-col v24-clickable" onclick="v154SetBioTab('balance')">
            <div class="v24-col-head is-gold">1. Balance Narrative</div>
            <div class="v24-subbox is-red"><div class="v24-bt">Le Défi</div><div class="v24-bs">Pertes actives : <strong>${window.v65FmtEur(t.activeLossTotal)}</strong></div></div>
            <div class="v24-subbox is-green"><div class="v24-bt">6 Batteries MEP</div><div class="v24-bs">Converties VICAM : <strong>${window.v65FmtEur(t.vicamTotal)}</strong></div></div>
            <div class="v24-foot is-gold">Ouvrir la Balance →</div>
          </div>

          <div class="studio-digital-cavity v24-col v24-clickable" onclick="v154SetBioTab('biochimie')">
            <div class="v24-col-head is-blue">2. Biochimie de la Décision</div>
            <div class="v24-subbox is-red ${rm === "pompier" ? "is-hl" : ""}" style="flex:1; justify-content:center;">
              <div class="v24-bt" style="color:#fecaca;">CORTISOL++™</div>
              <div class="v24-bs">Biochimie de la survie</div>
            </div>
            <div class="v24-subbox is-green ${rm !== "pompier" ? "is-hl" : ""}" style="flex:1; justify-content:center;">
              <div class="v24-bt" style="color:#a7f3d0;">GEDOSANA™</div>
              <div class="v24-bs">Biochimie de la performance</div>
            </div>
            <div class="v24-foot is-gold">Ouvrir la page Biochimie →</div>
          </div>

          <div class="studio-digital-cavity v24-col">
            <div class="v24-col-head is-blue">3. Altitude (E1–E6) &amp; Modèle de fonctionnement</div>
            <div class="v24-subbox is-red v24-clickable ${rm === "pompier" ? "is-hl" : ""}" onclick="v23SelectResMode('pompier')">
              <div class="v24-bt">POMPIER</div><div class="v24-bs">DANGERSTORY · Survie</div>
            </div>
            <div class="v24-subbox is-green v24-clickable ${rm === "architecte" ? "is-hl" : ""}" onclick="v23SelectResMode('architecte')">
              <div class="v24-bt">ARCHITECTE</div><div class="v24-bs">BUILDSTORY · Transition</div>
            </div>
            <div class="v24-subbox is-gold v24-clickable ${rm === "champion" ? "is-hl" : ""}" onclick="v23SelectResMode('champion')">
              <div class="v24-bt">CHAMPION</div><div class="v24-bs">CONQUESTSTORY · Croisière</div>
            </div>
          </div>

          <div class="studio-digital-cavity v24-col">
            <div class="v24-col-head is-blue">4. Classe de Résultats (N1–N6 / Classe A)</div>
            <div class="v24-subbox is-red v24-clickable ${rm === "pompier" ? "is-hl" : ""}" onclick="v23SelectResMode('pompier')">
              <div class="v24-bt">PERTES</div><div class="v24-bs">Priorité : <strong>RÉACTION</strong> (me protéger)</div>
            </div>
            <div class="v24-subbox is-green v24-clickable ${rm === "architecte" ? "is-hl" : ""}" onclick="v23SelectResMode('architecte')">
              <div class="v24-bt">GAINS</div><div class="v24-bs">Priorité : <strong>ACTION</strong> (planifier &amp; exécuter)</div>
            </div>
            <div class="v24-subbox is-gold v24-clickable ${rm === "champion" ? "is-hl" : ""}" onclick="v23SelectResMode('champion')">
              <div class="v24-bt">VICTOIRES</div><div class="v24-bs">Priorité : <strong>IDENTITÉ</strong> (que dois-je devenir ?)</div>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  // ===== V71 · PAGE DÉDIÉE : 03 · CLASSE COMPÉTENCE — SAVOIR DÉLÉGUER & COORDONNER À 360° =====
  window.v71CompLevel = (typeof window.v71CompLevel === "number") ? window.v71CompLevel : 5;
  const V71_COMP_CLASSES = [
    { n: 1, title: "CLASSE 1", label: "Compétences absentes",      short: "Aucun repère · Ne sait qui activer",       posture: "Aucun repère : ne sait ni vers qui se tourner, ni quel acteur activer.", zone: "rouge" },
    { n: 2, title: "CLASSE 2", label: "Compétences limitées",      short: "Briefer ou challenger sans bases",          posture: "Identifie quelques métiers, mais sans assez de bases pour choisir, briefer ou challenger un prestataire.", zone: "rouge" },
    { n: 3, title: "CLASSE 3", label: "Compétences réactives",     short: "Appels en urgence au cas par cas",          posture: "Fait appel à des acteurs en urgence, au cas par cas, souvent après l'apparition du problème.", zone: "orange" },
    { n: 4, title: "CLASSE 4", label: "Compétences spécialisées",  short: "Un acteur piloté seul en silo",             posture: "Sait bien choisir et piloter un type d'acteur ou une trajectoire (ex. : travaux ou banque), mais sans croiser les avis avec les autres.", zone: "vert" },
    { n: 5, title: "CLASSE 5", label: "Compétences systémiques",   short: "Staff 360° & 28 acteurs coordonnés",        posture: "Sait composer un Staff à 360°, comprendre le jargon des 28 acteurs et arbitrer les interactions entre leurs recommandations.", zone: "vert-or" },
    { n: 6, title: "CLASSE 6", label: "Compétences de leadership", short: "Staff aligné · Faibles pertes",             posture: "Aligne durablement Staff et délégués autour d'une vision claire, dans la durée, pour des décisions et un bâtiment à faibles pertes.", zone: "or" }
  ];

  window.v71SelectCompClass = function (n) {
    window.v71CompLevel = Math.max(1, Math.min(6, Number(n) || 5));
    window.v23CompTier = window.v71CompLevel <= 3 ? "n13" : (window.v71CompLevel === 4 ? "n4" : "n56");
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "competence") window.renderBioPatrimonialFocus(screen);
  };


  window.v78OpenCompClassModal = function (n) {
    const num = Math.max(1, Math.min(6, Number(n) || 5));
    window.v71CompLevel = num;
    const c = V71_COMP_CLASSES.find(x => x.n === num) || V71_COMP_CLASSES[4];
    const META = {
      1: { color: "#f87171", bg: "rgba(127,29,29,0.28)", lossType: "Pertes d'aveuglement total & inaction", detail: "Sans aucun repère sur les 28 métiers, chaque décision technique ou financière est subie. Les devis sont acceptés sans contradiction et les angles morts s'accumulent.", action: "Identifier d'abord les 3 premiers acteurs critiques (Brique, Énergie, PEB) grâce aux Tours de Babel." },
      2: { color: "#fb7185", bg: "rgba(153,27,27,0.24)", lossType: "Pertes de briefing & devis mal cadrés", detail: "Quelques métiers sont identifiés, mais sans base suffisante pour challenger un devis, vérifier une conformité ou anticiper une dérive.", action: "Utiliser les fiches métiers du Panneau 4 pour poser les bonnes questions avant signature." },
      3: { color: "#fb923c", bg: "rgba(154,52,18,0.24)", lossType: "Pertes d'urgence & mode Pompier", detail: "On appelle un spécialiste après l'apparition du problème (panne, amende, retard). Les coûts d'intervention et d'erreur explosent.", action: "Passer d'un appel d'urgence à un plan coordonné avec des jalons préventifs." },
      4: { color: "#34d399", bg: "rgba(6,78,59,0.28)", lossType: "Pertes de silo (vision partielle)", detail: "Un domaine est bien maîtrisé seul (ex. travaux ou finance), mais sans croiser les avis avec les autres acteurs. Un gain local peut créer une perte ailleurs.", action: "Croiser systématiquement Brique × Énergie × PEB × Finance dans le Cockpit Lounge." },
      5: { color: "#a3e635", bg: "rgba(77,124,15,0.24)", lossType: "Pertes résiduelles d'arbitrage", detail: "Vous savez composer un Staff 360°, décrypter le jargon des 28 acteurs et arbitrer les interactions entre leurs recommandations.", action: "Standardiser vos réunions en 30 min qualifiées avec verdict binaire GO / NO-GO." },
      6: { color: "#f4d58d", bg: "rgba(180,138,40,0.22)", lossType: "Zéro perte structurelle (Leadership Classe A)", detail: "Staff et délégués alignés durablement autour d'une vision claire : décisions à faibles pertes et bâtiment transformé en Trophée Patrimonial.", action: "Maintenir ce standard et sécuriser la transmission / l'expansion du patrimoine." }
    };
    const m = META[num] || META[5];
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.cssText = "width:calc(100vw - 20px); max-width:none; height:calc(100vh - 20px); max-height:calc(100vh - 20px); padding:20px 26px; display:flex; flex-direction:column; gap:16px; overflow:auto;";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-bottom:1px solid ${m.color}55; padding-bottom:12px; flex-shrink:0;">
        <div>
          <div style="font-size:10px; color:${m.color}; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">CLASSE COMPÉTENCE · DIAGNOSTIC & CALCULATEUR</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:23px; color:#ffffff; margin-top:2px; font-weight:700;">${c.title} — ${c.label}</h3>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          ${V71_COMP_CLASSES.map(x => `
            <button type="button" class="cockpit-lux-btn ${x.n === num ? 'is-active' : ''}" style="padding:6px 11px; font-size:9.5px;" onclick="v78OpenCompClassModal(${x.n})">C${x.n}</button>
          `).join("")}
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:7px 15px; font-size:10px;" onclick="const mc=document.getElementById('modalCardContent'); if(mc) mc.removeAttribute('style'); closeModal();">✕ Fermer</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:14px;">
        <div class="studio-digital-cavity" style="padding:18px 20px; border-radius:14px; background:${m.bg}; border:1px solid ${m.color}66; display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:9px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:${m.color};">Ce qui se passe dans ${c.title}</div>
          <div style="font-size:13.5px; color:#f8fafc; font-weight:600; line-height:1.4;">${c.posture}</div>
          <p style="font-size:12px; color:#e2e8f0; line-height:1.55; margin:0;">${m.detail}</p>
        </div>

        <div class="studio-digital-cavity" style="padding:18px 20px; border-radius:14px; border:1px solid rgba(125,211,252,0.34); display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
          <div>
            <div style="font-size:9px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#fca5a5;">Type de perte associée</div>
            <div style="font-size:15px; color:#ffffff; font-weight:600; margin-top:4px;">${m.lossType}</div>
          </div>
          <div style="padding:10px 12px; border-radius:9px; background:rgba(6,78,59,0.22); border-left:3px solid #34d399;">
            <div style="font-size:8.6px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#6ee7b7;">Levier de progression</div>
            <div style="font-size:12px; color:#ecfdf5; line-height:1.45; margin-top:2px;">${m.action}</div>
          </div>
        </div>
      </div>

      ${window.v78BuildCamCalcHtml('comp', String(num), c.title + ' · ' + c.label)}

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:auto; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08);">
        <span style="font-size:10.5px; color:#94a3b8;">Les montants enregistrés sont sauvegardés localement dans votre navigateur.</span>
        <div style="display:flex; gap:8px;">
          <button type="button" class="cockpit-lux-btn" onclick="const mc=document.getElementById('modalCardContent'); if(mc) mc.removeAttribute('style'); closeModal(); v154SetBioTab('staff');">Composer mon Double Staff →</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="const mc=document.getElementById('modalCardContent'); if(mc) mc.removeAttribute('style'); closeModal(); v154SetBioTab('balance');">Voir la Balance Narrative →</button>
        </div>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v256OpenSocleQuotidienModal = function () {
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "680px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(110,231,183,0.45); padding-bottom:10px;">
        <div>
          <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#6ee7b7; letter-spacing:0.16em; text-transform:uppercase; font-weight:800;">Étage 2 · Panneau 5 · Origine de la performance</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:19px; color:#fff; margin-top:4px;">Schéma du Socle Quotidien TEHA™</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 10px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕</button>
      </div>

      <div style="font-size:12px; color:#cbd5e1; line-height:1.5; margin-top:10px; text-align:center;">
        Toute décision patrimoniale prend son origine dans votre <strong style="color:#6ee7b7;">socle quotidien</strong>. Ce sont vos rituels du matin et du soir qui font monter vos deux axes de <strong style="color:#f87171;">F</strong> vers <strong style="color:#fde68a;">A</strong>.
      </div>

      <div style="display:flex; flex-direction:column; gap:10px; margin-top:14px;">
        <!-- NIVEAU 3 : QUADRANT DES DÉCISIONS -->
        <div style="padding:12px 14px; border-radius:12px; background:rgba(244,213,141,0.08); border:1px solid rgba(244,213,141,0.45); text-align:center;">
          <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#fde68a; letter-spacing:0.14em; font-weight:800; text-transform:uppercase;">3 · Sommet · Quadrant des Décisions (GO / NO-GO)</div>
          <div style="font-size:12px; color:#f8fafc; font-weight:700; margin-top:3px;">Désindustrialiser les pertes et industrialiser les gains</div>
        </div>

        <div style="text-align:center; color:#6ee7b7; font-size:14px; font-weight:800; line-height:1;">↑</div>

        <!-- NIVEAU 2 : LES 2 AXES F → A -->
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
          <div style="padding:12px; border-radius:11px; background:rgba(8,24,48,0.85); border:1px solid rgba(244,213,141,0.38); text-align:center;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:#fde68a; font-weight:800; text-transform:uppercase;">Axe horizontal (F → A)</div>
            <div style="font-size:12px; color:#fff; font-weight:700; margin-top:4px;">Classe CPP</div>
            <div style="font-size:10.5px; color:#cbd5e1; margin-top:2px;">Compétence de pilotage patrimonial du décideur</div>
          </div>
          <div style="padding:12px; border-radius:11px; background:rgba(6,40,32,0.85); border:1px solid rgba(52,211,153,0.42); text-align:center;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:#6ee7b7; font-weight:800; text-transform:uppercase;">Axe vertical (F → A)</div>
            <div style="font-size:12px; color:#fff; font-weight:700; margin-top:4px;">Classe MEP</div>
            <div style="font-size:10.5px; color:#cbd5e1; margin-top:2px;">Énergie du décideur (Mental, Émotionnel, Physiologique)</div>
          </div>
        </div>

        <div style="text-align:center; color:#6ee7b7; font-size:14px; font-weight:800; line-height:1;">↑</div>

        <!-- NIVEAU 1 : LE SOCLE QUOTIDIEN -->
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
          <div style="padding:12px; border-radius:11px; background:rgba(15,23,42,0.92); border:1px solid rgba(253,230,138,0.42); display:flex; align-items:center; gap:10px;">
            <img src="images/p5_classe_competence.webp" alt="Cadran Classe CPP" style="width:42px; height:42px; object-fit:contain; flex-shrink:0;" />
            <div>
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.2px; color:#fde68a; font-weight:800;">MATIN · PILOT &amp; COFFEE™</div>
              <div style="font-size:10.8px; color:#e2e8f0; margin-top:2px;"><strong>6 piliers CPP</strong> (1 par jour) pour élever la compétence</div>
            </div>
          </div>
          <div style="padding:12px; border-radius:11px; background:rgba(15,23,42,0.92); border:1px solid rgba(52,211,153,0.42); display:flex; align-items:center; gap:10px;">
            <div style="width:28px; --mep-u:0.78px; flex-shrink:0; pointer-events:none;">
              <mep-battery battery="generic" generic="true" level="6"></mep-battery>
            </div>
            <div>
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.2px; color:#6ee7b7; font-weight:800;">SOIR · PILOT &amp; FOOD™</div>
              <div style="font-size:10.8px; color:#e2e8f0; margin-top:2px;"><strong>6 batteries MEP</strong> (1 par jour) pour recharger l’énergie</div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; margin-top:14px;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v71OpenCompPillar = function (key) {
    const MAP = {
      situer: {
        kicker: "COMPÉTENCE 01 · SITUER SON PATRIMOINE",
        title: "Positionner son bien sur les trajectoires de création de valeur",
        body: "Avant de décider ou de déléguer, il faut situer précisément son patrimoine sur ses différentes trajectoires de création de valeur (Brique, Énergie, PEB, Marché, Finance, Juridique). Sans cette carte, impossible de donner un bon cap."
      },
      comprendre: {
        kicker: "COMPÉTENCE 02 · COMPRENDRE LES MODÈLES",
        title: "Comprendre les modèles de performance qui génèrent les pertes et les gains",
        body: "Comprendre comment les modèles de performance génèrent les pertes et les gains permet de garder la maîtrise de ses choix — y compris pour les décisions qu’on ne délègue pas, comme signer un crédit ou arbitrer un budget."
      },
      lire_marche: {
        kicker: "COMPÉTENCE 03 · LIRE LE MARCHÉ",
        title: "Décrypter le jargon et le dynamisme du marché pour qualifier ses demandes",
        body: "Le marché immobilier est composé d’acteurs ayant chacun leur propre jargon, et évolue en permanence (réglementation, technologies, prix, acteurs). Savoir lire le marché permet de qualifier ses demandes et ses achats avant de briefer ou de déléguer."
      },
      sentourer: {
        kicker: "COMPÉTENCE 04 · S’ENTOURER (STAFF 360°)",
        title: "Un Staff à 360° pour décider à haute altitude",
        body: "Un Staff partiel laisse toujours des angles morts et des pertes. S’entourer d’un Staff à 360° vous apporte la connaissance, le recul et l’équilibre nécessaires pour rester en capacité de décider à haute altitude."
      },
      deleguer: {
        kicker: "COMPÉTENCE 05 · DÉLÉGUER L’EXÉCUTION",
        title: "Confier l’exécution aux corps de métier compétents",
        body: "Déléguer relève du « faire » : confier une tâche précise aux corps de métier compétents (installateur, architecte, entrepreneur) qui exécutent le travail pour vous, sur la base d’un brief clair."
      },
      coordonner: {
        kicker: "COMPÉTENCE 06 · COORDONNER",
        title: "Coordonner les actions et les décisions",
        body: "Il ne s’agit pas de coordonner directement des métiers qui n’ont rien à voir (comme un banquier et un installateur), mais de coordonner les actions et les décisions entre elles pour éviter les contradictions et les pertes de silo."
      }
    };
    const d = MAP[key] || MAP.situer;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "520px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.45); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">${d.kicker}</div>
          <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">${d.title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:10px;">${d.body}</p>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:14px;">
        <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); v154SetBioTab('staff');">Voir le Double Staff →</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  function buildCompetenceHeroHtml() {
    const selN = Math.max(1, Math.min(6, Number(window.v71CompLevel) || 5));
    const COMP_VISUAL = [
      { n: 1, cls: "F", clsKey: "f", posture: "COMPÉTENCES<br/>ABSENTES",     labelHtml: "DÉCISION<br/>ABSENTE",     tier: "red",   chip1: "is-red",   chip2: "is-grey",  model: "POMPIER",    loss: "Pertes d’aveuglement & inaction" },
      { n: 2, cls: "E", clsKey: "e", posture: "COMPÉTENCES<br/>LIMITÉES",     labelHtml: "DÉCISION<br/>BRIDÉE",      tier: "red",   chip1: "is-red",   chip2: "is-grey",  model: "POMPIER",    loss: "Pertes de briefing & devis subis" },
      { n: 3, cls: "D", clsKey: "d", posture: "COMPÉTENCES<br/>RÉACTIVES",    labelHtml: "DÉCISION<br/>IMPULSIVE",   tier: "red",   chip1: "is-red",   chip2: "is-grey",  model: "POMPIER",    loss: "Pertes d’urgence (au cas par cas)" },
      { n: 4, cls: "C", clsKey: "c", posture: "COMPÉTENCES<br/>SPÉCIALISÉES", labelHtml: "DÉCISION<br/>RAISONNÉE",   tier: "green", chip1: "is-grey",  chip2: "is-green", model: "ARCHITECTE", loss: "Pertes de silo (vision partielle)" },
      { n: 5, cls: "B", clsKey: "b", posture: "COMPÉTENCES<br/>SYSTÉMIQUES",  labelHtml: "DÉCISION<br/>STRATÉGIQUE", tier: "green", chip1: "is-grey",  chip2: "is-green", model: "ARCHITECTE", loss: "Pertes résiduelles d’arbitrage" },
      { n: 6, cls: "A", clsKey: "a", posture: "LEADERSHIP",                   labelHtml: "DÉCISION<br/>VISIONNAIRE", tier: "gold",  chip1: "is-green", chip2: "is-gold",  model: "CHAMPION",   loss: "Faibles pertes · Staff aligné" }
    ];
    const sel = COMP_VISUAL[selN - 1] || COMP_VISUAL[4];
    const selMeta = V71_COMP_CLASSES.find(c => c.n === selN) || V71_COMP_CLASSES[4];
    const accentColor = sel.tier === "red" ? "#fca5a5" : sel.tier === "green" ? "#6ee7b7" : "#f4d58d";

    const overlays = COMP_VISUAL.map((a, i) => {
      const pos = V24_PLAQUE_POS[i];
      const isSel = a.n === selN;
      return `
        <button type="button" class="v24-alt-hit ${isSel ? "is-sel" : ""}"
                style="left:${pos.left - 0.6}%; top:${pos.hitTop}%; width:${pos.width + 1.2}%; height:${pos.hitH}%;"
                onclick="v71SelectCompClass(${a.n})"
                title="Classe ${a.cls} (C${a.n}) · ${a.posture.replace(/<br\/>/g, ' ')} — ${a.labelHtml.replace(/<br\/>/g, ' ')}"
                aria-label="Classe ${a.cls} ${a.posture.replace(/<br\/>/g, ' ')}"></button>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--blk v24-cls-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topBlk}%;">
          <span class="v24-cls-big">CLASSE ${a.cls}</span>
        </div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--att v189-comp-att ${a.chip1} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC1}%;">${a.posture}</div>
        <div class="v24-alt-plaque-txt v24-alt-plaque-txt--chip v24-alt-plaque-txt--res v29-bld-res v189-comp-res ${a.chip2} v31-clr-${a.clsKey}"
             style="left:${pos.left}%; width:${pos.width}%; top:${pos.topC2}%;">
          <strong class="v24-res-val v29-bld-val">${a.labelHtml}</strong>
        </div>
        <div class="v189-plaque-gng ${a.n <= 3 ? 'v189-plaque-gng--nogo' : 'v189-plaque-gng--go'}"
             style="left:${(pos.left + pos.width / 2).toFixed(2)}%; top:${(pos.topC2 + 4.8).toFixed(2)}%;">
          ${a.n <= 3 ? 'NO-GO' : 'GO'}
        </div>
      `;
    }).join("");

    return `
      <div class="studio-digital-cavity v24-hero-cavity" style="margin-bottom:2px;">
        <div class="v24-hero-head">
          <div>
            <div class="v24-kicker">CLASSE DE PILOTAGE PATRIMONIAL TEHA™ (CPP) · DE F (C1) À A (C6)</div>
            <div class="v24-title">Visualisez les pertes liées à votre Classe CPP et progressez vers la Zone A–B</div>
            <div class="v245-cpp-def">
              <strong style="color:#7dd3fc;">Compétence de Pilotage Patrimonial (CPP) :</strong> votre capacité à comprendre et positionner votre patrimoine sur les trajectoires où se créent les pertes et les gains, puis à bien vous entourer, déléguer et coordonner les bons acteurs.
            </div>
          </div>
          <span class="v24-badge" style="color:${accentColor}; border-color:${accentColor};">
            Classe ${sel.cls} · C${sel.n} · ${sel.model}
          </span>
        </div>

        <div class="v24-alt-stage">
          <img src="images/altitude_decideur_teha.webp" alt="Classes de compétences TEHA™" class="v24-alt-img" />
          ${overlays}
          <div class="v24-alt-bottom-bands v24-alt-bottom-bands--top">
            <div class="v24-band v24-band--red"><em>Modèle de performance</em></div>
            <div class="v24-band v24-band--green"><em>Modèle de performance</em></div>
            <div class="v24-band v24-band--gold"><em>Modèle de performance</em></div>
          </div>
          <div class="v24-alt-gap-labels">
            <div class="v24-gap-word v24-band--red" style="left:25.75%;"><strong>POMPIER</strong></div>
            <div class="v24-gap-word v24-band--green" style="left:66.85%;"><strong>ARCHITECTE</strong></div>
            <div class="v24-gap-word v24-band--gold" style="left:91.69%;"><strong>CHAMPION</strong></div>
          </div>
        </div>

        <div class="v24-alt-diag">
          <div>
            <span class="v24-diag-label" style="color:${accentColor};">Classe ${sel.cls} · C${sel.n} — ${sel.posture} (${selMeta.label})</span>
            <span class="v24-diag-meta">Pertes associées : <strong style="color:${accentColor};">${sel.loss}</strong></span>
            <p class="v24-diag-text">${selMeta.posture}</p>
          </div>
          <div class="v24-diag-right">
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="font-size:8.8px; padding:6px 12px;" onclick="v78OpenCompClassModal(${sel.n})">
              Comprendre &amp; calculer (C${sel.n}) →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function buildCompetenceSectionHtml() {
    const selN = Math.max(1, Math.min(6, Number(window.v71CompLevel) || 5));
    const sel = V71_COMP_CLASSES.find(c => c.n === selN) || V71_COMP_CLASSES[4];

    return `
      <style>
        .v72c-chassis {
          position:relative; padding:16px 18px 18px; border-radius:16px;
          background:
            radial-gradient(90% 45% at 50% 0%, rgba(56,189,248,0.08) 0%, transparent 65%),
            linear-gradient(180deg, #10151f 0%, #070a10 52%, #030508 100%);
          border:1px solid rgba(148,163,184,0.34);
          box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), 0 18px 44px rgba(0,0,0,0.88);
          display:flex; flex-direction:column; gap:14px;
        }
        .v72c-top-tab {
          display:inline-flex; align-self:flex-start; align-items:center;
          margin-top:-6px; margin-bottom:-2px; padding:4px 14px; border-radius:6px;
          font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:700;
          letter-spacing:0.14em; color:#e2e8f0;
          background:linear-gradient(180deg, #1e2636 0%, #0c111a 100%);
          border:1px solid rgba(148,163,184,0.38);
          box-shadow:inset 0 1px 0 rgba(255,255,255,0.15);
        }
        .v72c-hero {
          position:relative; display:grid; grid-template-columns:132px minmax(0, 1fr); gap:20px; align-items:center;
          padding:16px 20px; border-radius:13px; overflow:hidden;
          background-color:#06101f;
          background-image:
            radial-gradient(75% 90% at 88% 50%, rgba(56,189,248,0.15) 0%, transparent 62%),
            linear-gradient(rgba(100,175,235,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,175,235,0.06) 1px, transparent 1px);
          background-size:100% 100%, 26px 26px, 26px 26px;
          border:1px solid rgba(148,163,184,0.36);
          box-shadow:inset 0 2px 16px rgba(0,0,0,0.88), inset 0 1px 0 rgba(186,230,253,0.18);
        }
        @media (max-width: 680px) { .v72c-hero { grid-template-columns:1fr; justify-items:center; text-align:center; } }
        .v72c-hero-title {
          font-family:'Cinzel',Georgia,serif; font-size:clamp(16px, 2.05vw, 23px); font-weight:700;
          letter-spacing:0.04em; line-height:1.18;
          background:linear-gradient(125deg, #c99a32 0%, #f7df94 34%, #fff8db 54%, #dfb448 80%, #b38424 100%);
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
          filter:drop-shadow(0 2px 10px rgba(244,213,141,0.28));
        }
        .v72c-hero-sub { font-size:13px; color:#e2e8f0; line-height:1.45; margin-top:7px; max-width:740px; font-weight:300; }
        .v72c-pillars { display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:10px; }
        @media (max-width: 1180px) { .v72c-pillars { grid-template-columns:repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 720px) { .v72c-pillars { grid-template-columns:1fr; } }
        .v72c-pillar {
          position:relative; text-align:left; padding:14px 16px 14px 20px; border-radius:12px; cursor:pointer;
          background-color:#071222;
          background-image:
            radial-gradient(85% 55% at 50% 0%, rgba(56,189,248,0.22) 0%, transparent 72%),
            linear-gradient(rgba(100,175,235,0.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,175,235,0.055) 1px, transparent 1px);
          background-size:100% 100%, 22px 22px, 22px 22px;
          border:1px solid rgba(148,163,184,0.34);
          box-shadow:inset 0 2px 12px rgba(0,0,0,0.85), 0 8px 20px rgba(0,0,0,0.62);
          transition:transform 0.16s ease, border-color 0.18s ease, box-shadow 0.18s ease;
          overflow:hidden;
        }
        .v72c-pillar::before {
          content:""; position:absolute; top:0; left:18%; right:18%; height:1.8px;
          background:linear-gradient(90deg, transparent, #7dd3fc, #e0f2fe, #7dd3fc, transparent);
          box-shadow:0 1px 10px rgba(56,189,248,0.85); pointer-events:none;
        }
        .v72c-pillar::after {
          content:""; position:absolute; left:0; top:14%; bottom:14%; width:3.5px; border-radius:0 4px 4px 0;
          background:linear-gradient(180deg, #fff5cc 0%, #e5be53 45%, #8c6414 100%);
          box-shadow:0 0 8px rgba(244,213,141,0.55); pointer-events:none;
        }
        .v72c-pillar:hover {
          transform:translateY(-2px); border-color:rgba(244,213,141,0.72);
          box-shadow:inset 0 2px 12px rgba(0,0,0,0.85), 0 0 20px rgba(56,189,248,0.18), 0 12px 26px rgba(0,0,0,0.78);
        }
        .v72c-pillar-tag {
          display:inline-flex; align-items:center; padding:3px 11px; border-radius:5px;
          font-family:'Cinzel',Georgia,serif; font-size:11.5px; font-weight:700; letter-spacing:0.04em;
          color:#f7df94;
          background:linear-gradient(180deg, rgba(120,83,16,0.34) 0%, rgba(56,38,8,0.68) 100%);
          border:1px solid rgba(244,213,141,0.48);
        }
        .v72c-pillar-txt { font-size:9.2px; color:#e2e8f0; margin-top:8px; line-height:1.38; }
        .v72c-footbar {
          display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;
          padding:9px 14px; border-radius:9px;
          background:linear-gradient(90deg, #42300a 0%, #8f6b1c 35%, #b88a26 68%, #4d370c 100%);
          border:1px solid rgba(255,248,220,0.42);
          box-shadow:inset 0 1px 0 rgba(255,252,235,0.42), 0 8px 18px rgba(0,0,0,0.65);
        }
        .v72c-status { font-family:'Cinzel',Georgia,serif; font-size:12.5px; font-weight:700; color:#fffbeb; letter-spacing:0.06em; }
        .v72c-btns { display:flex; flex-wrap:wrap; gap:8px; }
        .v72c-btn-gold {
          padding:7px 15px; border-radius:7px; font-family:'Inter',sans-serif; font-size:11px; font-weight:700;
          color:#1a1102; cursor:pointer;
          background:linear-gradient(180deg, #fff3c4 0%, #e5be53 50%, #b88928 100%);
          border:1px solid rgba(255,248,220,0.85);
          box-shadow:0 4px 12px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.75);
        }
        .v72c-btn-dark {
          padding:7px 15px; border-radius:7px; font-family:'Inter',sans-serif; font-size:11px; font-weight:600;
          color:#fde68a; cursor:pointer;
          background:linear-gradient(180deg, #161d29 0%, #070a10 100%);
          border:1px solid rgba(244,213,141,0.72);
          box-shadow:0 4px 12px rgba(0,0,0,0.55);
        }
      </style>

      <div class="v72c-chassis">
        <div class="v72c-top-tab">PANNEAU 5 · 03 · CLASSE DE COMPÉTENCE DE PILOTAGE PATRIMONIAL TEHA™ : CLASSE CPP</div>

        <div class="v72c-hero">
          <div class="v69-icon-cavity" style="width:124px; min-height:118px; padding:8px;">
            <img src="images/p5_classe_competence.webp" alt="Classe Compétence" class="v69-logo-img" style="max-height:98px;" />
          </div>
          <div>
            <div class="v72c-hero-title">03 · Classe de compétence de pilotage patrimonial TEHA™ : Classe CPP</div>
            <div class="v72c-hero-sub">Avant de déléguer, il faut situer son patrimoine sur les trajectoires de création de valeur et comprendre les modèles de performance qui génèrent les pertes et les gains — même pour les décisions qu’on prend seul (comme un crédit).</div>
          </div>
        </div>

        <div class="v72c-pillars">
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('situer')">
            <span class="v72c-pillar-tag">01 · SITUER</span>
            <div class="v72c-pillar-txt">Positionner son bien sur les trajectoires de création de valeur</div>
          </button>
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('comprendre')">
            <span class="v72c-pillar-tag">02 · COMPRENDRE</span>
            <div class="v72c-pillar-txt">Comprendre les modèles de performance qui génèrent les pertes et les gains</div>
          </button>
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('lire_marche')">
            <span class="v72c-pillar-tag">03 · LIRE LE MARCHÉ</span>
            <div class="v72c-pillar-txt">Décrypter le jargon des acteurs et le dynamisme du marché pour qualifier ses demandes</div>
          </button>
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('sentourer')">
            <span class="v72c-pillar-tag">04 · S’ENTOURER</span>
            <div class="v72c-pillar-txt">Un Staff à 360° pour décider à haute altitude</div>
          </button>
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('deleguer')">
            <span class="v72c-pillar-tag">05 · DÉLÉGUER</span>
            <div class="v72c-pillar-txt">Confier l’exécution aux corps de métier compétents</div>
          </button>
          <button type="button" class="v72c-pillar" onclick="v71OpenCompPillar('coordonner')">
            <span class="v72c-pillar-tag">06 · COORDONNER</span>
            <div class="v72c-pillar-txt">Coordonner les actions et les décisions</div>
          </button>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:12px; background:${selN <= 3 ? 'rgba(127,29,29,0.28)' : 'rgba(6,78,59,0.28)'}; border:1.5px solid ${selN <= 3 ? 'rgba(248,113,113,0.68)' : 'rgba(52,211,153,0.68)'}; box-shadow:inset 0 2px 12px rgba(0,0,0,0.6);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:240px;">
            <span style="display:inline-flex; align-items:center; justify-content:center; padding:3px 7px; border-radius:6px; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; line-height:1.2; color:${selN <= 3 ? '#fca5a5' : '#bef264'}; background:${selN <= 3 ? 'rgba(220,38,38,0.18)' : 'rgba(132,204,22,0.18)'}; border:1px solid ${selN <= 3 ? '#f87171' : '#a3e635'}; box-shadow:0 0 10px ${selN <= 3 ? 'rgba(220,38,38,0.26)' : 'rgba(132,204,22,0.24)'}; white-space:nowrap;">
              ${selN <= 3 ? 'NO-GO' : 'GO'}
            </span>
            <div style="font-size:11px; color:#f1f5f9; line-height:1.45;">
              <strong style="color:${selN <= 3 ? '#fca5a5' : '#6ee7b7'}; letter-spacing:0.06em; text-transform:uppercase; font-size:9.8px;">CHECK-LIST GO / NO-GO</strong><br/>
              ${selN <= 3
                ? 'Niveau <strong>C' + selN + '</strong> (inaction, bricolage ou réaction). <strong>Ne signez pas seul</strong> : entourez-vous d’abord d’un Staff à 360° et des corps de métier compétents.'
                : 'Niveau <strong>C' + selN + '</strong> validé. Vous avez les repères nécessaires pour déléguer, coordonner les actions et sécuriser vos décisions.'
              }
            </div>
          </div>
          <span style="font-size:9px; color:#cbd5e1; padding:4px 9px; border-radius:999px; border:1px solid rgba(255,255,255,0.16); background:rgba(2,6,16,0.65); white-space:nowrap;">Aéronautique · Staff 360°</span>
        </div>

        ${buildCompetenceHeroHtml()}


      </div>
    `;
  }


  /* ===== V166 · SOCLE ÉNERGÉTIQUE QUOTIDIEN — LES 7 R (ÉPINGLE "MA POSITION" + SÉLECTION UNIQUE + ALTITUDE & MODÈLE) ===== */
  const V164_7R_LEVELS = [
    {
      idx: 1, code: "P1", family: "Pertes", name: "Épuisement critique",
      model: "POMPIER", modelDesc: "Réaction & protection en urgence",
      altitude: "Basse altitude · Zone survie",
      bio: "CORTISOL++™ (critique)", side: "cortisol",
      color: "#4d0208", gradStart: "#69040c", gradMid: "#4d0208", gradEnd: "#300105", glow: "#d91626", textDark: false, r: 162,
      surcharge: "Surcharge maximale : le quotidien vide les batteries avant même le début de la journée.",
      balance: "Même un très petit défi paraît insurmontable et déclenche le mode Pompier."
    },
    {
      idx: 2, code: "P2", family: "Pertes", name: "Surcharge active",
      model: "POMPIER", modelDesc: "Réaction & évitement sous tension",
      altitude: "Basse altitude · Zone survie",
      bio: "CORTISOL++™ (forte)", side: "cortisol",
      color: "#9c0913", gradStart: "#bd0f1b", gradMid: "#9c0913", gradEnd: "#70040c", glow: "#ff3b49", textDark: false, r: 204,
      surcharge: "Dette de récupération : fatigue, tensions et dispersion persistent.",
      balance: "Le plateau Défi pèse beaucoup plus lourd que la normale."
    },
    {
      idx: 3, code: "P3", family: "Pertes", name: "Instabilité",
      model: "POMPIER", modelDesc: "Actions à chaud au coup par coup",
      altitude: "Basse altitude · Zone alerte",
      bio: "CORTISOL++™ (active)", side: "cortisol",
      color: "#d95b0b", metallic: "orange", glow: "#ff9c54", textDark: true, r: 246,
      surcharge: "Récupération incomplète : la moindre friction réactive le stress.",
      balance: "Équilibre fragile, risque élevé de basculer en DANGERSTORY."
    },
    {
      idx: 4, code: "G4", family: "Gains", name: "Stabilisation",
      model: "ARCHITECTE", modelDesc: "Planification & reprise de contrôle",
      altitude: "Altitude intermédiaire · Transition",
      bio: "TRANSITION · T", side: "gedosana",
      color: "#04361c", gradStart: "#074f2a", gradMid: "#04361c", gradEnd: "#022412", glow: "#17b566", textDark: false, r: 288,
      surcharge: "La surcharge quotidienne est freinée et contenue.",
      balance: "Point de bascule : le socle amortit les imprévus courants (BUILDSTORY)."
    },
    {
      idx: 5, code: "G5", family: "Gains", name: "Régénération active",
      model: "ARCHITECTE", modelDesc: "Coordination maîtrisée à 360°",
      altitude: "Haute altitude · Croisière",
      bio: "GEDOSANA™ (élevée)", side: "gedosana",
      color: "#54ab1d", metallic: "appleGreen", glow: "#9cf257", textDark: true, r: 330,
      surcharge: "Récupération + recharge continue : clarté mentale et calme installés.",
      balance: "Les défis sont lus avec recul : les ressources prennent l’avantage."
    },
    {
      idx: 6, code: "V6", family: "Victoire", name: "Pleine réserve",
      model: "CHAMPION", modelDesc: "Identité & conquête durable",
      altitude: "Haute altitude · Sommet Classe A",
      bio: "GEDOSANA™ (optimale)", side: "gedosana",
      color: "#c99626", metallic: "gold", glow: "#ffe680", textDark: true, r: 372,
      surcharge: "Zéro dette quotidienne : le socle alimente la haute altitude décisionnelle.",
      balance: "Position souveraine : prêt pour CONQUESTSTORY et les décisions Classe A."
    }
  ];

  const V164_7R_LEVERS = [
    {
      code: "01", name: "REPAS", sub: "Régénération totale",
      lossHint: "Baisse d’attention, fatigue post-repas et décisions précipitées liées aux pics glycémiques.",
      info: "Le repas ne nourrit pas seulement le corps : il apporte les précurseurs biochimiques indispensables (dopamine, sérotonine, etc.) pour la clarté mentale, l’humeur et l’énergie physique. C’est une régénération globale, à la fois physiologique et neurochimique.",
      batteries: "Vitalité · Lucidité · Sens",
      lowText: "Repas déséquilibrés ou pris à la va-vite : pics glycémiques, manque de précurseurs, fatigue et irritabilité.",
      highText: "Alimentation stable et riche en précurseurs : énergie durable, calme intérieur et concentration nette.",
      howReduce: "Diminue la surcharge physiologique et neurochimique pour soutenir des décisions stables toute la journée."
    },
    {
      code: "02", name: "REPOS", sub: "Régénération profonde",
      lossHint: "Fatigue chronique, manque de recul et erreurs de jugement dues à la dette de sommeil.",
      info: "Le repos (sommeil réparateur et vraies coupures) reconstruit en profondeur les réserves biologiques et mentales. Sans lui, le cortisol reste élevé dès le réveil.",
      batteries: "Vitalité · Sérénité",
      lowText: "Sommeil court ou fragmenté : dette de récupération, cortisol élevé dès le réveil.",
      highText: "Sommeil réparateur et vraies coupures : réserves biologiques reconstruites chaque nuit.",
      howReduce: "Efface la fatigue accumulée et empêche les réactions impulsives dès le matin."
    },
    {
      code: "03", name: "RÉCONFORT", sub: "Régénération émotionnelle",
      lossHint: "Décisions de protection, procrastination ou engagements compensatoires sous tension.",
      info: "Le réconfort crée un espace de sécurité intérieure sain qui évite que la pression quotidienne ne bascule en anxiété ou en découragement.",
      batteries: "Sérénité · Sens",
      lowText: "Pression permanente sans soupape émotionnelle : anxiété, découragement et tension interne.",
      highText: "Espaces de réconfort sains et sécurité intérieure : calme face aux imprévus.",
      howReduce: "Diminue la charge émotionnelle et coupe le réflexe de protection / panique (CORTISOL++™)."
    },
    {
      code: "04", name: "RELAXATION", sub: "Régénération nerveuse",
      lossHint: "Hyper-réactivité, nervosité en négociation et usure nerveuse qui coûte cher en erreurs.",
      info: "La relaxation agit directement sur le système nerveux autonome (respiration, calme, déconnexion ciblée) pour sortir du mode alerte permanent.",
      batteries: "Sérénité · Lucidité",
      lowText: "Système nerveux constamment en alerte : impossibilité de prendre du recul.",
      highText: "Respiration, pauses calmes, déconnexion ciblée : système nerveux apaisé et disponible.",
      howReduce: "Fait baisser la surcharge nerveuse et mentale pour décider à froid."
    },
    {
      code: "05", name: "RANGEMENT", sub: "Régénération cognitive",
      lossHint: "Dispersion, temps perdu à chercher les infos, dossiers oubliés et fatigue cognitive.",
      info: "Un environnement physique et numérique ordonné libère immédiatement de la bande passante mentale et diminue la friction décisionnelle.",
      batteries: "Lucidité · Vision",
      lowText: "Désordre matériel, numérique ou documentaire : fatigue visuelle et dispersion mentale.",
      highText: "Espace clair, dossiers classés, priorités lisibles : fluidité cognitive immédiate.",
      howReduce: "Un bon rangement réduit fortement la surcharge mentale et émotionnelle au quotidien."
    },
    {
      code: "06", name: "RELATIONS", sub: "Régénération affective",
      lossHint: "Coût des conflits, malentendus, isolement décisionnel et mauvaise délégation.",
      info: "La qualité des liens humains soutient la confiance, réduit la sensation d’isolement et apaise le mental face aux défis importants.",
      batteries: "Relation · Sérénité",
      lowText: "Tensions, isolement ou frictions relationnelles : perte d’énergie et méfiance constante.",
      highText: "Relations soutenantes, claires et saines : confiance, soutien et sécurité affective.",
      howReduce: "De bonnes relations diminuent la surcharge mentale et émotionnelle et stimulent l’ocytocine."
    },
    {
      code: "07", name: "RESSOURCES", sub: "Régénération financière",
      lossHint: "Manque de marge, urgences de trésorerie et décisions court-termistes subies.",
      info: "Disposer d’une visibilité et d’une marge financière saine évite l’angoisse de manque et protège la liberté de décider sur le long terme.",
      batteries: "Sens · Vision · Sérénité",
      lowText: "Pression financière subie, visibilité floue sur la trésorerie : alerte permanente.",
      highText: "Réserve de sécurité claire, flux maîtrisés et pilotage serein des dépenses.",
      howReduce: "Réduit l’angoisse de manque et protège la liberté de décider hors urgence."
    }
  ];

  window.v164_7rState = window.v164_7rState || (function () {
    let scores = [5, 4, 4, 5, 4, 5, 4];
    try {
      const saved = JSON.parse(localStorage.getItem("teha_v164_7r_scores") || "null");
      if (Array.isArray(saved) && saved.length === 7) scores = saved;
    } catch (e) {}
    return { activeIdx: 0, viewLevel: scores[0], scores, calcOpen: false };
  })();
  if (typeof window.v164_7rState.viewLevel !== "number") {
    window.v164_7rState.viewLevel = window.v164_7rState.scores[window.v164_7rState.activeIdx] || 4;
  }

  window.v164_7rLedger = window.v164_7rLedger || (function () {
    try {
      const raw = JSON.parse(localStorage.getItem("teha_7r_cam_ledger_v1") || "{}");
      if (raw && typeof raw === "object") return raw;
    } catch (e) {}
    return {};
  })();

  function v164Save7R() {
    try {
      localStorage.setItem("teha_v164_7r_scores", JSON.stringify(window.v164_7rState.scores));
      localStorage.setItem("teha_7r_cam_ledger_v1", JSON.stringify(window.v164_7rLedger));
    } catch (e) {}
  }

  window.v165ComputeMepFrom7R = function () {
    const s = (window.v164_7rState && window.v164_7rState.scores) || [5, 4, 4, 5, 4, 5, 4];
    const clamp = v => Math.max(1, Math.min(6, Math.round(v)));
    return {
      sens:     clamp((s[2] + s[6]) / 2),
      vision:   clamp((s[4] + s[6]) / 2),
      serenite: clamp((s[1] + s[2] + s[3] + s[5] + s[6]) / 5),
      lucidite: clamp((s[0] + s[3] + s[4]) / 3),
      cohesion: clamp(s[5]),
      vitalite: clamp((s[0] + s[1]) / 2)
    };
  };

  window.v165Sync7RToMep = function (goToBalance) {
    const nextLevels = window.v165ComputeMepFrom7R();
    if (typeof appState !== "undefined" && appState.mepLevels) {
      appState.mepLevels = { ...nextLevels };
    }
    try {
      localStorage.setItem("teha_v165_last_7r_sync", JSON.stringify(nextLevels));
    } catch (e) {}
    if (goToBalance && typeof window.v154SetBioTab === "function") {
      window.v154SetBioTab("balance");
      return;
    }
    const toast = document.getElementById("v165SyncToast");
    if (toast) {
      toast.innerHTML = `<span style="color:#bef264; font-weight:700;">✓ Ma position synchronisée avec vos 6 Batteries MEP</span> (Sens ${nextLevels.sens}/6 · Vision ${nextLevels.vision}/6 · Sérénité ${nextLevels.serenite}/6 · Lucidité ${nextLevels.lucidite}/6 · Relation ${nextLevels.cohesion}/6 · Vitalité ${nextLevels.vitalite}/6).`;
      toast.style.display = "block";
    }
  };

  function v164Polar(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function v164SectorPath(cx, cy, rIn, rOut, a0, a1) {
    const p1 = v164Polar(cx, cy, rOut, a0), p2 = v164Polar(cx, cy, rOut, a1);
    const p3 = v164Polar(cx, cy, rIn, a1),  p4 = v164Polar(cx, cy, rIn, a0);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
  }
  function v164TextArc(cx, cy, r, a0, a1, rev) {
    const s = rev ? a1 : a0, e = rev ? a0 : a1;
    const p1 = v164Polar(cx, cy, r, s), p2 = v164Polar(cx, cy, r, e);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 ${rev ? 0 : 1} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  // Cliquer un secteur change de trajectoire et affiche sa position fixée sans modifier aucune position
  window.v164Select7RLever = function (idx) {
    window.v164_7rState.activeIdx = idx;
    window.v164_7rState.viewLevel = window.v164_7rState.scores[idx];
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "journee") window.renderBioPatrimonialFocus(screen);
  };

  // Cliquer un point explore/sélectionne CE point unique sur le panneau SANS écraser "Ma position" fixée
  window.v164Select7RPoint = function (ev, idx, levelIdx) {
    if (ev) ev.stopPropagation();
    window.v164_7rState.activeIdx = idx;
    window.v164_7rState.viewLevel = levelIdx;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "journee") window.renderBioPatrimonialFocus(screen);
  };

  // Bouton explicite pour verrouiller le point exploré comme "Ma position" sur cette trajectoire
  window.v166FixCurrent7RPosition = function () {
    const st = window.v164_7rState;
    st.scores[st.activeIdx] = st.viewLevel;
    v164Save7R();
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "journee") window.renderBioPatrimonialFocus(screen);
  };

  // Clic sur une ligne du Tableau Global : affiche ce niveau en sélection unique
  window.v164Apply7RLevel = function (levelIdx) {
    window.v164_7rState.viewLevel = levelIdx;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "journee") window.renderBioPatrimonialFocus(screen);
  };

  window.v164Toggle7RCalc = function () {
    window.v164_7rState.calcOpen = !window.v164_7rState.calcOpen;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "journee") window.renderBioPatrimonialFocus(screen);
  };

  window.v164Update7RCam = function (idx, field, val) {
    if (!window.v164_7rLedger[idx]) window.v164_7rLedger[idx] = { picam: "", dicam: "", gicam: "", vicam: "" };
    window.v164_7rLedger[idx][field] = val;
    v164Save7R();
    const it = window.v164_7rLedger[idx];
    const net = ((Number(it.gicam) || 0) + (Number(it.vicam) || 0)) - ((Number(it.picam) || 0) + (Number(it.dicam) || 0));
    const el = document.getElementById("v164CamNet");
    if (el) {
      el.textContent = (net >= 0 ? "+" : "") + Math.round(net).toLocaleString("fr-FR") + " €";
      el.style.color = net >= 0 ? "#bef264" : "#fca5a5";
    }
  };

  window.v164Open7RInfo = function (ev, idx) {
    if (ev) ev.stopPropagation();
    const lev = V164_7R_LEVERS[idx];
    if (!lev) return;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "520px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(235,210,139,0.45); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#fb923c; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">LEVIER ${lev.code} · ${lev.sub}</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:20px; color:#ffffff; margin-top:3px; font-weight:700;">${lev.name}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px; color:#e2e8f0; line-height:1.58; margin-top:10px;">${lev.info}</p>
      <div style="margin-top:10px; padding:10px 12px; border-radius:9px; background:rgba(2,6,16,0.88); border:1px solid rgba(235,210,139,0.3); font-size:11.5px; color:#cbd5e1;">
        <strong style="color:#ebd28b;">Batteries MEP chargées :</strong> ${lev.batteries}
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:12px;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v164Position7RInfoIcons = function () {};

  function buildJourneeSectionHtml() {
    const st = window.v164_7rState;
    const lev = V164_7R_LEVERS[st.activeIdx];
    const fixedScore = st.scores[st.activeIdx];
    const viewScore = (typeof st.viewLevel === "number") ? st.viewLevel : fixedScore;
    const isSameAsFixed = (viewScore === fixedScore);

    const viewLvlObj = V164_7R_LEVELS.find(l => l.idx === viewScore) || V164_7R_LEVELS[3];
    const fixedLvlObj = V164_7R_LEVELS.find(l => l.idx === fixedScore) || V164_7R_LEVELS[3];

    const cam = window.v164_7rLedger[st.activeIdx] || { picam: "", dicam: "", gicam: "", vicam: "" };
    const netVal = ((Number(cam.gicam) || 0) + (Number(cam.vicam) || 0)) - ((Number(cam.picam) || 0) + (Number(cam.dicam) || 0));
    const isLow = viewScore <= 3;

    const modelColor = viewLvlObj.model === "CHAMPION" ? "#f4d58d" : (viewLvlObj.model === "ARCHITECTE" ? "#6ee7b7" : "#fca5a5");
    const modelBg = viewLvlObj.model === "CHAMPION" ? "rgba(180,138,40,0.2)" : (viewLvlObj.model === "ARCHITECTE" ? "rgba(6,78,59,0.28)" : "rgba(127,29,29,0.28)");

    // SVG Disc — AUCUN polygone / nuage qui relie les points !
    const cx = 500, cy = 500, rCore = 122, rOuter = 478, rBezel = 489;
    const sectorAngle = 360 / 7;
    const startOffset = -90 - sectorAngle / 2;
    let defs = `<defs>
      <pattern id="v164brushed" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <line x1="0" y1="0" x2="6" y2="0" stroke="rgba(255,255,255,0.045)" stroke-width="0.7"/>
        <line x1="0" y1="3" x2="6" y2="3" stroke="rgba(0,0,0,0.28)" stroke-width="0.8"/>
      </pattern>
      <linearGradient id="v164sheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11"/><stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
      </linearGradient>
      <linearGradient id="v164rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#64748b"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
      <linearGradient id="v164glass" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#111622"/><stop offset="50%" stop-color="#06080d"/><stop offset="100%" stop-color="#111622"/>
      </linearGradient>
      <linearGradient id="v166PinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fff8d6"/>
        <stop offset="55%" stop-color="#ebd28b"/>
        <stop offset="100%" stop-color="#b38424"/>
      </linearGradient>`;
    V164_7R_LEVELS.forEach(rg => {
      if (rg.metallic === "gold") {
        defs += `<linearGradient id="v164rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#8c6414"/><stop offset="18%" stop-color="#e8c766"/><stop offset="30%" stop-color="#fff4cc"/>
          <stop offset="44%" stop-color="#c99626"/><stop offset="65%" stop-color="#7a530b"/><stop offset="82%" stop-color="#e3be59"/><stop offset="100%" stop-color="#6b4808"/>
        </linearGradient>`;
      } else if (rg.metallic === "appleGreen") {
        defs += `<linearGradient id="v164rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#295909"/><stop offset="18%" stop-color="#6cc72c"/><stop offset="30%" stop-color="#d4fcb3"/>
          <stop offset="44%" stop-color="#4da116"/><stop offset="65%" stop-color="#224a07"/><stop offset="82%" stop-color="#65bd28"/><stop offset="100%" stop-color="#1b3d05"/>
        </linearGradient>`;
      } else if (rg.metallic === "orange") {
        defs += `<linearGradient id="v164rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#7d2f04"/><stop offset="18%" stop-color="#eb7323"/><stop offset="30%" stop-color="#ffd5b3"/>
          <stop offset="44%" stop-color="#c95308"/><stop offset="65%" stop-color="#6b2602"/><stop offset="82%" stop-color="#e36c1e"/><stop offset="100%" stop-color="#591f01"/>
        </linearGradient>`;
      } else {
        defs += `<linearGradient id="v164rg_${rg.idx}" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="${rg.gradStart}"/><stop offset="50%" stop-color="${rg.gradMid}"/><stop offset="100%" stop-color="${rg.gradEnd}"/>
        </linearGradient>`;
      }
    });

    let sectorsMarkup = "", spokesMarkup = "", pointsMarkup = "", infoMarkup = "", mapPinMarkup = "";
    V164_7R_LEVERS.forEach((lv, idx) => {
      const sAngle = startOffset + idx * sectorAngle;
      const eAngle = sAngle + sectorAngle;
      const midAngle = (sAngle + eAngle) / 2;
      const normAngle = ((midAngle % 360) + 360) % 360;
      const isBottom = normAngle > 22 && normAngle < 158;
      const titleR = isBottom ? 448 : 434;
      const subR = isBottom ? 415 : 404;

      defs += `<path id="v164Sec_${idx}" d="${v164TextArc(cx, cy, titleR, sAngle + 1.4, eAngle - 1.4, isBottom)}" />`;
      defs += `<path id="v164Sub_${idx}" d="${v164TextArc(cx, cy, subR, sAngle + 1.0, eAngle - 1.0, isBottom)}" />`;

      const sp = v164SectorPath(cx, cy, rCore, rOuter, sAngle, eAngle);
      const isSel = idx === st.activeIdx;
      const lvFixed = st.scores[idx];

      sectorsMarkup += `<g class="v164-7r-sec" onclick="v164Select7RLever(${idx})">
        <path d="${sp}" fill="url(#v164glass)"/>
        <path d="${sp}" fill="url(#v164brushed)"/>
        <path class="v164-7r-hover" d="${sp}" fill="rgba(255,255,255,0.07)"/>
        ${isSel ? `<path d="${sp}" fill="rgba(235,210,139,0.14)"/>` : ""}
        <text id="v164Lbl_${idx}" fill="${isSel ? '#fff3c4' : '#f8fafc'}" font-family="Inter, sans-serif" font-size="21.5" font-weight="800" letter-spacing="1.0">
          <textPath href="#v164Sec_${idx}" startOffset="50%" text-anchor="middle"><tspan fill="#fb923c" font-size="15.5">${lv.code} </tspan>${lv.name}</textPath>
        </text>
        <text fill="#fb923c" font-family="Inter, sans-serif" font-size="13.5" font-weight="600">
          <textPath href="#v164Sub_${idx}" startOffset="50%" text-anchor="middle">${lv.sub}</textPath>
        </text>
      </g>`;

      const pIn = v164Polar(cx, cy, rCore, sAngle), pOut = v164Polar(cx, cy, rOuter, sAngle);
      spokesMarkup += `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(2)}" stroke="rgba(255,255,255,0.24)" stroke-width="1.1" pointer-events="none"/>`;

      const normSpoke = ((sAngle % 360) + 360) % 360;
      const rev = normSpoke > 38 && normSpoke < 142;

      V164_7R_LEVELS.forEach(rg => {
        const pos = v164Polar(cx, cy, rg.r, sAngle);
        const dStart = (14 / rg.r) * (180 / Math.PI);
        const dSpan = (70 / rg.r) * (180 / Math.PI);
        const rLbl = rev ? rg.r - 3.5 : rg.r - 12.5;

        const isFixed = (rg.idx === lvFixed);
        const isViewed = (isSel && rg.idx === viewScore && !isFixed);
        const isActiveFixed = (isSel && isFixed);

        defs += `<path id="v164Pt_${idx}_${rg.idx}" d="${v164TextArc(cx, cy, rLbl, sAngle + dStart, sAngle + dStart + dSpan, rev)}" />`;

        pointsMarkup += `<g class="v164-7r-pt" onclick="v164Select7RPoint(event, ${idx}, ${rg.idx})">
          ${isFixed ? `<circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isActiveFixed ? 14 : 12.5}" fill="none" stroke="#fff3c4" stroke-width="${isActiveFixed ? 2.6 : 1.8}"/>` : ""}
          ${isViewed ? `<circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="15" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="3.5 2.5" class="v164-pulse"/>` : ""}
          <circle class="v164-pt-halo" cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="12" fill="${rg.glow}" opacity="0"/>
          <circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isFixed ? 8.8 : (isViewed ? 8.2 : 6.2)}" fill="${isFixed ? '#ebd28b' : 'url(#v164rg_' + rg.idx + ')'}" stroke="${isFixed ? '#070a10' : (isViewed ? '#38bdf8' : 'rgba(255,255,255,0.75)')}" stroke-width="${isFixed ? 2 : (isViewed ? 2 : 1)}"/>
          <text fill="${rg.textDark ? '#080a0f' : '#f8fafc'}" font-family="JetBrains Mono, sans-serif" font-size="11.2" font-weight="${(isFixed || isViewed) ? '800' : '600'}">
            <textPath href="#v164Pt_${idx}_${rg.idx}" startOffset="${rev ? '100%' : '0%'}" text-anchor="${rev ? 'end' : 'start'}">${rg.code}</textPath>
          </text>
        </g>`;

        // Épingle de carte (arrondie en haut, pointue en bas) pointant exactement sur "Ma position" fixée de la trajectoire active
        if (isActiveFixed) {
          const px = pos.x, py = pos.y;
          mapPinMarkup = `<g transform="translate(${px.toFixed(1)}, ${py.toFixed(1)})" style="pointer-events:none; filter:drop-shadow(0 4px 10px rgba(0,0,0,0.9));">
            <path d="M 0,0 C -4,-10 -15,-18 -15,-28 A 15,15 0 1,1 15,-28 C 15,-18 4,-10 0,0 Z" fill="url(#v166PinGrad)" stroke="#070a10" stroke-width="2"/>
            <circle cx="0" cy="-28" r="6" fill="#070a10"/>
            <circle cx="0" cy="-28" r="2.6" fill="#fff8d6"/>
            <rect x="-46" y="-68" width="92" height="20" rx="10" fill="#070a10" stroke="#ebd28b" stroke-width="1.6"/>
            <text x="0" y="-54.5" text-anchor="middle" fill="#fff3c4" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800" letter-spacing="0.6">MA POSITION</text>
          </g>`;
        }
      });
    });
    defs += `</defs>`;

    let ringsMarkup = "";
    for (let i = V164_7R_LEVELS.length - 1; i >= 0; i--) {
      const rg = V164_7R_LEVELS[i];
      const stroke = rg.metallic === "gold" ? ' stroke="rgba(255,243,196,0.65)" stroke-width="1.3"' : ' stroke="rgba(255,255,255,0.28)" stroke-width="1"';
      ringsMarkup += `<circle cx="${cx}" cy="${cy}" r="${rg.r}" fill="url(#v164rg_${rg.idx})"${stroke} pointer-events="none"/>`;
    }

    const coreMarkup = `<circle cx="${cx}" cy="${cy}" r="${rCore}" fill="#05070b" stroke="#ebd28b" stroke-width="2.8" pointer-events="none"/>
      <text x="${cx}" y="${cy - 10}" text-anchor="middle" fill="#fff3c4" font-family="Cinzel, Georgia, serif" font-size="22" font-weight="700" letter-spacing="1.6" pointer-events="none">SOCLE</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#ebd28b" font-family="Cinzel, Georgia, serif" font-size="17" font-weight="700" letter-spacing="1.1" pointer-events="none">QUOTIDIEN</text>
      <text x="${cx}" y="${cy + 39}" text-anchor="middle" fill="#fb923c" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700" letter-spacing="1.4" pointer-events="none">LES 7 R</text>`;

    // Sans polygone ni nuage : uniquement les points, le point exploré (cyan) et l'épingle "MA POSITION" (or)
    const discSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" style="width:100%; height:100%; max-width:600px; display:block; margin:0 auto;">${defs}<circle cx="${cx}" cy="${cy}" r="${rBezel}" fill="#070a10" stroke="url(#v164rim)" stroke-width="2.5"/>${sectorsMarkup}${ringsMarkup}<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="url(#v164sheen)" pointer-events="none"/>${coreMarkup}${spokesMarkup}${pointsMarkup}${mapPinMarkup}${infoMarkup}</svg>`;

    const avg = st.scores.reduce((a, b) => a + b, 0) / st.scores.length;
    const verdictTxt = avg < 3.5
      ? `<strong style="color:#fca5a5;">Socle faible (${avg.toFixed(1)}/6) :</strong> même un petit défi paraît énorme dans la Balance Narrative. Priorité : récupérer sur les 7 R avant de trancher.`
      : avg < 5.0
      ? `<strong style="color:#6ee7b7;">Socle en stabilisation (${avg.toFixed(1)}/6) :</strong> vous encaissez les imprévus courants. Poursuivez la régénération pour viser G5–V6.`
      : `<strong style="color:#fff3c4;">Socle fort (${avg.toFixed(1)}/6) :</strong> vos batteries disposent d’une réserve solide. Vous entrez dans la Balance Narrative en posture de Conquête.`;

    return `
      <style>
        .v164-7r-wrap { display:flex; flex-direction:column; gap:14px; }
        .v164-7r-grid { display:grid; grid-template-columns:minmax(0, 1.08fr) minmax(0, 0.92fr); gap:14px; align-items:stretch; }
        @media (max-width: 1080px) { .v164-7r-grid { grid-template-columns:1fr; } }
        .v164-7r-sec { cursor:pointer; }
        .v164-7r-hover { opacity:0; transition:opacity 0.18s ease; }
        .v164-7r-sec:hover .v164-7r-hover { opacity:1; }
        .v164-7r-pt { cursor:pointer; }
        .v164-pt-halo { transform-box:fill-box; transform-origin:center; transition:all 0.2s ease; }
        .v164-7r-pt:hover .v164-pt-halo { opacity:0.95; transform:scale(1.45); }

        @keyframes v164Pulse { 0%, 100% { transform:scale(1); opacity:0.95; } 50% { transform:scale(1.22); opacity:0.5; } }
        .v164-pulse { transform-box:fill-box; transform-origin:center; animation:v164Pulse 1.8s infinite ease-in-out; }
        .v164-7r-row { cursor:pointer; transition:background 0.15s ease; }
        .v164-7r-row:hover { background:rgba(235,210,139,0.08); }
        .v164-7r-row.is-sel { background:rgba(56,189,248,0.12); box-shadow:inset 3px 0 0 #38bdf8; }
        .v164-7r-row.is-fixed { background:rgba(235,210,139,0.12); box-shadow:inset 3px 0 0 #ebd28b; }
      </style>

      <div class="v24-section-wrap v164-7r-wrap">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-radius:12px; background:${avg < 3.5 ? 'rgba(127,29,29,0.28)' : 'rgba(6,78,59,0.28)'}; border:1.5px solid ${avg < 3.5 ? 'rgba(248,113,113,0.68)' : 'rgba(52,211,153,0.68)'}; box-shadow:inset 0 2px 12px rgba(0,0,0,0.6);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:240px;">
            <span style="display:inline-flex; align-items:center; justify-content:center; padding:3px 7px; border-radius:6px; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; line-height:1.2; color:${avg < 3.5 ? '#fca5a5' : '#bef264'}; background:${avg < 3.5 ? 'rgba(220,38,38,0.18)' : 'rgba(132,204,22,0.18)'}; border:1px solid ${avg < 3.5 ? '#f87171' : '#a3e635'}; box-shadow:0 0 10px ${avg < 3.5 ? 'rgba(220,38,38,0.26)' : 'rgba(132,204,22,0.24)'}; white-space:nowrap;">
              ${avg < 3.5 ? 'NO-GO' : 'GO'}
            </span>
            <div style="font-size:11px; color:#f1f5f9; line-height:1.45;">
              <strong style="color:${avg < 3.5 ? '#fca5a5' : '#6ee7b7'}; letter-spacing:0.06em; text-transform:uppercase; font-size:9.8px;">CHECK-LIST GO / NO-GO</strong><br/>
              ${avg < 3.5
                ? 'Socle en zone d’alarme (moy. ' + avg.toFixed(1) + '/6). <strong>Ne signez pas de devis ni de contrat aujourd’hui</strong> : récupérez d’abord sur les 7 R.'
                : 'Socle stabilisé (moy. ' + avg.toFixed(1) + '/6). Vous disposez de la réserve nécessaire pour passer à la Balance Narrative.'
              }
            </div>
          </div>
          <span style="font-size:9px; color:#cbd5e1; padding:4px 9px; border-radius:999px; border:1px solid rgba(255,255,255,0.16); background:rgba(2,6,16,0.65); white-space:nowrap;">Aéronautique · Sport · Miroir PEB</span>
        </div>
        <div class="v24-section-head">
          <h2>01 · Le Socle Quotidien TEHA™ — Les 7 R</h2>
          <p>Classez d’abord votre journée (F → A) puis explorez vos 7 R : <strong>Ma position</strong> reste fixée avec son épingle dorée tant que vous ne cliquez pas sur <strong>« Fixer ici »</strong>. Les niveaux de charge alimentent directement vos <strong>6 Batteries MEP</strong>.</p>
          <div style="margin-top:10px; padding:10px 14px; border-radius:10px; background:rgba(4,12,28,0.88); border:1px solid rgba(244,213,141,0.34); display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; text-align:left; font-size:10.5px; line-height:1.42; color:#e2e8f0;">
            <div style="padding:7px 10px; border-radius:8px; background:rgba(2,6,16,0.75); border-left:3px solid #f4d58d;">
              <strong style="color:#f4d58d; display:block; font-size:9px; letter-spacing:0.08em; text-transform:uppercase;">1. Le Socle Quotidien (7 R) · Recharge</strong>
              Les 7 leviers qui rechargent et maintiennent vos réserves au quotidien.
            </div>
            <div style="padding:7px 10px; border-radius:8px; background:rgba(2,6,16,0.75); border-left:3px solid #6ee7b7;">
              <strong style="color:#6ee7b7; display:block; font-size:9px; letter-spacing:0.08em; text-transform:uppercase;">2. Les 6 Batteries MEP · Mesure</strong>
              La jauge de votre énergie disponible au moment où vous décidez.
            </div>
            <div style="padding:7px 10px; border-radius:8px; background:rgba(2,6,16,0.75); border-left:3px solid #fca5a5;">
              <strong style="color:#fca5a5; display:block; font-size:9px; letter-spacing:0.08em; text-transform:uppercase;">3. Le Défi (Balance Narrative) · Teste</strong>
              Si les 7 R n’ont pas rechargé les batteries, le défi fait basculer en <strong>NO-GO</strong>.
            </div>
          </div>
        </div>

        ${buildJourneeHeroHtml()}

        <div class="v164-7r-grid">
          <!-- PLATEAU 1 : DISQUE INTERACTIF SANS NUAGE -->
          <div class="studio-digital-cavity" style="padding:14px 16px; border-radius:14px; border:1px solid rgba(235,210,139,0.34); display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div style="width:100%; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <div>
                <div style="font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#ebd28b;">Disque du Socle Quotidien · Les 7 R</div>
                <div style="font-size:10px; color:#94a3b8; margin-top:2px;">Épingle or = <strong style="color:#fff3c4;">Ma position fixée</strong> · Cercle bleu = <strong style="color:#7dd3fc;">Point exploré</strong></div>
              </div>
            </div>
            <div style="width:100%; display:flex; align-items:center; justify-content:center;">${discSvg}</div>
          </div>

          <!-- PLATEAU 2 : EXPLICATIONS, ALTITUDE, MODÈLE DE PERFORMANCE, FIXATION & CALCULATEUR -->
          <div style="display:flex; flex-direction:column; gap:12px; justify-content:space-between;">
            <div class="studio-digital-cavity" style="padding:16px 18px; border-radius:14px; border:1px solid rgba(235,210,139,0.34); display:flex; flex-direction:column; gap:12px; flex:1; justify-content:space-between;">
              <div style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
                  <div>
                    <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#fb923c; letter-spacing:0.14em; text-transform:uppercase; font-weight:700;">TRAJECTOIRE ${lev.code} · ${lev.sub}</div>
                    <div style="display:flex; align-items:center; gap:8px; margin-top:2px;">
                      <span style="font-family:'Cinzel',Georgia,serif; font-size:20px; font-weight:700; color:#fff;">${lev.name}</span>
                      <button type="button" onclick="v164Open7RInfo(event, ${st.activeIdx})" class="v88-inline-i-btn" title="En savoir plus">i</button>
                    </div>
                  </div>
                  <span style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; padding:4px 11px; border-radius:999px; border:1px solid rgba(255,255,255,0.35); background:${viewLvlObj.color}; color:${viewLvlObj.textDark ? '#070a10' : '#ffffff'};">${viewLvlObj.code} · ${viewLvlObj.name}</span>
                </div>

                <!-- STATUT MA POSITION VS POINT EXPLORÉ + BOUTON FIXER ICI -->
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:9px 12px; border-radius:10px; background:${isSameAsFixed ? 'rgba(180,138,40,0.16)' : 'rgba(14,116,144,0.22)'}; border:1px solid ${isSameAsFixed ? 'rgba(235,210,139,0.55)' : 'rgba(56,189,248,0.55)'};">
                  <div style="font-size:11px; color:#e2e8f0;">
                    ${isSameAsFixed
                      ? `<strong style="color:#fff3c4;">● Ma position fixée ici :</strong> ${fixedLvlObj.code} (${fixedLvlObj.model})`
                      : `Ma position fixée : <strong style="color:#fff3c4;">${fixedLvlObj.code}</strong> · Point exploré : <strong style="color:#7dd3fc;">${viewLvlObj.code}</strong>`
                    }
                  </div>
                  ${isSameAsFixed
                    ? `<span style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#ebd28b; font-weight:700;">✓ POSITION VERROUILLÉE</span>`
                    : `<button type="button" onclick="v166FixCurrent7RPosition()" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 12px; font-size:9px; font-weight:700;">Fixer ici (${viewLvlObj.code})</button>`
                  }
                </div>

                <!-- ALTITUDE & MODÈLE DE PERFORMANCE ACTIF -->
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  <div style="padding:9px 11px; border-radius:9px; background:rgba(2,6,16,0.78); border:1px solid rgba(255,255,255,0.1);">
                    <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">Altitude d’opération</div>
                    <div style="font-size:11.5px; color:#f8fafc; font-weight:600; margin-top:2px;">${viewLvlObj.altitude}</div>
                  </div>
                  <div style="padding:9px 11px; border-radius:9px; background:${modelBg}; border:1px solid ${modelColor}66;">
                    <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:${modelColor}; text-transform:uppercase; letter-spacing:0.1em; font-weight:700;">Modèle de performance</div>
                    <div style="font-size:12px; color:#ffffff; font-weight:700; margin-top:2px;">${viewLvlObj.model} <span style="font-size:9.5px; font-weight:400; color:#e2e8f0;">· ${viewLvlObj.modelDesc}</span></div>
                  </div>
                </div>

                <div style="padding:11px 13px; border-radius:10px; background:${isLow ? 'rgba(127,29,29,0.28)' : 'rgba(6,78,59,0.28)'}; border:1px solid ${isLow ? 'rgba(248,113,113,0.4)' : 'rgba(52,211,153,0.4)'};">
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:${isLow ? '#fca5a5' : '#bef264'}; margin-bottom:3px;">État à ${viewLvlObj.code} (${viewLvlObj.bio})</div>
                  <div style="font-size:11.8px; color:#f1f5f9; line-height:1.45;">${isLow ? lev.lowText : lev.highText}</div>
                </div>

                <div style="padding:10px 13px; border-radius:10px; background:rgba(2,6,16,0.72); border:1px solid rgba(255,255,255,0.09);">
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#fdba74; margin-bottom:3px;">Comment ce R diminue la surcharge</div>
                  <div style="font-size:11.5px; color:#e2e8f0; line-height:1.45;">${lev.howReduce}</div>
                </div>

                <div style="padding:10px 13px; border-radius:10px; background:rgba(2,6,16,0.72); border:1px solid rgba(255,255,255,0.09);">
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#ebd28b; margin-bottom:3px;">Batteries MEP principalement chargées</div>
                  <div style="font-size:12px; color:#fff; font-weight:600;">${lev.batteries}</div>
                </div>
              </div>

              <!-- LIEN DIRECT VERS LES 6 BATTERIES MEP (CALCULATEUR UNIQUE) -->
              <div style="border-top:1px solid rgba(255,255,255,0.08); padding-top:10px; display:flex; flex-direction:column; gap:7px;">
                <div style="font-size:10px; color:#94a3b8; line-height:1.4;">
                  Le chiffrage des pertes (<strong style="color:#cbd5e1;">PICAM · DICAM · GICAM · VICAM</strong>) s’effectue exclusivement sur les <strong style="color:#ebd28b;">6 Batteries MEP</strong> afin d’éviter tout double comptage.
                </div>
                <button type="button" onclick="v165Sync7RToMep(false); v154SetBioTab('batteries_page');" class="cockpit-lux-btn cockpit-lux-btn--gold" style="width:100%; padding:9px 12px; font-size:9.5px; font-weight:700; letter-spacing:0.06em;">
                  Chiffrer les pertes sur mes 6 Batteries MEP →
                </button>
              </div>
            </div>

            <!-- MOYENNE DU SOCLE QUOTIDIEN -->
            <div class="studio-digital-cavity" style="padding:13px 16px; border-radius:14px; border:1px solid rgba(235,210,139,0.34); display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#ebd28b; text-transform:uppercase; letter-spacing:0.12em; font-weight:700;">Moyenne de Ma position (7 R fixés)</div>
                  <div style="font-size:10.5px; color:#cbd5e1;">Point de départ dans la <strong>Balance Narrative</strong> face au défi</div>
                </div>
                <strong style="font-family:'JetBrains Mono',monospace; font-size:16px; color:#bef264;">${avg.toFixed(1)} / 6</strong>
              </div>
              <div style="width:100%; height:10px; border-radius:999px; background:#02060f; border:1px solid rgba(255,255,255,0.14); overflow:hidden;">
                <div style="height:100%; width:${Math.round((avg / 6) * 100)}%; border-radius:999px; background:linear-gradient(90deg,#9c0913,#d95b0b,#54ab1d,#ebd28b);"></div>
              </div>
              <div style="font-size:11px; color:#e2e8f0; background:rgba(2,6,16,0.72); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:8px 10px;">${verdictTxt}</div>
              ${(function () {
                let minIdx = 0;
                for (let i = 1; i < st.scores.length; i++) {
                  if (st.scores[i] < st.scores[minIdx]) minIdx = i;
                }
                const wLev = V164_7R_LEVERS[minIdx];
                const wLvl = V164_7R_LEVELS.find(l => l.idx === st.scores[minIdx]) || V164_7R_LEVELS[0];
                return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:8px 10px; border-radius:8px; background:rgba(127,29,29,0.22); border:1px solid rgba(248,113,113,0.4);">
                  <span style="font-size:10.5px; color:#fecaca;"><strong>Priorité n° 1 avant de décider :</strong> ${wLev.code} · ${wLev.name} (<strong style="color:#fff;">${wLvl.code}</strong> · ${wLvl.model})</span>
                  <button type="button" onclick="v164Select7RLever(${minIdx})" class="cockpit-lux-btn" style="padding:4px 9px; font-size:8.6px; border-color:rgba(248,113,113,0.55); color:#fecaca;">Voir →</button>
                </div>`;
              })()}
              <div style="display:flex; flex-wrap:wrap; gap:8px; padding-top:4px;">
                <button type="button" onclick="v165Sync7RToMep(false)" class="cockpit-lux-btn" style="flex:1; padding:8px 10px; font-size:9px; border-color:rgba(110,231,183,0.55); color:#6ee7b7; font-weight:700;">
                  Appliquer aux 6 Batteries MEP
                </button>
                <button type="button" onclick="v165Sync7RToMep(true)" class="cockpit-lux-btn cockpit-lux-btn--gold" style="flex:1; padding:8px 10px; font-size:9px; font-weight:700;">
                  Ouvrir la Balance Narrative →
                </button>
              </div>
              <div id="v165SyncToast" style="display:none; font-size:10px; color:#e2e8f0; padding:7px 10px; border-radius:7px; background:rgba(6,78,59,0.28); border:1px solid rgba(52,211,153,0.45);"></div>
            </div>
          </div>
        </div>

        <!-- TABLEAU GLOBAL P1 -> V6 EN COLONNES & CAVITÉS ALIGNÉES -->
        <div class="studio-digital-cavity" style="padding:14px 16px 16px; border-radius:14px; border:1px solid rgba(235,210,139,0.34); display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.08);">
            <div>
              <div style="font-family:'Cinzel',Georgia,serif; font-size:13.5px; font-weight:700; color:#ebd28b; letter-spacing:0.08em; text-transform:uppercase;">Tableau Global · Altitudes &amp; Modèles (P1 → V6)</div>
              <div style="font-size:10px; color:#94a3b8; margin-top:2px;">Cliquez sur une ligne pour explorer ce niveau (puis « Fixer ici » pour en faire Ma position).</div>
            </div>
            <span style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#ebd28b; letter-spacing:0.08em; text-transform:uppercase;">Pompier · Architecte · Champion</span>
          </div>

          <div style="overflow-x:auto;">
            <div style="min-width:780px; display:flex; flex-direction:column; gap:7px;">
              <!-- En-têtes de colonnes -->
              <div style="display:grid; grid-template-columns:125px 190px 120px 155px minmax(0, 1fr); gap:8px; padding:0 2px;">
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#94a3b8; padding:4px 10px;">Code</div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#94a3b8; padding:4px 10px;">Altitude &amp; État</div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#94a3b8; padding:4px 10px;">Modèle</div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#94a3b8; padding:4px 10px;">Biochimie</div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#94a3b8; padding:4px 10px;">Impact sur la Balance Narrative</div>
              </div>

              <!-- Lignes en cavités individuelles alignées -->
              ${V164_7R_LEVELS.map(l => {
                const rowIsFixed = (l.idx === fixedScore);
                const rowIsViewed = (l.idx === viewScore && !rowIsFixed);
                const mCol = l.model === "CHAMPION" ? "#f4d58d" : (l.model === "ARCHITECTE" ? "#6ee7b7" : "#fca5a5");
                const bCol = rowIsFixed ? "rgba(235,210,139,0.75)" : (rowIsViewed ? "rgba(56,189,248,0.68)" : "rgba(148,163,184,0.22)");
                const cellStyle = `padding:9px 11px; border-radius:8px; background:rgba(3,8,20,0.88); border:1px solid ${bCol}; box-shadow:inset 0 2px 8px rgba(0,0,0,0.85); display:flex; align-items:center;`;
                return `<div class="v164-7r-row" onclick="v164Apply7RLevel(${l.idx})" style="display:grid; grid-template-columns:125px 190px 120px 155px minmax(0, 1fr); gap:8px; align-items:stretch; border-radius:9px;">
                  <div style="${cellStyle} gap:6px; justify-content:flex-start; white-space:nowrap;">
                    <span style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; padding:3px 8px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:${l.color}; color:${l.textDark ? '#070a10' : '#ffffff'};">${l.code}</span>
                    ${rowIsFixed ? `<span style="font-size:7.6px; color:#ebd28b; font-weight:700; letter-spacing:0.04em;">POS.</span>` : (rowIsViewed ? `<span style="font-size:7.6px; color:#7dd3fc; font-weight:700; letter-spacing:0.04em;">VU</span>` : '')}
                  </div>
                  <div style="${cellStyle} font-weight:600; color:#f8fafc; font-size:11.2px;">${l.name}</div>
                  <div style="${cellStyle} font-weight:700; font-size:10.4px; color:${mCol}; letter-spacing:0.04em; justify-content:center;">${l.model}</div>
                  <div style="${cellStyle} font-family:'JetBrains Mono',monospace; font-size:9.8px; color:${l.side === 'cortisol' ? '#fca5a5' : (l.idx === 4 ? '#6ee7b7' : '#bef264')};">${l.bio}</div>
                  <div style="${cellStyle} color:#e2e8f0; font-size:11px; line-height:1.35;">${l.balance}</div>
                </div>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }


  window.v194StaffState = window.v194StaffState || {
    staffDiscKey: "regen",
    staffIdx: { regen: 0, lead: 0 },
    staffLevels: {
      regen: [5, 4, 4, 5, 4, 5, 4],
      lead:  [3, 4, 3, 3, 4, 3]
    },
    expDiscKey: "brique",
    expIdx: { brique: 0, energie: 0, facture: 0, peb: 0 },
    expLevels: {
      brique:  [3, 3, 4, 2, 4, 3],
      energie: [3, 3, 4, 3, 4, 2],
      facture: [3, 2, 3, 4, 3, 4],
      peb:     [3, 3, 2, 4, 3, 4]
    },
    staffTargets: {
      regen: [6, 5, 5, 6, 5, 5, 5],
      lead:  [5, 6, 5, 5, 6, 5]
    },
    expTargets: {
      brique:  [5, 5, 6, 4, 5, 5],
      energie: [6, 5, 5, 5, 6, 5],
      facture: [5, 4, 5, 5, 5, 5],
      peb:     [5, 6, 5, 6, 5, 6]
    }
  };
  if (!window.v194StaffState.staffTargets) {
    window.v194StaffState.staffTargets = {
      regen: [6, 5, 5, 6, 5, 5, 5],
      lead:  [5, 6, 5, 5, 6, 5]
    };
  }
  if (!window.v194StaffState.expTargets) {
    window.v194StaffState.expTargets = {
      brique:  [5, 5, 6, 4, 5, 5],
      energie: [6, 5, 5, 5, 6, 5],
      facture: [5, 4, 5, 5, 5, 5],
      peb:     [5, 6, 5, 6, 5, 6]
    };
  }
  if (!window.v194StaffState.staffDiscKey) window.v194StaffState.staffDiscKey = "regen";
  if (!window.v194StaffState.staffIdx) window.v194StaffState.staffIdx = { regen: 0, lead: 0 };
  if (!window.v194StaffState.staffLevels) {
    window.v194StaffState.staffLevels = {
      regen: [5, 4, 4, 5, 4, 5, 4],
      lead:  [3, 4, 3, 3, 4, 3]
    };
  }
  if (!window.v194StaffState.expDiscKey) window.v194StaffState.expDiscKey = "brique";
  if (!window.v194StaffState.expIdx) window.v194StaffState.expIdx = { brique: 0, energie: 0, facture: 0, peb: 0 };
  if (!window.v194StaffState.expLevels) {
    window.v194StaffState.expLevels = {
      brique:  [3, 3, 4, 2, 4, 3],
      energie: [3, 3, 4, 3, 4, 2],
      facture: [3, 2, 3, 4, 3, 4],
      peb:     [3, 3, 2, 4, 3, 4]
    };
  }

  // ===== 1. LE STAFF DES DÉCIDEURS (HUMANO-ORGANISATIONNEL : SOCLE 7 R · SALLE 5 & LEAD · SALLE 4) =====
  const V196_STAFF_DISCS = {
    regen: {
      key: "regen",
      btnLabel: "SOCLE QUOTIDIEN 7R",
      sub: "Salle 5",
      title: "DISQUE SOCLE QUOTIDIEN 7R",
      roomLabel: "Salle 5 — Staff des Décideurs",
      coreLine1: "SOCLE",
      coreLine2: "QUOTIDIEN 7R",
      accent: "#34d399",
      accentLight: "#6ee7b7",
      accentBg: "rgba(52,211,153,0.16)",
      accentBorder: "rgba(52,211,153,0.52)",
      sectors: [
        {
          code: "01", name: "REPAS", sub: "Régénération totale",
          loss: "Pics glycémiques, manque de précurseurs : fatigue post-repas et décisions précipitées.",
          links: [
            { name: "Équilibre glycémique", desc: "Repas déséquilibrés → énergie régulière toute la journée" },
            { name: "Précurseurs neuro", desc: "Carences → soutien dopamine & sérotonine" },
            { name: "Timing des repas", desc: "Pris à la va-vite → pause vraie hors écran" }
          ],
          experts: ["Nutritionniste cognitive", "Chef Pilot & Food", "Spécialiste micronutrition"]
        },
        {
          code: "02", name: "REPOS", sub: "Régénération profonde",
          loss: "Dette de sommeil, cortisol élevé dès le réveil : manque de recul et erreurs de jugement.",
          links: [
            { name: "Sommeil réparateur", desc: "Nuits courtes/fragmentées → réserves reconstruites" },
            { name: "Rythmes circadiens", desc: "Décalage → lumière naturelle & horaires stables" },
            { name: "Récupération active", desc: "Enchaînement continu → coupures assumées" }
          ],
          experts: ["Coach sommeil & récupération", "Spécialiste rythmes circadiens", "Préparateur physique"]
        },
        {
          code: "03", name: "RÉCONFORT", sub: "Régénération émotionnelle",
          loss: "Pression sans soupape : décisions de protection, procrastination ou achats compensatoires.",
          links: [
            { name: "Sécurité intérieure", desc: "Tension chronique → calme face aux imprévus" },
            { name: "Décompression saine", desc: "Accumulation → espaces de relâchement réguliers" },
            { name: "Clarté émotionnelle", desc: "Réaction à chaud → recul avant signature" }
          ],
          experts: ["Préparateur mental", "Coach exécutif", "Praticien régulation émotionnelle"]
        },
        {
          code: "04", name: "RELAXATION", sub: "Régénération nerveuse",
          loss: "Système nerveux en hyper-alerte : nervosité en négociation et usure nerveuse coûteuse.",
          links: [
            { name: "Respiration & calme", desc: "Apnée / stress → système nerveux apaisé" },
            { name: "Environnement sonore", desc: "Bruit subi → design sonore apaisant" },
            { name: "Micro-pauses", desc: "Saturation → coupures ciblées entre dossiers" }
          ],
          experts: ["Musicien / Design sonore", "Instructeur respiration", "Neuroscientifique appliqué"]
        },
        {
          code: "05", name: "RANGEMENT", sub: "Régénération cognitive",
          loss: "Désordre documentaire et numérique : dossiers oubliés, perte de temps et surcharge mentale.",
          links: [
            { name: "Classement dossiers", desc: "Dispersé → accès instantané aux preuves" },
            { name: "Hygiène numérique", desc: "Notifications constantes → focus protégé" },
            { name: "Priorisation claire", desc: "Urgences subies → priorités lisibles" }
          ],
          experts: ["Assistant exécutif / Secrétariat", "Organisateur patrimonial", "Architecte d’environnement"]
        },
        {
          code: "06", name: "RELATIONS", sub: "Régénération affective",
          loss: "Tensions, isolement ou conflits : méfiance chronique et difficulté à déléguer.",
          links: [
            { name: "Entourage de confiance", desc: "Isolement → pairs décideurs alignés" },
            { name: "Communication saine", desc: "Frictions → écoute & cadre respecté" },
            { name: "Alliance durable", desc: "Méfiance → loyauté & sérénité" }
          ],
          experts: ["Pairs décideurs TEHA™", "Médiateur / Facilitateur", "Mentor de dirigeant"]
        },
        {
          code: "07", name: "RESSOURCES", sub: "Régénération financière",
          loss: "Visibilité floue sur la trésorerie : angoisse de manque et arbitrages subis.",
          links: [
            { name: "Réserve de sécurité", desc: "Tension de trésorerie → marge lisible" },
            { name: "Suivi des flux", desc: "Approximatif → pilotage mensuel serein" },
            { name: "Liberté d’arbitrage", desc: "Décision sous urgence → choix à froid" }
          ],
          experts: ["Conseiller gestion de patrimoine", "Directeur financier externe", "Courtier structuration"]
        }
      ]
    },
    lead: {
      key: "lead",
      btnLabel: "TCV LEAD",
      sub: "Salle 4",
      title: "TCV LEAD",
      roomLabel: "Salle 4 — LEAD & Gouvernance",
      coreLine1: "TCV LEAD",
      coreLine2: "",
      accent: "#f4d58d",
      accentLight: "#fff3c4",
      accentBg: "rgba(244,213,141,0.16)",
      accentBorder: "rgba(244,213,141,0.58)",
      sectors: [
        {
          code: "01", name: "MANAGEMENT", sub: "Délégation & fluidité",
          loss: "Micro-management épuisant ou délégation aveugle qui coûte cher.",
          links: [
            { name: "Délégation cadrée", desc: "Floue → rôles, responsabilités & jalons clairs" },
            { name: "Responsabilisation", desc: "Contrôle permanent → autonomie encadrée" },
            { name: "Fluidité relationnelle", desc: "Frictions internes → exécution sereine" }
          ],
          experts: ["Coach management", "Mentor dirigeant", "Assistant exécutif"]
        },
        {
          code: "02", name: "PROJET", sub: "Cadrage & délais",
          loss: "Dérives de planning, glissements budgétaires et imprévus non anticipés.",
          links: [
            { name: "Jalons & livrables", desc: "Flous → feuille de route séquencée" },
            { name: "Priorisation", desc: "Dispersion → exécution dans l'ordre logique" },
            { name: "Gestion des risques", desc: "Réaction tardive → plan B préparé" }
          ],
          experts: ["Chef de projet MOA", "Planificateur", "Controller budget"]
        },
        {
          code: "03", name: "RÉUNION", sub: "Cadre & décisions",
          loss: "Réunions longues sans décision, temps perdu et frustration des équipes.",
          links: [
            { name: "Ordre du jour", desc: "Flou → objectifs chiffrés en 30 min" },
            { name: "Règles de décision", desc: "Débats sans fin → verdict clair et tracé" },
            { name: "Compte-rendu", desc: "Oral / oublié → actions datées & responsables" }
          ],
          experts: ["Coach gouvernance", "Facilitateur réunions", "Directeur de projet"]
        },
        {
          code: "04", name: "COMMUNICATION", sub: "Zéro Tour de Babel",
          loss: "Malentendus entre les 28 métiers, consignes floues et erreurs d'exécution.",
          links: [
            { name: "Langage commun", desc: "Jargon technique → traduction en €/an & €/jour" },
            { name: "Briefs écrits", desc: "Orals ambigus → attentes claires & validées" },
            { name: "Écoute active", desc: "Transmission avec pertes → alignement à 360°" }
          ],
          experts: ["Coach communication", "Médiateur chantier", "Architecte coordinateur"]
        },
        {
          code: "05", name: "VENTE", sub: "Proposition & conversion",
          loss: "Opportunités manquées, négociation subie et décote sur le prix.",
          links: [
            { name: "Compréhension besoin", desc: "Pitch générique → offre ciblée à forte valeur" },
            { name: "Proposition de valeur", desc: "Comparée au prix → différenciation claire" },
            { name: "Conversion & closing", desc: "Hésitation → décision engagée" }
          ],
          experts: ["Négociateur immobilier", "Coach commercial", "Stratège positionnement"]
        },
        {
          code: "06", name: "FINANCE", sub: "Trésorerie & ROI",
          loss: "Décisions non chiffrées, trésorerie tendue et allocation sub-optimale du capital.",
          links: [
            { name: "Trésorerie & flux", desc: "Subis → pilotage mensuel prévisionnel" },
            { name: "ROI & marges", desc: "Au feeling → arbitrages classés par retour" },
            { name: "Allocation du capital", desc: "Dispersée → effet de levier maîtrisé" }
          ],
          experts: ["Directeur financier", "Banquier privé", "Fiscaliste patrimonial"]
        }
      ]
    }
  };

  // ===== 2. LES EXPERTS (100 % TECHNIQUE BÂTIMENT : BRIQUE S1 · ÉNERGIE S2 · FACTURE S2 · PEB S3) =====
  const V196_EXPERT_DISCS = {
    brique: {
      key: "brique",
      btnLabel: "BRIQUE",
      sub: "Salle 1",
      title: "DISQUE BRIQUE",
      roomLabel: "Salle 1 — Experts Brique",
      coreLine1: "BRIQUE",
      coreLine2: "",
      accent: "#fb923c",
      accentLight: "#fdba74",
      accentBg: "rgba(251,146,60,0.16)",
      accentBorder: "rgba(251,146,60,0.52)",
      sectors: [
        {
          code: "01", name: "ATTRACTIVITÉ SENSORIELLE", sub: "Lumière & matières",
          loss: "Première impression terne : décote perçue et visites moins convaincantes.",
          links: [
            { name: "Lumière naturelle", desc: "Sombres → ouverture & clarté valorisées" },
            { name: "Matières & finitions", desc: "Datées → perception premium durable" },
            { name: "Volumes", desc: "Mal mis en valeur → sensation d'espace" }
          ],
          experts: ["Architecte d'intérieur", "Home stager", "Éclairagiste"]
        },
        {
          code: "02", name: "DESIGN DE VIE", sub: "Confort & circulation",
          loss: "Agencement contraignant qui réduit le bien-être quotidien et la désirabilité.",
          links: [
            { name: "Circulation fluide", desc: "Espaces perdus → parcours intuitif" },
            { name: "Confort quotidien", desc: "Irritants → ergonomie pensée" },
            { name: "Art de vivre", desc: "Standard → identité forte du lieu" }
          ],
          experts: ["Architecte résidentiel", "Designer d'espace", "Ergonome"]
        },
        {
          code: "03", name: "SITUATION GÉOGRAPHIQUE", sub: "Emplacement & quartier",
          loss: "Potentiel d'emplacement sous-exploité ou mal ciblé face à la demande locale.",
          links: [
            { name: "Mobilité & accès", desc: "Éloignement perçu → atouts connexions" },
            { name: "Services & écoles", desc: "Ignorés → valorisation dans l'annonce" },
            { name: "Dynamique quartier", desc: "Subie → anticipation des évolutions" }
          ],
          experts: ["Expert immobilier local", "Urbaniste", "Chasseur de biens"]
        },
        {
          code: "04", name: "QUALITÉ D'USAGE", sub: "Ergonomie & acoustique",
          loss: "Défauts pratiques (bruit, rangements, fonctionnalité) qui accélèrent le turnover.",
          links: [
            { name: "Acoustique", desc: "Nuisances → confort sonore maîtrisé" },
            { name: "Fonctionnalité", desc: "Pièces rigides → usage optimal chaque m²" },
            { name: "Durabilité", desc: "Usure rapide → matériaux résistants" }
          ],
          experts: ["Acousticien", "Architecte", "Entrepreneur général"]
        },
        {
          code: "05", name: "POTENTIEL DE TRANSFORMATION", sub: "Extension & valeur",
          loss: "Gisements de valeur non identifiés (combles, annexes, surélévation, division).",
          links: [
            { name: "Faisabilité urbanistique", desc: "Floue → potentiel permis vérifié" },
            { name: "Extension / combles", desc: "Inexploités → m² rentables ajoutés" },
            { name: "Valorisation future", desc: "Plafonnée → marge de création de valeur" }
          ],
          experts: ["Architecte urbanisme", "Ingénieur stabilité", "Géomètre-expert"]
        },
        {
          code: "06", name: "FLEXIBILITÉ D'AMÉNAGEMENT", sub: "Modularité durable",
          loss: "Biens figés qui vieillissent mal face aux nouveaux usages (télétravail, coliving).",
          links: [
            { name: "Cloisons modulables", desc: "Rigides → adaptation facile" },
            { name: "Double usage", desc: "Pièces vides → bureau / chambre flexible" },
            { name: "Évolutivité technique", desc: "Bloquée → réservations prévues" }
          ],
          experts: ["Architecte", "Bureau d'études", "Aménageur intérieur"]
        },
        {
          code: "07", name: "POSITIONNEMENT DE PRIX", sub: "Marché & liquidité",
          loss: "Prix déconnecté du marché : vacance prolongée ou vente avec décote subie.",
          links: [
            { name: "Cohérence marché", desc: "Surestimé → alignement comparables" },
            { name: "Liquidité", desc: "Revente lente → attractivité immédiate" },
            { name: "Prime patrimoniale", desc: "Banalisé → justification de la valeur" }
          ],
          experts: ["Estimateur agréé", "Agent immobilier", "Analyste marché"]
        }
      ]
    },
    energie: {
      key: "energie",
      btnLabel: "ÉNERGIE - TECHNIQUE",
      sub: "Salle 2",
      title: "DISQUE ÉNERGIE - TECHNIQUE",
      roomLabel: "Salle 2 — Experts Énergie - Technique",
      coreLine1: "ÉNERGIE",
      coreLine2: "TECHNIQUE",
      accent: "#38bdf8",
      accentLight: "#7dd3fc",
      accentBg: "rgba(56,189,248,0.16)",
      accentBorder: "rgba(56,189,248,0.52)",
      sectors: [
        {
          code: "01", name: "ENVELOPPE BÂTIMENT", sub: "Isolation & étanchéité",
          loss: "Déperditions par façades, toiture, ponts thermiques et infiltrations d'air.",
          links: [
            { name: "Isolation parois", desc: "Murs / toit froids → résistance thermique" },
            { name: "Ponts thermiques", desc: "Nœuds faibles → continuité isolante" },
            { name: "Étanchéité à l'air", desc: "Fuites → confort et gain PEB" }
          ],
          experts: ["Façadier / ITE", "Couvreur isolateur", "Auditeur thermique"]
        },
        {
          code: "02", name: "CHAUFFAGE", sub: "Production & distribution",
          loss: "Générateur obsolète, conduites non isolées ou régulation mal calibrée.",
          links: [
            { name: "Production", desc: "Rendement faible → condensation / PAC" },
            { name: "Distribution", desc: "Pertes en cave → calorifugeage complet" },
            { name: "Régulation", desc: "Surchauffe → loi d'eau & thermostats" }
          ],
          experts: ["Chauffagiste agréé", "Ingénieur HVAC", "Frigoriste PAC"]
        },
        {
          code: "03", name: "CLIMATISATION", sub: "Confort d'été",
          loss: "Surchauffe estivale subie ou refroidissement énergivore mal dimensionné.",
          links: [
            { name: "Protections solaires", desc: "Surchauffe → maîtrise des apports" },
            { name: "Efficacité froid", desc: "COP faible → systèmes performants" },
            { name: "Free cooling", desc: "Climatisation permanente → rafraîchissement nocturne" }
          ],
          experts: ["Frigoriste clim", "Ingénieur confort d'été", "Spécialiste stores"]
        },
        {
          code: "04", name: "EAU CHAUDE SANITAIRE", sub: "Production & bouclage",
          loss: "Boiler électrique énergivore, pertes de stockage et bouclage permanent.",
          links: [
            { name: "Générateur ECS", desc: "COP 1 → thermo. / couplage PAC" },
            { name: "Stockage & pertes", desc: "Ballon surdimensionné → stratification" },
            { name: "Bouclage & débits", desc: "Perte 24h/24 → horloge & mousseurs" }
          ],
          experts: ["Plombier chauffagiste", "Installateur thermo.", "Ingénieur sanitaire"]
        },
        {
          code: "05", name: "ÉCLAIRAGE", sub: "LED & gestion présence",
          loss: "Luminaires puissants restés allumés dans des zones vides ou éclairées.",
          links: [
            { name: "Passage LED", desc: "Halogènes / néons → basse consommation" },
            { name: "Détection présence", desc: "Allumage continu → extinction auto" },
            { name: "Lumière naturelle", desc: "Ignorée → gradation automatique" }
          ],
          experts: ["Électricien certifié", "Éclairagiste", "Intégrateur domotique"]
        },
        {
          code: "06", name: "VENTILATION", sub: "Air sain & récup. chaleur",
          loss: "Débits non maîtrisés, humidité, CO₂ élevé ou pertes thermiques par extraction.",
          links: [
            { name: "Débits hygiéniques", desc: "Exagérés ou insuffisants → équilibrage" },
            { name: "Récupération chaleur", desc: "Air chaud jeté → VMC double flux" },
            { name: "Qualité d'air", desc: "Condensation → air sain constant" }
          ],
          experts: ["Installateur VMC", "Ingénieur HVAC", "Spécialiste qualité d'air"]
        },
        {
          code: "07", name: "AUXILIAIRES", sub: "Pompes & veilles",
          loss: "Circulateurs, ventilateurs et veilles électriques qui consomment 24h/24.",
          links: [
            { name: "Circulateurs", desc: "Vitesse fixe → moteurs électroniques A" },
            { name: "Ventilateurs", desc: "Pertes de charge → régulation débit" },
            { name: "Veilles électriques", desc: "Pertes fantômes → coupure auto" }
          ],
          experts: ["Technicien HVAC", "Électricien industriel", "Auditeur électrique"]
        }
      ]
    },
    facture: {
      key: "facture",
      btnLabel: "ÉNERGIE - FACTURE",
      sub: "Salle 2",
      title: "DISQUE ÉNERGIE - FACTURE",
      roomLabel: "Salle 2 — Experts Énergie - Facture",
      coreLine1: "ÉNERGIE",
      coreLine2: "FACTURE",
      accent: "#c084fc",
      accentLight: "#d8b4fe",
      accentBg: "rgba(192,132,252,0.16)",
      accentBorder: "rgba(192,132,252,0.52)",
      sectors: [
        {
          code: "01", name: "CONTRATS", sub: "Tarifs & fournisseurs",
          loss: "Tarif variable subi ou contrat reconduit sans mise en concurrence.",
          links: [
            { name: "Type de tarif", desc: "Subi → adapté (fixe / variable / hybride)" },
            { name: "Échéances", desc: "Reconduction tacite → renégociation" },
            { name: "Clauses & frais", desc: "Frais cachés → comparaison €/kWh" }
          ],
          experts: ["Courtier en énergie", "Energy Manager", "Conseiller financier"]
        },
        {
          code: "02", name: "PUISSANCE", sub: "Compteur & pointes",
          loss: "Puissance souscrite surdimensionnée ou pénalités de dépassement.",
          links: [
            { name: "Calibre compteur", desc: "Trop élevé → ajusté au besoin réel" },
            { name: "Pointes de charge", desc: "Démarrages simultanés → lissage" },
            { name: "Tarification horaire", desc: "Mono-horaire → heures creuses" }
          ],
          experts: ["Gestionnaire réseau", "Électricien agréé", "Analyste énergie"]
        },
        {
          code: "03", name: "INDEX & RELEVÉS", sub: "Exactitude facturation",
          loss: "Factures estimées gonflées ou erreurs d’index non contestées.",
          links: [
            { name: "Relevé réel", desc: "Estimations → relevés mensuels fiables" },
            { name: "Contrôle facture", desc: "Paiement aveugle → audit lignes & TVA" },
            { name: "Historique 12 mois", desc: "Isolé → comparaison année N / N-1" }
          ],
          experts: ["Gestionnaire locatif", "Comptable immobilier", "Syndic"]
        },
        {
          code: "04", name: "RÉCUPÉRATION", sub: "Charges locatives",
          loss: "Charges mal réparties ou non récupérées auprès des occupants.",
          links: [
            { name: "Décompte annuel", desc: "Retard / oubli → clôture dans les délais" },
            { name: "Clés de répartition", desc: "Forfait → comptage individuel" },
            { name: "Provisions", desc: "Sous-évaluées → réajustement préventif" }
          ],
          experts: ["Syndic", "Gestionnaire locatif", "Juriste bail"]
        },
        {
          code: "05", name: "TAXES & PRIMES", sub: "Fiscalité énergétique",
          loss: "Primes énergie manquées et exonérations ou régimes non activés.",
          links: [
            { name: "Primes régionales", desc: "Dossier tardif → dépôt avant délais" },
            { name: "Déductibilité", desc: "Mal imputé → optimisation fiscale" },
            { name: "TVA réduite", desc: "Taux plein 21 % → taux réduit éligible" }
          ],
          experts: ["Fiscaliste immobilier", "Conseiller primes", "Expert-comptable"]
        },
        {
          code: "06", name: "DÉRIVES", sub: "Veilles & fuites",
          loss: "Hausses anormales de consommation détectées un an trop tard.",
          links: [
            { name: "Comparaison kWh", desc: "Euros seuls → suivi en kWh réels" },
            { name: "Alerte fuite", desc: "Découverte tardive → contrôle trimestriel" },
            { name: "Correctif rapide", desc: "Inaction → intervention ciblée" }
          ],
          experts: ["Energy Manager", "Installateur CVC", "Plombier"]
        }
      ]
    },
    peb: {
      key: "peb",
      btnLabel: "PEB",
      sub: "Salle 3",
      title: "DISQUE PEB",
      roomLabel: "Salle 3 — Experts PEB",
      coreLine1: "PEB",
      coreLine2: "",
      accent: "#a3e635",
      accentLight: "#bef264",
      accentBg: "rgba(163,230,53,0.16)",
      accentBorder: "rgba(163,230,53,0.52)",
      sectors: [
        {
          code: "01", name: "MARCHÉ ACHAT", sub: "Prix & mise à niveau",
          loss: "Prix d'acquisition payé trop cher faute d'intégrer le coût réel de rénovation.",
          links: [
            { name: "Décote énergétique", desc: "Ignorée → négociée à l'achat" },
            { name: "Coût mise à niveau", desc: "Sous-estimé → chiffré avant signature" },
            { name: "Comparables PEB", desc: "Flous → position marché exacte" }
          ],
          experts: ["Certificateur PEB", "Estimateur immobilier", "Auditeur logement"]
        },
        {
          code: "02", name: "FINANCEMENT", sub: "Taux verts & emprunt",
          loss: "Conditions bancaires pénalisantes sur les biens mal classés.",
          links: [
            { name: "Taux verts", desc: "Perdus → débloqués sur trajectoire" },
            { name: "Capacité d'emprunt", desc: "Réduite → enveloppe travaux intégrée" },
            { name: "Dossier bancaire", desc: "Incomplet → plan chiffré PEB" }
          ],
          experts: ["Courtier en crédit", "Banquier immobilier", "Conseiller financier"]
        },
        {
          code: "03", name: "MARCHÉ LOCATIF", sub: "Attractivité & vacance",
          loss: "Biens énergivores moins attractifs, relocation plus lente et turnover accru.",
          links: [
            { name: "Demande locative", desc: "Soutenue sur classes A–C" },
            { name: "Vitesse relocation", desc: "Vacance réduite grâce aux faibles charges" },
            { name: "Profil locataire", desc: "Fidélisation et stabilité des loyers" }
          ],
          experts: ["Gestionnaire locatif", "Agent immobilier", "Expert marché"]
        },
        {
          code: "04", name: "LE BAIL", sub: "Indexation & conformité",
          loss: "Restriction d'indexation légale des loyers liée à une mauvaise classe PEB.",
          links: [
            { name: "Indexation loyers", desc: "Gelée ou limitée selon la région" },
            { name: "Clauses bail", desc: "Incomplètes → conformité énergétique" },
            { name: "Provisions charges", desc: "Sous-estimées → régularisations évitées" }
          ],
          experts: ["Avocat immobilier", "Gestionnaire de biens", "Notaire"]
        },
        {
          code: "05", name: "RENTABILITÉ", sub: "Rendement net & CAPEX",
          loss: "Charges imprévues et travaux subis qui érodent le rendement net réel.",
          links: [
            { name: "Rendement net", desc: "Après charges & travaux programmés" },
            { name: "CAPEX anticipé", desc: "Échelonné sans stress de trésorerie" },
            { name: "Économie d'exploitation", desc: "Factures maîtrisées durablement" }
          ],
          experts: ["Analyste financier", "Conseiller patrimonial", "Ingénieur énergie"]
        },
        {
          code: "06", name: "FISCALITÉ", sub: "Primes & incitants",
          loss: "Primes régionales et avantages fiscaux non réclamés faute de dossier à temps.",
          links: [
            { name: "Primes régionales", desc: "Bruxelles / Wallonie / Flandre" },
            { name: "Droits & abattements", desc: "Réduits selon l'amélioration PEB" },
            { name: "Délais & preuves", desc: "Respectés → zéro refus de prime" }
          ],
          experts: ["Conseiller primes", "Fiscaliste immobilier", "Certificateur PEB"]
        },
        {
          code: "07", name: "LA REVENTE", sub: "Liquidité & prime verte",
          loss: "Décote importante à la sortie face aux biens mieux classés.",
          links: [
            { name: "Prime verte", desc: "Valorisation supérieure en classe A/B" },
            { name: "Liquidité sortie", desc: "Vente plus rapide sans négociation subie" },
            { name: "Obligations futures", desc: "Anticipées avant la vente" }
          ],
          experts: ["Notaire", "Estimateur agréé", "Agent immobilier"]
        }
      ]
    }
  };

  const V196_STAFF_ORDER = ["regen", "lead"];
  const V196_EXPERT_ORDER = ["brique", "energie", "facture", "peb"];

  window.v196SelectStaffDisc = function (key) {
    if (!V196_STAFF_DISCS[key]) return;
    window.v194StaffState.staffDiscKey = key;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };
  window.v196SelectStaffSector = function (idx) {
    const k = window.v194StaffState.staffDiscKey || "regen";
    const disc = V196_STAFF_DISCS[k] || V196_STAFF_DISCS.regen;
    window.v194StaffState.staffIdx[k] = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };
  window.v196SetStaffLevel = function (idx, lvl) {
    const k = window.v194StaffState.staffDiscKey || "regen";
    const disc = V196_STAFF_DISCS[k] || V196_STAFF_DISCS.regen;
    const i = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    if (k === "regen" && window.v164_7rState && Array.isArray(window.v164_7rState.scores)) {
      window.v164_7rState.scores[i] = Math.max(1, Math.min(6, Number(lvl) || 4));
      try { localStorage.setItem("teha_v164_7r_scores", JSON.stringify(window.v164_7rState.scores)); } catch (e) {}
    } else {
      if (!Array.isArray(window.v194StaffState.staffLevels[k])) window.v194StaffState.staffLevels[k] = [3,4,3,3,4,3];
      window.v194StaffState.staffLevels[k][i] = Math.max(1, Math.min(6, Number(lvl) || 3));
    }
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };

  const V200_CODES = ["P1", "P2", "P3", "G4", "G5", "V6"];
  function v200CodeColor(n) {
    if (n <= 2) return "#fca5a5";
    if (n === 3) return "#fdba74";
    if (n === 4) return "#6ee7b7";
    if (n === 5) return "#bef264";
    return "#fde68a";
  }
  window.v200SetStaffTarget = function (idx, lvl) {
    const k = window.v194StaffState.staffDiscKey || "regen";
    const disc = V196_STAFF_DISCS[k] || V196_STAFF_DISCS.regen;
    const i = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    if (!Array.isArray(window.v194StaffState.staffTargets[k])) window.v194StaffState.staffTargets[k] = [5,5,5,5,5,5,5];
    window.v194StaffState.staffTargets[k][i] = Math.max(1, Math.min(6, Number(lvl) || 5));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };
  window.v200SetExpertTarget = function (idx, lvl) {
    const k = window.v194StaffState.expDiscKey || "brique";
    const disc = V196_EXPERT_DISCS[k] || V196_EXPERT_DISCS.brique;
    const i = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    if (!Array.isArray(window.v194StaffState.expTargets[k])) window.v194StaffState.expTargets[k] = [5,5,5,5,5,5];
    window.v194StaffState.expTargets[k][i] = Math.max(1, Math.min(6, Number(lvl) || 5));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };

  window.v196SelectExpertDisc = function (key) {
    if (!V196_EXPERT_DISCS[key]) return;
    window.v194StaffState.expDiscKey = key;
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };
  window.v196SelectExpertSector = function (idx) {
    const k = window.v194StaffState.expDiscKey || "brique";
    const disc = V196_EXPERT_DISCS[k] || V196_EXPERT_DISCS.brique;
    window.v194StaffState.expIdx[k] = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };
  window.v196SetExpertLevel = function (idx, lvl) {
    const k = window.v194StaffState.expDiscKey || "brique";
    const disc = V196_EXPERT_DISCS[k] || V196_EXPERT_DISCS.brique;
    const i = Math.max(0, Math.min(disc.sectors.length - 1, Number(idx) || 0));
    if (!Array.isArray(window.v194StaffState.expLevels[k])) window.v194StaffState.expLevels[k] = [3,3,4,3,4,3];
    window.v194StaffState.expLevels[k][i] = Math.max(1, Math.min(6, Number(lvl) || 3));
    const screen = document.getElementById("oledScreen") || document.querySelector(".oled-screen");
    if (screen && window.v154BioTab === "staff") window.renderBioPatrimonialFocus(screen);
  };

  // Disque métallique premium (6 anneaux exacts : bordeaux, rouge clair, orange foncé, vert foncé, vert pomme, doré)
  function v195BuildPremiumDiscSvg(uid, items, activeIdx, scores, coreLine1, coreLine2, accentColor, accentLight, onSelectFn, maxPx) {
    const cx = 500, cy = 500, rCore = 122, rOuter = 478, rBezel = 489;
    const count = items.length;
    const sectorAngle = 360 / count;
    const startOffset = -90 - sectorAngle / 2;

    const ringDefs = [
      { idx: 1, code: "P1", r: 162, type: "solid", g0: "#69040c", g1: "#4d0208", g2: "#300105", darkTxt: false },
      { idx: 2, code: "P2", r: 204, type: "solid", g0: "#bd0f1b", g1: "#9c0913", g2: "#70040c", darkTxt: false },
      { idx: 3, code: "P3", r: 246, type: "orange", darkTxt: true },
      { idx: 4, code: "G4", r: 288, type: "solid", g0: "#074f2a", g1: "#04361c", g2: "#022412", darkTxt: false },
      { idx: 5, code: "G5", r: 330, type: "apple", darkTxt: true },
      { idx: 6, code: "V6", r: 372, type: "gold", darkTxt: true }
    ];

    const polar = (r, deg) => {
      const rad = (deg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };
    const secPath = (rIn, rOut, a0, a1) => {
      const p1 = polar(rOut, a0), p2 = polar(rOut, a1), p3 = polar(rIn, a1), p4 = polar(rIn, a0);
      return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
    };
    const txtArc = (r, a0, a1, rev) => {
      const s = rev ? a1 : a0, e = rev ? a0 : a1;
      const p1 = polar(r, s), p2 = polar(r, e);
      return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 0 ${rev ? 0 : 1} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    };

    let defs = `<defs>
      <pattern id="${uid}_br" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <line x1="0" y1="0" x2="6" y2="0" stroke="rgba(255,255,255,0.045)" stroke-width="0.7"/>
        <line x1="0" y1="3" x2="6" y2="3" stroke="rgba(0,0,0,0.28)" stroke-width="0.8"/>
      </pattern>
      <linearGradient id="${uid}_sh" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11"/><stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
      </linearGradient>
      <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accentColor}"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="${accentLight}"/>
      </linearGradient>
      <linearGradient id="${uid}_gl" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#111622"/><stop offset="50%" stop-color="#06080d"/><stop offset="100%" stop-color="#111622"/>
      </linearGradient>`;

    ringDefs.forEach(rg => {
      if (rg.type === "gold") {
        defs += `<linearGradient id="${uid}_rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#8c6414"/><stop offset="18%" stop-color="#e8c766"/><stop offset="30%" stop-color="#fff4cc"/>
          <stop offset="44%" stop-color="#c99626"/><stop offset="65%" stop-color="#7a530b"/><stop offset="82%" stop-color="#e3be59"/><stop offset="100%" stop-color="#6b4808"/>
        </linearGradient>`;
      } else if (rg.type === "apple") {
        defs += `<linearGradient id="${uid}_rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#295909"/><stop offset="18%" stop-color="#6cc72c"/><stop offset="30%" stop-color="#d4fcb3"/>
          <stop offset="44%" stop-color="#4da116"/><stop offset="65%" stop-color="#224a07"/><stop offset="82%" stop-color="#65bd28"/><stop offset="100%" stop-color="#1b3d05"/>
        </linearGradient>`;
      } else if (rg.type === "orange") {
        defs += `<linearGradient id="${uid}_rg_${rg.idx}" x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stop-color="#7d2f04"/><stop offset="18%" stop-color="#eb7323"/><stop offset="30%" stop-color="#ffd5b3"/>
          <stop offset="44%" stop-color="#c95308"/><stop offset="65%" stop-color="#6b2602"/><stop offset="82%" stop-color="#e36c1e"/><stop offset="100%" stop-color="#591f01"/>
        </linearGradient>`;
      } else {
        defs += `<linearGradient id="${uid}_rg_${rg.idx}" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="${rg.g0}"/><stop offset="50%" stop-color="${rg.g1}"/><stop offset="100%" stop-color="${rg.g2}"/>
        </linearGradient>`;
      }
    });

    let sectorsMarkup = "", spokesMarkup = "", dotsMarkup = "";
    items.forEach((lv, idx) => {
      const sAngle = startOffset + idx * sectorAngle;
      const eAngle = sAngle + sectorAngle;
      const midAngle = (sAngle + eAngle) / 2;
      const normAngle = ((midAngle % 360) + 360) % 360;
      const isBottom = normAngle > 22 && normAngle < 158;
      const titleR = isBottom ? 448 : 434;
      const subR = isBottom ? 412 : 400;

      defs += `<path id="${uid}_s_${idx}" d="${txtArc(titleR, sAngle + 1.6, eAngle - 1.6, isBottom)}"/>`;
      defs += `<path id="${uid}_u_${idx}" d="${txtArc(subR, sAngle + 1.2, eAngle - 1.2, isBottom)}"/>`;

      const sp = secPath(rCore, rOuter, sAngle, eAngle);
      const isSel = idx === activeIdx;
      const sc = Math.max(1, Math.min(6, Number(scores[idx]) || 3));

      sectorsMarkup += `<g style="cursor:pointer;" onclick="${onSelectFn}(${idx})">
        <path d="${sp}" fill="url(#${uid}_gl)"/>
        <path d="${sp}" fill="url(#${uid}_br)"/>
        ${isSel ? `<path d="${sp}" fill="${accentColor}" fill-opacity="0.16"/>` : ""}
        <text fill="${isSel ? accentLight : '#f8fafc'}" font-family="Inter, sans-serif" font-size="${count === 7 ? '24.5' : '26.5'}" font-weight="700" letter-spacing="0.9">
          <textPath href="#${uid}_s_${idx}" startOffset="50%" text-anchor="middle"><tspan fill="${accentColor}" font-size="19">${lv.code} </tspan>${lv.name}</textPath>
        </text>
        <text fill="${accentLight}" font-family="Inter, sans-serif" font-size="19.8" font-weight="600">
          <textPath href="#${uid}_u_${idx}" startOffset="50%" text-anchor="middle">${lv.sub}</textPath>
        </text>
      </g>`;

      const pIn = polar(rCore, sAngle), pOut = polar(rOuter, sAngle);
      spokesMarkup += `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(2)}" stroke="rgba(255,255,255,0.24)" stroke-width="1.15" pointer-events="none"/>`;

      const normSpoke = ((sAngle % 360) + 360) % 360;
      const rev = normSpoke > 38 && normSpoke < 142;

      ringDefs.forEach(rg => {
        const pos = polar(rg.r, sAngle);
        const dStart = (14 / rg.r) * (180 / Math.PI);
        const dSpan = (70 / rg.r) * (180 / Math.PI);
        const rLbl = rev ? rg.r - 3.5 : rg.r - 12.5;
        const isFixed = rg.idx === sc;
        const isActiveFixed = isSel && isFixed;

        defs += `<path id="${uid}_p_${idx}_${rg.idx}" d="${txtArc(rLbl, sAngle + dStart, sAngle + dStart + dSpan, rev)}"/>`;
        dotsMarkup += `<g style="cursor:pointer;" onclick="${onSelectFn}(${idx})">
          ${isFixed ? `<circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isActiveFixed ? 14 : 11.5}" fill="none" stroke="${accentLight}" stroke-width="${isActiveFixed ? 2.6 : 1.8}"/>` : ""}
          <circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${isFixed ? 8.8 : 5.6}" fill="${isFixed ? accentLight : 'url(#' + uid + '_rg_' + rg.idx + ')'}" stroke="${isFixed ? '#070a10' : 'rgba(255,255,255,0.72)'}" stroke-width="${isFixed ? 2 : 1}"/>
          <text fill="${rg.darkTxt ? '#080a0f' : '#f8fafc'}" font-family="JetBrains Mono, sans-serif" font-size="14.9" font-weight="${isFixed ? '400' : '300'}">
            <textPath href="#${uid}_p_${idx}_${rg.idx}" startOffset="${rev ? '100%' : '0%'}" text-anchor="${rev ? 'end' : 'start'}">${rg.code}</textPath>
          </text>
        </g>`;
      });
    });

    defs += `</defs>`;
    let ringsMarkup = "";
    for (let i = ringDefs.length - 1; i >= 0; i--) {
      const rg = ringDefs[i];
      const stroke = rg.type === "gold" ? ' stroke="rgba(255,243,196,0.68)" stroke-width="1.3"' : ' stroke="rgba(255,255,255,0.28)" stroke-width="1"';
      ringsMarkup += `<circle cx="${cx}" cy="${cy}" r="${rg.r}" fill="url(#${uid}_rg_${rg.idx})"${stroke} pointer-events="none"/>`;
    }

    const coreMarkup = `<circle cx="${cx}" cy="${cy}" r="${rCore}" fill="#05070b" stroke="${accentColor}" stroke-width="3.2" pointer-events="none"/>
      <circle cx="${cx}" cy="${cy}" r="${rCore - 8}" fill="none" stroke="${accentLight}" stroke-opacity="0.35" stroke-width="1" pointer-events="none"/>
      <text x="${cx}" y="${coreLine2 ? cy - 4 : cy + 9}" text-anchor="middle" fill="${accentLight}" font-family="Cinzel, Georgia, serif" font-size="29" font-weight="700" letter-spacing="1.8" pointer-events="none">${coreLine1}</text>
      <text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="${accentColor}" font-family="JetBrains Mono, monospace" font-size="16" font-weight="500" letter-spacing="1.4" pointer-events="none">${coreLine2}</text>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" style="width:100%; height:100%; max-width:${maxPx || 420}px; max-height:${maxPx || 420}px; display:block; margin:0 auto;">${defs}<circle cx="${cx}" cy="${cy}" r="${rBezel}" fill="#070a10" stroke="url(#${uid}_rim)" stroke-width="3"/>${sectorsMarkup}${ringsMarkup}<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="url(#${uid}_sh)" pointer-events="none"/>${coreMarkup}${spokesMarkup}${dotsMarkup}</svg>`;
  }

  window.v198OpenDiscZoomModal = function (side) {
    const st = window.v194StaffState || {};
    const isStaff = side === "staff";
    const key = isStaff ? (V196_STAFF_DISCS[st.staffDiscKey] ? st.staffDiscKey : "regen") : (V196_EXPERT_DISCS[st.expDiscKey] ? st.expDiscKey : "brique");
    const disc = isStaff ? V196_STAFF_DISCS[key] : V196_EXPERT_DISCS[key];
    const isPebZoom = !isStaff && key === "peb" && typeof buildConcentricDiscSVG === "function" && typeof appState !== "undefined" && appState.cams && appState.cams.peb;
    const scores = isStaff
      ? ((key === "regen" && window.v164_7rState && Array.isArray(window.v164_7rState.scores)) ? window.v164_7rState.scores : (st.staffLevels[key] || [3,4,3,3,4,3]))
      : (st.expLevels[key] || [3,3,4,3,4,3]);
    const activeIdx = Math.max(0, Math.min(disc.sectors.length - 1, Number((isStaff ? st.staffIdx : st.expIdx)[key]) || 0));
    const onSel = isStaff ? "v196SelectStaffSector" : "v196SelectExpertSector";
    const svg = isPebZoom
      ? `<div class="disc-stage-wrap" style="width:min(74vh, 720px, 88vw); height:min(74vh, 720px, 88vw); max-width:720px; max-height:74vh; aspect-ratio:1 / 1; margin:0 auto; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${buildConcentricDiscSVG(appState.cams.peb)}</div>`
      : `<div style="width:min(74vh, 700px, 88vw); height:min(74vh, 700px, 88vw); max-width:700px; max-height:74vh; margin:0 auto; display:flex; align-items:center; justify-content:center;">${v195BuildPremiumDiscSvg("v198zoom_" + side + "_" + key, disc.sectors, activeIdx, scores, disc.coreLine1, disc.coreLine2, disc.accent, disc.accentLight, onSel, 700)}</div>`;
    const pebBtns = isPebZoom ? `
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span style="font-size:8.5px; color:#a3e635; font-family:'JetBrains Mono',monospace; text-transform:uppercase; letter-spacing:0.06em;">Région :</span>
        <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='bruxelles'?'is-active':''}" style="padding:4px 10px; font-size:8.8px; ${appState.pebRegion==='bruxelles'?'border-color:#a3e635; color:#bef264;':''}" onclick="appState.pebRegion='bruxelles'; renderCockpit(); v198OpenDiscZoomModal('expert');">Bruxelles</button>
        <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='wallonie'?'is-active':''}" style="padding:4px 10px; font-size:8.8px; ${appState.pebRegion==='wallonie'?'border-color:#a3e635; color:#bef264;':''}" onclick="appState.pebRegion='wallonie'; renderCockpit(); v198OpenDiscZoomModal('expert');">Wallonie</button>
        <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='flandre'?'is-active':''}" style="padding:4px 10px; font-size:8.8px; ${appState.pebRegion==='flandre'?'border-color:#a3e635; color:#bef264;':''}" onclick="appState.pebRegion='flandre'; renderCockpit(); v198OpenDiscZoomModal('expert');">Flandre</button>
      </div>
    ` : "";
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.cssText = "max-width:min(96vw, 900px); width:96vw; max-height:96vh; overflow:hidden; padding:14px 20px 18px; display:flex; flex-direction:column; gap:10px; background:#020816; border:1px solid " + disc.accentBorder + ";";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:1px solid rgba(147,197,253,0.2); padding-bottom:8px; flex-shrink:0;">
        <div>
          <div style="font-size:9px; color:${disc.accentLight}; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">ZOOM PLEIN FORMAT · ${disc.roomLabel}</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:18px; color:#ffffff; margin-top:2px;">${disc.title}</h3>
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          ${pebBtns}
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 13px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕ Fermer</button>
        </div>
      </div>
      <div style="padding:10px; border-radius:14px; display:flex; align-items:center; justify-content:center; flex:1 1 auto; min-height:0; overflow:visible;" class="v197-led-top-cavity">
        ${svg}
      </div>
    `;
    modal.classList.add("is-open");
  };

  function buildStaffSectionHtml() {
    const st = window.v194StaffState;

    // 1. Le Staff des Décideurs (gauche : SOCLE 7 R · Salle 5 & LEAD · Salle 4)
    const sKey = V196_STAFF_DISCS[st.staffDiscKey] ? st.staffDiscKey : "regen";
    const sDisc = V196_STAFF_DISCS[sKey];
    const sScores = (sKey === "regen" && window.v164_7rState && Array.isArray(window.v164_7rState.scores))
      ? window.v164_7rState.scores
      : (Array.isArray(st.staffLevels[sKey]) ? st.staffLevels[sKey] : [3,4,3,3,4,3]);
    const sIdx = Math.max(0, Math.min(sDisc.sectors.length - 1, Number(st.staffIdx[sKey]) || 0));
    const sItem = sDisc.sectors[sIdx];
    const sLvl = Math.max(1, Math.min(6, Number(sScores[sIdx]) || 4));
    const sTargets = Array.isArray(st.staffTargets[sKey]) ? st.staffTargets[sKey] : sScores;
    const sTgt = Math.max(1, Math.min(6, Number(sTargets[sIdx]) || sLvl));

    // 2. Les Experts (droite : BRIQUE S1 · ÉNERGIE S2 · FACTURE S2 · PEB S3)
    const eKey = V196_EXPERT_DISCS[st.expDiscKey] ? st.expDiscKey : "brique";
    const eDisc = V196_EXPERT_DISCS[eKey];
    const eScores = Array.isArray(st.expLevels[eKey]) ? st.expLevels[eKey] : [3,3,4,3,4,3];
    const eIdx = Math.max(0, Math.min(eDisc.sectors.length - 1, Number(st.expIdx[eKey]) || 0));
    const eItem = eDisc.sectors[eIdx];
    const eLvl = Math.max(1, Math.min(6, Number(eScores[eIdx]) || 3));
    const eTargets = Array.isArray(st.expTargets[eKey]) ? st.expTargets[eKey] : eScores;
    const eTgt = Math.max(1, Math.min(6, Number(eTargets[eIdx]) || eLvl));

    const sSvg = v195BuildPremiumDiscSvg("v196st_" + sKey, sDisc.sectors, sIdx, sScores, sDisc.coreLine1, sDisc.coreLine2, sDisc.accent, sDisc.accentLight, "v196SelectStaffSector");
    const eSvg = (eKey === "peb" && typeof buildConcentricDiscSVG === "function" && typeof appState !== "undefined" && appState.cams && appState.cams.peb)
      ? `<div class="disc-stage-wrap" style="max-width:420px; width:100%; margin:0 auto;">${buildConcentricDiscSVG(appState.cams.peb)}</div>`
      : v195BuildPremiumDiscSvg("v196ex_" + eKey, eDisc.sectors, eIdx, eScores, eDisc.coreLine1, eDisc.coreLine2, eDisc.accent, eDisc.accentLight, "v196SelectExpertSector");

    const sBtnsHtml = V196_STAFF_ORDER.map(k => {
      const d = V196_STAFF_DISCS[k];
      const active = k === sKey;
      return `<button type="button" onclick="v196SelectStaffDisc('${k}')"
                style="padding:5px 10px; border-radius:7px; font-family:'JetBrains Mono',monospace; font-size:8.2px; font-weight:800; letter-spacing:0.05em; cursor:pointer; transition:all 0.16s ease;
                       border:1px solid ${active ? d.accent : 'rgba(148,163,184,0.28)'};
                       background:${active ? d.accentBg : '#070d18'};
                       color:${active ? d.accentLight : '#cbd5e1'};">
                ${d.btnLabel} <span style="opacity:0.75; font-weight:600;">(${d.sub})</span>
              </button>`;
    }).join("");

    const eBtnsHtml = V196_EXPERT_ORDER.map(k => {
      const d = V196_EXPERT_DISCS[k];
      const active = k === eKey;
      return `<button type="button" onclick="v196SelectExpertDisc('${k}')"
                style="padding:5px 10px; border-radius:7px; font-family:'JetBrains Mono',monospace; font-size:8.2px; font-weight:800; letter-spacing:0.05em; cursor:pointer; transition:all 0.16s ease;
                       border:1px solid ${active ? d.accent : 'rgba(148,163,184,0.28)'};
                       background:${active ? d.accentBg : '#070d18'};
                       color:${active ? d.accentLight : '#cbd5e1'};">
                ${d.btnLabel} <span style="opacity:0.75; font-weight:600;">(${d.sub})</span>
              </button>`;
    }).join("");

    return `
      <div class="v24-section-wrap" style="gap:14px;">
        <div class="v24-section-head" style="text-align:left; display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <h2 style="margin:0;">04 · Étage 3 — L’Environnement de réussite (Staff &amp; Experts)</h2>
              <span class="v189-bat-gng-badge">DEMANDES QUALIFIÉES</span>
            </div>
            <p style="margin-top:4px;">Un bon réseau ne suffit pas si la demande reste floue : <strong>demande qualifiée → réponse qualifiée → système coordonné</strong>. Les <strong>Experts</strong> sécurisent votre bâtiment (Brique, Énergie - Technique, Énergie - Facture, PEB) et le <strong>Staff des Décideurs</strong> sécurise la personne qui décide (Socle quotidien 7R, TCV Lead).</p>
          </div>
          <span style="font-size:9px; color:#cbd5e1; padding:4px 10px; border-radius:999px; border:1px solid rgba(244,213,141,0.38); background:#060b14; white-space:nowrap;">Salles 1 à 5 connectées</span>
        </div>

        <div class="v24-grid-2" style="gap:14px; align-items:stretch;">
          <!-- PLATEAU 1 : LE STAFF DES DÉCIDEURS (HAUT LED GRILLE BLEUE + BAS ÉCRAN GSM BLEU NUIT LUXE OPAQUE) -->
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="v197-led-top-cavity" style="border:1px solid ${sDisc.accentBorder};">
              <div style="min-height:46px; display:flex; justify-content:space-between; align-items:flex-start; gap:8px; border-bottom:1px solid rgba(147,197,253,0.18); padding-bottom:8px;">
                <div>
                  <div style="font-size:12px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:${sDisc.accentLight};">1. Le Staff des Décideurs</div>
                  <div style="font-size:9.8px; color:#bae6fd; margin-top:2px;">Humain &amp; organisation · ${sDisc.title} → <strong style="color:${sDisc.accentLight};">${sDisc.roomLabel}</strong></div>
                </div>
                <button type="button" class="v201-disc-zoom-btn" onclick="v198OpenDiscZoomModal('staff')" title="Agrandir le disque">⌕ ZOOM</button>
              </div>

              <div style="min-height:58px; display:flex; flex-wrap:wrap; gap:6px; align-items:flex-start; align-content:flex-start;">
                ${sBtnsHtml}
              </div>

              <div style="height:430px; display:flex; align-items:center; justify-content:center; padding:4px 0;">
                ${sSvg}
              </div>
            </div>

            <div class="v199-deep-cavity">
              <div class="v197-gsm-bottom-cavity" style="border-color:${sDisc.accentBorder};">
              <div style="display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="color:${sDisc.accentLight}; font-size:12.5px;">${sItem.code} · ${sItem.name} <span style="color:#94a3b8; font-weight:400; font-size:10px;">(${sItem.sub})</span></strong>
                  <div style="display:inline-flex; align-items:center; gap:5px; padding:3px 7px; border-radius:7px; background:#02060f; border:1px solid rgba(147,197,253,0.22); font-family:'JetBrains Mono',monospace; font-size:9px;">
                    <select onchange="v196SetStaffLevel(${sIdx}, Number(this.value))" title="Position actuelle" style="background:transparent; border:none; color:${v200CodeColor(sLvl)}; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; cursor:pointer; outline:none;">
                      ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${n===sLvl?'selected':''} style="background:#071120; color:#fff;">${V200_CODES[n-1]}</option>`).join("")}
                    </select>
                    <span style="color:#94a3b8; font-weight:700;">→</span>
                    <select onchange="v200SetStaffTarget(${sIdx}, Number(this.value))" title="Position visée" style="background:transparent; border:none; color:${v200CodeColor(sTgt)}; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; cursor:pointer; outline:none;">
                      ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${n===sTgt?'selected':''} style="background:#071120; color:#fff;">${V200_CODES[n-1]}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <div style="font-size:10.2px; color:#cbd5e1; line-height:1.42;">
                  <strong style="color:#fca5a5;">Point de vigilance :</strong> ${sItem.loss}
                </div>
                <div style="display:flex; flex-direction:column; gap:5px; padding-top:6px; border-top:1px solid rgba(147,197,253,0.14);">
                  ${sItem.links.map((lk, li) => `
                    <div class="v197-gsm-link-row">
                      <strong style="color:${sDisc.accentLight};">${li+1}. ${lk.name}</strong><span style="color:#cbd5e1;"> — ${lk.desc}</span>
                    </div>
                  `).join("")}
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:8px; padding-top:6px; border-top:1px solid rgba(147,197,253,0.14);">
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                  ${sItem.experts.map(e => `<span style="padding:3px 8px; border-radius:999px; font-size:9px; color:${sDisc.accentLight}; background:${sDisc.accentBg}; border:1px solid ${sDisc.accentBorder};">${e}</span>`).join("")}
                </div>
                <div style="display:flex; justify-content:flex-end; gap:6px;">
                  ${sKey === "regen" ? `<button type="button" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.4px;" onclick="v154SetBioTab('journee')">Ajuster dans les 7 R →</button>` : ``}
                  <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 10px; font-size:8.4px;" onclick="if(window.v150OpenLoungeBookingModal){v150OpenLoungeBookingModal('online','${sDisc.roomLabel.replace(/'/g, "\\'")} — ${sItem.name.replace(/'/g, "\\'")}');}">${sDisc.roomLabel} →</button>
                </div>
              </div>
              </div>
            </div>
          </div>

          <!-- PLATEAU 2 : LES EXPERTS (HAUT LED GRILLE BLEUE + BAS ÉCRAN GSM BLEU NUIT LUXE OPAQUE) -->
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="v197-led-top-cavity" style="border:1px solid ${eDisc.accentBorder};">
              <div style="min-height:46px; display:flex; justify-content:space-between; align-items:flex-start; gap:8px; border-bottom:1px solid rgba(147,197,253,0.18); padding-bottom:8px;">
                <div>
                  <div style="font-size:12px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:${eDisc.accentLight};">2. Les Experts</div>
                  <div style="font-size:9.8px; color:#bae6fd; margin-top:2px;">100 % technique bâtiment · ${eDisc.title} → <strong style="color:${eDisc.accentLight};">${eDisc.roomLabel}</strong></div>
                </div>
                <button type="button" class="v201-disc-zoom-btn" onclick="v198OpenDiscZoomModal('expert')" title="Agrandir le disque">⌕ ZOOM</button>
              </div>

              <div style="min-height:58px; display:flex; flex-wrap:wrap; gap:6px; align-items:flex-start; align-content:flex-start;">
                ${eBtnsHtml}
              ${eKey === "peb" ? `
                <div style="width:100%; display:flex; align-items:center; justify-content:center; gap:6px; flex-wrap:wrap; margin-top:6px;">
                  <span style="font-size:8.5px; color:#a3e635; font-family:'JetBrains Mono',monospace; text-transform:uppercase;">Région PEB :</span>
                  <button type="button" class="cockpit-lux-btn ${(typeof appState!=='undefined' && appState.pebRegion==='bruxelles')?'is-active':''}" style="padding:3px 9px; font-size:8.4px; ${(typeof appState!=='undefined' && appState.pebRegion==='bruxelles')?'border-color:#a3e635; color:#bef264;':''}" onclick="if(typeof appState!=='undefined'){appState.pebRegion='bruxelles'; renderCockpit();}">Bruxelles</button>
                  <button type="button" class="cockpit-lux-btn ${(typeof appState!=='undefined' && appState.pebRegion==='wallonie')?'is-active':''}" style="padding:3px 9px; font-size:8.4px; ${(typeof appState!=='undefined' && appState.pebRegion==='wallonie')?'border-color:#a3e635; color:#bef264;':''}" onclick="if(typeof appState!=='undefined'){appState.pebRegion='wallonie'; renderCockpit();}">Wallonie</button>
                  <button type="button" class="cockpit-lux-btn ${(typeof appState!=='undefined' && appState.pebRegion==='flandre')?'is-active':''}" style="padding:3px 9px; font-size:8.4px; ${(typeof appState!=='undefined' && appState.pebRegion==='flandre')?'border-color:#a3e635; color:#bef264;':''}" onclick="if(typeof appState!=='undefined'){appState.pebRegion='flandre'; renderCockpit();}">Flandre</button>
                </div>
              ` : ""}
              </div>

              <div style="height:430px; display:flex; align-items:center; justify-content:center; padding:4px 0;">
                ${eSvg}
              </div>
            </div>

            <div class="v199-deep-cavity">
              <div class="v197-gsm-bottom-cavity" style="border-color:${eDisc.accentBorder};">
              <div style="display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="color:${eDisc.accentLight}; font-size:12.5px;">${eItem.code} · ${eItem.name} <span style="color:#94a3b8; font-weight:400; font-size:10px;">(${eItem.sub})</span></strong>
                  <div style="display:inline-flex; align-items:center; gap:5px; padding:3px 7px; border-radius:7px; background:#02060f; border:1px solid rgba(147,197,253,0.22); font-family:'JetBrains Mono',monospace; font-size:9px;">
                    <select onchange="v196SetExpertLevel(${eIdx}, Number(this.value))" title="Position actuelle" style="background:transparent; border:none; color:${v200CodeColor(eLvl)}; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; cursor:pointer; outline:none;">
                      ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${n===eLvl?'selected':''} style="background:#071120; color:#fff;">${V200_CODES[n-1]}</option>`).join("")}
                    </select>
                    <span style="color:#94a3b8; font-weight:700;">→</span>
                    <select onchange="v200SetExpertTarget(${eIdx}, Number(this.value))" title="Position visée" style="background:transparent; border:none; color:${v200CodeColor(eTgt)}; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; cursor:pointer; outline:none;">
                      ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${n===eTgt?'selected':''} style="background:#071120; color:#fff;">${V200_CODES[n-1]}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <div style="font-size:10.2px; color:#cbd5e1; line-height:1.42;">
                  <strong style="color:#fca5a5;">Source des pertes :</strong> ${eItem.loss}
                </div>
                <div style="display:flex; flex-direction:column; gap:5px; padding-top:6px; border-top:1px solid rgba(147,197,253,0.14);">
                  ${eItem.links.map((lk, li) => `
                    <div class="v197-gsm-link-row">
                      <strong style="color:${eDisc.accentLight};">${li+1}. ${lk.name}</strong><span style="color:#cbd5e1;"> — ${lk.desc}</span>
                    </div>
                  `).join("")}
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:8px; padding-top:6px; border-top:1px solid rgba(147,197,253,0.14);">
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                  ${eItem.experts.map(e => `<span style="padding:3px 8px; border-radius:999px; font-size:9px; color:${eDisc.accentLight}; background:${eDisc.accentBg}; border:1px solid ${eDisc.accentBorder};">${e}</span>`).join("")}
                </div>
                <div style="display:flex; justify-content:flex-end; gap:6px;">
                  <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 10px; font-size:8.4px;" onclick="if(window.v150OpenLoungeBookingModal){v150OpenLoungeBookingModal('online','${eDisc.roomLabel.replace(/'/g, "\\'")} — ${eItem.name.replace(/'/g, "\\'")}');}">${eDisc.roomLabel} →</button>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>

        <div class="v69-banner">
          STAFF DES DÉCIDEURS : SOCLE 7 R (SALLE 5) &amp; LEAD (SALLE 4) · EXPERTS TECHNIQUES : BRIQUE (SALLE 1), ÉNERGIE &amp; FACTURE (SALLE 2), PEB (SALLE 3)
        </div>
      </div>
    `;
  }


  /* ===== V217 · ÉTAGE 2 — L'ÉLÉVATION DU SOCLE QUOTIDIEN (JOURNÉES DE CLASSE A™ : PILOT & FOOD™ + PILOT & COFFEE™) ===== */
  const V217_PILOT_FOOD_DAYS = [
    {
      key: "lun", mepKey: "sens", day: "Lun", label: "Lundi", battery: "1. Sens",
      nature: "La forêt & les racines",
      natureDesc: "La puissance des racines nourrit l’arbre et assure sa stabilité dans la tempête.",
      plate: "Aliments racines",
      plateDesc: "Carottes, patate douce, panais, betterave…",
      sig: "Velouté ou rôtis de légumes racines aux herbes.",
      loss: "Pilotage par habitude, perte de cap, décisions instables sous pression.",
      lossSec: "Rénover sans stratégie Classe A, payer des travaux qui ne valorisent pas le bien, mal choisir sa cible PEB.",
      lvl5Desc: "Cap patrimonial clair, décisions alignées sur votre stratégie à long terme.",
      color: "#f59e0b",
      plateImg: "images/assiette_narrative_lundi.webp"
    },
    {
      key: "mar", mepKey: "vision", day: "Mar", label: "Mardi", battery: "2. Vision",
      nature: "Le Kilimandjaro & reliefs",
      natureDesc: "Des reliefs spectaculaires : voir le sommet pour que chaque pas guide le présent.",
      plate: "Graines & fruits",
      plateDesc: "Tout le programme du futur tient déjà dans la graine.",
      sig: "Bol d’énergie graines & fruits de saison.",
      loss: "Dispersion d’énergie, réaction au court terme, projets hors priorité.",
      lossSec: "Acheter des systèmes dépassés, subir les futures obligations PEB, rater le potentiel de transformation.",
      lvl5Desc: "Priorité nette à 5–10 ans, investissements anticipés avant la contrainte.",
      color: "#38bdf8",
      plateImg: "images/assiette_narrative_mardi.webp"
    },
    {
      key: "mer", mepKey: "serenite", day: "Mer", label: "Mercredi", battery: "3. Sérénité",
      nature: "Fleuves & cours d’eau",
      natureDesc: "Ne s’arrêtent jamais : ils contournent l’obstacle sans jamais s’arrêter.",
      plate: "Poissons & fruits de mer",
      plateDesc: "Fluidité, endurance et calme sous pression.",
      sig: "Saumon grillé, avocat & salade croquante (assiette officielle).",
      loss: "Stress face aux imprévus, réactions à chaud, blocages décisionnels.",
      lossSec: "Pannes d’hiver sur équipements non suivis, régularisations subies, vacance locative par inconfort.",
      lvl5Desc: "Sang-froid et fluidité face aux aléas techniques, locatifs ou financiers.",
      color: "#34d399",
      plateImg: "images/assiette_narrative.webp"
    },
    {
      key: "jeu", mepKey: "lucidite", day: "Jeu", label: "Jeudi", battery: "4. Lucidité",
      nature: "La savane — Le lion",
      natureDesc: "Stratégie, vigilance, anticipation et économie d’effort.",
      plate: "Viande",
      plateDesc: "Force ciblée, maîtrise et vigilance stratégique.",
      sig: "Pièce grillée ou mijotée simple, légumes verts.",
      loss: "Décisions impulsives, angles morts, fatigue mentale.",
      lossSec: "Certificat PEB mal lu, mauvais réglages de chaufferie, pénalités de puissance et défauts cachés ignorés.",
      lvl5Desc: "Lecture froide des faits et repérage rapide des écarts coûteux.",
      color: "#a78bfa",
      plateImg: "images/assiette_narrative_jeudi.webp"
    },
    {
      key: "ven", mepKey: "cohesion", day: "Ven", label: "Vendredi", battery: "5. Cohésion",
      nature: "Les oiseaux en vol en V",
      natureDesc: "Portance partagée et symbiose durable — chacun renforce le collectif.",
      plate: "Les « 3 sœurs »",
      plateDesc: "Maïs, haricots & poivrons en alliance complémentaire.",
      sig: "Poêlée ou bol complet maïs, haricots rouges & poivrons.",
      loss: "Frictions relationnelles, malentendus, isolement face aux experts.",
      lossSec: "Experts en silo, devis incohérents entre corps de métier, tensions propriétaire / locataire sur les charges.",
      lvl5Desc: "Demandes qualifiées et coordination fluide entre tous vos acteurs.",
      color: "#fb7185",
      plateImg: "images/assiette_narrative_vendredi.webp"
    },
    {
      key: "we", mepKey: "vitalite", day: "WE", label: "Week-end", battery: "6. Vitalité",
      nature: "Les abeilles & le miel",
      natureDesc: "Constituer des réserves pour traverser l’hiver avec endurance.",
      plate: "Miel & réserves",
      plateDesc: "Recharge profonde et endurance pour toute la saison.",
      sig: "Petit-déjeuner ou dessert au miel, noix & fruits secs.",
      loss: "Épuisement cumulé, pilotage en réserve critique.",
      lossSec: "Manque de suivi global, report des entretiens préventifs, trésorerie immobilisée dans des pertes évitables.",
      lvl5Desc: "Endurance pour toute la saison et pilotage préventif serein.",
      color: "#f4d58d",
      plateImg: "images/assiette_narrative_weekend.webp"
    }
  ];

  window.v217FoodDayKey = window.v217FoodDayKey || "lun";
  window.v226BatteryDemoLevel = window.v226BatteryDemoLevel || 2;
  window.v226StudioTab = window.v226StudioTab || "coffee";
  window.v228WeekKey = window.v228WeekKey || "s1";

  function v228RefreshStudioViews() {
    const screen = document.getElementById("cockpitScreen");
    if (screen && window.v154BioTab === "triple") window.renderBioPatrimonialFocus(screen);
    const mc = document.getElementById("modalCardContent");
    const modal = document.getElementById("infoModal");
    if (modal && modal.classList.contains("is-open") && mc) {
      if (mc.dataset.v226Modal === "coffee") window.v219OpenDeclicStudioModal();
      if (mc.dataset.v226Modal === "food") window.v223OpenFoodStudioModal();
    }
    if (window.v118State && window.v118State.activePanelId === "studio") {
      const oled = document.getElementById("oledScreen");
      if (oled && typeof window.v226RenderStudioPanelHtml === "function") {
        oled.innerHTML = window.v226RenderStudioPanelHtml();
      }
    }
  }

  window.v217SelectFoodDay = function (key) {
    window.v217FoodDayKey = key;
    v228RefreshStudioViews();
  };

  window.v228SelectWeek = function (weekKey) {
    window.v228WeekKey = weekKey;
    v228RefreshStudioViews();
  };

  window.v226ToggleBatteryLevel = function (lvl) {
    window.v226BatteryDemoLevel = lvl ? Number(lvl) : (window.v226BatteryDemoLevel === 2 ? 5 : 2);
    v228RefreshStudioViews();
  };

  window.v226SetStudioTab = function (tab) {
    window.v226StudioTab = tab;
    const oled = document.getElementById("oledScreen");
    if (oled && typeof window.v226RenderStudioPanelHtml === "function") {
      oled.innerHTML = window.v226RenderStudioPanelHtml();
    }
  };

  function v252BuildP5CppGridHtml() {
    const V252_CPP_DAYS = [
      { key: "lun", num: "01", day: "LUNDI",    title: "1. Situer",         pillarKey: "situer",      color: "#fde68a" },
      { key: "mar", num: "02", day: "MARDI",    title: "2. Comprendre",     pillarKey: "comprendre",  color: "#7dd3fc" },
      { key: "mer", num: "03", day: "MERCREDI", title: "3. Lire le marché", pillarKey: "lire_marche", color: "#6ee7b7" },
      { key: "jeu", num: "04", day: "JEUDI",    title: "4. S’entourer",     pillarKey: "sentourer",   color: "#f4d58d" },
      { key: "ven", num: "05", day: "VENDREDI", title: "5. Déléguer",       pillarKey: "deleguer",    color: "#c4b5fd" },
      { key: "we",  num: "06", day: "WEEK-END", title: "6. Coordonner",     pillarKey: "coordonner",  color: "#fda4af" }
    ];
    return V252_CPP_DAYS.map(d => `
      <button type="button" onclick="v71OpenCompPillar('${d.pillarKey}')" class="v234-food-day-btn"
        title="Ouvrir le pilier CPP ${d.title} (${d.day})"
        style="border:1px solid rgba(244,213,141,0.22);">
        <img src="images/p5_classe_competence.webp" alt="Cadran Classe CPP" style="width:32px; height:32px; object-fit:contain; flex-shrink:0; filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85));" />
        <div style="min-width:0; flex:1;">
          <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:800; color:${d.color}; text-transform:uppercase; letter-spacing:0.06em; white-space:nowrap;">${d.day}</div>
          <div style="font-size:9px; color:#e2e8f0; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${d.title}</div>
        </div>
      </button>
    `).join("");
  }

  function v243BuildP5BatteryGridHtml(context) {
    const curKey = window.v217FoodDayKey || "lun";
    const lvl = window.v226BatteryDemoLevel === 5 ? 5 : 2;
    const ctx = context === "food" ? "food" : "coffee";
    const accentGlow = ctx === "food" ? "rgba(52,211,153,0.18)" : "rgba(244,213,141,0.18)";
    return V217_PILOT_FOOD_DAYS.map(d => {
      const act = d.key === curKey;
      const bLvl = act ? lvl : 4;
      const actStyle = act
        ? `border:1px solid ${d.color}; background:#000000; box-shadow:inset 0 6px 16px rgba(0,0,0,0.94), 0 0 16px ${accentGlow};`
        : ``;
      return `
        <button type="button" onclick="v229OpenBatteryZoomModal('${d.key}', '${ctx}')" class="v234-food-day-btn"
          title="Cliquer pour agrandir la batterie ${d.battery} (${d.label})"
          style="${actStyle}">
          <div style="width:28px; --mep-u:0.78px; pointer-events:none; flex-shrink:0;">
            <mep-battery battery="${d.mepKey}" level="${bLvl}"></mep-battery>
          </div>
          <div style="min-width:0; flex:1;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:800; color:${act ? d.color : '#e2e8f0'}; text-transform:uppercase; letter-spacing:0.06em; white-space:nowrap;">${d.label}</div>
            <div style="font-size:9px; color:${act ? '#f8fafc' : '#94a3b8'}; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${d.battery}</div>
          </div>
        </button>`;
    }).join("");
  }

  function v226BuildMiniBatteryRowHtml(context) {
    const curKey = window.v217FoodDayKey || "lun";
    const lvl = window.v226BatteryDemoLevel === 5 ? 5 : 2;
    const ctx = context === "food" ? "food" : "coffee";
    return V217_PILOT_FOOD_DAYS.map(d => {
      const act = d.key === curKey;
      const bLvl = act ? lvl : 4;
      return `
        <button type="button" onclick="v229OpenBatteryZoomModal('${d.key}', '${ctx}')" title="Cliquer pour agrandir la batterie ${d.battery} (${d.label})"
          style="display:flex; flex-direction:column; align-items:center; gap:3px; padding:5px 5px; border-radius:8px; cursor:pointer; transition:all 0.16s ease; min-width:48px;
                 border:1px solid ${act ? d.color : 'rgba(148,163,184,0.28)'};
                 background:${act ? '#000000' : '#050b16'};
                 box-shadow:${act ? '0 0 14px rgba(244,213,141,0.22)' : 'none'};">
          <div style="width:30px; --mep-u:0.84px; pointer-events:none;">
            <mep-battery battery="${d.mepKey}" level="${bLvl}"></mep-battery>
          </div>
          <span style="font-family:'JetBrains Mono',monospace; font-size:7.6px; font-weight:800; color:${act ? d.color : '#cbd5e1'};">${d.day}</span>
        </button>`;
    }).join("");
  }

  /* ===== V229 · MODALE ZOOM GRANDE BATTERIE MEP (COFFRE FORT NOIR LUXE) ===== */
  window.v229OpenBatteryZoomModal = function (dayKey, context, forcedLvl) {
    const d = V217_PILOT_FOOD_DAYS.find(x => x.key === dayKey) || V217_PILOT_FOOD_DAYS[0];
    window.v217FoodDayKey = d.key;
    const ctx = context === "food" ? "food" : "coffee";
    const lvl = forcedLvl ? Number(forcedLvl) : (window.v226BatteryDemoLevel === 5 ? 5 : 2);
    window.v226BatteryDemoLevel = lvl;

    const screen = document.getElementById("cockpitScreen");
    if (screen && window.v154BioTab === "triple") window.renderBioPatrimonialFocus(screen);

    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.dataset.v226Modal = "zoom_" + ctx;
    content.className = "modal-card";
    const accent = ctx === "food" ? "#34d399" : "#f4d58d";
    content.style.cssText = `position:relative; max-width:min(96vw, 1080px); width:96vw; max-height:95vh; overflow-y:auto; padding:18px 20px; background:linear-gradient(180deg,#030712 0%,#000000 100%); border:1.5px solid ${accent}; border-radius:16px; box-shadow:0 0 60px rgba(0,0,0,0.98), 0 0 28px ${ctx==='food'?'rgba(52,211,153,0.18)':'rgba(244,213,141,0.18)'}; display:flex; flex-direction:column; gap:12px;`;

    const levelBtns = [1, 2, 3, 4, 5, 6].map(n => {
      const act = n === lvl;
      const col = n <= 3 ? "#ef4444" : (n <= 5 ? "#84cc16" : "#f4d58d");
      return `<button type="button" onclick="v229OpenBatteryZoomModal('${d.key}','${ctx}',${n})" style="width:34px; height:30px; border-radius:7px; font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:800; cursor:pointer; border:1px solid ${act?col:'rgba(148,163,184,0.32)'}; background:${act?'rgba(255,255,255,0.14)':'#050b16'}; color:${act?col:'#cbd5e1'};">${n}</button>`;
    }).join("");

    const rightPanelCards = ctx === "coffee"
      ? `
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:14px;">
          <div class="v234-zoom-sq" style="border-right-color:${lvl<=3?'rgba(239,68,68,0.45)':'rgba(132,204,22,0.45)'}; border-bottom-color:${lvl<=3?'rgba(239,68,68,0.45)':'rgba(132,204,22,0.45)'};">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:${lvl<=3?'#fda4af':'#86efac'}; font-weight:800; text-transform:uppercase; letter-spacing:0.12em;">${lvl<=3 ? 'Perte primaire' : 'État maîtrisé'}</div>
            <div style="font-size:13px; color:#f8fafc; line-height:1.5; max-width:240px;">${lvl<=3 ? d.loss : d.lvl5Desc}</div>
          </div>
          <div class="v234-zoom-sq" style="border-right-color:rgba(244,213,141,0.45); border-bottom-color:rgba(244,213,141,0.45);">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#fde68a; font-weight:800; text-transform:uppercase; letter-spacing:0.12em;">Pertes secondaires (bâtiment)</div>
            <div style="font-size:12.6px; color:#e2e8f0; line-height:1.5; max-width:240px;">${d.lossSec}</div>
          </div>
        </div>`
      : `
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:14px;">
          <div class="v234-zoom-sq" style="border-right-color:rgba(125,211,252,0.45); border-bottom-color:rgba(125,211,252,0.45);">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#7dd3fc; font-weight:800; text-transform:uppercase; letter-spacing:0.12em;">Modèle · Nature</div>
            <div style="font-size:14px; color:#ffffff; font-weight:700; margin-top:2px;">${d.nature}</div>
            <div style="font-size:11px; color:#cbd5e1; font-style:italic; line-height:1.45;">${d.natureDesc}</div>
          </div>
          <div class="v234-zoom-sq" style="border-right-color:rgba(244,213,141,0.45); border-bottom-color:rgba(244,213,141,0.45);">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#fde68a; font-weight:800; text-transform:uppercase; letter-spacing:0.12em;">Modèle · Assiette</div>
            ${d.plateImg ? `<img src="${d.plateImg}" alt="${d.plate}" style="width:100%; max-height:118px; object-fit:contain; display:block; margin:0 auto;" />` : ''}
            <div style="font-size:13.5px; color:#fde68a; font-weight:700;">${d.plate}</div>
            <div style="font-size:10.6px; color:#e2e8f0; line-height:1.38;">${d.sig}</div>
          </div>
        </div>`;

    content.innerHTML = `
      <!-- BARRE COCKPIT MINIMALE (SANS TITRE COUPÉ AU-DESSUS DE LA BATTERIE) -->
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:2px 4px 6px; border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="v234-screw"></span>
          <span style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:${accent}; letter-spacing:0.18em; font-weight:800; text-transform:uppercase;">● AFFICHAGE COCKPIT · ${ctx==='coffee' ? 'PILOT &amp; COFFEE™' : 'PILOT &amp; FOOD™'}</span>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:5px 12px; font-size:9px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕ Fermer</button>
      </div>

      <!-- 2 PARTIES : GAUCHE = BATTERIE PLEINE HAUTEUR | DROITE = PANNEAU D'AFFICHAGE -->
      <div style="display:grid; grid-template-columns:320px minmax(0, 1fr); gap:18px; align-items:stretch; min-height:430px;">
        <!-- GAUCHE : BATTERIE GÉANTE PLEINE HAUTEUR -->
        <div class="v234-cockpit-cavity" style="min-height:430px; padding:20px 14px; justify-content:space-between; border-right-color:${accent}44; border-bottom-color:${accent}44;">
          <div style="flex:1; display:flex; align-items:center; justify-content:center; width:100%;">
            <div style="width:270px; --mep-u:7.35px;">
              <mep-battery battery="${d.mepKey}" level="${lvl}"></mep-battery>
            </div>
          </div>
          <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap; z-index:1;">${levelBtns}</div>
        </div>

        <!-- DROITE : PANNEAU D'AFFICHAGE EN CARRÉS -->
        <div class="v232-glass-grid-cavity" style="display:flex; flex-direction:column; justify-content:space-between; text-align:left; padding:20px 22px; gap:16px;">
          <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(125,211,252,0.22); padding-bottom:10px;">
            <div>
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:${d.color}; font-weight:800; letter-spacing:0.16em; text-transform:uppercase;">${d.label}</div>
              <h3 style="font-family:'Cinzel',Georgia,serif; font-size:22px; color:#ffffff; margin:2px 0 0;">${d.battery}</h3>
            </div>
            <span class="v234-screw"></span>
          </div>

          ${rightPanelCards}

          <div style="display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:10px; padding-top:10px; border-top:1px solid rgba(125,211,252,0.22);">
            <button type="button" class="cockpit-lux-btn ${ctx==='coffee'?'cockpit-lux-btn--gold':''}" style="padding:8px 18px; font-size:9.5px; ${ctx==='food'?'border-color:#34d399; color:#6ee7b7;':''}" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal(); if(typeof handleRitualSelection==='function') handleRitualSelection('declic_series');">▶ Voir la vidéo · ${d.label} (${d.battery.replace(/^\d+\.\s*/, '')})</button>
          </div>
        </div>
      </div>
    `;
    modal.classList.add("is-open");
  };

  window.v219OpenModelLawModal = function (key) {
    const LAWS = {
      cogen: {
        badge: "MODÈLE #9 · COGÉNÉRATION",
        title: "Zéro minute ajoutée à votre agenda",
        color: "#f4d58d",
        building: "Dans un bâtiment de Classe A, un seul système produit en même temps la chaleur et l’électricité : aucune énergie n’est gaspillée.",
        daily: "Vous mangez déjà tous les jours. Vous buvez déjà votre café. Pilot & Coffee™ et Pilot & Food™ transforment ces deux moments ordinaires en recharge de batteries et en élévation de compétences."
      },
      nature: {
        badge: "MODÈLE #6 · ÉNERGIES GRATUITES",
        title: "Faire de la nature une alliée",
        color: "#6ee7b7",
        building: "Un bâtiment performant capte ce que la nature offre gratuitement (soleil, air, lumière, cycles) au lieu de lutter contre elle.",
        daily: "Vos journées s’appuient sur les 6 lois de la nature (racines, sommet, cours d’eau, savane, vol en V, miel) pour recharger vos 6 batteries durablement."
      },
      stockage: {
        badge: "MODÈLE #7 · STOCKAGE & INERTIE",
        title: "Absorber les chocs sans passer en zone rouge",
        color: "#7dd3fc",
        building: "Le ballon tampon et l’inertie thermique lissent les pics de demande pour éviter les démarrages brusques et coûteux.",
        daily: "Charger ses batteries au quotidien crée un capital d’endurance et de recul : le jour d’une décision importante, vous restez lucide en Zone A."
      }
    };
    const m = LAWS[key];
    if (!m) return;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.dataset.v226Modal = "law";
    content.className = "modal-card";
    content.style.cssText = "max-width:560px; width:94vw; padding:20px 22px; background:#020816; border:1px solid " + m.color + ";";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(255,255,255,0.12); padding-bottom:10px;">
        <div>
          <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:${m.color}; letter-spacing:0.16em; font-weight:700;">${m.badge}</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:18px; color:#fff; margin-top:4px;">${m.title}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px; font-size:12.5px; color:#cbd5e1; line-height:1.55;">
        <div style="padding:11px 13px; border-radius:9px; background:rgba(255,255,255,0.03); border-left:3px solid ${m.color};">
          <div style="font-size:9px; color:${m.color}; text-transform:uppercase; letter-spacing:0.12em; font-weight:700; margin-bottom:3px;">Dans le bâtiment Classe A</div>
          ${m.building}
        </div>
        <div style="padding:11px 13px; border-radius:9px; background:rgba(255,255,255,0.03); border-left:3px solid #f4d58d;">
          <div style="font-size:9px; color:#f4d58d; text-transform:uppercase; letter-spacing:0.12em; font-weight:700; margin-bottom:3px;">Dans votre quotidien de décideur</div>
          ${m.daily}
        </div>
      </div>
    `;
    modal.classList.add("is-open");
  };

  function v233BuildCockpitGuidesHtml() {
    const MODULES = [
      { num: "01", tag: "CLASSE PEB", title: "Au-delà du certificat obligatoire", desc: "Comprendre comment la classe PEB structure la valeur, le risque bancaire et la stratégie patrimoniale.", color: "#bef264", panel: "cam" },
      { num: "02", tag: "CLASSE BRIQUE", title: "Modèle de performance du bâti", desc: "Identifier ce que vos murs créent — ou détruisent — en valeur durable et en confort réel.", color: "#fdba74", panel: "cam" },
      { num: "03", tag: "ÉNERGIE & FACTURE", title: "Modèles technique & budgétaire", desc: "Repérer les pertes invisibles entre la performance technique des systèmes et la facture réelle.", color: "#7dd3fc", panel: "cam" },
      { num: "04", tag: "CLASSES MEP & CPP", title: "Décider sans perdre au quotidien", desc: "Relier votre énergie (Classe MEP) et votre pilotage (Classe CPP) pour arrêter les pertes de décision.", color: "#f4d58d", panel: "biopat" }
    ];
    const cards = MODULES.map(m => `
      <div class="v234-cockpit-cavity" style="min-height:208px; border-right-color:${m.color}55; border-bottom-color:${m.color}55; text-align:left; align-items:flex-start; justify-content:space-between; gap:10px;">
        <div style="width:100%; display:flex; align-items:center; justify-content:space-between; z-index:1;">
          <span style="font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:800; color:${m.color}; letter-spacing:0.1em;">DÉCLIC PEB™ · ${m.num} · ${m.tag}</span>
          <span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.06); border:1px solid ${m.color}88; color:${m.color}; font-size:11px;">▶</span>
        </div>
        <div style="z-index:1;">
          <div style="font-family:'Cinzel',Georgia,serif; font-size:13.5px; font-weight:700; color:#ffffff; line-height:1.3;">${m.title}</div>
          <div style="font-size:10.3px; color:#cbd5e1; line-height:1.4; margin-top:6px;">${m.desc}</div>
        </div>
        <div style="width:100%; display:flex; flex-direction:column; gap:6px; z-index:1;">
          <button type="button" onclick="if(typeof handleRitualSelection==='function') handleRitualSelection('declic_series');" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.2px; border-color:rgba(125,211,252,0.55); color:#bae6fd; background:rgba(8,28,56,0.55); width:100%; justify-content:center;">▶ Voir la vidéo</button>
          <button type="button" onclick="if(typeof v118OpenPanel==='function') v118OpenPanel('${m.panel}');" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.2px; border-color:${m.color}77; color:${m.color}; width:100%; justify-content:center;">Explorer le modèle →</button>
        </div>
      </div>
    `).join("");

    return `
      <div style="display:flex; flex-direction:column; gap:14px;">
        <div class="v230-section-divider">
          <span style="font-family:'JetBrains Mono',monospace; font-size:9.8px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase; color:#7dd3fc;">Le Déclic PEB™ · Désindustrialiser les pertes et industrialiser les gains</span>
        </div>
        <div style="padding:8px 14px; border-radius:9px; background:rgba(8,24,48,0.58); border:1px solid rgba(125,211,252,0.22); font-size:10.5px; color:#cbd5e1; text-align:center;">
          Les capsules explicatives de chaque panneau restent directement <strong style="color:#fde68a;">dans leur panneau respectif</strong>. Ici, le Studio TEHA™ rassemble les vidéos <strong style="color:#7dd3fc;">Déclic PEB™</strong> et votre programme quotidien (Matin &amp; Soir).
        </div>
        <div class="v233-quad-grid">
          ${cards}
        </div>
      </div>`;
  }

  function v226BuildCoffeeTableHtml() {
    const activeDay = window.v217FoodDayKey || "lun";
    const lvl = window.v226BatteryDemoLevel === 5 ? 5 : 2;
    const weekKey = window.v228WeekKey || "s1";
    const WEEKS = {
      s1: { key: "s1", num: "1", spec: "PEB", color: "#bef264", bgTint: "rgba(132,204,22,0.12)", colTitle: "PEB · Semaine 1" },
      s2: { key: "s2", num: "2", spec: "Énergie - Technique", color: "#7dd3fc", bgTint: "rgba(56,189,248,0.12)", colTitle: "Énergie - Technique · Semaine 2" },
      s3: { key: "s3", num: "3", spec: "Énergie - Facture", color: "#d8b4fe", bgTint: "rgba(192,132,252,0.12)", colTitle: "Énergie - Facture · Semaine 3" },
      s4: { key: "s4", num: "4", spec: "Brique", color: "#fdba74", bgTint: "rgba(251,146,60,0.12)", colTitle: "Brique · Semaine 4" }
    };
    const curWeek = WEEKS[weekKey] || WEEKS.s1;
    const rows = [
      { s1: "Pourquoi la classe PEB dicte votre stratégie", s2: "Le sens technique du système du mois", s3: "À quoi sert vraiment chaque ligne facturée", s4: "Ce que ce bien apporte au-delà des murs" },
      { s1: "Anticiper les obligations PEB à 5–10 ans", s2: "Choisir un système prêt pour la Classe A", s3: "Sécuriser son budget énergie sur la durée", s4: "Potentiel de transformation & valeur future" },
      { s1: "Éviter le blocage bancaire ou locatif", s2: "Prévenir les pannes & inconforts en saison", s3: "Éviter les indexations et régularisations subies", s4: "Réduire la vacance locative par le confort" },
      { s1: "Lire un certificat PEB sans piège", s2: "Repérer les réglages & rendements faibles", s3: "Détecter les dérives & pénalités de puissance", s4: "Diagnostiquer l’usure & les défauts cachés" },
      { s1: "Aligner banque, notaire & certificateur", s2: "Coordonner les métiers du bâtiment", s3: "Alignement propriétaire / locataire sur charges", s4: "Valoriser les atouts auprès des acheteurs" },
      { s1: "Patrimoine résilient & prime verte", s2: "Stockage, inertie & autonomie énergétique", s3: "Trésorerie libérée pour financer le bâtiment", s4: "Durabilité & bien-être quotidien des occupants" }
    ];

    const weekBtns = Object.values(WEEKS).map(w => {
      const act = w.key === curWeek.key;
      return `
        <button type="button" onclick="v228SelectWeek('${w.key}')"
          style="padding:14px 14px 12px; border-radius:13px; cursor:pointer; text-align:left; display:flex; flex-direction:column; gap:9px; transition:all 0.16s ease;
                 background:linear-gradient(160deg, ${w.bgTint} 0%, #030712 65%, #000000 100%);
                 border:1px solid ${w.color}${act ? '' : '66'};
                 box-shadow:${act ? '0 0 24px ' + w.bgTint + ', inset 0 6px 18px rgba(0,0,0,0.9)' : 'inset 0 6px 16px rgba(0,0,0,0.9)'};">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
            <span style="display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:50%; background:${w.bgTint}; border:1.5px solid ${w.color}; color:${w.color}; font-size:12px; flex-shrink:0;">▶</span>
            <span style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; color:#e2e8f0; text-transform:uppercase; letter-spacing:0.12em;">Semaine ${w.num}</span>
          </div>
          <div style="font-size:12.2px; font-weight:700; color:#ffffff; line-height:1.35;">
            Capsules vidéo sur <span style="color:${w.color};">${w.spec}</span>
          </div>
          <div style="font-family:'JetBrains Mono',monospace; font-size:8px; color:${w.color}; margin-top:auto; padding-top:6px; border-top:1px solid ${w.color}33;">Cliquez ici pour voir la semaine ${w.num} →</div>
        </button>`;
    }).join("");

    const dayPanelsHtml = V217_PILOT_FOOD_DAYS.map((d, i) => {
      const r = rows[i];
      const batName = d.battery.replace(/^\d+\.\s*/, "");
      return `
        <div class="v233-day-panel" style="border-color:${d.color}55;">
          <div style="text-align:center;">
            <div class="v233-day-header-line">
              <span style="font-family:'Cinzel',Georgia,serif; font-size:17px; font-weight:700; letter-spacing:0.14em; color:${d.color}; text-transform:uppercase; white-space:nowrap;">${d.label} · Batterie ${batName}</span>
            </div>
            <div style="font-size:10.6px; color:#cbd5e1; font-style:italic; margin-top:4px;">Pertes liées à <strong style="color:#f8fafc;">${batName}</strong> — ${d.loss}</div>
          </div>

          <!-- 4 VRAIES CAVITÉS PROFONDES COCKPIT -->
          <div class="v233-quad-grid">
            <!-- 1. CADRAN CLASSE CPP AGRANDI + PILIER CPP À CÔTÉ -->
            <div class="v234-cockpit-cavity v37-side-cavity" style="border-right-color:${d.color}44; border-bottom-color:${d.color}44;">
              <div style="cursor:pointer; z-index:1; display:flex; align-items:center; justify-content:center; flex-shrink:0;" onclick="v71OpenCompPillar(['situer','comprendre','lire_marche','sentourer','deleguer','coordonner'][${i}] || 'situer')" title="Voir le pilier CPP">
                <img src="images/p5_classe_competence.webp" alt="Cadran Classe CPP" style="width:176px; height:176px; object-fit:contain; filter:drop-shadow(0 10px 22px rgba(0,0,0,0.94));" />
              </div>
              <div class="v37-side-meta">
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:#f4d58d; font-weight:800; text-transform:uppercase; letter-spacing:0.1em;">Pilier ${i + 1} CPP</div>
                <button type="button" class="v234-zoom-pill" onclick="v71OpenCompPillar(['situer','comprendre','lire_marche','sentourer','deleguer','coordonner'][${i}] || 'situer')">🔍 Pilier CPP</button>
              </div>
            </div>

            <!-- 2. PERTE PRIMAIRE -->
            <div class="v234-cockpit-cavity" style="border-right-color:${lvl===2?'rgba(239,68,68,0.42)':'rgba(132,204,22,0.42)'}; border-bottom-color:${lvl===2?'rgba(239,68,68,0.42)':'rgba(132,204,22,0.42)'};">
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.8px; color:${lvl===2?'#fda4af':'#86efac'}; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">${lvl===2?'Perte primaire':'Gain maîtrisé'}</div>
              <div style="font-size:12.6px; color:#f8fafc; line-height:1.5; max-width:220px; z-index:1;">${lvl===2 ? d.loss : d.lvl5Desc}</div>
            </div>

            <!-- 3. PERTES SECONDAIRES (BÂTIMENT) -->
            <div class="v234-cockpit-cavity" style="border-right-color:rgba(244,213,141,0.42); border-bottom-color:rgba(244,213,141,0.42);">
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.8px; color:#fde68a; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">Pertes secondaires (bâtiment)</div>
              <div style="font-size:12.4px; color:#e2e8f0; line-height:1.5; max-width:220px; z-index:1;">${d.lossSec}</div>
            </div>

            <!-- 4. CAPSULE VIDÉO + VRAIE TASSE PILOT & COFFEE™ -->
            <div class="v234-cockpit-cavity" style="border-right-color:${curWeek.color}66; border-bottom-color:${curWeek.color}66; cursor:pointer;" onclick="v229OpenBatteryZoomModal('${d.key}', 'coffee')">
              <img src="images/teha_img_03.webp" alt="Pilot &amp; Coffee™" style="height:112px; width:auto; object-fit:contain; filter:drop-shadow(0 10px 18px rgba(0,0,0,0.96)); display:block; z-index:1;" />
              <div style="display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:999px; background:rgba(0,0,0,0.78); border:1px solid ${curWeek.color}99; z-index:1;">
                <span style="color:${curWeek.color}; font-size:9px;">▶</span>
                <span style="font-family:'JetBrains Mono',monospace; font-size:7.8px; font-weight:800; color:${curWeek.color}; text-transform:uppercase; letter-spacing:0.08em;">Capsule vidéo</span>
              </div>
              <div style="font-size:11.6px; color:#ffffff; font-weight:700; line-height:1.35; z-index:1;">${r[curWeek.key]}</div>
              <button type="button" class="v235-calc-pill" style="z-index:1; margin-top:2px;" onclick="event.stopPropagation(); if(typeof v118OpenPanel==='function') v118OpenPanel('biopat');" title="Calculer mes pertes (Abonnés)">Calculer mes pertes →</button>
            </div>
          </div>
        </div>`;
    }).join("");

    return `
      <div style="display:flex; flex-direction:column; gap:18px;">
        <!-- ORGANISATION DU MOIS (4 SEMAINES THÉMATIQUES) -->
        <div class="v232-deep-cavity" style="padding:16px 18px; display:flex; flex-direction:column; gap:12px;">
          <span style="font-family:'JetBrains Mono',monospace; font-size:9.2px; color:#7dd3fc; font-weight:800; text-transform:uppercase; letter-spacing:0.16em;">Organisation du mois · Sélectionnez la semaine des capsules vidéo</span>
          <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:12px;">
            ${weekBtns}
          </div>
        </div>

        <div class="v230-section-divider">
          <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase; color:${curWeek.color};">Programme hebdomadaire · ${curWeek.colTitle}</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:18px;">
          ${dayPanelsHtml}
        </div>
      </div>`;
  }

  window.v40OpenPlateModelModal = function (dayKey) {
    const d = V217_PILOT_FOOD_DAYS.find(x => x.key === dayKey) || V217_PILOT_FOOD_DAYS[0];
    const batName = d.battery.replace(/^\d+\.\s*/, "");
    const plateModels = {
      lun: {
        title: "Assiette Racines Rôties",
        hormone: "Dopamine",
        items: "Carottes anciennes, betteraves rouges et jaunes, dés de patate douce et taro, mousseline de panais, blanc de volaille fermière rôti aux herbes et graines de courge.",
        why: "Les racines ancrent l’énergie durablement et fournissent des glucides complexes stables ; la volaille et les graines de courge apportent la tyrosine nécessaire au démarrage du cap de la semaine."
      },
      mar: {
        title: "Assiette Graines & Fruits",
        hormone: "Noradrénaline & Acétylcholine",
        items: "Quinoa tricolore, sarrasin, graines de courge/lin/chia, noix, mangue, avocat, myrtilles, grenade, quenelle de fromage frais aux herbes et œuf mollet bio.",
        why: "La graine contient tout le programme du futur et le fruit son résultat : cet équilibre soutient la clarté mentale, la concentration et la vision à long terme."
      },
      mer: {
        title: "Assiette Saumon & Avocat",
        hormone: "GABA",
        items: "Pavé de saumon grillé, avocat frais, asperges vertes, pommes de terre rôties aux herbes et micropousses.",
        why: "Riche en oméga-3 et en bons lipides, cette assiette favorise la fluidité, le calme intérieur et la prise de décision à froid face aux imprévus."
      },
      jeu: {
        title: "Assiette Savane · Filet de Bœuf & Manioc",
        hormone: "Noradrénaline & Acétylcholine",
        items: "Filet de bœuf saisi au poivre et romarin, brocolis grillés, épinards, lentilles beluga, noix concassées et manioc rôti doré.",
        why: "Inspirée de la stratégie de la savane, cette assiette concentre fer, protéines nobles et vitamines B pour une vigilance froide et une lecture nette des angles morts."
      },
      ven: {
        title: "Assiette Les Trois Sœurs",
        hormone: "Ocytocine",
        items: "Poivrons rouges et jaunes rôtis, maïs doux grillé, haricots rouges et noirs, avocat, coriandre, citron vert et graines de courge.",
        why: "L’alliance complémentaire maïs–haricots–poivrons illustre la force de la symbiose : une assiette complète pensée pour le partage, l’écoute et la cohésion."
      },
      we: {
        title: "Assiette Dorée au Miel",
        hormone: "Endorphines & Adrénaline",
        items: "Suprême de volaille laqué au miel brut et thym, riz basmati aux herbes et sésame, chou vert et jeunes épinards, haricots verts et amandes effilées.",
        why: "Comme la ruche prépare ses réserves, cette assiette complète recharge profondément la vitalité avec une énergie progressive et durable."
      }
    };
    const m = plateModels[d.key] || plateModels.mer;
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "640px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.38); padding-bottom:10px;">
        <div>
          <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:400;">ASSIETTE NARRATIVE · ${d.label} · BATTERIE ${batName.toUpperCase()}</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:18px; color:#ffffff; margin-top:4px; font-weight:500;">Modèle de performance de l’assiette</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px; margin-top:8px;">
        ${d.plateImg ? `<div style="text-align:center; padding:8px; border-radius:12px; background:#02060f; border:1px solid rgba(244,213,141,0.22);"><img src="${d.plateImg}" alt="${m.title}" style="max-height:190px; width:auto; max-width:100%; object-fit:contain; display:block; margin:0 auto;" /></div>` : ""}
        <div style="padding:11px 14px; border-radius:10px; background:rgba(6,78,59,0.2); border-left:3px solid #34d399; font-size:12px; color:#ecfdf5; line-height:1.5;">
          <strong style="color:#6ee7b7;">Une assiette qui charge les batteries (${batName}) :</strong> ${m.why}
        </div>
        <div style="padding:11px 14px; border-radius:10px; background:#030916; border:1px solid rgba(244,213,141,0.28); font-size:11.5px; color:#e2e8f0; line-height:1.5;">
          <div><strong style="color:#f4d58d;">Composition :</strong> ${m.items}</div>
          <div style="margin-top:6px;"><strong style="color:#7dd3fc;">Modèle dans la nature :</strong> ${d.nature} — ${d.natureDesc}</div>
          <div style="margin-top:6px;"><strong style="color:#fde68a;">Cible neuro-hormonale :</strong> ${m.hormone}</div>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  function v226BuildFoodCardsHtml() {
    const lvl = window.v226BatteryDemoLevel === 5 ? 5 : 2;
    const dayThemes = {
      lun: "Ancrer votre cap & vos racines avant de décider",
      mar: "Clarifier la vision & vos priorités à long terme",
      mer: "Maintenir calme, fluidité et régénération sous pression",
      jeu: "Aiguiser la lucidité & la vigilance face aux angles morts",
      ven: "Renforcer la cohésion et l’alignement des décideurs",
      we:  "Reconstituer pleinement vos réserves biologiques"
    };

    const dayPanels = V217_PILOT_FOOD_DAYS.map(d => {
      const batName = d.battery.replace(/^\d+\.\s*/, "");
      const themeLine = dayThemes[d.key] || d.loss;
      const plateVisual = d.plateImg
        ? `<img src="${d.plateImg}" alt="Assiette narrative ${d.label}" style="width:100%; max-height:142px; object-fit:contain; display:block; margin:0 auto; cursor:pointer; filter:drop-shadow(0 6px 14px rgba(0,0,0,0.88));" onclick="v40OpenPlateModelModal('${d.key}')" />`
        : `<div style="width:100%; padding:10px 8px; border-radius:9px; border:1px dashed rgba(244,213,141,0.42); background:rgba(2,6,15,0.82); text-align:center;">
             <div style="font-size:10.2px; color:#f8fafc; font-weight:400;">${d.plate}</div>
           </div>`;

      return `
        <div class="v233-day-panel" style="border-color:${d.color}44;">
          <div style="text-align:center;">
            <div class="v233-day-header-line">
              <span style="font-family:'Cinzel',Georgia,serif; font-size:17px; font-weight:700; letter-spacing:0.14em; color:${d.color}; text-transform:uppercase; white-space:nowrap;">${d.label} · Batterie ${batName}</span>
            </div>
            <div style="font-size:10.6px; color:#cbd5e1; font-style:italic; margin-top:4px;">Thème de la journée : <strong style="color:#f8fafc;">${themeLine}</strong></div>
          </div>

          <div class="v233-quad-grid">
            <!-- 1. BATTERIE À L'HONNEUR (PLEINE HAUTEUR + LIBELLÉ & ZOOM À CÔTÉ) -->
            <div class="v234-cockpit-cavity v37-side-cavity" style="border-right-color:${d.color}44; border-bottom-color:${d.color}44;">
              <div style="width:110px; --mep-u:2.95px; pointer-events:none; z-index:1; flex-shrink:0;">
                <mep-battery battery="${d.mepKey}" level="${lvl}"></mep-battery>
              </div>
              <div class="v37-side-meta">
                <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:${d.color}; font-weight:800; text-transform:uppercase; letter-spacing:0.12em;">Batterie à l’honneur</div>
                <div style="font-size:12.5px; color:#f8fafc; font-weight:700; line-height:1.2;">${batName}</div>
                <button type="button" class="v234-zoom-pill v234-zoom-pill--green" onclick="v229OpenBatteryZoomModal('${d.key}', 'food')">🔍 Zoom</button>
              </div>
            </div>

            <!-- 2. THÈME DE LA JOURNÉE (BATTERIE DU JOUR) -->
            <div class="v234-cockpit-cavity" style="border-right-color:${d.color}44; border-bottom-color:${d.color}44; gap:8px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:${d.color}; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">Thème du jour · ${batName}</div>
              <div style="font-size:12.2px; font-weight:700; color:#f8fafc; line-height:1.38; z-index:1;">${themeLine}</div>
              <div style="font-size:9.6px; color:#cbd5e1; line-height:1.4; z-index:1;">
                ${lvl === 2 ? d.loss : d.lvl5Desc}
              </div>
            </div>

            <!-- 3. MODÈLE DE PERFORMANCE DANS LA NATURE -->
            <div class="v234-cockpit-cavity" style="border-right-color:rgba(52,211,153,0.44); border-bottom-color:rgba(52,211,153,0.44); gap:8px;">
              <div style="font-family:'JetBrains Mono',monospace; font-size:8.4px; color:#6ee7b7; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">Modèle dans la nature</div>
              <div style="font-size:13px; font-weight:700; color:#ffffff; line-height:1.32; z-index:1;">${d.nature}</div>
              <div style="font-size:10.4px; color:#cbd5e1; line-height:1.46; max-width:230px; z-index:1;">${d.natureDesc}</div>
            </div>

            <!-- 4. ASSIETTE NARRATIVE (MODÈLE DE PERFORMANCE DE L'ASSIETTE) -->
            <div class="v234-cockpit-cavity" style="border-right-color:rgba(244,213,141,0.46); border-bottom-color:rgba(244,213,141,0.46); gap:6px;">
              <div style="z-index:1; text-align:center;">
                <div style="font-family:'Inter',sans-serif; font-size:11px; color:#f4d58d; font-weight:400; text-transform:uppercase; letter-spacing:0.14em; line-height:1.2;">ASSIETTE NARRATIVE</div>
                <div style="font-family:'Inter',sans-serif; font-size:9.2px; color:#cbd5e1; font-weight:300; margin-top:2px; letter-spacing:0.02em;">Modèle de performance de l’assiette</div>
              </div>
              <div style="width:100%; z-index:1;">${plateVisual}</div>
              <div style="font-size:9.4px; color:#e2e8f0; line-height:1.38; z-index:1;">
                <span style="color:#6ee7b7;">Une assiette qui charge les batteries</span> — ${d.sig}
              </div>
              <button type="button" onclick="v40OpenPlateModelModal('${d.key}')" style="z-index:1; margin-top:2px; background:none; border:none; padding:2px 4px; color:#f4d58d; font-family:'Inter',sans-serif; font-size:9.5px; font-weight:400; text-decoration:underline; text-underline-offset:3px; cursor:pointer; line-height:1.3;">
                Découvrir le modèle de performance de cette assiette
              </button>
            </div>
          </div>
        </div>`;
    }).join("");

    return `
      <div style="display:flex; flex-direction:column; gap:18px;">
        <!-- EN-TÊTE PILOT & FOOD™ (AXE VERTICAL : BATTERIES & THÈMES DE CHAQUE JOUR) -->
        <div class="v232-deep-cavity v232-deep-cavity--emerald" style="padding:14px 18px; text-align:center;">
          <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#6ee7b7; font-weight:800; text-transform:uppercase; letter-spacing:0.18em;">Pilot &amp; Food™ · Axe Vertical (Énergie MEP) · 6 Batteries &amp; Assiettes narratives</div>
          <div style="font-size:11.5px; color:#cbd5e1; margin-top:4px;">Chaque jour correspond à une <strong style="color:#6ee7b7;">batterie</strong> et à son <strong style="color:#fde68a;">assiette narrative qui charge les batteries</strong> : <strong style="color:#6ee7b7;">Batterie à l’honneur</strong> · <strong style="color:#ffffff;">Thème du jour</strong> · <strong style="color:#6ee7b7;">Modèle Nature</strong> · <strong style="color:#fde68a;">Assiette Narrative</strong>.</div>
        </div>

        <!-- 6 PANNEAUX JOUR (LUNDI → WEEK-END) FORMAT 4 CAVITÉS -->
        ${dayPanels}
      </div>
    `;
  }

  window.v226RenderStudioPanelHtml = function () {
    const rawTab = window.v226StudioTab || "coffee";
    const tab = (rawTab === "food" || rawTab === "env") ? rawTab : "coffee";

    const envHtml = `
      <div class="v232-deep-cavity" style="padding:18px 20px; border-color:rgba(125,211,252,0.42); display:flex; flex-direction:column; gap:16px;">
        <div style="text-align:center;">
          <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#f4d58d; letter-spacing:0.2em; font-weight:800; text-transform:uppercase;">STAFF &amp; EXPERTS · À LA DEMANDE</div>
          <h3 style="font-family:'Cinzel',Georgia,serif; font-size:21px; color:#ffffff; letter-spacing:0.06em; margin-top:5px;">RADAR D’INTÉRÊT · PRÉPAREZ VOS RENCONTRES AU COCKPIT LOUNGE</h3>
          <p style="font-size:12px; color:#cbd5e1; max-width:740px; margin:6px auto 0; line-height:1.55;">
            Le <strong style="color:#6ee7b7;">Staff</strong> et les <strong style="color:#f4d58d;">Experts</strong> vous donnent <strong style="color:#ffffff;">des ailes</strong> pour vous élever en <strong style="color:#fde68a;">Zone A</strong> — et prendre des <strong style="color:#7dd3fc;">décisions à faibles pertes</strong>. Chaque partenaire peut intervenir dans le Cockpit Lounge pour montrer comment il fait passer Tom d’une position de départ à une position supérieure.
          </p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px; align-items:center; width:100%; max-width:740px; margin:6px auto 4px; background:transparent;">
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; text-align:center; background:transparent; padding:6px;">
            <div style="height:56px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="6" width="14" height="12" rx="2.5"></rect>
                <path d="M16 10l6-3.5v11L16 14"></path>
              </svg>
              <span style="display:inline-flex; align-items:center; gap:5px; padding:2px 8px; border-radius:999px; background:rgba(220,38,38,0.22); border:1px solid rgba(248,113,113,0.75); font-family:'JetBrains Mono',monospace; font-size:8.2px; font-weight:800; color:#fca5a5; letter-spacing:0.1em;">
                <span style="width:6px; height:6px; border-radius:50%; background:#ef4444; box-shadow:0 0 8px #ef4444;"></span>
                LIVE
              </span>
            </div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:11.5px; font-weight:700; color:#f8fafc; letter-spacing:0.06em;">EN LIGNE / LIVE</div>
            <div style="font-size:9.2px; color:#bae6fd;">Visio qualifiée · 30 min</div>
          </div>

          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; text-align:center; background:transparent; padding:6px;">
            <img src="images/p5_double_staff.webp" alt="Staff &amp; Experts — Élever la Classe MEP et CPP" style="height:66px; width:auto; max-width:100%; object-fit:contain; filter:drop-shadow(0 4px 14px rgba(244,213,141,0.22));" />
            <div style="font-family:'Cinzel',Georgia,serif; font-size:11px; font-weight:700; color:#f4d58d; letter-spacing:0.06em;">STAFF &amp; EXPERTS</div>
            <div style="font-size:9.2px; color:#cbd5e1;">Élever MEP &amp; CPP · Zone A</div>
          </div>

          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; text-align:center; background:transparent; padding:6px;">
            <div style="height:56px; display:flex; align-items:center; justify-content:center;">
              <svg width="108" height="54" viewBox="0 0 96 52" fill="none" stroke="#f4d58d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <!-- Table -->
                <line x1="18" y1="30" x2="78" y2="30" stroke="#f4d58d" stroke-width="1.9"></line>
                <line x1="25" y1="30" x2="25" y2="44"></line>
                <line x1="71" y1="30" x2="71" y2="44"></line>
                <!-- Verres posés sur la table -->
                <path d="M35 30v-5M33 25h4M33 30h4" stroke="#fde68a" stroke-width="1.3"></path>
                <path d="M49 30v-5M47 25h4M47 30h4" stroke="#fde68a" stroke-width="1.3"></path>
                <path d="M62 30v-5M60 25h4M60 30h4" stroke="#fde68a" stroke-width="1.3"></path>
                <!-- Petits téléphones posés sur la table -->
                <rect x="40" y="27.2" width="4.5" height="2.6" rx="0.5" stroke="#bae6fd" stroke-width="1.1"></rect>
                <rect x="54" y="27.2" width="4.5" height="2.6" rx="0.5" stroke="#bae6fd" stroke-width="1.1"></rect>
                <!-- Personne assise à gauche -->
                <circle cx="15" cy="18" r="3.4"></circle>
                <path d="M9 32v-6a4 4 0 0 1 4-4h2l3.5 8"></path>
                <line x1="7.5" y1="26" x2="7.5" y2="44"></line>
                <!-- Personne assise au centre-gauche -->
                <circle cx="34" cy="14" r="3.4"></circle>
                <path d="M28 30v-5.5a4.5 4.5 0 0 1 4.5-4.5h3a4.5 4.5 0 0 1 4.5 4.5V30"></path>
                <!-- Personne assise au centre -->
                <circle cx="48" cy="13" r="3.4"></circle>
                <path d="M42 30v-6a4.5 4.5 0 0 1 4.5-4.5h3a4.5 4.5 0 0 1 4.5 4.5V30"></path>
                <!-- Personne assise au centre-droit -->
                <circle cx="62" cy="14" r="3.4"></circle>
                <path d="M56 30v-5.5a4.5 4.5 0 0 1 4.5-4.5h3a4.5 4.5 0 0 1 4.5 4.5V30"></path>
                <!-- Personne assise à droite -->
                <circle cx="81" cy="18" r="3.4"></circle>
                <path d="M87 32v-6a4 4 0 0 0-4-4h-2l-3.5 8"></path>
                <line x1="88.5" y1="26" x2="88.5" y2="44"></line>
              </svg>
            </div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:11.5px; font-weight:700; color:#f4d58d; letter-spacing:0.06em;">PRÉSENTIEL</div>
            <div style="font-size:9.2px; color:#cbd5e1;">Hôtel partenaire 4–5★</div>
          </div>
        </div>
        </div>


        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:14px;">
          <div class="v230-emerald-cavity" style="padding:16px 18px; display:flex; flex-direction:column; gap:8px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#6ee7b7; letter-spacing:0.16em; font-weight:800; text-transform:uppercase;">Aile gauche · Axe vertical (Énergie)</div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:17px; color:#ffffff; font-weight:700;">LE STAFF · CLASSE MEP</div>
            <p style="font-size:11.5px; color:#d1fae5; line-height:1.5; margin:0;">
              Soutient vos <strong>6 Batteries MEP</strong> (Sens, Vision, Sérénité, Lucidité, Relation, Vitalité) pour rester en altitude haute avant chaque décision-match.
            </p>
            <div style="font-size:10px; color:#a7f3d0; padding-top:8px; border-top:1px solid rgba(52,211,153,0.25);">
              Préparation mentale · Sommeil &amp; récupération · Nutrition cognitive · Mouvement &amp; posture · Pairs décideurs
            </div>
          </div>

          <div class="v230-gold-cavity" style="padding:16px 18px; display:flex; flex-direction:column; gap:8px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#f4d58d; letter-spacing:0.16em; font-weight:800; text-transform:uppercase;">Aile droite · Axe horizontal (Compétence)</div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:17px; color:#ffffff; font-weight:700;">LES EXPERTS · CLASSE CPP</div>
            <p style="font-size:11.5px; color:#fef3c7; line-height:1.5; margin:0;">
              Interviennent sur les <strong>angles morts techniques, énergétiques, juridiques et financiers</strong> pour élever votre Classe CPP et démasquer les pertes industrialisées.
            </p>
            <div style="font-size:10px; color:#fde68a; padding-top:8px; border-top:1px solid rgba(244,213,141,0.25);">
              Brique · Énergie · PEB · Finance &amp; Juridique · Coordination à 360°
            </div>
          </div>
        </div>

        <div style="padding:13px 16px; border-radius:11px; background:rgba(2,8,22,0.88); border:1px solid rgba(244,213,141,0.42); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div style="flex:1; min-width:240px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#f4d58d; letter-spacing:0.14em; font-weight:800; text-transform:uppercase;">Espace Partenaires &amp; Interventions dans la série</div>
            <div style="font-size:11px; color:#e2e8f0; margin-top:4px; line-height:1.45;">
              Montrez concrètement <strong>sur quel axe vous intervenez</strong>, à partir de <strong>quelle position</strong> vous prenez Tom et vers <strong>quelle position</strong> vous l’amenez.
            </div>
          </div>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:8px 16px; font-size:9.5px; font-weight:700;" onclick="if(typeof v118OpenPanel==='function'){v118OpenPanel('engagement');}">
            Voir les 5 Salles (Panneau 8) →
          </button>
        </div>
      </div>`;

    
    const v24RadarItems = [
      {
        id: "brique", num: "01", salle: "Salle 1 · Experts de la Brique", code: "BRQ",
        expert: "Expert Bâtiment &amp; Architecte",
        title: "Valoriser l’enveloppe &amp; supprimer les ponts thermiques",
        bring: "Audit rapide des travaux prioritaires et chiffrage des gains sur la valeur vénale.",
        status: "vote", baseVotes: 6, threshold: 10, slot: "À programmer (vote ouvert)", color: "#fdba74"
      },
      {
        id: "energie_tech", num: "02A", salle: "Salle 2A · Énergie – Technique", code: "TEC",
        expert: "Ingénieur CVC &amp; Installateur",
        title: "Dimensionner la PAC, la ventilation &amp; le solaire sans erreur",
        bring: "Vérification des rendements, loi d’eau, régulation et évitement du surdimensionnement.",
        status: "reached", baseVotes: 11, threshold: 10, slot: "Expert en cours de confirmation", color: "#7dd3fc"
      },
      {
        id: "energie_fac", num: "02B", salle: "Salle 2B · Énergie – Facture", code: "FAC",
        expert: "Auditeur Énergie &amp; Courtier",
        title: "Réajuster la puissance (kVA) &amp; optimiser les contrats kWh",
        bring: "Détection des dérives tarifaires, pénalités de pointe, indexation et sous-comptage.",
        status: "vote", baseVotes: 4, threshold: 10, slot: "À programmer (vote ouvert)", color: "#38bdf8"
      },
      {
        id: "peb", num: "03", salle: "Salle 3 · Experts de la PEB", code: "PEB",
        expert: "Certificateur PEB &amp; Chasseur de Primes",
        title: "Sécuriser le saut de classe PEB &amp; les primes régionales",
        bring: "Check-list des preuves documentaires avant contrôle et plan de financement des aides.",
        status: "live", baseVotes: 14, threshold: 10, slot: "Live fixé · Jeudi 10h30 (30 min)", color: "#bef264"
      },
      {
        id: "lead", num: "04", salle: "Salle 4 · Experts Lead", code: "LEAD",
        expert: "Juriste, Banquier &amp; Gestionnaire Patrimoine",
        title: "Financer, négocier &amp; structurer votre projet sans angle mort",
        bring: "Dossier bancable avant/après travaux, contrats sécurisés et coordination des acteurs.",
        status: "vote", baseVotes: 5, threshold: 10, slot: "À programmer (vote ouvert)", color: "#c4b5fd"
      },
      {
        id: "staff", num: "05", salle: "Salle 5 · Staff des Décideurs", code: "DEC",
        expert: "Préparateur Mental &amp; Stratège Décision",
        title: "Rester en Zone A (MEP × CPP) avant toute signature",
        bring: "Relecture GO / NO-GO à froid et alignement de vos rituels Pilot &amp; Coffee / Food.",
        status: "reached", baseVotes: 10, threshold: 10, slot: "Expert en cours de confirmation", color: "#f4d58d"
      }
    ];

    window.v24RadarVotes = window.v24RadarVotes || (function () {
      try {
        return JSON.parse(localStorage.getItem("teha_v24_radar_votes") || "{}");
      } catch (e) {
        return {};
      }
    })();

    window.v24ToggleRadarInterest = function (topicId) {
      window.v24RadarVotes[topicId] = !window.v24RadarVotes[topicId];
      try {
        localStorage.setItem("teha_v24_radar_votes", JSON.stringify(window.v24RadarVotes));
      } catch (e) {}
      const oled = document.getElementById("oledScreen");
      if (oled && typeof window.v226RenderStudioPanelHtml === "function") {
        oled.innerHTML = window.v226RenderStudioPanelHtml();
      }
    };

    const v24StatusMeta = {
      vote:    { label: "À programmer · Signal d’intérêt", cls: "is-vote",    dot: "#fbbf24" },
      reached: { label: "Seuil atteint · Expert en cours", cls: "is-reached", dot: "#34d399" },
      live:    { label: "Live programmé · Date fixée",   cls: "is-live",    dot: "#ef4444" }
    };

    window.v36OpenTicketUnavailableModal = function (dayLabel, radarTitle, salleName) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) {
        alert("Le ticket expert pour " + radarTitle + " (" + dayLabel + ") n’est pas encore disponible.");
        return;
      }
      content.className = "modal-card";
      content.style.maxWidth = "480px";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#fbbf24; letter-spacing:0.16em; text-transform:uppercase; font-weight:800;">${dayLabel} · ${radarTitle}</div>
            <h3 style="font-family:'Cinzel',Georgia,serif; font-size:17px; color:#ffffff; margin-top:4px; font-weight:600;">Ticket expert non disponible</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <p style="font-size:12px; color:#cbd5e1; line-height:1.55; margin:4px 0 8px;">
          Le ticket expert pour <strong style="color:#f4d58d;">${salleName}</strong> n’est pas encore disponible pour ce créneau.<br/>
          Remontez sur le <strong style="color:#7dd3fc;">Radar d’Intérêt</strong> ci-dessus pour signaler votre intérêt (Vert, Orange ou Rouge) et être prévenu dès l’ouverture du ticket.
        </p>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Compris</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    const v24ScheduleRows = [
      {
        day: "Lundi", radar: "Radar Brique", salle: "Salle 1 · Experts de la Brique",
        subject: "Enveloppe, ponts thermiques, structure & valeur vénale",
        expert: "Expert Bâtiment &amp; Architecte", color: "#fdba74", ticketAvailable: false
      },
      {
        day: "Mardi", radar: "Radar Technique", salle: "Salle 2A · Énergie – Technique",
        subject: "PAC, ventilation, solaire &amp; régulation sans surdimensionnement",
        expert: "Ingénieur CVC &amp; Installateur", color: "#7dd3fc", ticketAvailable: false
      },
      {
        day: "Mercredi", radar: "Radar Facture", salle: "Salle 2B · Énergie – Facture",
        subject: "Puissance (kVA), tarifs kWh, indexation &amp; sous-comptage",
        expert: "Auditeur Énergie &amp; Courtier", color: "#d8b4fe", ticketAvailable: false
      },
      {
        day: "Jeudi", radar: "Radar PEB", salle: "Salle 3 · Experts de la PEB",
        subject: "Saut de classe PEB, preuves documentaires &amp; primes régionales",
        expert: "Certificateur PEB &amp; Chasseur de Primes", color: "#bef264", ticketAvailable: false
      },
      {
        day: "Vendredi", radar: "Radar Lead", salle: "Salle 4 · Experts Lead",
        subject: "Financement, négociation &amp; coordination sans angle mort",
        expert: "Juriste, Banquier &amp; Gestionnaire Patrimoine", color: "#c4b5fd", ticketAvailable: false
      },
      {
        day: "Week-end", radar: "Radar Staff", salle: "Salle 5 · Staff des Décideurs",
        subject: "Batteries MEP, arbitrage GO / NO-GO à froid &amp; synthèse",
        expert: "Préparateur Mental &amp; Stratège Décision", color: "#f4d58d", ticketAvailable: false
      }
    ];

    const v24RadarDayPanelsHtml = v24ScheduleRows.map(r => `
      <div class="v233-day-panel" style="border-color:${r.color}55;">
        <div style="text-align:center;">
          <div class="v233-day-header-line">
            <span style="font-family:'Cinzel',Georgia,serif; font-size:17px; font-weight:700; letter-spacing:0.14em; color:${r.color}; text-transform:uppercase; white-space:nowrap;">${r.day} · ${r.radar}</span>
          </div>
          <div style="font-size:10.6px; color:#cbd5e1; font-style:italic; margin-top:4px;">${r.salle} — Signalez votre intérêt sur le radar ci-dessus</div>
        </div>

        <!-- 4 VRAIES CAVITÉS PROFONDES COCKPIT (STRUCTURE IDENTIQUE À PILOT & COFFEE™) -->
        <div class="v233-quad-grid">
          <!-- 1. FORMAT (RADAR BRIQUE, TECHNIQUE, etc.) -->
          <div class="v234-cockpit-cavity" style="border-right-color:${r.color}55; border-bottom-color:${r.color}55; gap:8px;">
            <div style="display:inline-flex; align-items:center; justify-content:center; width:104px; height:104px; border-radius:50%; background:rgba(2,8,22,0.92); border:2px solid ${r.color}; box-shadow:0 0 22px ${r.color}44; z-index:1;">
              <svg width="68" height="68" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <circle cx="24" cy="24" r="18" stroke="${r.color}" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.5"/>
                <circle cx="24" cy="24" r="11" stroke="${r.color}" stroke-width="1.8" opacity="0.8"/>
                <line x1="24" y1="24" x2="36" y2="12" stroke="${r.color}" stroke-width="2" stroke-linecap="round"/>
                <circle cx="24" cy="24" r="3" fill="${r.color}"/>
              </svg>
            </div>
            <div style="font-family:'JetBrains Mono',monospace; font-size:9.2px; font-weight:800; color:${r.color}; letter-spacing:0.1em; text-transform:uppercase; z-index:1;">${r.radar}</div>
            <div style="font-size:10px; color:#cbd5e1; line-height:1.3; z-index:1;">${r.salle}</div>
          </div>

          <!-- 2. SUJET PROPOSÉ (CAPSULE VIDÉO) -->
          <div class="v234-cockpit-cavity" style="border-right-color:rgba(125,211,252,0.45); border-bottom-color:rgba(125,211,252,0.45); gap:8px;">
            <div style="display:inline-flex; align-items:center; gap:9px; padding:8px 18px; border-radius:999px; background:rgba(0,0,0,0.86); border:1.5px solid ${r.color}; box-shadow:0 0 16px ${r.color}33; z-index:1;">
              <span style="color:${r.color}; font-size:15px;">▶</span>
              <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:800; color:${r.color}; text-transform:uppercase; letter-spacing:0.1em;">Capsule vidéo</span>
            </div>
            <div style="font-size:12px; color:#ffffff; font-weight:700; line-height:1.4; max-width:220px; z-index:1;">${r.subject}</div>
          </div>

          <!-- 3. INTERVENANT / EXPERT -->
          <div class="v234-cockpit-cavity" style="border-right-color:rgba(244,213,141,0.42); border-bottom-color:rgba(244,213,141,0.42); gap:8px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#fde68a; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">Intervenant / Expert</div>
            <div style="font-size:12.4px; color:#f8fafc; font-weight:600; line-height:1.45; max-width:210px; z-index:1;">${r.expert}</div>
          </div>

          <!-- 4. TICKET EXPERT (BOUTON ACTIF — SIGNALE S'IL N'EST PAS ENCORE DISPONIBLE) -->
          <div class="v234-cockpit-cavity" style="border-right-color:rgba(148,163,184,0.42); border-bottom-color:rgba(148,163,184,0.42); gap:9px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#cbd5e1; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; z-index:1;">Ticket expert</div>
            <div style="font-size:9.8px; color:#94a3b8; z-index:1;">${r.ticketAvailable ? 'Ouvert à la réservation' : 'En attente de disponibilité'}</div>
            <button type="button" class="cockpit-lux-btn ${r.ticketAvailable ? 'cockpit-lux-btn--gold' : ''}" style="z-index:1; padding:7px 12px; font-size:8.6px; font-weight:700; ${r.ticketAvailable ? '' : 'border-color:rgba(148,163,184,0.48); color:#cbd5e1;'}" onclick="${r.ticketAvailable ? `if(typeof v150OpenLoungeBookingModal==='function'){v150OpenLoungeBookingModal('online','${r.salle}');}` : `v36OpenTicketUnavailableModal('${r.day}', '${r.radar}', '${r.salle}')`}">
              ${r.ticketAvailable ? 'Ticket expert →' : 'Ticket expert (bientôt)'}
            </button>
          </div>
        </div>
      </div>`).join("");

    const v24RadarHtml = `
      <div style="display:flex; flex-direction:column; gap:18px;">
        <div class="v232-deep-cavity" style="padding:18px 20px; border-color:rgba(244,213,141,0.42); display:flex; flex-direction:column; gap:16px;">
          <div style="display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:12px; border-bottom:1px solid rgba(244,213,141,0.22); padding-bottom:12px;">
            <div>
              <div style="font-family:'JetBrains Mono',monospace; font-size:9px; color:#f4d58d; letter-spacing:0.18em; font-weight:800; text-transform:uppercase;">Semaine patrimoniale · Boucle fixe &amp; récurrente</div>
              <h4 style="font-family:'Cinzel',Georgia,serif; font-size:19.5px; color:#ffffff; margin-top:4px; font-weight:700; letter-spacing:0.05em;">RADAR D’INTÉRÊT INTERACTIF · 3E PROGRAMME DU STUDIO TEHA™</h4>
              <p style="font-size:11.2px; color:#cbd5e1; margin-top:4px; max-width:740px; line-height:1.48;">
                Consultez le <strong style="color:#f4d58d;">programme de la semaine</strong> ci-dessous, puis cliquez directement sur une balise lumineuse du radar (<strong>Vert</strong> : fort intérêt · <strong>Orange</strong> : urgence moyenne · <strong>Rouge</strong> : très urgent) pour signaler votre intérêt.
              </p>
            </div>
            <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.6px; border-color:rgba(125,211,252,0.52); color:#bae6fd; white-space:nowrap;" onclick="if(typeof v118OpenPanel==='function'){v118OpenPanel('engagement');}">
              Voir les 5 Salles (Panneau 8) →
            </button>
          </div>

          <div style="width:100%; border-radius:16px; overflow:hidden; background:#02050c; border:1px solid rgba(244,213,141,0.28);">
            <iframe src="radar_interet_teha.html" title="Radar d’Intérêt interactif TEHA" style="width:100%; height:625px; border:none; display:block; background:transparent;"></iframe>
          </div>
        </div>

        <div class="v230-section-divider">
          <span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase; color:#7dd3fc;">Programme hebdomadaire · Capsules vidéo Radar d’Intérêt</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:18px;">
          ${v24RadarDayPanelsHtml}
        </div>
      </div>`;

    const bodyHtml = tab === "env"
      ? (envHtml + v24RadarHtml)
      : (tab === "food" ? v226BuildFoodCardsHtml() : v226BuildCoffeeTableHtml());

    const footerRowHtml = `
        <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;">
          <div class="v232-deep-cavity" style="padding:13px 16px; border-color:rgba(56,189,248,0.34);">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#7dd3fc; font-weight:800; text-transform:uppercase; letter-spacing:0.08em;">Accès Public (Gratuit)</div>
            <div style="font-size:10.4px; color:#e2e8f0; margin-top:5px; line-height:1.45;">Suivez <strong>La Saison Patrimoniale</strong> (de janvier à novembre) avec <strong>Pilot &amp; Coffee™</strong> et <strong>Pilot &amp; Food™</strong> pour repérer les pertes invisibles.</div>
          </div>
          <div class="v232-deep-cavity v232-deep-cavity--emerald" style="padding:13px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#6ee7b7; font-weight:800; text-transform:uppercase; letter-spacing:0.08em;">Abonnés TEHA™</div>
            <div style="font-size:10.4px; color:#e2e8f0; margin-top:5px; line-height:1.45;">Calculateurs chiffrés (€/jour, €/an), <strong>6 Batteries MEP</strong>, menus détaillés &amp; <strong>Option IBN</strong>.</div>
          </div>
          <div class="v232-deep-cavity v232-deep-cavity--gold" style="padding:13px 16px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:8.6px; color:#fde68a; font-weight:800; text-transform:uppercase; letter-spacing:0.08em;">Partenaires B2B</div>
            <div style="font-size:10.4px; color:#e2e8f0; margin-top:5px; line-height:1.45;">Intervenez dans <strong>Environnement de réussite (Staff &amp; Experts)</strong> : montrez votre axe et le passage de position vers la Zone A.</div>
          </div>
        </div>`;

    return `
      <div class="v232-studio-shell">
        <!-- CAVITÉ 1 : GRAND TITRE DANS CAVITÉ ÉLECTRONIQUE VITRÉE BLEU QUADRILLÉ -->
        <div class="v232-glass-grid-cavity">
          <div style="display:flex; align-items:center; justify-content:center; gap:10px;">
            <span class="v234-screw"></span>
            <span style="font-family:'JetBrains Mono',monospace; font-size:9.8px; color:#7dd3fc; letter-spacing:0.28em; font-weight:800; text-transform:uppercase;">STUDIO TEHA™</span>
            <span class="v234-screw"></span>
          </div>
          <h2 style="font-family:'Cinzel',Georgia,serif; font-size:30px; font-weight:700; letter-spacing:0.08em; margin:8px 0 4px; background:linear-gradient(90deg, #fde68a 0%, #ffffff 50%, #7dd3fc 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">LA SAISON PATRIMONIALE</h2>
          <div style="font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:800; color:#f4d58d; letter-spacing:0.22em; text-transform:uppercase; margin-bottom:10px;">
            De janvier à novembre
          </div>
          <div style="font-size:13.5px; color:#f8fafc; font-weight:500; letter-spacing:0.03em; margin-bottom:6px;">
            Une saison pour transformer un bâtiment qui coûte en <strong style="color:#fde68a;">Bâtiment Trophée</strong>
          </div>
          <div style="font-size:12.5px; color:#dbeafe; letter-spacing:0.03em; line-height:1.6;">
            Suivez la <strong style="color:#fde68a;">Triple Conquête</strong> de Tom : des journées à faibles pertes <span style="color:#7dd3fc;">→</span> des décisions à faibles pertes <span style="color:#7dd3fc;">→</span> un bâtiment à faibles pertes<br/>
            <span style="color:#cbd5e1; font-weight:500;">3 programmes :</span> &nbsp;<strong style="color:#fde68a;">Pilot &amp; Coffee™</strong> &nbsp;·&nbsp; <strong style="color:#6ee7b7;">Pilot &amp; Food™</strong> &nbsp;·&nbsp; <strong style="color:#7dd3fc;">Radar d’Intérêt</strong>
          </div>
        </div>

        <!-- CAVITÉ 2 : 2 FORMATS QUOTIDIENS + ENVIRONNEMENT DE RÉUSSITE (STAFF & EXPERTS) -->
        <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px;">
          <div class="v232-deep-cavity v232-deep-cavity--gold">
            <button type="button" onclick="v226SetStudioTab('coffee')" class="v230-gold-cavity"
              style="width:100%; height:100%; padding:10px; cursor:pointer; text-align:center; display:flex; flex-direction:column; justify-content:space-between; gap:8px;
                     border:1px solid ${tab==='coffee'?'rgba(244,213,141,0.75)':'rgba(244,213,141,0.32)'}; box-shadow:${tab==='coffee'?'0 0 18px rgba(244,213,141,0.18)':'none'};">
              <div class="v235-title-inset-cavity">
                <div style="font-family:'JetBrains Mono',monospace; font-size:7.8px; color:#f4d58d; letter-spacing:0.10em; font-weight:800; text-transform:uppercase;">Compétence CPP : axe horizontal de vos décisions</div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:17.5px; font-weight:700; color:#ffffff; letter-spacing:0.06em; margin-top:3px;">PILOT &amp; COFFEE™</div>
                <div style="font-size:10.2px; color:#fde68a; font-weight:600; margin-top:3px;">Pilotez votre patrimoine le temps d’un café</div>
                <div style="font-size:9.3px; color:#e2e8f0; line-height:1.35; margin-top:4px;">Élevez votre Classe CPP, démasquez les pertes industrialisées</div>
              </div>
              <div style="position:relative; padding:10px 8px 9px; border-radius:10px; background:linear-gradient(180deg, #030916 0%, #01040a 100%); border:1px solid rgba(244,213,141,0.48); box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -6px 14px rgba(0,0,0,0.8); display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:6px; overflow:hidden;">
                <span aria-hidden="true" style="position:absolute; top:0; left:10%; right:10%; height:1.5px; background:linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.7) 28%, rgba(244,213,141,0.48) 50%, rgba(125,211,252,0.7) 72%, transparent 100%); pointer-events:none;"></span>

                <!-- GAUCHE : CAPSULE VIDÉO · LA SAISON PATRIMONIALE -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <span style="display:inline-flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; width:56px; height:40px; border-radius:9px; background:linear-gradient(180deg, rgba(244,213,141,0.16) 0%, rgba(120,83,16,0.22) 100%); border:1px solid rgba(244,213,141,0.68); box-shadow:0 0 12px rgba(244,213,141,0.18);">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#f4d58d" aria-hidden="true" style="margin-left:1px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
                      <span style="font-family:'JetBrains Mono',monospace; font-size:5.1px; font-weight:800; color:#fde68a; letter-spacing:0.04em; line-height:1; text-transform:uppercase;">CAPSULES</span>
                    </span>
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:5.7px; font-weight:700; color:#f4d58d; letter-spacing:0.05em; text-transform:uppercase; line-height:1.15;">LA SAISON PATRIMONIALE</div>
                </div>

                <!-- CENTRE : VISUEL SPÉCIFIQUE AU FORMAT -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; text-align:center;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <img src="images/teha_img_03.webp" alt="Pilot &amp; Coffee" style="max-height:52px; width:auto; max-width:90px; object-fit:contain; display:block; filter:drop-shadow(0 2px 8px rgba(244,213,141,0.26));" />
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#ffffff; letter-spacing:0.07em; text-transform:uppercase; white-space:nowrap;">CAFÉ NARRATIF</div>
                </div>

                <!-- DROITE : DESTINATION (COCKPIT IMMOBILIER / COCKPIT LOUNGE) -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <img src="images/cockpit_immobilier.webp" alt="COCKPIT IMMOBILIER" style="max-height:52px; max-width:52px; width:52px; height:52px; object-fit:contain; display:block; filter:drop-shadow(0 2px 8px rgba(212,175,55,0.32));" />
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#bae6fd; letter-spacing:0.06em; text-transform:uppercase; line-height:1.15;">COCKPIT IMMOBILIER</div>
                </div>
              </div>
            </button>
          </div>

          <div class="v232-deep-cavity v232-deep-cavity--emerald">
            <button type="button" onclick="v226SetStudioTab('food')" class="v230-emerald-cavity"
              style="width:100%; height:100%; padding:10px; cursor:pointer; text-align:center; display:flex; flex-direction:column; justify-content:space-between; gap:8px;
                     border:1px solid ${tab==='food'?'rgba(110,231,183,0.78)':'rgba(52,211,153,0.32)'}; box-shadow:${tab==='food'?'0 0 18px rgba(52,211,153,0.18)':'none'};">
              <div class="v235-title-inset-cavity">
                <div style="font-family:'JetBrains Mono',monospace; font-size:7.8px; color:#6ee7b7; letter-spacing:0.10em; font-weight:800; text-transform:uppercase;">Énergie MEP : axe vertical de vos décisions</div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:17.5px; font-weight:700; color:#ffffff; letter-spacing:0.06em; margin-top:3px;">PILOT &amp; FOOD™</div>
                <div style="font-size:10.2px; color:#6ee7b7; font-weight:600; margin-top:3px;">Pilotez votre patrimoine le temps d’un repas</div>
                <div style="font-size:9.3px; color:#e2e8f0; line-height:1.35; margin-top:4px;">Rechargez vos batteries et transformez vos pertes quotidiennes en valeur patrimoniale</div>
              </div>
              <div style="position:relative; padding:10px 8px 9px; border-radius:10px; background:linear-gradient(180deg, #030916 0%, #01040a 100%); border:1px solid rgba(52,211,153,0.48); box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -6px 14px rgba(0,0,0,0.8); display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:6px; overflow:hidden;">
                <span aria-hidden="true" style="position:absolute; top:0; left:10%; right:10%; height:1.5px; background:linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.7) 28%, rgba(52,211,153,0.48) 50%, rgba(125,211,252,0.7) 72%, transparent 100%); pointer-events:none;"></span>

                <!-- GAUCHE : CAPSULE VIDÉO · LA SAISON PATRIMONIALE -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <span style="display:inline-flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; width:56px; height:40px; border-radius:9px; background:linear-gradient(180deg, rgba(244,213,141,0.16) 0%, rgba(120,83,16,0.22) 100%); border:1px solid rgba(244,213,141,0.68); box-shadow:0 0 12px rgba(244,213,141,0.18);">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#f4d58d" aria-hidden="true" style="margin-left:1px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
                      <span style="font-family:'JetBrains Mono',monospace; font-size:5.1px; font-weight:800; color:#fde68a; letter-spacing:0.04em; line-height:1; text-transform:uppercase;">CAPSULES</span>
                    </span>
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:5.7px; font-weight:700; color:#f4d58d; letter-spacing:0.05em; text-transform:uppercase; line-height:1.15;">LA SAISON PATRIMONIALE</div>
                </div>

                <!-- CENTRE : VISUEL SPÉCIFIQUE AU FORMAT -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; text-align:center;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <img src="images/assiette_narrative.webp" alt="Pilot &amp; Food" style="max-height:54px; width:auto; max-width:96px; object-fit:contain; display:block; filter:drop-shadow(0 3px 8px rgba(244,213,141,0.28));" />
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#ffffff; letter-spacing:0.07em; text-transform:uppercase; white-space:nowrap;">ASSIETTE NARRATIVE</div>
                </div>

                <!-- DROITE : DESTINATION (COCKPIT IMMOBILIER / COCKPIT LOUNGE) -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <img src="images/cockpit_immobilier.webp" alt="COCKPIT IMMOBILIER" style="max-height:52px; max-width:52px; width:52px; height:52px; object-fit:contain; display:block; filter:drop-shadow(0 2px 8px rgba(212,175,55,0.32));" />
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#bae6fd; letter-spacing:0.06em; text-transform:uppercase; line-height:1.15;">COCKPIT IMMOBILIER</div>
                </div>
              </div>
            </button>
          </div>

          <div class="v232-deep-cavity v233-deep-cavity--blue">
            <button type="button" onclick="v226SetStudioTab('env')" class="v233-blue-cavity"
              style="width:100%; height:100%; padding:10px; cursor:pointer; text-align:center; display:flex; flex-direction:column; justify-content:space-between; gap:8px;
                     border:1px solid ${tab==='env'?'rgba(125,211,252,0.85)':'rgba(56,189,248,0.34)'}; box-shadow:${tab==='env'?'0 0 18px rgba(56,189,248,0.22)':'none'};">
              <div class="v235-title-inset-cavity">
                <div style="font-family:'JetBrains Mono',monospace; font-size:7.8px; color:#f4d58d; letter-spacing:0.14em; font-weight:800; text-transform:uppercase;">Staff &amp; Experts · À la demande</div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:17.5px; font-weight:700; color:#ffffff; letter-spacing:0.06em; margin-top:3px;">RADAR D’INTÉRÊT</div>
                <div style="font-size:10.2px; color:#bae6fd; font-weight:600; margin-top:3px;">Préparez vos rencontres qualifiées au Cockpit Lounge</div>
                <div style="font-size:9.3px; color:#e2e8f0; line-height:1.35; margin-top:4px;">Signalez votre intérêt sur les sujets proposés pour déclencher les rencontres au Cockpit Lounge.</div>
              </div>
              <div style="position:relative; padding:10px 8px 9px; border-radius:10px; background:linear-gradient(180deg, #030916 0%, #01040a 100%); border:1px solid rgba(125,211,252,0.52); box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -6px 14px rgba(0,0,0,0.8); display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:6px; overflow:hidden;">
                <span aria-hidden="true" style="position:absolute; top:0; left:10%; right:10%; height:1.5px; background:linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.7) 28%, rgba(125,211,252,0.52) 50%, rgba(125,211,252,0.7) 72%, transparent 100%); pointer-events:none;"></span>

                <!-- GAUCHE : CAPSULE VIDÉO · LA SAISON PATRIMONIALE -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <span style="display:inline-flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; width:56px; height:40px; border-radius:9px; background:linear-gradient(180deg, rgba(244,213,141,0.16) 0%, rgba(120,83,16,0.22) 100%); border:1px solid rgba(244,213,141,0.68); box-shadow:0 0 12px rgba(244,213,141,0.18);">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#f4d58d" aria-hidden="true" style="margin-left:1px;"><path d="M8 5.2v13.6l11.5-6.8L8 5.2z"/></svg>
                      <span style="font-family:'JetBrains Mono',monospace; font-size:5.1px; font-weight:800; color:#fde68a; letter-spacing:0.04em; line-height:1; text-transform:uppercase;">CAPSULES</span>
                    </span>
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:5.7px; font-weight:700; color:#f4d58d; letter-spacing:0.05em; text-transform:uppercase; line-height:1.15;">LA SAISON PATRIMONIALE</div>
                </div>

                <!-- CENTRE : VISUEL SPÉCIFIQUE AU FORMAT -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; text-align:center;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Signal d’intérêt" style="display:block; filter:drop-shadow(0 0 10px rgba(56,189,248,0.45));">
                      <circle cx="24" cy="24" r="20" stroke="rgba(125,211,252,0.32)" stroke-width="1.2" stroke-dasharray="3 3"/>
                      <circle cx="24" cy="24" r="14" stroke="rgba(125,211,252,0.62)" stroke-width="1.4"/>
                      <circle cx="24" cy="24" r="8" stroke="rgba(244,213,141,0.75)" stroke-width="1.4"/>
                      <line x1="24" y1="24" x2="36" y2="12" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round"/>
                      <circle cx="24" cy="24" r="3.4" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.9"/>
                      <circle cx="33" cy="15" r="2.2" fill="#fbbf24"/>
                    </svg>
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#ffffff; letter-spacing:0.07em; text-transform:uppercase; white-space:nowrap;">SIGNAL D’INTÉRÊT</div>
                </div>

                <!-- DROITE : DESTINATION (COCKPIT IMMOBILIER / COCKPIT LOUNGE) -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; min-width:0;">
                  <div style="height:56px; display:flex; align-items:center; justify-content:center;">
                    <img src="images/cockpit_immobilier.webp" alt="COCKPIT LOUNGE" style="max-height:52px; max-width:52px; width:52px; height:52px; object-fit:contain; display:block; filter:drop-shadow(0 2px 8px rgba(212,175,55,0.32));" />
                  </div>
                  <div style="font-family:'JetBrains Mono',monospace; font-size:6.1px; font-weight:700; color:#bae6fd; letter-spacing:0.06em; text-transform:uppercase; line-height:1.15;">RADAR D’INTÉRÊT</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- CONTENU MODULAIRE -->
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${bodyHtml}
        </div>

        ${footerRowHtml}
      </div>`;
  };

function v68BuildHubHtml() {
    const levels = getLevels();
    const avg = (V24_BATTERIES.reduce((s, b) => s + (Math.max(1, Math.min(6, Number(levels[b.key]) || 4))), 0) / 6);
    const avgPct = Math.round((avg / 6) * 100);

    return `
      <style>
        .v69-hub-wrap {
          display:flex; flex-direction:column; gap:16px; padding:6px 2px 4px;
        }
        .v69-hub-grid {
          display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px;
        }
        @media (max-width: 900px) {
          .v69-hub-grid { grid-template-columns:1fr; }
        }
        .v69-card {
          position:relative; display:grid; grid-template-columns:168px minmax(0, 1fr); gap:16px;
          align-items:stretch; padding:14px 16px; border-radius:14px;
          background:linear-gradient(180deg, rgba(16,24,38,0.92) 0%, rgba(7,12,22,0.96) 55%, rgba(4,7,14,0.99) 100%);
          border:1px solid rgba(148,163,184,0.30);
          box-shadow:
            inset 0 1px 0 rgba(255,255,255,0.12),
            inset 0 -1px 0 rgba(244,213,141,0.10),
            0 12px 28px rgba(0,0,0,0.72);
          transition:transform 0.18s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          cursor:pointer; overflow:hidden;
        }
        .v69-card::before {
          content:""; position:absolute; top:0; left:18%; right:18%; height:1.2px;
          background:linear-gradient(90deg, transparent, rgba(244,213,141,0.55), rgba(255,249,219,0.85), rgba(244,213,141,0.55), transparent);
          pointer-events:none;
        }
        .v69-card:hover {
          transform:translateY(-2px);
          border-color:rgba(244,213,141,0.68);
          box-shadow:
            inset 0 1px 0 rgba(255,248,220,0.22),
            0 0 24px rgba(56,189,248,0.14),
            0 14px 32px rgba(0,0,0,0.82);
        }
        @media (max-width: 520px) {
          .v69-card { grid-template-columns:1fr; }
          .v69-icon-cavity { width:100%; height:150px; }
        }
        /* CAVITÉ DIGITALE QUADRILLAGE BLEU + ÉCLAIRAGE LED INDIRECT FIN TOUT AUTOUR */
        .v69-icon-cavity {
          position:relative; width:168px; min-height:158px; border-radius:11px;
          display:flex; align-items:center; justify-content:center; padding:12px;
          background-color:#040d1d;
          background-image:
            radial-gradient(85% 75% at 50% 48%, rgba(56,189,248,0.20) 0%, rgba(14,70,115,0.10) 52%, rgba(2,6,15,0.96) 100%),
            linear-gradient(rgba(100,175,235,0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,175,235,0.12) 1px, transparent 1px),
            linear-gradient(rgba(56,189,248,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56,189,248,0.05) 1px, transparent 1px);
          background-size:100% 100%, 24px 24px, 24px 24px, 6px 6px, 6px 6px;
          border:1px solid rgba(125,211,252,0.52);
          box-shadow:
            inset 0 0 0 1px rgba(2,10,24,0.95),
            inset 0 0 16px rgba(56,189,248,0.28),
            inset 0 8px 18px rgba(0,0,0,0.88),
            0 0 10px rgba(56,189,248,0.18);
          overflow:hidden;
          flex-shrink:0;
        }
        .v69-icon-cavity::before {
          content:""; position:absolute; top:0; left:12%; right:12%; height:1.2px;
          background:linear-gradient(90deg, transparent, rgba(186,230,253,0.9), #ffffff, rgba(186,230,253,0.9), transparent);
          box-shadow:0 1px 9px rgba(125,211,252,0.85);
          pointer-events:none; z-index:2;
        }
        .v69-icon-cavity::after {
          content:""; position:absolute; bottom:0; left:16%; right:16%; height:1px;
          background:linear-gradient(90deg, transparent, rgba(125,211,252,0.65), transparent);
          box-shadow:0 -1px 8px rgba(56,189,248,0.55);
          pointer-events:none; z-index:2;
        }
        .v69-logo-img {
          position:relative; z-index:1; max-width:100%; max-height:134px; width:auto; height:auto;
          object-fit:contain;
          filter:drop-shadow(0 6px 14px rgba(0,0,0,0.82));
          transition:transform 0.2s ease;
        }
        .v69-card:hover .v69-logo-img { transform:scale(1.04); }
        .v69-right {
          display:flex; flex-direction:column; justify-content:space-between; gap:10px; min-width:0;
        }
        .v69-card-top {
          display:flex; justify-content:space-between; align-items:center; gap:8px;
          padding:3px 6px 3px 3px; margin-bottom:8px; border-radius:7px;
          background:linear-gradient(180deg, #02050a 0%, #070d18 100%);
          border:1px solid rgba(148,163,184,0.22);
          box-shadow:
            inset 0 2px 6px rgba(0,0,0,0.95),
            inset 0 -1px 0 rgba(255,255,255,0.06),
            0 1px 0 rgba(255,255,255,0.08);
        }
        .v69-num-badge {
          display:inline-flex; align-items:center; justify-content:center;
          min-width:48px; height:24px; padding:0 14px 0 11px;
          font-family:'JetBrains Mono',monospace; font-size:11.5px; font-weight:800; color:#1a1102;
          background:linear-gradient(135deg, #fff5cc 0%, #f4d58d 48%, #c99a32 100%);
          clip-path:polygon(0 0, 100% 0, 82% 100%, 0 100%);
          border-radius:4px 0 0 4px;
          box-shadow:0 2px 10px rgba(244,213,141,0.38);
        }
        .v69-info-btn {
          width:20px; height:20px; border-radius:50%;
          border:1px solid rgba(203,213,225,0.62); background:rgba(15,23,42,0.85);
          color:#e2e8f0; font-family:Georgia,serif; font-style:italic; font-size:11.5px;
          display:inline-flex; align-items:center; justify-content:center; cursor:pointer;
          transition:all 0.15s ease;
        }
        .v69-info-btn:hover { border-color:#f4d58d; color:#f4d58d; background:rgba(244,213,141,0.12); }
        .v69-title {
          font-family:'Cinzel',Georgia,serif; font-size:18px; font-weight:700;
          letter-spacing:0.05em; line-height:1.18;
          background:linear-gradient(125deg, #c99a32 0%, #f7df94 35%, #fff8db 55%, #dfb448 80%, #b38424 100%);
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
        }
        .v69-sub {
          font-size:12.5px; color:#93c5fd; font-weight:500; margin-top:3px;
        }
        .v69-desc {
          font-size:11.5px; color:#e2e8f0; line-height:1.48; margin-top:7px; display:flex; flex-direction:column; gap:2px;
        }
        .v69-foot {
          display:flex; justify-content:space-between; align-items:center; gap:10px;
          padding-top:9px; border-top:1px solid rgba(255,255,255,0.08); flex-wrap:wrap;
        }
        .v69-pill {
          display:inline-flex; align-items:center;
          font-family:'JetBrains Mono',monospace; font-size:9.2px; font-weight:700;
          letter-spacing:0.05em; text-transform:uppercase;
          padding:5px 10px; border-radius:5px;
          border:1px solid rgba(52,211,153,0.45);
          background:rgba(6,78,59,0.42); color:#a7f3d0;
        }
        .v69-pill.is-gold {
          border-color:rgba(244,213,141,0.48);
          background:rgba(120,83,16,0.34); color:#fde68a;
        }
        .v69-open-btn {
          display:inline-flex; align-items:center; gap:5px;
          padding:6px 15px; border-radius:7px;
          font-family:'Inter',sans-serif; font-size:11.5px; font-weight:700; color:#1a1102;
          background:linear-gradient(180deg, #fff3c4 0%, #ecc66a 45%, #c5952d 100%);
          border:1px solid rgba(255,248,220,0.8);
          box-shadow:0 4px 12px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.75);
          white-space:nowrap;
        }
        
        
        .v188-apple-badge {
          display:inline-flex; align-items:center; justify-content:center; gap:5px;
          padding:3px 8px; border-radius:6px;
          font-family:'JetBrains Mono',monospace; font-size:7.6px; font-weight:800;
          letter-spacing:0.06em; text-transform:uppercase; white-space:nowrap;
          background:rgba(132,204,22,0.18); color:#bef264;
          border:1px solid rgba(163,230,53,0.78);
          box-shadow:0 0 10px rgba(132,204,22,0.22);
        }
        .v188-comp-gng {
          position:absolute; transform:translateX(-50%);
          display:inline-flex; align-items:center; justify-content:center;
          padding:1px 6px; border-radius:4px;
          font-family:'JetBrains Mono',monospace; font-size:clamp(5px, 0.52vw, 7.6px); font-weight:800;
          letter-spacing:0.08em; text-transform:uppercase; white-space:nowrap;
          pointer-events:none; z-index:4;
          box-shadow:0 2px 6px rgba(0,0,0,0.75);
        }
        .v188-comp-gng--nogo { background:#dc2626; color:#fee2e2; border:1px solid rgba(254,202,202,0.85); }
        .v188-comp-gng--go { background:#059669; color:#ecfdf5; border:1px solid rgba(167,243,208,0.85); }

        .v187-chk-gng {
          display:inline-flex; align-items:center; justify-content:center; gap:5px;
          padding:3px 9px; border-radius:6px;
          font-family:'JetBrains Mono',monospace; font-size:8.8px; font-weight:800;
          letter-spacing:0.08em; text-transform:uppercase; white-space:nowrap;
          background:rgba(5,150,105,0.22); color:#6ee7b7;
          border:1px solid rgba(52,211,153,0.75);
          box-shadow:0 0 10px rgba(16,185,129,0.22);
        }
        .v187-bat-gng-badge {
          display:inline-flex; align-items:center; justify-content:center; gap:4px;
          padding:3px 8px; border-radius:6px;
          font-family:'JetBrains Mono',monospace; font-size:8.2px; font-weight:800;
          letter-spacing:0.07em; text-transform:uppercase; white-space:nowrap;
        }
        .v187-bat-gng-badge--go { background:#059669; color:#ecfdf5; border:1px solid rgba(167,243,208,0.85); box-shadow:0 0 10px rgba(5,150,105,0.45); }
        .v187-bat-gng-badge--nogo { background:#dc2626; color:#fee2e2; border:1px solid rgba(254,202,202,0.85); box-shadow:0 0 10px rgba(220,38,38,0.45); }
        .v185-gng {
          display:inline-flex; align-items:center; justify-content:center; gap:4px;
          padding:3px 9px; border-radius:6px;
          font-family:'JetBrains Mono',monospace; font-size:8.6px; font-weight:800;
          letter-spacing:0.08em; text-transform:uppercase; white-space:nowrap;
          box-shadow:0 2px 8px rgba(0,0,0,0.45);
        }
        .v185-gng--nogo { background:#dc2626; color:#fee2e2; border:1px solid rgba(254,202,202,0.75); box-shadow:0 0 10px rgba(220,38,38,0.45); }
        .v185-gng--t { background:#059669; color:#ecfdf5; border:1px solid rgba(167,243,208,0.75); box-shadow:0 0 10px rgba(5,150,105,0.45); }
        .v185-gng--opt { background:linear-gradient(135deg,#e5be53 0%,#fff3c4 50%,#b88928 100%); color:#1a1102; border:1px solid #fffbeb; box-shadow:0 0 10px rgba(244,213,141,0.5); }
        .v185-gng--info { background:rgba(30,41,59,0.92); color:#bae6fd; border:1px solid rgba(125,211,252,0.45); }
        .v185-gng--bilan { background:rgba(120,83,16,0.34); color:#fde68a; border:1px solid rgba(244,213,141,0.55); }
        .v185-bat-gng-row { display:flex; align-items:center; justify-content:center; gap:5px; width:100%; margin-bottom:2px; }

        .v69-banner {
          padding:12px 18px; border-radius:8px; text-align:center;
          font-family:'Cinzel',Georgia,serif; font-size:13.5px; font-weight:700;
          letter-spacing:0.10em; color:#1a1102;
          background:linear-gradient(90deg, #a67c22 0%, #e4be5e 22%, #f9e49e 50%, #e4be5e 78%, #a67c22 100%);
          box-shadow:0 8px 22px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,252,235,0.75);
        }
      </style>

      <div class="v69-hub-wrap">
        <!-- ÉTAGE 1 · LE DIAGNOSTIC VISUEL (CARTOGRAPHIE DES PERTES & DÉCISIONS) -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; padding:6px 12px; border-radius:8px; background:rgba(56,189,248,0.08); border-left:3px solid #38bdf8;">
            <span style="font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.16em; text-transform:uppercase; color:#7dd3fc;">La position décisionnelle</span>
            <span style="font-size:10.5px; color:#cbd5e1;">Cartographie des pertes primaires — diagnostiquer la zone, l’axe vertical et l’axe horizontal</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;">
            <!-- 01 · QUADRANT -->
            <div class="v69-card" style="grid-template-columns:1fr; gap:10px;" onclick="v154SetBioTab('carto')">
              <div class="v69-icon-cavity v243-e1-cavity" style="padding:18px 10px 12px !important; align-items:flex-end !important; overflow:visible !important; justify-content:flex-start !important;">
                <div style="position:relative; height:98px; width:96px; margin-left:18px; flex-shrink:0;">
                  <img src="images/p5_quadrant_decision.webp" alt="Quadrant des Décisions 6×6 · Zone A · TEHA™" class="v69-logo-img" style="height:98px; width:100%; display:block; object-fit:contain;" />

                  <!-- Libellé axe VERTICAL centré juste au-dessus de la pointe haute, fin -->
                  <span style="position:absolute; left:47.6%; top:1.4%; transform:translate(-50%, calc(-100% - 4px)); font-family:'Inter','Segoe UI',sans-serif; font-size:7.6px; font-weight:200; letter-spacing:0.02em; color:#fde68a; line-height:1; white-space:nowrap; pointer-events:none;">Axe de l’énergie MEP du décideur</span>

                  <!-- Libellé axe HORIZONTAL à droite de la pointe droite, fin -->
                  <span style="position:absolute; left:98.4%; top:52.2%; transform:translate(10px, -50%); font-family:'Inter','Segoe UI',sans-serif; font-size:7.6px; font-weight:200; letter-spacing:0.02em; color:#fde68a; line-height:1; white-space:nowrap; pointer-events:none;">Axe des compétences de pilotage du décideur</span>
                </div>
              </div>
              <div class="v69-right">
                <div>
                  <div class="v69-card-top v243-e1-top">
                    <div class="v243-e1-top-left">
                      <span class="v69-num-badge">01</span>
                      <span class="v187-chk-gng">CHECKER LA ZONE DE DÉCISION · GO / NO-GO</span>
                    </div>
                    <button type="button" class="v69-info-btn" onclick="event.stopPropagation(); v68OpenP5Info('quadrant')" title="En savoir plus">i</button>
                  </div>
                  <div class="v69-title v245-e1-title">QUADRANT DES DÉCISIONS</div>
                  <div class="v69-sub v245-e1-sub">Cartographie des pertes et des gains · Objectif : <strong>Zone A</strong></div>
                </div>
                <div class="v69-foot">
                  <span class="v69-open-btn" style="margin-left:auto;">Ouvrir →</span>
                </div>
              </div>
            </div>

            <!-- 02 · ÉNERGIE -->
            <div class="v69-card" style="grid-template-columns:1fr; gap:10px;" onclick="v154SetBioTab('batteries_page')">
              <div class="v69-icon-cavity v243-e1-cavity" style="position:relative; gap:10px;">
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:space-between; height:106px; padding:2px 0; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; line-height:1; flex-shrink:0;">
                  <span style="color:#fde68a;">A</span>
                  <span style="color:#6ee7b7; font-size:12px;">↑</span>
                  <span style="width:1px; flex:1; background:linear-gradient(180deg, #fde68a 0%, #34d399 45%, #ef4444 100%); margin:2px 0;"></span>
                  <span style="color:#f87171;">F</span>
                </div>
                <div style="width:72px; max-width:72px; --mep-u:1.98px; pointer-events:none; flex-shrink:0;">
                  <mep-battery battery="generic" generic="true" level="6"></mep-battery>
                </div>
              </div>
              <div class="v69-right">
                <div>
                  <div class="v69-card-top v243-e1-top">
                    <div class="v243-e1-top-left">
                      <span class="v69-num-badge">02</span>
                      <span class="v187-chk-gng">CHECKER L’AXE VERTICAL · F → A</span>
                    </div>
                    <button type="button" class="v69-info-btn" onclick="event.stopPropagation(); v68OpenP5Info('energie')" title="En savoir plus">i</button>
                  </div>
                  <div class="v69-title v245-e1-title">ÉNERGIE MEP DU DÉCIDEUR</div>
                  <div class="v69-sub v245-e1-sub">Axe vertical (<strong>F → A</strong>) : <strong>Classe MEP</strong> · Énergie du décideur</div>
                </div>
                <div class="v69-foot">
                  <span class="v69-open-btn" style="margin-left:auto;">Ouvrir →</span>
                </div>
              </div>
            </div>

            <!-- 03 · COMPÉTENCE -->
            <div class="v69-card" style="grid-template-columns:1fr; gap:10px;" onclick="v154SetBioTab('competence')">
              <div class="v69-icon-cavity v243-e1-cavity" style="flex-direction:column; gap:5px; padding:18px 10px !important;">
                <img src="images/p5_classe_competence.webp" alt="Cadran Classe CPP F à A" class="v69-logo-img" style="height:92px; max-height:92px; width:auto; object-fit:contain;" />
                <div style="display:flex; align-items:center; justify-content:center; gap:6px; width:100%; max-width:140px; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; line-height:1;">
                  <span style="color:#f87171;">F</span>
                  <span style="flex:1; height:2px; border-radius:99px; background:linear-gradient(90deg, #ef4444 0%, #34d399 55%, #fde68a 100%);"></span>
                  <span style="color:#fde68a;">→ A</span>
                </div>
              </div>
              <div class="v69-right">
                <div>
                  <div class="v69-card-top v243-e1-top">
                    <div class="v243-e1-top-left">
                      <span class="v69-num-badge">03</span>
                      <span class="v187-chk-gng">CHECKER L’AXE HORIZONTAL · F → A</span>
                    </div>
                    <button type="button" class="v69-info-btn" onclick="event.stopPropagation(); v68OpenP5Info('competence')" title="En savoir plus">i</button>
                  </div>
                  <div class="v69-title v245-e1-title">COMPÉTENCE DE PILOTAGE PATRIMONIAL DU DÉCIDEUR</div>
                  <div class="v69-sub v245-e1-sub">Axe horizontal (<strong>F → A</strong>) : <strong>Classe CPP</strong> · Pilotage patrimonial</div>
                </div>
                <div class="v69-foot">
                  <span class="v69-open-btn" style="margin-left:auto;">Ouvrir →</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="v69-banner">
          ZONE A : DÉCISIONS À FAIBLES PERTES → BÂTIMENT À FAIBLES PERTES
        </div>
      </div>
    `;
  }

  window.renderBioPatrimonialFocus = function (screen) {
    if (!screen) return;
    const tab = window.v154BioTab || "triple";
    if (document.body) {
      document.body.classList.toggle("is-p5-subpage-focus", tab !== "triple");
    }

    let activeHtml = "";
    if (tab === "carto") {
      const quadHtml = (typeof buildQuadrantHTML === "function") ? buildQuadrantHTML("pilote", false) : "";
      activeHtml = `
        <div class="v24-section-wrap">
          <div class="v24-section-head" style="display:flex; justify-content:space-between; align-items:center; text-align:left; flex-wrap:wrap; gap:8px;">
            <div>
              <h2>01 · Quadrant des Décisions — CHECK-LIST GO / NO-GO</h2>
              <p>Avant de décider, vérifiez votre zone : <strong style="color:#fca5a5;">Survie = NO-GO</strong> · <strong style="color:#fca5a5;">Double crash = NO-GO</strong> · <strong style="color:#fca5a5;">Décrochage = NO-GO</strong> · <strong style="color:#6ee7b7;">Performance = GO</strong> · <strong style="color:#f4d58d;">Conquête = GO</strong>.</p>
            </div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 11px; font-size:8.8px;" onclick="openZoomQuadrantModal('pilote')">
              ⤢ Zoomer
            </button>
          </div>
          <div style="max-width:820px; width:100%; margin:0 auto;">${quadHtml}</div>
          <div style="max-width:820px; width:100%; margin:12px auto 0; display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
            <div style="padding:10px 14px; border-radius:10px; background:rgba(8,22,42,0.84); border:1px solid rgba(52,211,153,0.34); display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.12em; text-transform:uppercase; color:#6ee7b7;">Axe vertical · Classe MEP</span>
                <span style="font-size:9px; color:#cbd5e1; font-weight:700;">F → A</span>
              </div>
              <div style="font-size:10.4px; color:#cbd5e1; line-height:1.4;">De <strong style="color:#fca5a5;">Classe F · Effondrement</strong> à <strong style="color:#6ee7b7;">Classe A · Conquête</strong> (Mental · Émotionnel · Physiologique).</div>
              <button type="button" class="cockpit-lux-btn" style="align-self:flex-start; padding:4px 10px; font-size:8.4px; border-color:rgba(52,211,153,0.55); color:#6ee7b7;" onclick="v154SetBioTab('batteries_page')">Comment se forme la Classe MEP ? →</button>
            </div>
            <div style="padding:10px 14px; border-radius:10px; background:rgba(8,22,42,0.84); border:1px solid rgba(125,211,252,0.34); display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.12em; text-transform:uppercase; color:#7dd3fc;">Axe horizontal · Classe CPP</span>
                <span style="font-size:9px; color:#cbd5e1; font-weight:700;">F → A</span>
              </div>
              <div style="font-size:10.4px; color:#cbd5e1; line-height:1.4;">De <strong style="color:#fca5a5;">Classe F</strong> à <strong style="color:#7dd3fc;">Classe A</strong> — Compétence de Pilotage Patrimonial (trajectoires, délégation, entourage, coordination).</div>
              <button type="button" class="cockpit-lux-btn" style="align-self:flex-start; padding:4px 10px; font-size:8.4px; border-color:rgba(125,211,252,0.55); color:#7dd3fc;" onclick="v154SetBioTab('competence')">Comment se forme la Classe CPP ? →</button>
            </div>
          </div>
        </div>
      `;
    } else if (tab === "balance") {
      activeHtml = buildBalanceSectionHtml();
    } else if (tab === "batteries_page") {
      const v247AltHero = (typeof buildAltitudeHeroHtml === "function") ? buildAltitudeHeroHtml() : "";
      activeHtml = `<div style="margin-bottom:14px;">${v247AltHero}</div>` + buildBatteriesPageHtml();
    } else if (tab === "biochimie") {
      activeHtml = buildBiochimiePageHtml();
    } else if (tab === "altitude") {
      activeHtml = buildAltitudePageHtml();
    } else if (tab === "classe_resultats") {
      activeHtml = buildClasseResultatsPageHtml();
    } else if (tab === "competence") {
      activeHtml = buildCompetenceSectionHtml();
    } else if (tab === "journee") {
      activeHtml = buildJourneeSectionHtml();
    } else if (tab === "staff") {
      activeHtml = buildStaffSectionHtml();
    } else {
      activeHtml = v68BuildHubHtml();
    }

    const V170_BREADCRUMBS = {
      carto: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "01 · Quadrant des Décisions", tab: null }
      ],
      batteries_page: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: null }
      ],
      journee: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: "batteries_page" },
        { label: "01 · Socle 7 R", tab: null }
      ],
      balance: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: "batteries_page" },
        { label: "02 · Balance Narrative", tab: null }
      ],
      biochimie: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: "batteries_page" },
        { label: "03 · Biochimie", tab: null }
      ],
      altitude: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: "batteries_page" },
        { label: "04 · Altitude Décisionnelle", tab: null }
      ],
      classe_resultats: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "02 · Batteries MEP", tab: "batteries_page" },
        { label: "05 · Classe de résultats", tab: null }
      ],
      competence: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "03 · Classe CPP", tab: null }
      ],
      staff: [
        { label: "Piloter ses décisions", tab: "triple" },
        { label: "04 · Staff des Décideurs &amp; Experts", tab: null }
      ]
    };
    const crumbTrail = V170_BREADCRUMBS[tab] || [{ label: "Piloter ses décisions", tab: "triple" }];
    const parentCrumb = crumbTrail.length > 1 ? crumbTrail[crumbTrail.length - 2] : { label: "Piloter ses décisions", tab: "triple" };

    const backBarHtml = tab !== "triple" ? `
      <nav aria-label="Fil d'Ariane" style="display:flex; align-items:center; justify-content:flex-start; flex-wrap:wrap; gap:10px; padding:8px 14px; border-radius:10px; background:rgba(2,8,22,0.88); border:1px solid rgba(244,213,141,0.34);">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:5px 11px; font-size:9px; font-weight:600; flex-shrink:0;" onclick="v154SetBioTab('${parentCrumb.tab || 'triple'}')">
          ← Retour
        </button>
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:7px; font-family:'Inter',sans-serif; font-size:11px; letter-spacing:0.03em;">
          ${crumbTrail.map((c, i) => {
            const isLast = i === crumbTrail.length - 1;
            const sep = i > 0 ? `<span style="color:rgba(244,213,141,0.48); font-size:12px;">›</span>` : "";
            if (isLast) {
              return `${sep}<span style="color:#fff3c4; font-weight:700;">${c.label}</span>`;
            }
            return `${sep}<button type="button" onclick="v154SetBioTab('${c.tab}')" style="background:none; border:none; padding:0; color:#94a3b8; font:inherit; cursor:pointer; text-decoration:none; transition:color 0.15s ease;" onmouseover="this.style.color='#ebd28b'" onmouseout="this.style.color='#94a3b8'">${c.label}</button>`;
          }).join("")}
        </div>
      </nav>
    ` : "";

    screen.innerHTML = `
      <div class="v24-p6-root">
        ${backBarHtml}
        ${activeHtml}
      </div>
    `;

    if (typeof window.v59BindBalanceMep === "function") window.v59BindBalanceMep();
    if (tab === "journee" && typeof window.v164Position7RInfoIcons === "function") { setTimeout(window.v164Position7RInfoIcons, 0); }
    const bStage72 = document.getElementById("v72BatPageStage");
    if (bStage72 && !bStage72.dataset.v72Bound) {
      bStage72.dataset.v72Bound = "1";
      bStage72.addEventListener("mep-change", function (e) {
        if (e.detail && e.detail.battery) {
          if (typeof appState !== "undefined" && appState.mepLevels) {
            appState.mepLevels[e.detail.battery] = e.detail.level;
          }
        }
      });
      bStage72.addEventListener("mep-zone-info", function (e) {
        if (e.detail && e.detail.zone && typeof window.v74OpenZoneInfoModal === "function") {
          window.v74OpenZoneInfoModal(e.detail.zone);
        }
      });
      bStage72.addEventListener("mep-lock-click", function (e) {
        if (e.detail && e.detail.battery && typeof window.v71OpenBatModal === "function") {
          window.v71OpenBatModal(e.detail.battery);
          if (typeof window.v75RenderZoomBatScreen === "function" && e.detail.level) {
            window.v75RenderZoomBatScreen(e.detail.battery, e.detail.level);
          }
        }
      });
    }
  };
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

/* ===== V169 · SORTIE PROPRE DU MODE FOCUS SOUS-PAGE PANNEAU 5 ===== */
(function () {
  function v169ClearP5Focus() {
    if (document.body) document.body.classList.remove("is-p5-subpage-focus");
  }
  const origClose = window.v124ClosePanelMode;
  if (typeof origClose === "function") {
    window.v124ClosePanelMode = function () {
      v169ClearP5Focus();
      return origClose.apply(this, arguments);
    };
  }
  const origOpen = window.v118OpenPanel;
  if (typeof origOpen === "function") {
    window.v118OpenPanel = function (panelId) {
      if (panelId !== "biopat") v169ClearP5Focus();
      return origOpen.apply(this, arguments);
    };
  }
})();
