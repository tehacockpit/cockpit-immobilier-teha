/* ===== TEHA MODULE · js/panneau-3-cam.js ===== 
 * Panneau 3 · CAM (mode « cams ») : disques concentriques, zoom disque, calculateur d'angles morts.
 * Contenu : openCalculatorForPanel, getEffectiveCam, polar, buildSectorPath, buildTextArc, buildConcentricDiscSVG, selectDiscNode, openZoomDiscModal, renderDiscZoomFocus, openCalculatorModal, recomputeAngleLosses.
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    function openCalculatorForPanel(panelContext) {
      openCalculatorModal(panelContext);
    }

    function getEffectiveCam(cam) {
      if (!cam || cam.id !== "energie") return cam;
      if (appState.energieSub === "facture") {
        return {
          ...cam,
          displayTitle: "TCV FACTURE D'ÉNERGIE",
          subtitle: "consommation réelle, tarifs, indexation & dérives de facture",
          minDay: 41,
          maxDay: 89,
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
        };
      }
      return {
        ...cam,
        displayTitle: "TCV ÉNERGIE",
        subtitle: "enveloppe, chauffage, clim, ECS, éclairage, ventilation & auxiliaires",
        minDay: 38,
        maxDay: 84,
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
      };
    }

    // DESSIN DU DISQUE OFFICIEL À ANNEAUX CONCENTRIQUES
    function polar(cx, cy, r, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }
    function buildSectorPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
      const p1 = polar(cx, cy, rOuter, startAngle), p2 = polar(cx, cy, rOuter, endAngle);
      const p3 = polar(cx, cy, rInner, endAngle), p4 = polar(cx, cy, rInner, startAngle);
      return ['M', p1.x.toFixed(2), p1.y.toFixed(2), 'A', rOuter, rOuter, 0, 0, 1, p2.x.toFixed(2), p2.y.toFixed(2), 'L', p3.x.toFixed(2), p3.y.toFixed(2), 'A', rInner, rInner, 0, 0, 0, p4.x.toFixed(2), p4.y.toFixed(2), 'Z'].join(' ');
    }
    function buildTextArc(cx, cy, r, startAngle, endAngle, reverse) {
      const a1 = reverse ? endAngle : startAngle, a2 = reverse ? startAngle : endAngle;
      const p1 = polar(cx, cy, r, a1), p2 = polar(cx, cy, r, a2);
      return 'M ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) + ' A ' + r + ' ' + r + ' 0 0 ' + (reverse ? 0 : 1) + ' ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2);
    }

    function buildConcentricDiscSVG(rawCam) {
      const cam = getEffectiveCam(rawCam);
      const isPeb = cam.id === "peb";
      const lib = isPeb ? CAM_DISC_LIBRARIES[appState.pebRegion] : CAM_DISC_LIBRARIES.teha;
      const rings = lib.rings;
      const cx = 500, cy = 500, rCore = 110, rOuter = 476, rBezel = 488, numSectors = Math.max(1, cam.tcvs.length), sectorAngle = 360 / numSectors, startOffset = -90 - sectorAngle / 2;
      const coreLabel = isPeb ? 'DISQUE PEB' : (cam.displayTitle || `TCV ${cam.initial}${cam.rest}`);

      let defs = `<defs>
        <clipPath id="core-circle-clip"><circle cx="${cx}" cy="${cy}" r="${rCore}" /></clipPath>
        <pattern id="core-brick-pattern" width="36" height="18" patternUnits="userSpaceOnUse">
          <rect width="36" height="18" fill="#5c2112"/>
          <rect x="1" y="1" width="16" height="7" rx="1" fill="#9e3d24"/>
          <rect x="19" y="1" width="16" height="7" rx="1" fill="#82301b"/>
          <rect x="-8" y="10" width="16" height="7" rx="1" fill="#8c351e"/>
          <rect x="10" y="10" width="16" height="7" rx="1" fill="#ab4429"/>
          <rect x="28" y="10" width="16" height="7" rx="1" fill="#752916"/>
        </pattern>
        <linearGradient id="metallic-silver-ink" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e2e8f0"/><stop offset="45%" stop-color="#ffffff"/><stop offset="75%" stop-color="#f4d58d"/><stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="metallic-black-ink" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#000000"/>
          <stop offset="35%" stop-color="#1a1d24"/>
          <stop offset="52%" stop-color="#000000"/>
          <stop offset="78%" stop-color="#262932"/>
          <stop offset="100%" stop-color="#000000"/>
        </linearGradient>
        <linearGradient id="chassis-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#64748b"/>
        </linearGradient>
        <linearGradient id="oled-glass-sec" x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stop-color="#111622"/><stop offset="45%" stop-color="#06080d"/><stop offset="75%" stop-color="#111622"/><stop offset="100%" stop-color="#06080d"/>
        </linearGradient>`;

      rings.forEach(ring => {
        if (ring.metallicType === 'gold') {
          defs += `<linearGradient id="oled-ring-grad-${ring.index}" x1="8%" y1="6%" x2="92%" y2="94%"><stop offset="0%" stop-color="#8c6414"/><stop offset="18%" stop-color="#e8c766"/><stop offset="30%" stop-color="#fff4cc"/><stop offset="44%" stop-color="#c99626"/><stop offset="65%" stop-color="#7a530b"/><stop offset="82%" stop-color="#e3be59"/><stop offset="100%" stop-color="#6b4808"/></linearGradient>`;
        } else if (ring.metallicType === 'appleGreen') {
          defs += `<linearGradient id="oled-ring-grad-${ring.index}" x1="8%" y1="6%" x2="92%" y2="94%"><stop offset="0%" stop-color="#295909"/><stop offset="18%" stop-color="#6cc72c"/><stop offset="30%" stop-color="#d4fcb3"/><stop offset="44%" stop-color="#4da116"/><stop offset="65%" stop-color="#224a07"/><stop offset="82%" stop-color="#65bd28"/><stop offset="100%" stop-color="#1b3d05"/></linearGradient>`;
        } else if (ring.metallicType === 'orange') {
          defs += `<linearGradient id="oled-ring-grad-${ring.index}" x1="8%" y1="6%" x2="92%" y2="94%"><stop offset="0%" stop-color="#7d2f04"/><stop offset="18%" stop-color="#eb7323"/><stop offset="30%" stop-color="#ffd5b3"/><stop offset="44%" stop-color="#c95308"/><stop offset="65%" stop-color="#6b2602"/><stop offset="82%" stop-color="#e36c1e"/><stop offset="100%" stop-color="#591f01"/></linearGradient>`;
        } else {
          defs += `<linearGradient id="oled-ring-grad-${ring.index}" x1="15%" y1="10%" x2="85%" y2="90%"><stop offset="0%" stop-color="${ring.colorStart || ring.colorMid}"/><stop offset="50%" stop-color="${ring.colorMid}"/><stop offset="100%" stop-color="${ring.colorEnd || ring.colorMid}"/></linearGradient>`;
        }
      });

      let sectorsMarkup = '', spokesMarkup = '', pointsMarkup = '';
      const isNine = rings.length >= 9;
      const nodeRadiusPt = isNine ? 6.5 : (rings.length === 7 ? 7.2 : 8.0);
      const labelFontSize = isNine ? '13.5' : '16.5';

      cam.tcvs.forEach((tcvTitle, idx) => {
        const sAngle = startOffset + idx * sectorAngle, eAngle = sAngle + sectorAngle, midAngle = (sAngle + eAngle) / 2;
        const normAngle = ((midAngle % 360) + 360) % 360, isBottom = normAngle > 22 && normAngle < 158;
        const titleRadius = isBottom ? 452 : 444;
        const subRadius = isBottom ? 426 : 418;
        const rawSub = (cam.tcvSubs && cam.tcvSubs[idx]) ? cam.tcvSubs[idx] : "";
        const subFormatted = rawSub ? (rawSub.charAt(0).toUpperCase() + rawSub.slice(1).toLowerCase()) : "";
        defs += `<path id="sec-arc-${idx}" d="${buildTextArc(cx, cy, titleRadius, sAngle + 1.8, eAngle - 1.8, isBottom)}" />`;
        defs += `<path id="sec-sub-arc-${idx}" d="${buildTextArc(cx, cy, subRadius, sAngle + 1.4, eAngle - 1.4, isBottom)}" />`;
        const sectorPath = buildSectorPath(cx, cy, rCore, rOuter, sAngle, eAngle);
        const isSecSelected = idx === appState.selectedTcvIdx;

        sectorsMarkup += `<g class="sector-group" onclick="appState.selectedTcvIdx=${idx}; renderCockpit();">
          <path d="${sectorPath}" fill="url(#oled-glass-sec)" />
          <path class="sector-hover-overlay" d="${sectorPath}" fill="rgba(255,255,255,0.06)" />
          ${isSecSelected ? `<path d="${sectorPath}" fill="rgba(125, 211, 252, 0.16)" />` : ''}
          <text fill="url(#metallic-silver-ink)" font-family="Inter, sans-serif" font-size="21" font-weight="300" letter-spacing="1.3">
            <textPath href="#sec-arc-${idx}" startOffset="50%" text-anchor="middle"><tspan fill="#f4d58d" font-size="16.5" font-weight="400">0${idx+1} </tspan>${tcvTitle}</textPath>
          </text>
          ${subFormatted ? `
          <text fill="#cbd5e1" font-family="Inter, sans-serif" font-style="italic" font-size="11.2" font-weight="300" letter-spacing="0.2">
            <textPath href="#sec-sub-arc-${idx}" startOffset="50%" text-anchor="middle">${subFormatted}</textPath>
          </text>` : ''}
        </g>`;

        const pIn = polar(cx, cy, rCore, sAngle), pOut = polar(cx, cy, rOuter, sAngle);
        spokesMarkup += `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(2)}" stroke="rgba(255, 255, 255, 0.28)" stroke-width="1.1" pointer-events="none" />`;

        const normSpoke = ((sAngle % 360) + 360) % 360;
        const reverseLabel = normSpoke > 38 && normSpoke < 142;

        rings.forEach((ring, rIdx) => {
          const pos = polar(cx, cy, ring.rOuter, sAngle);
          const fillAttr = ring.metallicType ? `url(#oled-ring-grad-${ring.index})` : (ring.nodeColor || ring.colorMid);
          const deltaStartDeg = ((isNine ? 13.5 : 16.0) / ring.rOuter) * (180 / Math.PI);
          const deltaSpanDeg = (110.0 / ring.rOuter) * (180 / Math.PI);
          const rLabel = reverseLabel ? ring.rOuter - (isNine ? 2.5 : 3.2) : ring.rOuter - (isNine ? 12.5 : 15.0);
          const ptCode = isPeb ? ring.classCode : `P${idx+1}${rIdx+1}`;
          const isPtSelected = (idx === appState.selectedTcvIdx && Math.min(rIdx, 5) === appState.selectedAltitudeIdx);

          defs += `<path id="pt-arc-${idx}-${rIdx}" d="${buildTextArc(cx, cy, rLabel, sAngle + deltaStartDeg, sAngle + deltaStartDeg + deltaSpanDeg, reverseLabel)}" />`;

          pointsMarkup += `<g class="point-node" onclick="selectDiscNode(event, ${idx}, ${rIdx})">
            ${isPtSelected ? `<circle class="pt-active-ring" cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${(nodeRadiusPt + 6).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="2" />` : ''}
            <circle class="pt-halo" cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${(nodeRadiusPt + 5).toFixed(1)}" fill="${ring.glowColor || '#ffffff'}" opacity="0" />
            <circle cx="${pos.x.toFixed(2)}" cy="${pos.y.toFixed(2)}" r="${nodeRadiusPt}" fill="${fillAttr}" stroke="rgba(255, 255, 255, 0.9)" stroke-width="1.3" />
            <text x="${pos.x.toFixed(2)}" y="${(pos.y + 3.0).toFixed(2)}" text-anchor="middle" font-size="7.2" pointer-events="none" style="user-select:none;">🔒</text>
            <text fill="url(#metallic-black-ink)" font-family="Inter, JetBrains Mono, sans-serif" font-size="${labelFontSize}" font-weight="200" letter-spacing="0.8" style="text-rendering: geometricPrecision;">
              <textPath href="#pt-arc-${idx}-${rIdx}" startOffset="${reverseLabel ? '100%' : '0%'}" text-anchor="${reverseLabel ? 'end' : 'start'}">${ptCode}</textPath>
            </text>
          </g>`;
        });
      });
      defs += `</defs>`;

      let ringsMarkup = '';
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        const stroke = ring.metallicType === 'gold' ? ' stroke="rgba(255,243,196,0.55)" stroke-width="1.1"' : (ring.metallicType ? ' stroke="rgba(255,255,255,0.42)" stroke-width="1.0"' : '');
        ringsMarkup += `<circle cx="${cx}" cy="${cy}" r="${ring.rOuter}" fill="url(#oled-ring-grad-${ring.index})"${stroke} pointer-events="none" />`;
      }

      let coreMarkup = `<circle cx="${cx}" cy="${cy}" r="${rCore}" fill="#05070b" stroke="rgba(235, 210, 139, 0.82)" stroke-width="1.6" />
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#ebd28b" font-family="Cinzel, serif" font-size="16" font-weight="700" letter-spacing="1.4">${coreLabel}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">${numSectors} Leviers · 6 Altitudes</text>`;

      if (isPeb) {
        coreMarkup = `<g clip-path="url(#core-circle-clip)" pointer-events="none">
          <rect x="${cx - rCore}" y="${cy - rCore}" width="${rCore * 2}" height="${rCore * 2}" fill="url(#core-brick-pattern)" />
          <rect x="${cx - rCore}" y="${cy - 22}" width="${rCore * 2}" height="44" fill="rgba(5, 7, 11, 0.80)" />
          <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#ffffff" font-family="Cinzel, sans-serif" font-size="15.5" font-weight="700" letter-spacing="1.3">${coreLabel}</text>
        </g>
        <circle cx="${cx}" cy="${cy}" r="${rCore}" fill="none" stroke="rgba(255, 255, 255, 0.82)" stroke-width="1.8" />`;
      }

      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" style="width:100%; height:100%;">
        ${defs}
        <circle cx="${cx}" cy="${cy}" r="${rBezel}" fill="#070a10" stroke="url(#chassis-rim)" stroke-width="2.5" />
        ${sectorsMarkup}${ringsMarkup}
        ${coreMarkup}
        ${spokesMarkup}${pointsMarkup}
      </svg>`;
    }

    window.v207SubUnlocked = window.v207SubUnlocked || false;
    window.v207PointClicked = window.v207PointClicked || false;
    function selectDiscNode(ev, tcvIdx, ringIdx) {
      if (ev) ev.stopPropagation();
      appState.selectedTcvIdx = tcvIdx;
      appState.selectedAltitudeIdx = Math.min(ringIdx, 5);
      window.v207PointClicked = true;
      renderCockpit();
    }
    window.v207ToggleSubDemo = function () {
      window.v207SubUnlocked = !window.v207SubUnlocked;
      renderCockpit();
    };

    function openZoomDiscModal() {
      openFocusView({ type: "disc_zoom", returnMode: appState.cockpitMode });
    }


    // ===== V203 · PROTOTYPE TCV EAU CHAUDE (ECS) : 6 MODÈLES UNIVERSELS + 4 CALCULATEURS (PICAM / GICAM / DICAM / VICAM) =====
    window.v203EcsState = window.v203EcsState || {
      targetIdx: 4, // G5 par défaut
      openCalc: { mIdx: 0, key: "PICAM" },
      showSixRings: false,
      models: [
        {
          id: "besoins",
          code: "#1",
          title: "Réduction des besoins",
          sub: "Étanchéité, ponts thermiques & juste dimensionnement du ballon",
          complement: "Mousseurs économes, mitigeurs thermostatiques et recalibrage du volume utile (éviter un ballon surdimensionné).",
          coherence: "Réduit aussi la puissance appelée sur le tableau électrique et les pertes de stockage.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 950,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Volume ballon (L)", 300], ["Volume utile réel (L)", 180], ["Prix kWh (€)", 0.28]], fn: (a,b,c) => Math.round(Math.max(0, a - b) * 3.8 * c) },
            GICAM: { active: true,  label: "Gains potentiels",   inputs: [["Économie eau (m³/an)", 28], ["Prix eau+énergie (€/m³)", 9.5], ["Mitigeurs à poser", 4]], fn: (a,b,c) => Math.round(a * b) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Dérive débit (%)", 15], ["Coût ECS/an (€)", 1400], ["Mois/an", 12]], fn: (a,b,c) => Math.round(b * (a/100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Durée de vie gagnée (ans)", 3], ["Coût remplacement (€)", 1800], ["Nb logements", 1]], fn: (a,b,c) => Math.round((a * b / 12) * c) }
          }
        },
        {
          id: "production",
          code: "#2",
          title: "Rendement de production",
          sub: "Efficacité du générateur ECS à la source (boiler élec. vs PAC / thermo.)",
          complement: "Remplacement d’un boiler résistance (COP 1) par un chauffe-eau thermodynamique ou couplage PAC (COP 2,8 à 3,5).",
          coherence: "Vérifier l’acoustique et l’extraction d’air (ne pas refroidir un volume chauffé).",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 1400,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Conso ECS (kWh/an)", 3800], ["COP actuel", 1.0], ["Prix kWh (€)", 0.30]], fn: (a,b,c) => Math.round(Math.max(0, (a/Math.max(0.5,b) - a/3.0)) * c) },
            GICAM: { active: true,  label: "Gains potentiels",   inputs: [["Conso ECS (kWh/an)", 3800], ["COP cible", 3.0], ["Prix kWh (€)", 0.30]], fn: (a,b,c) => Math.round(Math.max(0, (a - a/Math.max(1,b))) * c) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Surcoût tarif annuel (€)", 260], ["Risque panne (€)", 180], ["Nb unités", 1]], fn: (a,b,c) => Math.round((a + b) * c) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Prime verte (€)", 700], ["Horizon (ans)", 5], ["Gain PEB (€/an)", 120]], fn: (a,b,c) => Math.round(a/Math.max(1,b) + c) }
          }
        },
        {
          id: "distribution",
          code: "#3",
          title: "Rendement de distribution",
          sub: "Calorifugeage, coudes, fuites & pertes de charge sur la boucle",
          complement: "Isoler 100 % des tuyaux chauds (murs/caves), raccourcir les bras morts et équilibrer la boucle ECS (en humain : délégation & frictions).",
          coherence: "Évite la surchauffe des gaines techniques et les risques de légionellose par refroidissement.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 1100,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Longueur non isolée (m)", 18], ["Perte (€/m·an)", 32], ["Vannes nues (nb)", 4]], fn: (a,b,c) => Math.round(a * b + c * 24) },
            GICAM: { active: false, label: "Gains potentiels",   inputs: [["Longueur à isoler (m)", 18], ["Gain €/m·an", 28], ["Coût isolant (€)", 290]], fn: (a,b,c) => Math.round(a * b) },
            DICAM: { active: true,  label: "Pertes évitées",     inputs: [["Déperdition cave (%)", 22], ["Facture ECS (€/an)", 1400], ["Mois chauffe", 12]], fn: (a,b,c) => Math.round(b * (a/100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Confort attente (sec)", 25], ["Eau gaspillée (€/an)", 110], ["Nb logements", 1]], fn: (a,b,c) => Math.round(b * c) }
          }
        },
        {
          id: "regulation",
          code: "#4",
          title: "Régulation et automatisation",
          sub: "Programmation horaire, consigne & arrêt nocturne bouclage",
          complement: "Horloge sur le circulateur ECS, consigne adaptée et suivi automatisé des températures.",
          coherence: "Travailler avec #5 Optimisation et le tarif bi-horaire / PV.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 750,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Heures bouclage / j", 24], ["Heures utiles / j", 10], ["Coût horaire/an (€)", 18]], fn: (a,b,c) => Math.round(Math.max(0, a - b) * c) },
            GICAM: { active: false, label: "Gains potentiels",   inputs: [["Heures coupées / j", 14], ["Éco kWh/an", 950], ["Prix kWh (€)", 0.28]], fn: (a,b,c) => Math.round(b * c) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Surchauffe (°C)", 5], ["Facture ECS (€/an)", 1200], ["% / °C", 3]], fn: (a,b,c) => Math.round(b * (a * c / 100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Alertes fuites (€/an)", 240], ["Nb capteurs", 2], ["Valorisation (€/an)", 90]], fn: (a,b,c) => Math.round(a + c) }
          }
        },
        {
          id: "optimisation",
          code: "#5",
          title: "Optimisation",
          sub: "Plages horaires, occupation, anticipation & tarifs creux / PV",
          complement: "Aligner la chauffe ECS sur les heures de présence réelle, le tarif bi-horaire ou les pics de production solaire.",
          coherence: "Fonctionne en tandem avec #4 Régulation et #7 Stockage et inertie pour ne pas chauffer à vide.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 800,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Chauffe hors créneau (%)", 30], ["Facture ECS (€/an)", 1400], ["Écart tarif (€/kWh)", 0.08]], fn: (a,b,c) => Math.round(b * (a/100) * 0.6) },
            GICAM: { active: true,  label: "Gains potentiels",   inputs: [["kWh décalés / an", 1800], ["Écart tarif (€/kWh)", 0.11], ["Bonus PV (€/an)", 95]], fn: (a,b,c) => Math.round(a * b + c) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Heures pointes / j", 4], ["Surcoût pointe (€/an)", 220], ["Nb logements", 1]], fn: (a,b,c) => Math.round(b * c) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Auto-consommation (+%)", 18], ["Facture élec. (€/an)", 1600], ["Horizon (ans)", 5]], fn: (a,b,c) => Math.round(b * (a/100) * 0.5) }
          }
        },
        {
          id: "naturel",
          code: "#6",
          title: "Énergies gratuites",
          sub: "Préchauffage solaire thermique ou couplage photovoltaïque",
          complement: "Panneaux solaires thermiques ou routeur PV dirigeant le surplus vers le ballon ECS en journée.",
          coherence: "Nécessite un stockage (#7) et une bonne orientation toiture (voir Disque Brique / Salle 1).",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 850,
          calcs: {
            PICAM: { active: false, label: "Pertes actuelles",   inputs: [["Surplus PV perdu (kWh)", 1400], ["Prix kWh acheté (€)", 0.30], ["Taux perte (%)", 100]], fn: (a,b,c) => Math.round(a * b * (c/100)) },
            GICAM: { active: true,  label: "Gains potentiels",   inputs: [["Couverture solaire (%)", 45], ["Facture ECS (€/an)", 1400], ["Bonus auto (%)", 10]], fn: (a,b,c) => Math.round(b * (a/100)) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Exposition hausse (%)", 8], ["Facture ECS (€/an)", 1400], ["Horizon (ans)", 5]], fn: (a,b,c) => Math.round(b * (a/100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Revenu autocons. (€/an)", 380], ["Prime PV/solaire (€)", 900], ["Horizon (ans)", 6]], fn: (a,b,c) => Math.round(a + b/Math.max(1,c)) }
          }
        },
        {
          id: "stockage",
          code: "#7",
          title: "Stockage et inertie",
          sub: "Ballon tampon, stratification & réserve d’énergie utile",
          complement: "Isolation renforcée du ballon, bonne stratification thermique et capacité tampon pour absorber le surplus solaire/PAC.",
          coherence: "Conditionne la rentabilité des énergies gratuites (#6) et évite les démarrages répétés du générateur (#1/#2).",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 900,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Pertes statiques (W)", 110], ["Heures / an", 8760], ["Prix kWh (€)", 0.28]], fn: (a,b,c) => Math.round((a / 1000) * b * c) },
            GICAM: { active: true,  label: "Gains potentiels",   inputs: [["Surplus stocké (kWh/an)", 1200], ["Prix kWh évité (€)", 0.28], ["Bonus tampon (€/an)", 80]], fn: (a,b,c) => Math.round(a * b + c) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Cycles évités (%)", 25], ["Usure générateur (€/an)", 240], ["Nb ballons", 1]], fn: (a,b,c) => Math.round(b * (a/100) * c) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Autonomie gagnée (h)", 12], ["Prime isolation (€)", 350], ["Horizon (ans)", 5]], fn: (a,b,c) => Math.round(a * 12 + b/Math.max(1,c)) }
          }
        },
        {
          id: "coherence",
          code: "#8",
          title: "Cohérence inter-systèmes",
          sub: "Effet domino entre ECS, chauffage, ventilation & PEB",
          complement: "Aligner le dimensionnement ECS avec le bouquet d’isolation (Enveloppe) et la régulation globale.",
          coherence: "Un changement de générateur ECS isolé sans vérifier la ventilation ou la PEB déplace la perte.",
          room: "Salle 3 — Experts PEB",
          refMaxLoss: 650,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Travaux mal séquencés (€)", 350], ["Impact PEB (€/an)", 180], ["Nb conflits", 1]], fn: (a,b,c) => Math.round((a + b) * c) },
            GICAM: { active: false, label: "Gains potentiels",   inputs: [["Synergie bouquet (€/an)", 260], ["Prime cumulée (€)", 600], ["Horizon (ans)", 4]], fn: (a,b,c) => Math.round(a + b/Math.max(1,c)) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Reprise chantier (€)", 1200], ["Horizon (ans)", 5], ["Risque (%)", 35]], fn: (a,b,c) => Math.round((a/Math.max(1,b)) * (c/100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Gain valeur verte (€)", 4500], ["Horizon (ans)", 10], ["Loyer+ (€/an)", 240]], fn: (a,b,c) => Math.round(a/Math.max(1,b) + c) }
          }
        },
        {
          id: "cogeneration",
          code: "#9",
          title: "Cogénération",
          sub: "Valoriser deux énergies utiles (chaleur + électricité) d’un seul effort",
          complement: "Micro-cogénération sur gros besoins collectifs ou récupération de chaleur fatale (air extrait VMC, local technique) vers l’ECS.",
          coherence: "Rentable uniquement avec un profil de charge régulier et un stockage (#7) adapté.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 1000,
          calcs: {
            PICAM: { active: false, label: "Pertes actuelles",   inputs: [["Chaleur fatale perdue (kWh)", 2200], ["Prix kWh (€)", 0.24], ["Taux perte (%)", 100]], fn: (a,b,c) => Math.round(a * b * (c/100)) },
            GICAM: { active: false, label: "Gains potentiels",   inputs: [["Chaleur récupérée (kWh/an)", 1600], ["Élec. coproduite (€/an)", 280], ["Prix kWh (€)", 0.22]], fn: (a,b,c) => Math.round(a * c + b) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Surcoût double usage (€)", 190], ["Mois actifs", 10], ["Nb logements", 1]], fn: (a,b,c) => Math.round(a * c) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Auto-production (€/an)", 420], ["Prime cogé (€)", 1500], ["Horizon (ans)", 8]], fn: (a,b,c) => Math.round(a + b/Math.max(1,c)) }
          }
        },
        {
          id: "maintenance",
          code: "#10",
          badge: "Hors score PEB · Obligatoire à Bruxelles",
          title: "Maintenance structurelle",
          sub: "Hors score PEB (kWh/m².an) — mais contrôles périodiques obligatoires à Bruxelles",
          complement: "Simplicité de conception & charge récurrente : gaz tous les 2 ans, mazout/combustibles solides chaque année, carnet d’entretien pour chauffage type 2, clim > 12 kW et ventilation combinée.",
          coherence: "Formation : hors score PEB, mais impact direct sur les charges annuelles, la conformité légale bruxelloise, l’usure et la couverture assurance.",
          room: "Salle 2 — Experts Énergie",
          refMaxLoss: 700,
          calcs: {
            PICAM: { active: true,  label: "Pertes actuelles",   inputs: [["Entretien / contrôle (€/an)", 180], ["Pièces d’usure (€/an)", 110], ["Nb circuits", 1]], fn: (a,b,c) => Math.round((a + b) * c) },
            GICAM: { active: false, label: "Gains potentiels",   inputs: [["Réduction charge (€/an)", 150], ["Système simplifié (ans)", 10], ["Coût évité / an (€)", 90]], fn: (a,b,c) => Math.round(a + c) },
            DICAM: { active: false, label: "Pertes évitées",     inputs: [["Amende / risque (€)", 650], ["Baisse rendement (%)", 8], ["Facture ECS (€/an)", 1400]], fn: (a,b,c) => Math.round(c * (b/100)) },
            VICAM: { active: false, label: "Victoires cumulées", inputs: [["Durée vie gagnée (ans)", 4], ["Coût remplacement (€)", 2200], ["Horizon (ans)", 12]], fn: (a,b,c) => Math.round((a * b) / Math.max(1, c)) }
          }
        }
      ]
    };

    function v203PosInfo(idx) {
      const codes = ["P1", "P2", "P3", "G4", "G5", "V6"];
      const colors = ["#f87171", "#fb7185", "#fb923c", "#34d399", "#a3e635", "#fde047"];
      const i = Math.max(0, Math.min(5, idx));
      return { code: codes[i], color: colors[i], idx: i };
    }

    function v203CalcModel(m) {
      const picamVal = m.calcs.PICAM.active ? m.calcs.PICAM.fn(...m.calcs.PICAM.inputs.map(x => Number(x[1]) || 0)) : 0;
      const gicamVal = m.calcs.GICAM.active ? m.calcs.GICAM.fn(...m.calcs.GICAM.inputs.map(x => Number(x[1]) || 0)) : 0;
      const dicamVal = m.calcs.DICAM.active ? m.calcs.DICAM.fn(...m.calcs.DICAM.inputs.map(x => Number(x[1]) || 0)) : 0;
      const vicamVal = m.calcs.VICAM.active ? m.calcs.VICAM.fn(...m.calcs.VICAM.inputs.map(x => Number(x[1]) || 0)) : 0;

      const totalLoss = picamVal + dicamVal;
      const totalGain = gicamVal + vicamVal;
      const ratio = Math.min(1, totalLoss / Math.max(1, m.refMaxLoss));

      let posIdx = 5;
      if (ratio >= 0.85) posIdx = 0;
      else if (ratio >= 0.62) posIdx = 1;
      else if (ratio >= 0.40) posIdx = 2;
      else if (ratio >= 0.22) posIdx = 3;
      else if (ratio >= 0.08) posIdx = 4;
      else posIdx = 5;

      return { picamVal, gicamVal, dicamVal, vicamVal, totalLoss, totalGain, posIdx };
    }

    window.v203ToggleCalc = function (mIdx, key) {
      const st = window.v203EcsState;
      if (st.openCalc && st.openCalc.mIdx === mIdx && st.openCalc.key === key) {
        st.openCalc = null;
      } else {
        st.openCalc = { mIdx, key };
      }
      renderCockpit();
    };

    window.v203UpdateCalcInput = function (mIdx, key, inpIdx, val) {
      const st = window.v203EcsState;
      const calc = st.models[mIdx] && st.models[mIdx].calcs[key];
      if (!calc) return;
      calc.inputs[inpIdx][1] = Number(val) || 0;
      calc.active = true;
      renderCockpit();
    };

    window.v203ToggleCalcActive = function (mIdx, key) {
      const st = window.v203EcsState;
      const calc = st.models[mIdx] && st.models[mIdx].calcs[key];
      if (!calc) return;
      calc.active = !calc.active;
      renderCockpit();
    };

    window.v203SetTarget = function (val) {
      window.v203EcsState.targetIdx = Math.max(0, Math.min(5, Number(val) || 4));
      renderCockpit();
    };

    window.v203ToggleSixRings = function () {
      window.v203EcsState.showSixRings = !window.v203EcsState.showSixRings;
      renderCockpit();
    };

    function v203BuildEcsPrototypeHtml() {
      const st = window.v203EcsState;
      const computed = st.models.map(m => v203CalcModel(m));
      const grandLoss = computed.reduce((s, c) => s + c.totalLoss, 0);
      const grandGain = computed.reduce((s, c) => s + c.totalGain, 0);
      const avgPos = Math.round(computed.reduce((s, c) => s + c.posIdx, 0) / computed.length);
      const weakestIdx = Math.min(...computed.map(c => c.posIdx));
      const globalPosIdx = weakestIdx <= 1 ? Math.min(avgPos, 2) : avgPos;
      const curP = v203PosInfo(globalPosIdx);
      const tgtP = v203PosInfo(st.targetIdx);
      const cappedByWeak = weakestIdx <= 1 && avgPos > 2;

      return `
        <div class="v203-ecs-wrap">
          <div class="luxury-led-cavity" style="padding:12px 14px; border-radius:12px; border-color:rgba(56,189,248,0.52);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:9px;">
              <div>
                <div style="font-size:11px; color:#f4d58d; letter-spacing:0.13em; text-transform:uppercase; font-weight:700;">
                  PROTOTYPE · 04 EAU CHAUDE (ECS) — 10 MODÈLES DE PERFORMANCE &amp; 4 CALCULATEURS
                </div>
                <div style="font-size:9.8px; color:#bae6fd; margin-top:2px;">
                  Chaque ligne associe un modèle universel, ce qui le complète et les calculateurs <strong>PICAM · GICAM · DICAM · VICAM</strong>.
                </div>
              </div>
              <button type="button" class="v203-jump-btn" onclick="v203ToggleSixRings()">
                ${st.showSixRings ? 'Masquer les 6 anneaux' : 'Voir les 6 anneaux F → A'}
              </button>
            </div>

            <div class="v203-ecs-kpi-bar">
              <div class="v203-ecs-kpi">
                <div class="v203-ecs-kpi-lbl">Pertes calculées (PICAM+DICAM)</div>
                <div class="v203-ecs-kpi-val" style="color:#fda4af;">-${fmt(grandLoss)} €/an</div>
                <div style="font-size:8.5px; color:#94a3b8; font-family:'JetBrains Mono',monospace;">-${Math.round(grandLoss/365)} €/jour</div>
              </div>
              <div class="v203-ecs-kpi">
                <div class="v203-ecs-kpi-lbl">Gains activables (GICAM+VICAM)</div>
                <div class="v203-ecs-kpi-val" style="color:#bef264;">+${fmt(grandGain)} €/an</div>
                <div style="font-size:8.5px; color:#94a3b8; font-family:'JetBrains Mono',monospace;">+${Math.round(grandGain/365)} €/jour</div>
              </div>
              <div class="v203-ecs-kpi">
                <div class="v203-ecs-kpi-lbl">Position TCV calculée</div>
                <div class="v203-ecs-kpi-val" style="color:${curP.color};">${curP.code} ${cappedByWeak ? '<span style="font-size:8px; color:#fb923c;">(plafonnée)</span>' : ''}</div>
                <div style="font-size:8.5px; color:#94a3b8;">Maillon faible : <strong style="color:${v203PosInfo(weakestIdx).color};">${v203PosInfo(weakestIdx).code}</strong></div>
              </div>
              <div class="v203-ecs-kpi">
                <div class="v203-ecs-kpi-lbl">Trajectoire visée</div>
                <div style="display:flex; align-items:center; gap:5px;">
                  <span style="color:${curP.color}; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:800;">${curP.code}</span>
                  <span style="color:#94a3b8;">→</span>
                  <select onchange="v203SetTarget(this.value)" style="background:#071120; border:1px solid rgba(244,213,141,0.45); border-radius:5px; color:${tgtP.color}; font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:800; padding:1px 4px; cursor:pointer;">
                    ${[0,1,2,3,4,5].map(i => `<option value="${i}" ${i===st.targetIdx?'selected':''} style="background:#071120; color:#fff;">${v203PosInfo(i).code}</option>`).join("")}
                  </select>
                </div>
                <div style="font-size:8.5px; color:#94a3b8;">Brief prêt pour la Salle 2</div>
              </div>
            </div>
          </div>

          <div class="v203-ecs-head">
            <div>1 · Modèle de performance</div>
            <div>2 · Ce qui le complète &amp; Pilotage</div>
            <div>3 · Calculateurs &amp; Verdict chiffré</div>
          </div>

          ${st.models.map((m, mIdx) => {
            const c = computed[mIdx];
            const p = v203PosInfo(c.posIdx);
            const openKey = (st.openCalc && st.openCalc.mIdx === mIdx) ? st.openCalc.key : null;
            const openObj = openKey ? m.calcs[openKey] : null;
            const openVal = openObj ? (openKey === "PICAM" ? c.picamVal : openKey === "GICAM" ? c.gicamVal : openKey === "DICAM" ? c.dicamVal : c.vicamVal) : 0;

            return `
              <div class="v203-ecs-row">
                <div class="v203-ecs-grid">
                  <div style="display:flex; flex-direction:column; gap:4px;">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span class="v203-pos-pill" style="color:${p.color}; background:rgba(2,6,15,0.9);">${m.code} · ${p.code}</span>${m.badge ? `<span class="v205-peb-badge">${m.badge}</span>` : ``}
                      <strong style="font-size:11px; color:#f8fafc; line-height:1.25;">${m.title}</strong>
                    </div>
                    <div style="font-size:9.6px; color:#93c5fd; line-height:1.35;">${m.sub}</div>
                  </div>

                  <div style="display:flex; flex-direction:column; gap:4px;">
                    <div style="font-size:9.6px; color:#e2e8f0; line-height:1.35;">${m.complement}</div>
                    <div style="font-size:8.9px; color:#fbbf24; line-height:1.3;">⚠ ${m.coherence}</div>
                    <div>
                      <button type="button" onclick="if(window.v150OpenLoungeBookingModal){v150OpenLoungeBookingModal('online','${m.room.replace(/'/g, "\\'")} — ECS ${m.code}');}"
                              style="padding:2px 7px; border-radius:999px; background:rgba(244,213,141,0.1); border:1px solid rgba(244,213,141,0.38); color:#fde68a; font-size:8px; cursor:pointer;">
                        ${m.room} →
                      </button>
                    </div>
                  </div>

                  <div style="display:flex; flex-direction:column; gap:3px;">
                    <div class="v203-calc-pills">
                      ${["PICAM", "GICAM", "DICAM", "VICAM"].map(k => `
                        <button type="button" class="v203-calc-btn ${openKey === k ? 'is-active' : ''}" onclick="v203ToggleCalc(${mIdx}, '${k}')">
                          <span class="v203-led ${m.calcs[k].active ? 'is-on' : ''}"></span>${k}
                        </button>
                      `).join("")}
                    </div>
                    <div style="display:flex; justify-content:space-between; font-family:'JetBrains Mono',monospace; font-size:9px; padding:0 2px;">
                      <span style="color:#fda4af;">Perte: -${fmt(c.totalLoss)} €/an</span>
                      <span style="color:#bef264;">Gain: +${fmt(c.totalGain)} €/an</span>
                    </div>
                  </div>
                </div>

                ${openObj ? `
                  <div class="v203-drawer">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                      <strong style="font-family:'JetBrains Mono',monospace; font-size:9.5px; color:#7dd3fc;">
                        ${openKey} · ${openObj.label} (${m.title})
                      </strong>
                      <div style="display:flex; align-items:center; gap:6px;">
                        <button type="button" onclick="v203ToggleCalcActive(${mIdx}, '${openKey}')"
                                style="padding:2px 8px; border-radius:999px; font-family:'JetBrains Mono',monospace; font-size:8px; font-weight:700; cursor:pointer;
                                       border:1px solid ${openObj.active ? '#84cc16' : '#64748b'}; background:${openObj.active ? 'rgba(132,204,22,0.2)' : 'rgba(15,23,42,0.8)'}; color:${openObj.active ? '#bef264' : '#cbd5e1'};">
                          ${openObj.active ? '● Actif dans le total' : '○ Ignoré (cliquer pour activer)'}
                        </button>
                        <button type="button" onclick="v203ToggleCalc(${mIdx}, '${openKey}')" style="background:transparent; border:none; color:#94a3b8; cursor:pointer; font-size:11px;">✕</button>
                      </div>
                    </div>

                    <div class="v203-drawer-inputs">
                      ${openObj.inputs.map((inp, ii) => `
                        <label>
                          ${inp[0]}
                          <input type="number" step="any" value="${inp[1]}" onchange="v203UpdateCalcInput(${mIdx}, '${openKey}', ${ii}, this.value)" />
                        </label>
                      `).join("")}
                    </div>

                    <div class="v203-ticket">
                      <span style="color:#cbd5e1;">Ticket chiffré <strong style="color:#f4d58d;">${openKey}</strong> :</span>
                      <span style="color:${(openKey==='PICAM'||openKey==='DICAM') ? '#fda4af' : '#bef264'}; font-weight:800; font-size:10.5px;">
                        ${(openKey==='PICAM'||openKey==='DICAM') ? '-' : '+'}${fmt(openVal)} €/an · ${(openKey==='PICAM'||openKey==='DICAM') ? '-' : '+'}${Math.round(openVal/365)} €/j
                      </span>
                      <span style="color:#94a3b8;">Position modèle : <strong style="color:${p.color};">${p.code}</strong></span>
                    </div>
                  </div>
                ` : ``}
              </div>
            `;
          }).join("")}
        </div>
      `;
    }


    // ===== V207 · PANNEAU DES 10 MODÈLES DE PERFORMANCE POUR TOUS LES DISQUES (VERROUILLABLE PAR ABONNEMENT) =====
    window.v207BuildModelsPanelHtml = function (effCam) {
      const cam = effCam || getEffectiveCam(appState.cams[appState.selectedCamId] || appState.cams.energie);
      const safeIdx = Math.min(appState.selectedTcvIdx || 0, Math.max(0, cam.tcvs.length - 1));
      const levierName = cam.tcvs[safeIdx] || cam.tcvs[0] || "";
      const rawSub = (cam.tcvSubs && cam.tcvSubs[safeIdx]) ? cam.tcvSubs[safeIdx] : "";
      const levierSub = rawSub ? (rawSub.charAt(0).toUpperCase() + rawSub.slice(1).toLowerCase()) : "";
      const discLabel = cam.displayTitle || (cam.id === "peb" ? "DISQUE PEB" : `TCV ${cam.initial}${cam.rest}`);
      const altCode = (ALTITUDES_6[appState.selectedAltitudeIdx] && ALTITUDES_6[appState.selectedAltitudeIdx].code) ? ALTITUDES_6[appState.selectedAltitudeIdx].code : "CLASSE E";
      const unlocked = !!window.v207SubUnlocked;

      const modelsHtml = v203BuildEcsPrototypeHtml()
        .replace(
          "PROTOTYPE · 04 EAU CHAUDE (ECS) — 10 MODÈLES DE PERFORMANCE &amp; 4 CALCULATEURS",
          `${discLabel} · 0${safeIdx + 1} ${levierName} — 10 MODÈLES DE PERFORMANCE`
        )
        .replace(
          "Chaque ligne associe un modèle universel, ce qui le complète et les calculateurs <strong>PICAM · GICAM · DICAM · VICAM</strong>.",
          `${levierSub || "Les 10 modèles universels appliqués à ce levier"} · Point actif : <strong>${altCode}</strong>.`
        );

      return `
        <div class="v207-models-wrap">
          <div class="v207-lock-bar ${unlocked ? 'is-unlocked' : ''}">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <span style="font-size:13px;">${unlocked ? '🔓' : '🔒'}</span>
              <span style="font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:700; color:${unlocked ? '#bef264' : '#fde68a'}; letter-spacing:0.06em; text-transform:uppercase;">
                ${unlocked ? 'Modèles débloqués (Accès Abonnement actif)' : 'Modèles de performance — Accessible par abonnement'}
              </span>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              ${!unlocked ? `
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:3px 9px; font-size:8.2px;"
                        onclick="if(typeof openPassDiagnosticModal==='function'){openPassDiagnosticModal('${discLabel} · ${levierName}');}">
                  🔒 Débloquer par abonnement
                </button>
              ` : ''}
              <button type="button" class="v203-jump-btn" style="padding:3px 8px; font-size:8px;" onclick="v207ToggleSubDemo()">
                ${unlocked ? 'Verrouiller (aperçu client)' : 'Aperçu débloqué'}
              </button>
            </div>
          </div>

          <div class="v207-models-body ${unlocked ? '' : 'is-locked'}">
            ${modelsHtml}
            ${!unlocked ? `
              <div class="v207-lock-overlay" onclick="if(typeof openPassDiagnosticModal==='function'){openPassDiagnosticModal('${discLabel} · ${levierName}');}">
                <div class="v207-lock-card">
                  <div style="font-size:26px; line-height:1;">🔒</div>
                  <div style="font-family:'Cinzel',Georgia,serif; font-size:15px; color:#f4d58d; font-weight:700; letter-spacing:0.06em;">
                    ${discLabel} · ${levierName}
                  </div>
                  <div style="font-size:11px; color:#e2e8f0; max-width:340px; line-height:1.45;">
                    Les <strong>10 Modèles de Performance</strong> et les 4 calculateurs (<strong>PICAM · GICAM · DICAM · VICAM</strong>) de chaque point sont accessibles uniquement sur abonnement.
                  </div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
                    <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 13px; font-size:9px;"
                            onclick="event.stopPropagation(); if(typeof openPassDiagnosticModal==='function'){openPassDiagnosticModal('${discLabel} · ${levierName}');}">
                      Voir l'abonnement →
                    </button>
                    <button type="button" class="v203-jump-btn" style="padding:6px 11px; font-size:8.6px;"
                            onclick="event.stopPropagation(); v207ToggleSubDemo();">
                      Tester (mode débloqué)
                    </button>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    };

    function renderDiscZoomFocus(screen) {
      const cam = getEffectiveCam(appState.cams[appState.selectedCamId] || appState.cams.energie);
      const selAlt = ALTITUDES_6[appState.selectedAltitudeIdx] || ALTITUDES_6[cam.altIdx];
      const isPeb = cam.id === "peb";
      const isEnergie = cam.id === "energie";
      const minYear = cam.minDay * 365;
      const maxYear = cam.maxDay * 365;
      const camLedTitle = cam.displayTitle || `CAM ${cam.initial}${cam.rest}`;
      const rawLevierSub = (cam.tcvSubs && cam.tcvSubs[appState.selectedTcvIdx]) ? cam.tcvSubs[appState.selectedTcvIdx] : "";
      const formattedLevierSub = rawLevierSub ? (rawLevierSub.charAt(0).toUpperCase() + rawLevierSub.slice(1).toLowerCase()) : "";

      const altMultipliers = [
        { lossRatio: 1.00, gainRatio: 0.00 },
        { lossRatio: 0.80, gainRatio: 0.20 },
        { lossRatio: 0.58, gainRatio: 0.42 },
        { lossRatio: 0.34, gainRatio: 0.66 },
        { lossRatio: 0.14, gainRatio: 0.86 },
        { lossRatio: 0.00, gainRatio: 1.00 }
      ];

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
            <div style="font-size:9.5px; letter-spacing:0.2em; text-transform:uppercase; color:#7dd3fc;">
              VUE PLEIN ÉCRAN · ${camLedTitle} (CALCULATEUR D'ANGLES MORTS)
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
            <button type="button" class="cockpit-lux-btn" style="border-color:rgba(244,213,141,0.6); color:#f4d58d;" onclick="openZoomAltitudesModal()">⇄ Basculer vers TCV</button>
            <button type="button" class="cockpit-lux-btn" onclick="goBackPreviousStep()" title="Revenir au tableau précédent">← Précédent</button><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="goHomeCockpit()" title="Revenir à l'accueil du Cockpit Bâtiment">⌂ Accueil Cockpit</button>
          </div>
        </div>

        <div class="focus-cam-split" style="grid-template-columns: 490px 1fr;">
          <!-- GAUCHE : DISQUE CAM AGRANDI -->
          <div style="display:flex; flex-direction:column; gap:10px; align-items:center;">
            <div class="disc-stage-wrap" style="max-width:480px;">
              ${buildConcentricDiscSVG(cam)}
            </div>
            <div class="luxury-led-cavity" style="width:100%; padding:11px 14px; border-radius:10px; text-align:center;">
              <div style="font-size:10px; color:#94a3b8; letter-spacing:0.1em; text-transform:uppercase;">Position sur le disque ${camLedTitle}</div>
              <div style="font-size:13px; color:#f8fafc; margin-top:3px;">
                Écart actuel : <strong class="elec-num" style="color:#f87171;">${cam.minDay} € à ${cam.maxDay} €/jour</strong>
                (<span class="elec-num" style="color:#fda4af;">${fmt(minYear)} € à ${fmt(maxYear)} €/an</span>) en <strong style="color:#f87171;">Classe ${cam.cls}</strong>.
              </div>
            </div>
          </div>

${true ? `
          <div style="display:flex; flex-direction:column; gap:11px;">
            ${window.v207BuildModelsPanelHtml(cam)}
            ${window.v203EcsState.showSixRings ? `
              <div class="luxury-led-cavity" style="padding:13px 14px; border-radius:12px; display:flex; flex-direction:column; gap:7px;">
                <div style="font-size:10px; font-weight:600; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase;">RÉFÉRENCE · LES 6 ANNEAUX (CLASSE F → CLASSE A)</div>
                ${ALTITUDES_6.map((alt, idx) => {
                  const m = altMultipliers[idx];
                  const dMinLoss = Math.round(cam.minDay * m.lossRatio);
                  const dMaxLoss = Math.round(cam.maxDay * m.lossRatio);
                  return `<div class="alt-table-row ${idx === appState.selectedAltitudeIdx ? 'is-selected' : ''}" onclick="appState.selectedAltitudeIdx=${idx}; renderCockpit();">
                    <strong class="elec-num" style="font-size:11px; color:${alt.tier==='gold'?'#fde047':alt.tier==='red'?'#f87171':'#34d399'};">${alt.code}</strong>
                    <span class="elec-num" style="font-size:10px; color:${dMaxLoss>0?'#fda4af':'#34d399'};">${dMaxLoss>0?'-'+dMinLoss+' à -'+dMaxLoss+' €/j':'0 €/j'}</span>
                    <span style="font-size:9.5px; color:#cbd5e1;">${alt.posture}</span>
                    <span style="font-size:9px; color:#94a3b8;">${alt.buildingType}</span>
                  </div>`;
                }).join("")}
              </div>
            ` : ``}
          </div>
        ` : `
          <!-- DROITE : TABLEAU D'EXPLICATION DU CAM (LEVIER + 6 NIVEAUX) -->
          <div style="display:flex; flex-direction:column; gap:11px;">
            ${(isEnergie && appState.energieSub !== "facture") ? `
              <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="v203-jump-btn" onclick="appState.selectedTcvIdx=3; renderCockpit();">
                  Ouvrir prototype Modèles + 4 Calculateurs : 04 EAU CHAUDE →
                </button>
              </div>
            ` : ``}
            <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:12px; border-color:rgba(125,211,252,0.5);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                <span style="font-size:11px; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase;">
                  LEVIER 0${appState.selectedTcvIdx+1} · ${cam.tcvs[appState.selectedTcvIdx]} · ${selAlt.code}
                </span>
                <span class="elec-num" style="font-size:11px; color:${selAlt.tier==='gold'?'#fde047':selAlt.tier==='red'?'#f87171':'#34d399'};">
                  ${selAlt.posture} · ${selAlt.buildingType}
                </span>
              </div>
              <div style="font-style:italic; font-size:11.5px; color:#93c5fd; margin-bottom:7px;">${formattedLevierSub}</div>
              <p style="font-size:12px; color:#f1f5f9; line-height:1.55;">${selAlt.diagnostic}</p>
              <p style="font-size:11px; color:#cbd5e1; margin-top:6px; line-height:1.45;">${selAlt.flowDetail}</p>
            </div>

            <div class="luxury-led-cavity" style="padding:13px 14px; border-radius:12px; display:flex; flex-direction:column; gap:7px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.1);">
                <span style="font-size:10.5px; font-weight:500; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase;">
                  EXPLICATION DU ${camLedTitle} · LES 6 ANNEAUX (CLASSE F → CLASSE A)
                </span>
                <span style="font-size:9.5px; color:#94a3b8;">Cliquez sur une ligne ou un point du disque</span>
              </div>

              ${ALTITUDES_6.map((alt, idx) => {
                const m = altMultipliers[idx];
                const dMinLoss = Math.round(cam.minDay * m.lossRatio);
                const dMaxLoss = Math.round(cam.maxDay * m.lossRatio);
                const dMinGain = Math.round(cam.minDay * m.gainRatio);
                const dMaxGain = Math.round(cam.maxDay * m.gainRatio);
                const isCurrent = alt.code === ("CLASSE " + cam.cls);
                const isGold = alt.tier === "gold";
                const isSel = idx === appState.selectedAltitudeIdx;
                const codeColor = isGold ? "#fde047" : alt.tier === "red" ? "#f87171" : "#34d399";

                return `
                  <div class="alt-table-row ${isCurrent ? 'is-current-loss' : ''} ${isGold ? 'is-trophy-gain' : ''} ${isSel ? 'is-selected' : ''}"
                       onclick="appState.selectedAltitudeIdx=${idx}; renderCockpit();">
                    <div style="display:flex; flex-direction:column;">
                      <strong class="elec-num" style="font-size:11.5px; color:${codeColor};">${alt.code}</strong>
                      <span style="font-size:8.5px; color:#94a3b8;">${alt.buildingType}</span>
                    </div>

                    <div style="display:flex; flex-direction:column;">
                      <span style="font-size:8px; color:#94a3b8; text-transform:uppercase;">Pertes / jour</span>
                      <span class="elec-num" style="font-size:10.5px; color:${dMaxLoss > 0 ? '#fda4af' : '#34d399'};">
                        ${dMaxLoss > 0 ? `-${dMinLoss} € à -${dMaxLoss} €/j` : "0 €/j (Zéro perte)"}
                      </span>
                    </div>

                    <div style="display:flex; flex-direction:column;">
                      <span style="font-size:8px; color:#94a3b8; text-transform:uppercase;">Gain vs Classe F</span>
                      <span class="elec-num" style="font-size:10.5px; color:${dMaxGain > 0 ? '#6ee7b7' : '#64748b'};">
                        ${dMaxGain > 0 ? `+${dMinGain} € à +${dMaxGain} €/j` : "0 €/j"}
                      </span>
                    </div>

                    <div style="font-size:10px; color:#e2e8f0; line-height:1.35;">
                      ${isCurrent ? `<span style="display:inline-block; padding:1px 6px; border-radius:4px; background:#dc2626; color:#fff; font-size:8.5px; font-weight:600; margin-right:5px;">VOTRE POSITION</span>` : ""}
                      ${isGold ? `<span style="display:inline-block; padding:1px 6px; border-radius:4px; background:#eab308; color:#05070c; font-size:8.5px; font-weight:700; margin-right:5px;">OBJECTIF TROPHÉE</span>` : ""}
                      <span>${alt.posture} : ${isGold ? `Vous gagnez <strong>+${fmt(dMinGain*365)} € à +${fmt(dMaxGain*365)} €/an</strong> en atteignant la Classe A.` : `Écart de <strong>${dMinLoss} € à ${dMaxLoss} €/j</strong> (${fmt(dMinLoss*365)} € à ${fmt(dMaxLoss*365)} €/an) par rapport à la Classe A.`}</span>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
`}
        </div>
      `;
    }

    // SIMULATEUR DE PERTES DES ANGLES MORTS (LE CALCUL)
    function openCalculatorModal(panelContext) {
      const panelLabels = {
        trophy: "PANNEAU TEHA 1 · BÂTIMENT TROPHÉE",
        quadrants: "PANNEAU TEHA 2 · QUADRANTS TEHA",
        cams: "PANNEAU TEHA 3 · CAM",
        babel: "PANNEAU TEHA 4 · TOURS DE BABEL",
        genesis: "PANNEAU TEHA 5 · SAISON PATRIMONIALE",
        batteries: "PANNEAU TEHA 6 · CHARGER LES BATTERIES",
        dejaprouve: "PANNEAU TEHA 7 · TRANSPOSER LE DÉJÀ PROUVÉ"
      };
      const ctxBadge = panelContext && panelLabels[panelContext] ? ` · ${panelLabels[panelContext]}` : "";
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card modal-card--xl";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">CALCULATEUR D'ANGLES MORTS TEHA™${ctxBadge} · VOTRE CHIFFRAGE</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>

        ${buildInlineVideoBlock("calc_angles", "MODE D'EMPLOI DU CALCUL", "Comment chiffrer en 30 secondes ce que vous perdez déjà par rapport à la Classe A.")}

        <div style="display:grid; grid-template-columns:1fr 1.15fr; gap:16px; align-items:start;">
          <div class="luxury-led-cavity" style="padding:16px; border-radius:12px; display:flex; flex-direction:column; gap:10px;">
            <div style="font-size:10px; color:#93c5fd; letter-spacing:0.12em;">PARAMÈTRES DE VOTRE BÂTIMENT</div>

            <label style="font-size:11px; color:#cbd5e1;">Surface totale chauffée (m²) :
              <input type="number" id="calcSurf" value="250" min="30" max="50000" oninput="recomputeAngleLosses()" style="width:100%; margin-top:4px; padding:8px 10px; border-radius:7px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
            </label>

            <label style="font-size:11px; color:#cbd5e1;">Classe PEB actuelle :
              <select id="calcPeb" onchange="recomputeAngleLosses()" style="width:100%; margin-top:4px; padding:8px 10px; border-radius:7px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;">
                <option value="G">Classe G (Passoire critique)</option>
                <option value="F" selected>Classe F (Déperditions élevées)</option>
                <option value="E">Classe E (Sous-performance)</option>
                <option value="D">Classe D (Illusion d'équilibre)</option>
                <option value="C">Classe C (Seuil de conformité)</option>
                <option value="B">Classe B (Proche Trophée)</option>
              </select>
            </label>

            <label style="font-size:11px; color:#cbd5e1;">Coût annuel connu du bâtiment (€/an : prêt + charges + travaux) :
              <input type="number" id="calcCostYear" value="${appState.customBuildingCostYear || 80000}" min="0" step="1000" oninput="recomputeAngleLosses()" style="width:100%; margin-top:4px; padding:8px 10px; border-radius:7px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
            </label>
          </div>

          <div class="luxury-led-cavity" id="calcResultsBox" style="padding:16px; border-radius:12px; display:flex; flex-direction:column; gap:11px; border-color:rgba(244,213,141,0.55);"></div>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
      recomputeAngleLosses();
    }

    function recomputeAngleLosses() {
      const box = document.getElementById("calcResultsBox");
      if (!box) return;
      const surf = Math.max(20, Number(document.getElementById("calcSurf").value) || 250);
      const peb = document.getElementById("calcPeb").value || "F";
      const costYear = Math.max(0, Number(document.getElementById("calcCostYear").value) || 80000);
      appState.customBuildingCostYear = costYear;
      if (appState.cockpitMode === "trophy") renderCockpit();

      const factors = { G: 1.35, F: 1.15, E: 0.92, D: 0.72, C: 0.48, B: 0.24 };
      const mult = (surf / 250) * (factors[peb] || 1.0);

      const minDay = Math.round(222 * mult);
      const maxDay = Math.round(454 * mult);
      const avgDay = Math.round((minDay + maxDay) / 2);
      const avgYear = avgDay * 365;
      const coveragePct = costYear > 0 ? Math.min(180, Math.round((avgYear / costYear) * 100)) : 100;

      box.innerHTML = `
        <div style="font-size:10px; color:#f4d58d; letter-spacing:0.12em;">RÉSULTAT INSTANTANÉ · ÉCART PAR RAPPORT À LA CLASSE A</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div style="padding:10px; border-radius:8px; background:rgba(2,6,16,0.9); border:1px solid rgba(248,113,113,0.4);">
            <div style="font-size:9px; color:#94a3b8;">PERTES ANGLES MORTS / JOUR</div>
            <div class="elec-num" style="font-size:14px; color:#f87171; margin-top:3px;">${fmt(minDay)} € à ${fmt(maxDay)} €/j</div>
          </div>
          <div style="padding:10px; border-radius:8px; background:rgba(2,6,16,0.9); border:1px solid rgba(52,211,153,0.4);">
            <div style="font-size:9px; color:#94a3b8;">POTENTIEL RÉCUPÉRABLE / AN</div>
            <div class="elec-num" style="font-size:14px; color:#34d399; margin-top:3px;">${fmt(avgYear)} €/an</div>
          </div>
        </div>
        <div style="padding:11px; border-radius:8px; background:rgba(2,6,16,0.9); border:1px solid rgba(244,213,141,0.35);">
          <div style="font-size:11px; color:#e2e8f0; line-height:1.5;">
            Ce coût annuel de <strong class="elec-num" style="color:#f4d58d;">${fmt(costYear)} €/an</strong> devient automatiquement l'<strong>objectif de votre Saison Patrimoniale</strong> : en récupérant vos angles morts, vous couvrez <strong class="elec-num" style="color:#34d399;">${coveragePct}%</strong> de cet objectif, pour un pilotage à <strong class="elec-num" style="color:#34d399;">13,70 €/jour</strong>.
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal(); setCockpitMode('cams');">Explorer les CAM →</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); setCockpitMode('genesis');">Rejoindre la saison (13,70 €/j) →</button>
        </div>
      `;
    }
