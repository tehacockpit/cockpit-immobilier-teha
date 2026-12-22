/* ===== TEHA MODULE · js/panneau-2-quadrants.js ===== 
 * Panneau 2 · CARTOGRAPHIE DES PERTES TEHA™ (mode « quadrants ») : zones de pertes, Zone 5–6 et résultats des trajectoires CAM.
 * Contenu : openZoomQuadrantModal, renderQuadrantZoomFocus, buildCenterDomedOrbSVG, getPatrimoineRowsForRegion, buildQuadrantHTML, isQuadrantCellFreeExample, handleQuadrantTileClick, renderMirrorCell.
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    function openZoomQuadrantModal(which) {
      const isFromGenesis = appState.focusView && appState.focusView.type === "bio_patrimonial";
      openFocusView({ type: "quadrant_zoom", which, returnMode: isFromGenesis ? "genesis" : "quadrants" });
    }

    function renderQuadrantZoomFocus(screen, which) {
      const isPatrimoine = which === "patrimoine";

      const regionLabels = {
        bruxelles: "BRUXELLES",
        wallonie:  "WALLONIE",
        flandre:   "FLANDRE"
      };
      const patRowsByRegion = {
        bruxelles: ["A", "B", "C", "D", "E", "F", "G"],
        wallonie:  ["A++", "A+", "A", "B", "C", "D", "E", "F", "G"],
        flandre:   ["A+", "A", "B", "C", "D", "E", "F"]
      };
      // Consommations officielles selon les certificats PEB régionaux (kWh/m².an)
      const pebKwhByRegion = {
        bruxelles: {
          "A": "≤ 45 kWh/m².an",
          "B": "46 à 95 kWh/m².an",
          "C": "96 à 150 kWh/m².an",
          "D": "151 à 210 kWh/m².an",
          "E": "211 à 275 kWh/m².an",
          "F": "276 à 345 kWh/m².an",
          "G": "> 345 kWh/m².an"
        },
        wallonie: {
          "A++": "≤ 0 kWh/m².an",
          "A+":  "1 à 45 kWh/m².an",
          "A":   "46 à 85 kWh/m².an",
          "B":   "86 à 170 kWh/m².an",
          "C":   "171 à 255 kWh/m².an",
          "D":   "256 à 340 kWh/m².an",
          "E":   "341 à 425 kWh/m².an",
          "F":   "426 à 510 kWh/m².an",
          "G":   "> 510 kWh/m².an"
        },
        flandre: {
          "A+": "≤ 0 kWh/m².an",
          "A":  "1 à 100 kWh/m².an",
          "B":  "101 à 200 kWh/m².an",
          "C":  "201 à 300 kWh/m².an",
          "D":  "301 à 400 kWh/m².an",
          "E":  "401 à 500 kWh/m².an",
          "F":  "> 500 kWh/m².an"
        }
      };

      const patRows = patRowsByRegion[appState.pebRegion] || patRowsByRegion.bruxelles;
      const patCols = ["B1", "B2", "B3", "B4", "B5", "B6"];
      const patLabels = [
        "Brique inexploitée",
        "Brique mal exploitée",
        "Brique sous-exploitée",
        "Brique bien exploitée",
        "Brique exploitée avec services",
        "Brique exploitée avec expériences"
      ];

      const pilRows = ["E6", "E5", "E4", "E3", "E2", "E1"];
      const pilRowNames = ["Conquête", "Maîtrise", "Stabilité", "Instabilité", "Désengagement", "Effondrement"];
      const pilCols = ["C1", "C2", "C3", "C4", "C5", "C6"];
      const pilLabels = [
        "Compétences absentes",
        "Compétences limitées",
        "Compétences réactives",
        "Compétences spécialisées",
        "Compétences systémiques",
        "Compétences de leadership"
      ];

      const rIdx = isPatrimoine ? Math.min(appState.selectedPatrimoineRow, patRows.length - 1) : Math.min(appState.selectedPiloteRow, 5);
      const cIdx = isPatrimoine ? appState.selectedPatrimoineCol : appState.selectedPiloteCol;

      // Couleurs demandées :
      // PEB : A..D en vert (#34d399), E..G en rouge (#f87171)
      // Brique : B1..B3 en rouge (#f87171), B4..B6 en vert (#34d399)
      const pebLetter = patRows[rIdx];
      const isPebGreen = isPatrimoine ? !["E", "F", "G"].includes(pebLetter) : (rIdx <= 2);
      const yCodeColor = isPebGreen ? "#34d399" : "#f87171";
      const isXGreen = cIdx >= 3;
      const xCodeColor = isXGreen ? "#34d399" : "#f87171";

      const regionUpper = regionLabels[appState.pebRegion] || "BRUXELLES";
      const pebKwhText = isPatrimoine ? ((pebKwhByRegion[appState.pebRegion] && pebKwhByRegion[appState.pebRegion][pebLetter]) || "") : "";

      const leftBoxHeader = isPatrimoine ? `CLASSE ÉNERGÉTIQUE PEB · ${regionUpper}` : "NIVEAU D'ÉNERGIE";
      const leftBoxMainCode = isPatrimoine ? `Classe ${pebLetter}` : pilRows[rIdx];
      const leftBoxSubText = isPatrimoine ? pebKwhText : pilRowNames[rIdx];

      const rightBoxHeader = isPatrimoine ? "CLASSE BRIQUE" : "CLASSE COMPÉTENCE";
      const rightBoxMainCode = isPatrimoine ? patCols[cIdx] : pilCols[cIdx];
      const rightBoxSubText = isPatrimoine ? patLabels[cIdx] : pilLabels[cIdx];

      const classYText = isPatrimoine ? `Classe ${pebLetter} (${regionUpper})` : `${pilRows[rIdx]} · ${pilRowNames[rIdx]}`;
      const classXText = isPatrimoine ? `${patCols[cIdx]} · ${patLabels[cIdx]}` : `${pilCols[cIdx]} · ${pilLabels[cIdx]}`;

      const analysisText = isPatrimoine
        ? `Votre immeuble croise la <strong>${classYText}</strong> et le niveau <strong>${classXText}</strong>. Pour résorber vos angles morts et faire progresser ce bien vers la Zone de Conquête (Trophée), explorez les trajectoires dans le <strong>CAM Énergie</strong> et le <strong>CAM Brique</strong>.`
        : `Votre <strong>position décisionnelle</strong> croise votre <strong>${classXText}</strong> et votre classe énergétique <strong>${classYText}</strong> (<em>E3 : Stress · E2 : Épuisement / fatigue chronique · E1 : Burnout / effondrement</em>). Quel que soit votre niveau de compétence (C1 à C6), si l'énergie humaine descend en zone basse, le cerveau bascule en mode protection et verrouille vos compétences stratégiques. Pour recharger vos batteries et activer vos compétences, explorez le <strong>CAM Lead</strong> et le <strong>CAM Relation</strong>.`;

      // Lecture complète par Position : Perte de Ligne, Perte de Colonne, Perte de Pouvoir & Résultat en Zone de Conquête
      let lineLossText = "";
      let colLossText = "";
      let powerLossText = "";
      let conquestResultText = "";

      if (isPatrimoine) {
        const lineEuro = !isPebGreen ? `${(rIdx - 2) * 14 + 28} €/jour (${fmt(((rIdx - 2) * 14 + 28) * 365)} €/an)` : "0 €/jour";
        const colEuro = !isXGreen ? `${(3 - cIdx) * 18 + 15} €/jour (${fmt(((3 - cIdx) * 18 + 15) * 365)} €/an)` : "0 €/jour";
        lineLossText = !isPebGreen
          ? `<strong>Code PL-${pebLetter} (Ligne PEB ${pebLetter}) :</strong> Perte chiffrée de <span class="elec-num">${lineEuro}</span> — gel légal d'indexation loyer (-6 400 €/an) et surconsommation thermique.`
          : `<strong>Code PL-${pebLetter} (Ligne PEB ${pebLetter} · Zone Verte) :</strong> Enveloppe performante (<span class="elec-num">0 €/j</span> de pénalité PEB), maintenir le suivi des réglages.`;
        colLossText = !isXGreen
          ? `<strong>Code PC-${patCols[cIdx]} (Colonne ${patCols[cIdx]}) :</strong> Manque à gagner chiffré de <span class="elec-num">${colEuro}</span> — surfaces/services sous-exploités et décote verte (-28 000 € à la revente).`
          : `<strong>Code PC-${patCols[cIdx]} (Colonne ${patCols[cIdx]} · Actif) :</strong> Services et usages valorisés (<span class="elec-num">+42 €/j</span> de loyer additionnel capté).`;
        powerLossText = (!isPebGreen && !isXGreen)
          ? `<strong>Code PP-${pebLetter}·${patCols[cIdx]} (Double Frein Marché) :</strong> Pouvoir de négociation bancaire réduit (-15 % de levier LTV = <span class="elec-num">-15 000 €</span> d'apport bloqué) tant que le pilote n'active pas l'engrenage.`
          : `<strong>Code PP-${pebLetter}·${patCols[cIdx]} (Asymétrie Brique/PEB) :</strong> Pouvoir patrimonial bridé (<span class="elec-num">-18 500 €</span> de surcoût de taux bancaire) faute de trajectoire synchronisée vers la Classe A.`;
        conquestResultText = `• <strong>Résultat Trophée (Classe A · B6) :</strong> <span class="elec-num">0 €/j</span> de perte, récupération de la pleine indexation (+6 400 €/an), prime verte (+14 % sur la valeur vénale) et autofinancement des travaux.`;
      } else {
        const pilLineLoss = [0, 0, 0, 42, 68, 95][rIdx] || 55;
        const pilColLoss = [85, 62, 38, 0, 0, 0][cIdx] || 0;
        const totalPosLoss = pilLineLoss + pilColLoss;
        lineLossText = !isPebGreen
          ? `<strong>Code PL-${pilRows[rIdx]} (Ligne ${pilRows[rIdx]} · Batterie basse) :</strong> Perte primaire de <span class="elec-num">-${pilLineLoss} €/jour</span> (${fmt(pilLineLoss*365)} €/an) — décisions impulsives ou devis signés sans audit.`
          : `<strong>Code PL-${pilRows[rIdx]} (Ligne ${pilRows[rIdx]} · Batterie haute) :</strong> Altitude claire (<span class="elec-num">0 €/j</span> de perte émotionnelle), décisions à froid.`;
        colLossText = !isXGreen
          ? `<strong>Code PC-${pilCols[cIdx]} (Colonne ${pilCols[cIdx]}) :</strong> Perte secondaire de <span class="elec-num">-${pilColLoss} €/jour</span> (${fmt(pilColLoss*365)} €/an) — jargon des 28 acteurs subi faute de délégation structurée.`
          : `<strong>Code PC-${pilCols[cIdx]} (Colonne ${pilCols[cIdx]}) :</strong> Compétences structurées (<span class="elec-num">0 €/j</span> de perte technique), prêtes à être déléguées.`;
        powerLossText = (!isPebGreen && !isXGreen)
          ? `<strong>Code PP-${pilRows[rIdx]}·${pilCols[cIdx]} (Zone Crash · -${totalPosLoss} €/j) :</strong> Perte totale de leadership (<span class="elec-num">-${fmt(totalPosLoss*365)} €/an</span>) — vous subissez les délais, les prix et les malfaçons.`
          : (!isPebGreen && isXGreen)
          ? `<strong>Code PP-${pilRows[rIdx]}·${pilCols[cIdx]} (Zone Brouillard · -${totalPosLoss} €/j) :</strong> Vos compétences (${pilCols[cIdx]}) sont neutralisées par la fatigue : vous agissez seul au lieu de déléguer (<span class="elec-num">-${fmt(totalPosLoss*365)} €/an</span>).`
          : (isPebGreen && !isXGreen)
          ? `<strong>Code PP-${pilRows[rIdx]}·${pilCols[cIdx]} (Zone Agitation · -${totalPosLoss} €/j) :</strong> Énergie haute mais dispersée sans cadrans CAM : beaucoup d'efforts pour un faible levier (<span class="elec-num">-${fmt(totalPosLoss*365)} €/an</span>).`
          : `<strong>Code PP-${pilRows[rIdx]}·${pilCols[cIdx]} (Zone Conquête · 0 €/j de perte) :</strong> Plein pouvoir décisionnel : chaque euro investi et chaque délégation créent de la valeur.`;
        conquestResultText = `• <strong>Résultat Zone de Conquête (E5/E6 · C5/C6) :</strong> Sens clair grâce au Bâtiment Trophée chiffré, lucidité immédiate sur les cadrans CAM et délégation sereine aux experts (<span class="elec-num">+500 € à +1 100 €/j</span> de gains cumulés).`;
      }

      const camButtonsHtml = isPatrimoine
        ? `<button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="openFocusView({ type: 'cam_tcv', camId: 'energie', returnMode: 'quadrants' });">◈ Ouvrir TCV : CAM Énergie →</button>
           <button type="button" class="cockpit-lux-btn" style="border-color:rgba(244,213,141,0.6); color:#f4d58d;" onclick="openFocusView({ type: 'cam_tcv', camId: 'brique', returnMode: 'quadrants' });">◈ Ouvrir TCV : CAM Brique →</button>`
        : `<button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="openFocusView({ type: 'cam_tcv', camId: 'lead', returnMode: 'quadrants' });">◈ Ouvrir TCV : CAM Lead →</button>
           <button type="button" class="cockpit-lux-btn" style="border-color:rgba(52,211,153,0.6); color:#6ee7b7;" onclick="openFocusView({ type: 'cam_tcv', camId: 'home', returnMode: 'quadrants' });">◈ Ouvrir TCV : CAM Relation →</button>`;

      screen.innerHTML = `
        <div class="focus-top-bar">
          <span style="font-size:11px; color:#f4d58d; letter-spacing:0.14em;">${isPatrimoine ? "TEHA™ · ZOOM · QUADRANT DU PATRIMOINE (Classe brique · Classe énergétique)" : "TEHA™ · ZOOM · QUADRANT DU PILOTE PATRIMONIAL (Classe compétence · Classe énergétique)"}</span>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            ${isPatrimoine ? `
              <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='bruxelles'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='bruxelles'; appState.selectedPatrimoineRow=0; renderCockpit();">Bruxelles</button>
              <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='wallonie'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='wallonie'; appState.selectedPatrimoineRow=0; renderCockpit();">Wallonie</button>
              <button type="button" class="cockpit-lux-btn ${appState.pebRegion==='flandre'?'is-active':''}" style="padding:4px 10px; font-size:9px;" onclick="appState.pebRegion='flandre'; appState.selectedPatrimoineRow=0; renderCockpit();">Flandre</button>
            ` : ""}
            <button type="button" class="cockpit-lux-btn" onclick="goBackPreviousStep()" title="Revenir au tableau précédent">← Précédent</button><button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="goHomeCockpit()" title="Revenir à l'accueil du Cockpit Bâtiment">⌂ Accueil Cockpit</button>
          </div>
        </div>

        <div class="zoom-split-grid" style="padding:18px; background:#010307;">
          <div>
            ${buildQuadrantHTML(which, true)}
          </div>

          <div class="luxury-led-cavity" style="padding:18px; border-radius:14px; display:flex; flex-direction:column; gap:11px;">
            <div style="font-size:10px; color:#f4d58d; letter-spacing:0.14em;">DIAGNOSTIC DE POSITION · COCKPIT TEHA™</div>

            <!-- 2 CELLULES SUPÉRIEURES : CLASSE ÉNERGÉTIQUE PEB (AVEC RÉGION + KWH/M².AN) & CLASSE BRIQUE / COMPÉTENCE -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div style="padding:11px 12px; border-radius:9px; background:rgba(2,6,16,0.90); border:1px solid ${isPebGreen ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.45)'};">
                <div style="font-size:8.8px; color:#94a3b8; letter-spacing:0.08em; text-transform:uppercase;">${leftBoxHeader}</div>
                <div class="elec-num" style="font-size:14px; font-weight:600; color:${yCodeColor}; margin-top:4px;">${leftBoxMainCode}</div>
                <div style="font-size:11px; color:#7dd3fc; margin-top:3px;">${leftBoxSubText}</div>
              </div>

              <div style="padding:11px 12px; border-radius:9px; background:rgba(2,6,16,0.90); border:1px solid ${isXGreen ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.45)'};">
                <div style="font-size:8.8px; color:#94a3b8; letter-spacing:0.08em; text-transform:uppercase;">${rightBoxHeader}</div>
                <div class="elec-num" style="font-size:14px; font-weight:600; color:${xCodeColor}; margin-top:4px;">${rightBoxMainCode}</div>
                <div style="font-size:11px; color:#7dd3fc; margin-top:3px;">${rightBoxSubText}</div>
              </div>
            </div>

            <!-- LECTURE DE PRINCIPE TEHA™ : LE BÂTIMENT SE LIT, LES PERTES NAISSENT DANS LES BATTERIES -->
            <div style="padding:9px 12px; border-radius:9px; background:rgba(244,213,141,0.10); border:1px solid rgba(244,213,141,0.42); font-size:10.5px; color:#fef3c7; line-height:1.45;">
              ${isPatrimoine
                ? "<strong>Lecture d'Engrenage Marché :</strong> Cette case indique la valeur et l'état actuel de votre bien sur le marché (même un bien en double crash est une opportunité). Les pertes réelles naissent uniquement de la manière dont le pilote charge ses batteries."
                : "<strong>Biochimie Décisionnelle™ :</strong> Toutes les pertes naissent dans vos batteries (Ligne E). Même une perte de colonne (Compétence C) survient quand une batterie basse vous fait agir seul dans le brouillard au lieu de voir clair (E5/E6) et de déléguer."}
            </div>

            <!-- 3 CARTES DE DIAGNOSTIC DE POSITION : LIGNE, COLONNE & POUVOIR -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
              <div style="padding:10px 11px; border-radius:9px; background:rgba(45,10,16,0.55); border:1px solid rgba(248,113,113,0.42);">
                <div style="font-size:8.5px; font-weight:700; color:#fda4af; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:3px;">
                  ${isPatrimoine ? "1. LECTURE DE LIGNE (ÉNERGIE PEB)" : "1. PERTE DE LIGNE (BATTERIE E)"}
                </div>
                <div style="font-size:10.2px; color:#fecdd3; line-height:1.42;">${lineLossText}</div>
              </div>

              <div style="padding:10px 11px; border-radius:9px; background:rgba(45,10,16,0.55); border:1px solid rgba(248,113,113,0.42);">
                <div style="font-size:8.5px; font-weight:700; color:#fda4af; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:3px;">
                  ${isPatrimoine ? "2. LECTURE DE COLONNE (BRIQUE B)" : "2. PERTE DE COLONNE (COMPÉTENCE C)"}
                </div>
                <div style="font-size:10.2px; color:#fecdd3; line-height:1.42;">${colLossText}</div>
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
              <div style="padding:10px 11px; border-radius:9px; background:rgba(68,26,12,0.55); border:1px solid rgba(251,146,60,0.48);">
                <div style="font-size:8.5px; font-weight:700; color:#fdba74; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:3px;">
                  3. PERTE DE POUVOIR &amp; POSITION (${isPatrimoine ? pebLetter + "·" + patCols[cIdx] : pilRows[rIdx] + "·" + pilCols[cIdx]})
                </div>
                <div style="font-size:10.2px; color:#ffedd5; line-height:1.42;">${powerLossText}</div>
              </div>

              <div style="padding:10px 11px; border-radius:9px; background:rgba(6,40,24,0.58); border:1px solid rgba(52,211,153,0.48);">
                <div style="font-size:8.5px; font-weight:700; color:#6ee7b7; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:3px;">
                  4. RÉSULTAT EN ZONE DE CONQUÊTE
                </div>
                <div style="font-size:10.2px; color:#d1fae5; line-height:1.42;">${conquestResultText}</div>
              </div>
            </div>

            <!-- ANALYSE & TRAJECTOIRES À EXPLORER -->
            <div style="padding:12px 13px; border-radius:9px; background:rgba(2,6,16,0.88); border:1px solid rgba(147,197,253,0.3); display:flex; flex-direction:column; gap:8px;">
              <div style="font-size:10px; color:#93c5fd;">ANALYSE &amp; TRAJECTOIRES À EXPLORER</div>
              <p style="font-size:11.5px; color:#e2e8f0; line-height:1.55;">${analysisText}</p>
              <div>
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 12px; font-size:9px;" onclick="appState.focusView=null; appState.cockpitMode='genesis'; appState.cockpitView='ui'; appState.bioTab='home'; renderCockpit();">
                  ⚡ Recharger mes 6 Batteries &amp; Verrouiller E5/E6 (13,70 €/jour) →
                </button>
              </div>
            </div>

            <!-- CALCULER LES ANGLES MORTS SUR LES CAM -->
            <div style="display:flex; flex-direction:column; gap:7px; margin-top:2px;">
              <div style="font-size:9.5px; color:#94a3b8; letter-spacing:0.08em;">CALCULER LES ANGLES MORTS SUR LES CAM :</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                ${camButtonsHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    }

        // CONSTRUCTION DU NOYAU CENTRAL VITRÉ BOMBÉ (LENTILLE CRISTAL + SILHOUETTE ANONYME PILOTE + LETTRAGE OR FIN LUXE)
    function buildCenterDomedOrbSVG(which) {
      const isPatrimoine = which === "patrimoine";
      const uid = isPatrimoine ? "pat" : "pil";
      const topArcText = isPatrimoine ? "BRIQUE" : "COMPÉTENCES";
      const botArcText = "ÉNERGIE";

      const visualLayer = isPatrimoine
        ? `<image href="${IMG_MAISONNETTE}" x="31" y="31" width="38" height="38" preserveAspectRatio="xMidYMid slice" clip-path="url(#orbInnerClip-${uid})" />`
        : `<g clip-path="url(#orbInnerClip-${uid})">
             <circle cx="50" cy="50" r="19" fill="#060911" />
             <path d="M35.5 67 C37.5 59, 43 56.5, 50 56.5 C57 56.5, 62.5 59, 64.5 67 Z" fill="#131a29" stroke="rgba(244,213,141,0.55)" stroke-width="0.85" />
             <path d="M45.5 57.5 L45.5 53 C43 51.8, 41.5 49, 41.5 45 C41.5 39.5, 45 35.5, 50.5 35.5 C55.5 35.5, 59 39.5, 59 44.5 C59 48.5, 57.5 51.2, 54.5 52.5 L54.5 57.5 Z" fill="#0b0f17" stroke="rgba(244,213,141,0.7)" stroke-width="0.9" />
             <path d="M40 45 C40 37.5, 44.5 33.2, 50.5 33.2 C56 33.2, 60.5 37.5, 60.5 44 L60.5 47.2 C58.2 47.2, 57 45.8, 57 44 L57 40.8 C53.8 39.5, 46.5 39.5, 43.2 41.2 L43.2 45.8 C41.5 45.8, 40 45.4, 40 45 Z" fill="#1e2738" stroke="#f4d58d" stroke-width="1" />
             <path d="M43.2 40.2 C46.5 38.5, 53.8 38.5, 57 40.2" fill="none" stroke="#fff9db" stroke-width="0.95" stroke-linecap="round" />
             <path d="M41.5 46.8 C42.4 50.8, 46 52.2, 51.2 51.8" fill="none" stroke="#f4d58d" stroke-width="1.15" stroke-linecap="round" />
           </g>`;

      return `<svg viewBox="0 0 100 100" style="width:100%; height:100%; display:block; position:relative; z-index:2;">
        <defs>
          <clipPath id="orbInnerClip-${uid}">
            <circle cx="50" cy="50" r="19" />
          </clipPath>
          <radialGradient id="orbDepthShade-${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="52%" stop-color="rgba(0,0,0,0)" />
            <stop offset="84%" stop-color="rgba(0,0,0,0.48)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0.88)" />
          </radialGradient>
          <!-- Dégradé métallique lisse luxe très fin -->
          <linearGradient id="orbMetalText-${uid}" x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stop-color="#cbd5e1" />
            <stop offset="32%" stop-color="#ffffff" />
            <stop offset="52%" stop-color="#f8fafc" />
            <stop offset="76%" stop-color="#bae6fd" />
            <stop offset="100%" stop-color="#94a3b8" />
          </linearGradient>
          <!-- Arcs parfaitement centrés dans l'anneau LCD (r=33.2) -->
          <path id="orbTopArc-${uid}" d="M 16.8,50 A 33.2,33.2 0 1,1 83.2,50" />
          <path id="orbBotArc-${uid}" d="M 15.8,50 A 34.2,34.2 0 0,0 84.2,50" />
        </defs>

        <!-- Ombre radiale creusant la profondeur de la cavité circulaire -->
        <circle cx="50" cy="50" r="49" fill="url(#orbDepthShade-${uid})" />

        <!-- Médaillon image intérieur conservé intact -->
        ${visualLayer}

        <!-- Séparation fine bleu glacé entre l'image centrale et l'anneau texte -->
        <circle cx="50" cy="50" r="19" fill="none" stroke="rgba(147, 197, 253, 0.72)" stroke-width="0.85" />

        <!-- Police métallique lisse luxe très fine (weight 200), taille +20% (10.9px) -->
        <text fill="url(#orbMetalText-${uid})" font-family="Inter, sans-serif" font-size="10.9" font-weight="200" letter-spacing="0.45" dominant-baseline="central">
          <textPath href="#orbTopArc-${uid}" startOffset="50%" text-anchor="middle">${topArcText}</textPath>
        </text>
        <text fill="url(#orbMetalText-${uid})" font-family="Inter, sans-serif" font-size="10.9" font-weight="200" letter-spacing="0.95" dominant-baseline="central">
          <textPath href="#orbBotArc-${uid}" startOffset="50%" text-anchor="middle">${botArcText}</textPath>
        </text>
      </svg>`;
    }

    // CONSTRUCTION D'UN QUADRANT MIROIR
    function getPatrimoineRowsForRegion(region) {
      if (region === "wallonie") {
        return [
          { code: "A++", unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
          { code: "A+",  unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
          { code: "A",   unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
          { code: "B",   unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
          { code: "C",   unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
          { code: "D",   unit: "PEB", isPos: true,  pebTag: "E. VIGILANCE" },
          { code: "E",   unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" },
          { code: "F",   unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" },
          { code: "G",   unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" }
        ];
      }
      if (region === "flandre") {
        return [
          { code: "A+", unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
          { code: "A",  unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
          { code: "B",  unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
          { code: "C",  unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
          { code: "D",  unit: "PEB", isPos: true,  pebTag: "E. VIGILANCE" },
          { code: "E",  unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" },
          { code: "F",  unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" }
        ];
      }
      // Bruxelles par défaut (7 classes : A à G)
      return [
        { code: "A", unit: "PEB", isPos: true,  pebTag: "E. CIBLE PEB" },
        { code: "B", unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
        { code: "C", unit: "PEB", isPos: true,  pebTag: "E. TAMPON PEB" },
        { code: "D", unit: "PEB", isPos: true,  pebTag: "E. VIGILANCE" },
        { code: "E", unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" },
        { code: "F", unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" },
        { code: "G", unit: "PEB", isPos: false, pebTag: "E. CRASH PEB" }
      ];
    }

    function buildQuadrantHTML(which, isZoomed) {
      const isPatrimoine = which === "patrimoine";

      const rows = isPatrimoine
        ? getPatrimoineRowsForRegion(appState.pebRegion)
        : [
            { code: "E6", unit: "CONQUÊTE",      isPos: true,  pebTag: "E. CONQUÊTE" },
            { code: "E5", unit: "MAÎTRISE",      isPos: true,  pebTag: "E. MAÎTRISE" },
            { code: "E4", unit: "STABILITÉ",     isPos: true,  pebTag: "E. STABILITÉ" },
            { code: "E3", unit: "INSTABILITÉ",   isPos: false, pebTag: "E. STRESS" },
            { code: "E2", unit: "DÉSENGAGEMENT", isPos: false, pebTag: "E. ÉPUISEMENT" },
            { code: "E1", unit: "EFFONDREMENT",  isPos: false, pebTag: "E. BURNOUT" }
          ];

      const cols = isPatrimoine ? ["B1", "B2", "B3", "B4", "B5", "B6"] : ["C1", "C2", "C3", "C4", "C5", "C6"];
      const axisLine1 = isPatrimoine ? "BRIQUE" : "COMPÉTENCE";
      const axisLine2 = isPatrimoine
        ? ["inexploitée", "mal exploitée", "sous-exploitée", "bien exploitée", "avec services", "avec expériences"]
        : ["absentes", "limitées", "réactives", "spécialisées", "systémiques", "de leadership"];

      const tileSubLabels = isPatrimoine
        ? ["B. inexploitée", "B. mal exploitée", "B. sous-exploitée", "B. bien exploitée", "B. avec services", "B. avec expériences"]
        : ["C. absentes", "C. limitées", "C. réactives", "C. spécialisées", "C. systémiques", "C. de leadership"];

      const activeR = isPatrimoine ? Math.min(appState.selectedPatrimoineRow, rows.length - 1) : Math.min(appState.selectedPiloteRow, 5);
      const activeC = isPatrimoine ? appState.selectedPatrimoineCol : appState.selectedPiloteCol;

      const isWalloniePat = isPatrimoine && appState.pebRegion === "wallonie";
      const isFlandrePat  = isPatrimoine && appState.pebRegion === "flandre";
      const topCount = isPatrimoine ? rows.filter(x => x.isPos).length : 3;
      const totalGridRows = rows.length + 1;
      const axisHRow = topCount + 1;
      const rowMinHeight = isWalloniePat ? 52 : 56;
      const axisBandHeight = isWalloniePat ? 58 : 54;
      const gridRowsCss = `repeat(${topCount}, minmax(${rowMinHeight}px, auto)) ${axisBandHeight}px repeat(${rows.length - topCount}, minmax(${rowMinHeight}px, auto))`;

      const axisVModCls = isPatrimoine
        ? (isWalloniePat ? " oled-axis-v--patrimoine-wallonie" : (isFlandrePat ? " oled-axis-v--patrimoine-flandre" : " oled-axis-v--patrimoine"))
        : "";
      let gridHtml = `<div class="oled-axis-v${axisVModCls}" style="grid-row: 1 / ${totalGridRows + 1};"></div>`;

      rows.forEach((rowObj, r) => {
        const gridRow = r < topCount ? r + 1 : r + 2;
        for (let c = 0; c < 3; c++) {
          gridHtml += renderMirrorCell(which, r, c, gridRow, c + 1, rowObj, cols[c], tileSubLabels[c], activeR, activeC, isZoomed);
        }
        const hasVerticalSep = (r !== topCount - 1) && (r !== rows.length - 1);
        let extraCellStyle = "";
        if (r === topCount - 1) {
          extraCellStyle = " justify-content:flex-start; padding-top:5px;";
        } else if (r === topCount) {
          extraCellStyle = " justify-content:flex-end; padding-bottom:5px;";
        }
        gridHtml += `<div class="axis-v-cell ${hasVerticalSep ? 'has-sep' : ''}" style="grid-row:${gridRow}/${gridRow+1};${extraCellStyle}">
          <span class="axis-v-code">${rowObj.code}</span>
          <span class="axis-v-unit">${rowObj.unit}</span>
        </div>`;
        for (let c = 3; c < 6; c++) {
          gridHtml += renderMirrorCell(which, r, c, gridRow, c + 2, rowObj, cols[c], tileSubLabels[c], activeR, activeC, isZoomed);
        }
      });

      gridHtml += `<div class="oled-axis-h" style="grid-row: ${axisHRow} / ${axisHRow + 1};">
        ${[0,1,2].map(i => `<div class="axis-h-cell ${i < 2 ? 'has-sep' : ''}"><span class="axis-h-code">${cols[i]}</span><span class="axis-h-line1">${axisLine1}</span><span class="axis-h-line2">${axisLine2[i]}</span></div>`).join("")}
        <div></div>
        ${[3,4,5].map(i => `<div class="axis-h-cell ${i < 5 ? 'has-sep' : ''}"><span class="axis-h-code">${cols[i]}</span><span class="axis-h-line1">${axisLine1}</span><span class="axis-h-line2">${axisLine2[i]}</span></div>`).join("")}
      </div>`;

      gridHtml += `<div class="glass-dome-orb" style="grid-row: ${axisHRow} / ${axisHRow + 1};" title="${isPatrimoine ? 'Classe brique · Classe énergétique' : 'Classe compétence · Classe énergétique'}">
        ${buildCenterDomedOrbSVG(which)}
      </div>`;

      return `
        <div class="iphone-oled-bezel">
          <!-- ZONES SUPÉRIEURES SUR 2 LIGNES : DÉCROCHAGE (NO-GO), PERFORMANCE/RENTABILITÉ (GO) ET CONQUÊTE (GO) -->
          <div class="zone-header-grid">
            <div style="grid-column: 1 / 4; color:#fb923c; text-align:left;" class="zone-two-line">
              <span>◂ ZONE ${!isPatrimoine ? '<strong style="background:rgba(220,38,38,0.18);color:#fca5a5;border:1px solid #f87171;padding:1px 5px;border-radius:4px;font-size:7.2px;margin-left:3px;letter-spacing:0.06em;">NO-GO</strong>' : ''}</span>
              <span style="white-space:nowrap; display:inline-flex; align-items:center;">DE DÉCROCHAGE<button type="button" class="v137-zone-i" onclick="event.stopPropagation(); showGlossary('zone_decrochage')" title="Comprendre cette zone">i</button></span>
            </div>
            <div></div>
            <div style="grid-column: 5 / 7; color:#a3e635; text-align:left;" class="zone-two-line">
              <span>ZONE ${!isPatrimoine ? '<strong style="background:rgba(132,204,22,0.18);color:#bef264;border:1px solid #a3e635;padding:1px 5px;border-radius:4px;font-size:7.2px;margin-left:3px;letter-spacing:0.06em;">GO</strong>' : ''} ▸</span>
              <span style="white-space:nowrap; display:inline-flex; align-items:center;">${isPatrimoine ? "DE RENTABILITÉ" : "DE PERFORMANCE"}<button type="button" class="v137-zone-i" onclick="event.stopPropagation(); showGlossary('${isPatrimoine ? 'zone_rentabilite' : 'zone_performance'}')" title="Comprendre cette zone">i</button></span>
            </div>
            <div style="grid-column: 7 / 8; color:#facc15; text-align:right; overflow:hidden;" class="zone-two-line">
              <span>${!isPatrimoine ? '<strong style="background:rgba(132,204,22,0.18);color:#bef264;border:1px solid #a3e635;padding:1px 5px;border-radius:4px;font-size:7.2px;margin-right:3px;letter-spacing:0.06em;">GO</strong>' : ''}◂ ZONE</span>
              <span style="font-size:7.3px; letter-spacing:0.03em; white-space:nowrap; display:inline-flex; align-items:center; justify-content:flex-end;">DE CONQUÊTE<button type="button" class="v137-zone-i" onclick="event.stopPropagation(); showGlossary('zone_conquete')" title="Comprendre la Zone de Conquête">i</button></span>
            </div>
          </div>

          <div class="iphone-matrix-grid" style="grid-template-rows: ${gridRowsCss};">${gridHtml}</div>

          <!-- ZONES INFÉRIEURES SUR 2 LIGNES ("ZONE" EN LIGNE 1) ALIGNÉES À GAUCHE -->
          <div class="zone-header-grid" style="margin-top:8px;">
            <div style="grid-column: 1 / 4; color:#f87171; text-align:left;" class="zone-two-line">
              <span>◂ ZONE ${!isPatrimoine ? '<strong style="background:rgba(220,38,38,0.18);color:#fca5a5;border:1px solid #f87171;padding:1px 5px;border-radius:4px;font-size:7.2px;margin-left:3px;letter-spacing:0.06em;">NO-GO</strong>' : ''}</span>
              <span style="white-space:nowrap;">DE DOUBLE CRASH</span>
            </div>
            <div></div>
            <div style="grid-column: 5 / 8; color:#a1a1aa; text-align:left;" class="zone-two-line">
              <span>ZONE ${!isPatrimoine ? '<strong style="background:rgba(220,38,38,0.18);color:#fca5a5;border:1px solid #f87171;padding:1px 5px;border-radius:4px;font-size:7.2px;margin-left:3px;letter-spacing:0.06em;">NO-GO</strong>' : ''} ▸</span>
              <span style="white-space:nowrap;">${isPatrimoine ? "MIRAGE" : "DE SURVIE"}</span>
            </div>
          </div>
        </div>
      `;
    }

    function isQuadrantCellFreeExample(which, rowCode, colCode) {
      const code = `${rowCode}·${colCode}`;
      if (which === "patrimoine") {
        return ["F·B1", "E·B2", "C·B4", "A·B6"].includes(code);
      }
      return ["E2·C1", "E3·C2", "E4·C4", "E6·C6"].includes(code);
    }

    function handleQuadrantTileClick(which, r, c, isFree) {
      if (which === "patrimoine") {
        appState.selectedPatrimoineRow = r;
        appState.selectedPatrimoineCol = c;
      } else {
        appState.selectedPiloteRow = r;
        appState.selectedPiloteCol = c;
      }
      appState.quadrantDrawerOpen = true;
      if (appState.focusView && appState.focusView.type === "quadrant_zoom") {
        renderCockpit();
        return;
      }
      renderCockpit();
    }

    function renderMirrorCell(which, r, c, gridRow, gridCol, rowObj, colCode, colLabel, activeR, activeC, isZoomed) {
      const isPatrimoine = which === "patrimoine";
      const isConf = rowObj.isPos;
      const isE1Burnout = (!isPatrimoine && rowObj.code === "E1" && c >= 3);
      const isCrashPeb = (isPatrimoine && rowObj.pebTag === "E. CRASH PEB");

      let tileCls = "tile-mirror-orange";
      if ((r === 0 && (c === 4 || c === 5)) || (!isPatrimoine && r === 1 && (c === 4 || c === 5))) {
        tileCls = "tile-mirror-gold";
      } else if (isE1Burnout) {
        tileCls = "tile-mirror-burnout";
      } else if (isConf && c >= 3) {
        tileCls = "tile-mirror-green";
      } else if (!isConf && c <= 2) {
        tileCls = "tile-mirror-red";
      } else if (!isConf && c >= 3) {
        tileCls = "tile-mirror-grey";
      }

      const isSel = (activeR === r && activeC === c);
      const isFree = isQuadrantCellFreeExample(which, rowObj.code, colCode);
      const isLockedForVisitor = !isFree;

      let label = colLabel;
      if (r === 0 && c === 4) {
        label = isPatrimoine ? "Bâtiment trophée" : "Champion";
      } else if (r === 0 && c === 5) {
        label = isPatrimoine ? "Bâtiment trophée" : "Champion";
      } else if (!isPatrimoine && r === 1 && (c === 4 || c === 5)) {
        label = "Athlète";
      }

      const cellTag = rowObj.pebTag;
      let tagColor = "#05070c";
      let tagStyleExtra = "";
      if (isCrashPeb) {
        tagColor = (c >= 3) ? "#ef4444" : "#ff9494";
      } else if (!isPatrimoine) {
        if (rowObj.code === "E6") {
          if (c === 4 || c === 5) {
            tagColor = "#fde047";
            tagStyleExtra = "font-weight:400; background:rgba(28, 16, 2, 0.80); padding:1px 5px; border-radius:4px; border:0.5px solid rgba(253, 224, 71, 0.45);";
          } else {
            tagColor = "#fde047";
            tagStyleExtra = "font-weight:400; text-shadow:0 1px 2px rgba(0,0,0,0.65);";
          }
        } else if (rowObj.code === "E5") {
          if (c === 4 || c === 5) {
            tagColor = "#fde047";
            tagStyleExtra = "font-weight:400; background:rgba(28, 16, 2, 0.80); padding:1px 5px; border-radius:4px; border:0.5px solid rgba(253, 224, 71, 0.45);";
          } else if (c >= 3) {
            tagColor = "#a3e635";
            tagStyleExtra = "font-weight:400; background:rgba(4, 24, 10, 0.82); padding:1px 5px; border-radius:4px; border:0.5px solid rgba(163, 230, 53, 0.42);";
          } else {
            tagColor = "#bef264";
            tagStyleExtra = "font-weight:400; text-shadow:0 1px 2px rgba(0,0,0,0.65);";
          }
        } else if (rowObj.code === "E4") {
          tagColor = "#022c16";
          tagStyleExtra = "font-weight:500;";
        } else if (rowObj.code === "E3") {
          tagColor = (c >= 3) ? "#fb923c" : "#fdba74";
        } else if (rowObj.code === "E2") {
          tagColor = (c >= 3) ? "#ef4444" : "#ff9494";
        } else if (rowObj.code === "E1") {
          tagColor = "#f0abfc";
        }
      }

      const lockBadgeHtml = isLockedForVisitor ? `
        <span title="${appState.isAdminMode ? 'Cadenas visible pour les visiteurs (250 €) · Ouvert pour vous en mode Admin' : 'Position verrouillée · Pass Diagnostic Cadrans (250 €)'}"
              style="position:absolute; top:3px; right:3px; z-index:5; width:14px; height:14px; border-radius:4px; background:rgba(4,7,15,0.86); border:1px solid rgba(244,213,141,0.75); display:flex; align-items:center; justify-content:center; box-shadow:0 1px 4px rgba(0,0,0,0.85);">
          <svg width="8.5" height="8.5" viewBox="0 0 24 24" fill="none" stroke="#f4d58d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2"/>
            <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
          </svg>
        </span>
      ` : `
        <span title="Exemple gratuit ouvert à tous"
              style="position:absolute; top:3px; right:3px; z-index:5; padding:0 3.5px; border-radius:3px; background:rgba(4,47,36,0.88); border:1px solid rgba(52,211,153,0.75); color:#6ee7b7; font-size:5.8px; font-weight:700; letter-spacing:0.05em;">
          EX
        </span>
      `;

      const onClickJs = `handleQuadrantTileClick('${which}', ${r}, ${c}, ${isFree});`;

      return `
        <div class="oled-tile ${tileCls} ${isSel?'is-selected':''}" style="grid-column:${gridCol}/${gridCol+1}; grid-row:${gridRow}/${gridRow+1};" onclick="${onClickJs}">
          ${lockBadgeHtml}
          <span class="oled-tile-code">${rowObj.code}·${colCode}</span>
          <span class="oled-tile-sub">${label}</span>
          <span class="oled-tile-tag" style="color:${tagColor}; ${tagStyleExtra}">${cellTag}</span>
        </div>
      `;
    }
