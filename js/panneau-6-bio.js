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
                <div style="height:76px; display:flex; align-items:center; justify-content:center; background:transparent;">
                  <img src="images/teha_img_02.webp" alt="Pilot &amp; Food" style="height:74px; width:auto; object-fit:contain; filter:drop-shadow(0 6px 12px rgba(0,0,0,0.92));" />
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
                  <img src="images/teha_img_04.webp" alt="Patrimoine" style="height:72px; width:72px; object-fit:contain;" />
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


/* ===== V155 · PANNEAU 6 — STAFF DES DÉCIDEURS TEHA™ (ARCHITECTURE 5 TEMPS : CARTOGRAPHIE → TROPHÉE → HISTOIRE → 2 AXES → STAFF) ===== */
(function () {
  window.v154BioTab = window.v154BioTab || "cartographie";
  window.v154ActiveDay = window.v154ActiveDay || 1;

  const V155_COLORS = {
    1: { hex: "#7f1d1d", stroke: "#b91c1c", label: "Double crash", state: "Pure perte · NO-GO" },
    2: { hex: "#dc2626", stroke: "#f87171", label: "Survie", state: "Cortisol ++" },
    3: { hex: "#ea580c", stroke: "#fb923c", label: "Décrochage", state: "Industrialise la perte" },
    4: { hex: "#065f46", stroke: "#10b981", label: "Stabilité", state: "Mode Architecte" },
    5: { hex: "#16a34a", stroke: "#4ade80", label: "Maîtrise", state: "Zone 5–6 · GO" },
    6: { hex: "#b48a28", stroke: "#f4d58d", label: "Conquête", state: "Champion · 5–6" }
  };

  const V155_BATTERIES = [
    { key: "sens", name: "Sens", neuro: "Sérotonine", model: "Les racines de l'arbre", icon: "🌳", day: 1, dayName: "Lundi", plate: "Protéines & fibres lentes · ancrage matinal", desc: "Le bâtiment devient un modèle de performance : ce que vous ne perdez plus finance sa transformation." },
    { key: "vision", name: "Vision", neuro: "Dopamine", model: "Les sommets", icon: "⛰️", day: 2, dayName: "Mardi", plate: "Oméga-3 & baies · clarté cognitive", desc: "Chiffrer le montant récupérable crée un futur clair qui guide chaque décision du présent." },
    { key: "serenite", name: "Sérénité", neuro: "GABA", model: "Le cours d'eau", icon: "💧", day: 3, dayName: "Mercredi", plate: "Magnésium & infusions calmes · zéro pic glycémique", desc: "Des mots clairs et des experts à portée de clic font chuter la peur de décider." },
    { key: "lucidite", name: "Lucidité", neuro: "Noradrénaline", model: "La savane", icon: "👁️", day: 4, dayName: "Jeudi", plate: "Repas léger riche en micronutriments · focus pur", desc: "Les cadrans visuels révèlent les angles morts avant d'engager un GO / NO-GO." },
    { key: "cohesion", name: "Cohésion", neuro: "Ocytocine", model: "Le vol en V", icon: "🦅", day: 5, dayName: "Vendredi", plate: "Table partagée Pilot & Food · intelligence collective", desc: "Les panneaux de connexion et le Staff vous évitent de décider seul." },
    { key: "vitalite", name: "Vitalité", neuro: "Récupération", model: "La ruche", icon: "🐝", day: 6, dayName: "Samedi", plate: "Hydratation & recharge minérale · endurance", desc: "Sommeil, rythme et alimentation gardent vos batteries en Zone 5–6 durablement." }
  ];

  const V155_LEVERS = [
    { icon: "😴", title: "Sommeil", sub: "Récupération nerveuse", desc: "Sortir du cortisol ++ pour prendre les décisions lourdes à froid." },
    { icon: "🥗", title: "Alimentation", sub: "Dans l'assiette", desc: "Stabilité glycémique et énergie cognitive avant chaque comité." },
    { icon: "🏃", title: "Sport & mouvement", sub: "Oxygénation", desc: "Dissiper la surcharge mentale et maintenir la posture athlète." },
    { icon: "🎵", title: "Musique & respiration", sub: "Bascule rapide", desc: "5 minutes pour ramener la fréquence cardiaque en zone lucide." },
    { icon: "☀️", title: "Lumière & nature", sub: "Rythme circadien", desc: "Ancrer l'histoire du jour et stabiliser l'attention sur le long terme." }
  ];

  const V155_STAFF = [
    { role: "Préparateur mental & Décision", focus: "Maintenir le décideur en Zone 5–6 sous pression" },
    { role: "Coach sommeil & récupération", focus: "Éviter le basculement en mode Pompier (1–3)" },
    { role: "Spécialiste nutrition cognitive", focus: "Traduire le thème du jour dans l'assiette" },
    { role: "Spécialiste mouvement & posture", focus: "Vitalité, respiration et endurance de match" },
    { role: "Pairs décideurs TEHA™", focus: "Échanger à la même altitude entre Champions" }
  ];

  window.v154SetBioTab = function (tab) {
    window.v154BioTab = tab;
    const screen = (document.getElementById("oledScreen") || document.querySelector(".oled-screen"));
    if (screen && typeof window.renderBioPatrimonialFocus === "function") {
      window.renderBioPatrimonialFocus(screen);
    }
  };

  window.v154SetActiveDay = function (day) {
    window.v154ActiveDay = day;
    window.v154SetBioTab("histoire");
  };

  window.v154SetBatteryLevel = function (key, val) {
    if (typeof appState !== "undefined" && appState.mepLevels) {
      appState.mepLevels[key] = Math.max(1, Math.min(6, Number(val) || 1));
    }
    const screen = (document.getElementById("oledScreen") || document.querySelector(".oled-screen"));
    if (screen) window.renderBioPatrimonialFocus(screen);
  };

  window.v154OpenDayVideoModal = function (dayNum) {
    const b = V155_BATTERIES.find(x => x.day === Number(dayNum)) || V155_BATTERIES[0];
    const modal = document.getElementById("infoModal");
    const content = document.getElementById("modalCardContent");
    if (!modal || !content) return;
    content.className = "modal-card";
    content.style.maxWidth = "640px";
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
        <div>
          <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">THÈME DU ${b.dayName.toUpperCase()} · ${b.neuro.toUpperCase()}</div>
          <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">${b.icon} ${b.name} — ${b.model}</h3>
        </div>
        <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
      </div>
      <div style="padding:16px; border-radius:10px; background:linear-gradient(135deg,#020817 0%,#0b1930 100%); border:1px solid rgba(125,211,252,0.28); text-align:center;">
        <div style="font-size:30px; margin-bottom:6px;">${b.icon}</div>
        <div style="font-size:11px; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase;">Capsule vidéo du jour (2–3 min)</div>
        <div style="font-size:12px; color:#cbd5e1; margin-top:6px; line-height:1.5;">${b.desc}</div>
        <div style="margin-top:8px; font-size:10.5px; color:#6ee7b7;">🍽️ <strong>Dans l'assiette :</strong> ${b.plate}</div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
        <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
      </div>
    `;
    modal.classList.add("is-open");
  };

  function v155BuildQuadrantHtml(title, yLabel, xLabel, yTop, yBot, highlightLabels) {
    let cells = "";
    for (let row = 6; row >= 1; row--) {
      for (let col = 1; col <= 6; col++) {
        const isZone56 = row >= 5 && col >= 5;
        const isCrash = row <= 3 && col <= 3;
        const isStab = (row === 4 && col >= 4) || (col === 4 && row >= 4);
        let bg = "rgba(30,41,59,0.55)";
        let bd = "rgba(148,163,184,0.2)";
        let tc = "#94a3b8";
        let tag = "";
        if (isZone56) {
          bg = (row === 6 && col === 6) ? "linear-gradient(135deg,#b48a28,#f4d58d)" : "rgba(180,138,40,0.28)";
          bd = "#f4d58d";
          tc = (row === 6 && col === 6) ? "#05070c" : "#fde68a";
          tag = highlightLabels[`${row}-${col}`] || "5–6";
        } else if (isCrash) {
          bg = "rgba(153,27,27,0.42)";
          bd = "rgba(248,113,113,0.45)";
          tc = "#fca5a5";
          tag = "PERTE";
        } else if (isStab) {
          bg = "rgba(6,95,70,0.38)";
          bd = "rgba(16,185,129,0.45)";
          tc = "#6ee7b7";
          tag = "STAB.";
        } else if (row >= 4 && col >= 4) {
          bg = "rgba(22,101,52,0.38)";
          bd = "rgba(74,222,128,0.4)";
          tc = "#86efac";
          tag = "MAÎTR.";
        } else if (row >= 4 && col <= 3) {
          bg = "rgba(194,65,12,0.34)";
          bd = "rgba(251,146,60,0.4)";
          tc = "#fdba74";
        }
        cells += `<div style="padding:5px 2px; border-radius:4px; background:${bg}; border:1px solid ${bd}; color:${tc}; font-size:7.6px; font-weight:700; text-align:center; line-height:1.15;">${tag || `${yTop[6-row]}·${col}`}</div>`;
      }
    }
    return `
      <div style="padding:12px; border-radius:10px; background:#030916; border:1px solid rgba(244,213,141,0.25);">
        <div style="font-size:10px; color:#f4d58d; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:6px; text-align:center;">${title}</div>
        <div style="display:grid; grid-template-columns:repeat(6,1fr); gap:3px;">${cells}</div>
        <div style="display:flex; justify-content:space-between; font-size:8px; color:#93c5fd; margin-top:6px;">
          <span>↑ ${yLabel}</span>
          <span>${xLabel} →</span>
        </div>
      </div>
    `;
  }

  function v155BuildDialSvg(levels) {
    const cx = 135, cy = 135;
    const rings = [6, 5, 4, 3, 2, 1];
    const rStep = 18;
    let svg = `<svg viewBox="0 0 270 270" style="width:100%; max-width:260px; height:auto; display:block; margin:0 auto;">`;
    rings.forEach(lvl => {
      const r = lvl * rStep;
      const c = V155_COLORS[lvl];
      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(2,6,23,0.48)" stroke="${c.stroke}" stroke-width="${lvl >= 5 ? 2.6 : 1.8}" opacity="0.9"/>`;
      svg += `<text x="${cx}" y="${cy - r + 12}" text-anchor="middle" fill="${c.stroke}" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">${lvl}</text>`;
    });
    V155_BATTERIES.forEach((b, i) => {
      const lvl = Math.max(1, Math.min(6, Number(levels[b.key]) || 5));
      const ang = (-90 + i * 60) * Math.PI / 180;
      const r = lvl * rStep;
      const px = (cx + r * Math.cos(ang)).toFixed(1);
      const py = (cy + r * Math.sin(ang)).toFixed(1);
      const c = V155_COLORS[lvl];
      svg += `<circle cx="${px}" cy="${py}" r="6" fill="${c.hex}" stroke="#fff" stroke-width="1.4"/>`;
      const lx = (cx + 121 * Math.cos(ang)).toFixed(1);
      const ly = (cy + 121 * Math.sin(ang) + 3).toFixed(1);
      svg += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="#e2e8f0" font-size="8.5">${b.icon}</text>`;
    });
    svg += `<text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="#f4d58d" font-size="8" font-weight="700">5–6</text></svg>`;
    return svg;
  }

  window.renderBioPatrimonialFocus = function (screen) {
    if (!screen) return;
    const levels = (typeof appState !== "undefined" && appState.mepLevels)
      ? appState.mepLevels
      : { sens: 5, vision: 5, serenite: 5, lucidite: 5, cohesion: 5, vitalite: 5 };
    const avg = Object.values(levels).reduce((a, b) => a + Number(b || 0), 0) / 6;
    const isNoGo = avg < 3.5;
    const isZone56 = avg >= 4.9;
    const stateBadge = isNoGo
      ? { txt: "BIOCHIMIE DE LA PERTE (1–3)", color: "#f87171", border: "rgba(248,113,113,0.48)" }
      : isZone56
        ? { txt: "ZONE 5–6 · CONQUÊTE", color: "#f4d58d", border: "rgba(244,213,141,0.6)" }
        : { txt: "ZONE 4 · STABILITÉ", color: "#4ade80", border: "rgba(74,222,128,0.45)" };

    const tab = window.v154BioTab || "cartographie";
    const tabs = [
      { id: "cartographie", label: "1. Cartographie 5–6" },
      { id: "trophee", label: "2. Trophée & Batteries" },
      { id: "histoire", label: "3. Histoire & Assiette" },
      { id: "axes", label: "4. 2 Axes & Leviers" },
      { id: "staff", label: "5. Staff, Coffee & Food" }
    ];

    let bodyHtml = "";
    if (tab === "cartographie") {
      const qBat = v155BuildQuadrantHtml("Bâtiment · PEB × Brique", "Énergie / PEB", "Brique", ["A","B","C","D","E","F"], ["1","6"], {"6-6":"TROPHÉE","6-5":"A·B5","5-6":"B·B6","5-5":"B·B5"});
      const qDec = v155BuildQuadrantHtml("Décideur · Énergie × Compétences", "Énergie", "Compétences", ["E6","E5","E4","E3","E2","E1"], ["1","6"], {"6-6":"CHAMPION","6-5":"ATHLÈTE","5-6":"E5·C6","5-5":"E5·C5"});
      bodyHtml = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:8px;">
          <div style="padding:10px 12px; border-radius:9px; background:#030916; border:1px solid rgba(244,213,141,0.28); text-align:center;">
            <div style="font-size:18px; color:#f4d58d; font-weight:700;">28+</div>
            <div style="font-size:9.5px; color:#cbd5e1;">Acteurs autour du bien</div>
          </div>
          <div style="padding:10px 12px; border-radius:9px; background:#030916; border:1px solid rgba(125,211,252,0.28); text-align:center;">
            <div style="font-size:18px; color:#7dd3fc; font-weight:700;">~300</div>
            <div style="font-size:9.5px; color:#cbd5e1;">Décisions par patrimoine</div>
          </div>
          <div style="padding:10px 12px; border-radius:9px; background:rgba(153,27,27,0.24); border:1px solid rgba(248,113,113,0.4); text-align:center;">
            <div style="font-size:11px; color:#f87171; font-weight:700;">Perte primaire</div>
            <div style="font-size:9px; color:#fecaca;">Le décideur en zone 1–3</div>
          </div>
          <div style="padding:10px 12px; border-radius:9px; background:rgba(6,78,59,0.26); border:1px solid rgba(74,222,128,0.4); text-align:center;">
            <div style="font-size:11px; color:#6ee7b7; font-weight:700;">Perte secondaire</div>
            <div style="font-size:9px; color:#d1fae5;">Le bâtiment (transformable)</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(270px,1fr)); gap:12px;">
          ${qBat}
          ${qDec}
        </div>
        <div style="padding:11px 14px; border-radius:9px; background:rgba(180,138,40,0.12); border:1px solid rgba(244,213,141,0.42); font-size:11px; color:#fde68a; text-align:center; line-height:1.45;">
          <strong>Loi de la Position :</strong> tant que l'on agit hors de la <strong>Zone 5–6</strong>, chaque action industrialise une perte par rapport à sa meilleure version. Le rôle du <strong>Staff des Décideurs</strong> est de vous maintenir en <strong>5–6 pendant le match</strong>.
        </div>
      `;
    } else if (tab === "trophee") {
      const batCards = V155_BATTERIES.map(b => {
        const val = Math.max(1, Math.min(6, Number(levels[b.key]) || 5));
        const col = V155_COLORS[val];
        return `
          <div style="padding:9px 11px; border-radius:8px; background:rgba(8,14,26,0.92); border:1px solid rgba(148,163,184,0.2); display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:10.8px; color:#fff; font-weight:600;">${b.icon} ${b.name} <span style="color:#94a3b8; font-weight:400; font-size:9px;">· ${b.neuro}</span></span>
              <span style="font-size:10px; font-weight:700; color:${col.stroke};">${val}/6</span>
            </div>
            <input type="range" min="1" max="6" step="1" value="${val}" onchange="v154SetBatteryLevel('${b.key}', this.value)" style="width:100%; accent-color:${col.stroke}; cursor:pointer;" />
            <div style="font-size:8.8px; color:${col.stroke};">${col.label} — ${col.state}</div>
          </div>
        `;
      }).join("");
      bodyHtml = `
        <div style="padding:12px 15px; border-radius:10px; background:linear-gradient(90deg,rgba(180,138,40,0.16),rgba(8,14,26,0.92)); border:1px solid rgba(244,213,141,0.45); font-size:11px; color:#fde68a; line-height:1.45;">
          🏆 <strong>Le Trophée — Interrupteur neurochimique :</strong> « Ce que je perdais va financer mon bâtiment. » Cet objectif clair recharge simultanément vos <strong>6 batteries</strong> pour éviter de redescendre sous la <strong>Zone 5–6</strong>.
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:14px; align-items:center;">
          <div style="padding:12px; border-radius:10px; background:#030916; border:1px solid rgba(125,211,252,0.22);">
            ${v155BuildDialSvg(levels)}
            <div style="text-align:center; font-size:9px; color:#f4d58d; margin-top:4px;">Cible : maintenir les 6 points dans les anneaux <strong>5–6</strong></div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:8px;">
            ${batCards}
          </div>
        </div>
      `;
    } else if (tab === "histoire") {
      const d = V155_BATTERIES.find(x => x.day === Number(window.v154ActiveDay)) || V155_BATTERIES[0];
      bodyHtml = `
        <div style="font-size:11px; color:#cbd5e1; line-height:1.45;">
          Face à un défi, le cerveau invente une histoire. Pour ne pas chuter en <em>survie (1–3)</em>, chaque jour porte un <strong style="color:#f4d58d;">thème Champion</strong> — et ce thème se retrouve jusque <strong style="color:#6ee7b7;">dans l'assiette</strong>.
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(108px,1fr)); gap:6px;">
          ${V155_BATTERIES.map(b => `
            <button type="button" class="cockpit-lux-btn ${b.day === d.day ? "cockpit-lux-btn--gold" : ""}" style="padding:8px 6px; font-size:9px; justify-content:center;" onclick="v154SetActiveDay(${b.day})">
              ${b.icon} ${b.dayName}
            </button>
          `).join("")}
        </div>
        <div style="padding:20px; border-radius:12px; background:repeating-linear-gradient(0deg,rgba(56,189,248,0.05) 0px,rgba(56,189,248,0.05) 1px,transparent 1px,transparent 24px), repeating-linear-gradient(90deg,rgba(56,189,248,0.05) 0px,rgba(56,189,248,0.05) 1px,transparent 1px,transparent 24px), #030a18; border:1px solid rgba(125,211,252,0.34); text-align:center; display:flex; flex-direction:column; align-items:center; gap:8px;">
          <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.15em; text-transform:uppercase; font-weight:700;">${d.dayName} · ${d.neuro}</div>
          <div style="font-family:'Cinzel',Georgia,serif; font-size:19px; color:#f4d58d;">${d.icon} ${d.name} — ${d.model}</div>
          <div style="max-width:560px; font-size:11.5px; color:#cbd5e1; line-height:1.5;">${d.desc}</div>
          <div style="font-size:10.5px; color:#6ee7b7; padding:5px 12px; border-radius:99px; background:rgba(6,78,59,0.28); border:1px solid rgba(52,211,153,0.35);">🍽️ Assiette du jour : ${d.plate}</div>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:8px 16px; font-size:9.2px; margin-top:4px;" onclick="v154OpenDayVideoModal(${d.day})">
            ▶ Capsule vidéo (${d.dayName})
          </button>
        </div>
      `;
    } else if (tab === "axes") {
      bodyHtml = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:10px;">
          <div style="padding:13px; border-radius:10px; background:#030916; border:1px solid rgba(125,211,252,0.32);">
            <div style="font-size:10px; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.12em; font-weight:700;">Axe horizontal · Compétence (5–6)</div>
            <div style="font-size:11px; color:#cbd5e1; margin-top:5px; line-height:1.45;">La <strong>répétition</strong> pour ancrer les bons réflexes : cadrans visuels, compréhension des mots métier, revues <em>Pilot &amp; Coffee</em> et tickets qualifiés.</div>
          </div>
          <div style="padding:13px; border-radius:10px; background:#030916; border:1px solid rgba(244,213,141,0.34);">
            <div style="font-size:10px; color:#f4d58d; text-transform:uppercase; letter-spacing:0.12em; font-weight:700;">Axe vertical · Énergie (5–6)</div>
            <div style="font-size:11px; color:#cbd5e1; margin-top:5px; line-height:1.45;">Préparation <strong>mentale, émotionnelle et physiologique</strong> pour rester dans la biochimie de la conquête plutôt que dans le cortisol ++.</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(175px,1fr)); gap:9px;">
          ${V155_LEVERS.map(l => `
            <div style="padding:11px; border-radius:9px; background:rgba(8,14,26,0.92); border:1px solid rgba(125,211,252,0.22);">
              <div style="font-size:12px; color:#fff; font-weight:600;">${l.icon} ${l.title}</div>
              <div style="font-size:9px; color:#7dd3fc; margin-top:2px;">${l.sub}</div>
              <div style="font-size:10px; color:#cbd5e1; margin-top:5px; line-height:1.4;">${l.desc}</div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (tab === "staff") {
      bodyHtml = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:9px;">
          ${V155_STAFF.map(s => `
            <div style="padding:11px; border-radius:9px; background:rgba(15,23,42,0.82); border:1px solid rgba(244,213,141,0.26); display:flex; flex-direction:column; gap:6px; justify-content:space-between;">
              <div>
                <div style="font-size:11px; color:#f4d58d; font-weight:600;">${s.role}</div>
                <div style="font-size:9.8px; color:#cbd5e1; margin-top:3px;">${s.focus}</div>
              </div>
              <button type="button" class="cockpit-lux-btn" style="padding:5px 10px; font-size:8.6px;" onclick="if(window.v150OpenLoungeBookingModal){v150OpenLoungeBookingModal('online','Salle 5 — Staff des Décideurs (${s.role.replace(/'/g, "\\'")})');}">
                Connecter (Salle 5)
              </button>
            </div>
          `).join("")}
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:10px; margin-top:4px;">
          <div style="padding:15px; border-radius:10px; background:linear-gradient(180deg,rgba(8,14,26,0.96),rgba(2,5,12,0.99)); border:1px solid rgba(125,211,252,0.34); display:flex; flex-direction:column; gap:7px;">
            <div style="font-size:9px; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.14em; font-weight:700;">Pilot &amp; Coffee · En ligne (30 min)</div>
            <div style="font-size:12px; color:#fff; font-weight:600;">Ancrer la compétence &amp; le cap du matin</div>
            <div style="font-size:10.5px; color:#cbd5e1; line-height:1.45;">Revue flash de la batterie du jour, un angle mort partagé et une décision débloquée avant de commencer la journée.</div>
            <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px; align-self:flex-start;" onclick="if(window.v150OpenMemberGateModal){v150OpenMemberGateModal('Pilot & Coffee — Accès membres');}">Accès membres &amp; calendrier</button>
          </div>
          <div style="padding:15px; border-radius:10px; background:linear-gradient(180deg,rgba(8,14,26,0.96),rgba(2,5,12,0.99)); border:1px solid rgba(244,213,141,0.42); display:flex; flex-direction:column; gap:7px;">
            <div style="font-size:9px; color:#f4d58d; text-transform:uppercase; letter-spacing:0.14em; font-weight:700;">Pilot &amp; Food · Présentiel (Hôtel 4–5★)</div>
            <div style="font-size:12px; color:#fff; font-weight:600;">Table prestige dédiée à la clarté cognitive</div>
            <div style="font-size:10.5px; color:#cbd5e1; line-height:1.45;">Adresse exacte, menu aligné au thème et calendrier réservés aux membres et partenaires connectés.</div>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 12px; font-size:8.8px; align-self:flex-start;" onclick="if(window.v150OpenRoomContactModal){v150OpenRoomContactModal(5,'Pilot & Food — Offre Partenaire');}">Demander l'Offre Partenaire</button>
          </div>
        </div>
      `;
    }

    screen.innerHTML = `
      <div style="padding:18px; background:#010307; display:flex; flex-direction:column; gap:13px;">
        <div style="padding:16px 18px; border-radius:12px; background:linear-gradient(135deg,rgba(5,11,24,0.97),rgba(10,22,42,0.94)); border:1px solid rgba(244,213,141,0.36); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">Panneau 6 · Staff des Décideurs TEHA™ · Biochimie de la Conquête</div>
            <div style="font-family:'Cinzel',Georgia,serif; font-size:clamp(16px,2vw,21px); color:#f4d58d; margin-top:3px;">Rester en Zone 5–6 pour ne plus industrialiser les pertes</div>
          </div>
          <div style="padding:6px 12px; border-radius:99px; border:1px solid ${stateBadge.border}; color:${stateBadge.color}; font-size:9.3px; font-weight:700;">
            ${stateBadge.txt} · ${avg.toFixed(1)}/6
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${tabs.map(t => `<button type="button" class="cockpit-lux-btn ${tab === t.id ? "cockpit-lux-btn--gold" : ""}" style="padding:7px 11px; font-size:9px;" onclick="v154SetBioTab('${t.id}')">${t.label}</button>`).join("")}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            <button type="button" class="cockpit-lux-btn" style="padding:5px 8px; font-size:8.2px; border-color:rgba(248,113,113,0.45); color:#f87171;" onclick="setBioPreset('pompier')">1–3 Perte</button>
            <button type="button" class="cockpit-lux-btn" style="padding:5px 8px; font-size:8.2px; border-color:rgba(74,222,128,0.45); color:#4ade80;" onclick="setBioPreset('architecte')">4 Stabilité</button>
            <button type="button" class="cockpit-lux-btn" style="padding:5px 8px; font-size:8.2px; border-color:rgba(244,213,141,0.55); color:#f4d58d;" onclick="setBioPreset('champion')">5–6 Conquête</button>
          </div>
        </div>

        ${bodyHtml}
      </div>
    `;
  };
})();
