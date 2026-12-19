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
          displayTitle: "CAM FACTURE D'ÉNERGIE",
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
        displayTitle: "CAM INSTALLATION",
        subtitle: "chauffage, ventilation, pompes & régulation",
        minDay: 38,
        maxDay: 84,
        tcvs: ["VENTILATION", "POMPES", "COMPTEURS", "EAU CHAUDE", "ÉCLAIRAGE", "HORAIRES", "SOLAIRE"],
        tcvSubs: [
          "Débits d'air hygiéniques et récupération de chaleur",
          "Circulateurs, équilibrage hydraulique et pertes de charge",
          "Sous-comptage réel par zone et détection des dérives",
          "Production, bouclage et pertes de stockage sanitaire",
          "Puissance installée, gestion de présence et lumière naturelle",
          "Programmation horaire alignée sur l'occupation effective",
          "Autoproduction photovoltaïque et autoconsommation sur site"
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
      const cx = 500, cy = 500, rCore = 110, rOuter = 476, rBezel = 488, sectorAngle = 360 / 7, startOffset = -90 - sectorAngle / 2;
      const coreLabel = isPeb ? lib.coreTitle : (cam.displayTitle || `CAM ${cam.initial}${cam.rest}`);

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
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">7 TCV · 6 Altitudes</text>`;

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

    function selectDiscNode(ev, tcvIdx, ringIdx) {
      if (ev) ev.stopPropagation();
      appState.selectedTcvIdx = tcvIdx;
      appState.selectedAltitudeIdx = Math.min(ringIdx, 5);
      renderCockpit();
    }

    function openZoomDiscModal() {
      openFocusView({ type: "disc_zoom", returnMode: appState.cockpitMode });
    }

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

          <!-- DROITE : TABLEAU D'EXPLICATION DU CAM (LEVIER + 6 NIVEAUX) -->
          <div style="display:flex; flex-direction:column; gap:11px;">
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
