/* ===== TEHA MODULE · js/panneau-4-trajectoires.js ===== 
 * Panneau 4 · RÉFLEXION / TRAJECTOIRES (mode « reflexion »).
 * Le script principal v148 ne contient AUCUN code propre au panneau 4 : sa logique (lignes de réflexion V122/V147, bilan gains/pertes)
 * vit dans la couche V118 (IIFE à variables privées, non découpable sans modifier le code). Ce fichier héberge donc, dans l'ordre d'origine :
 *   1) V118 · moteur « 7 panneaux-boutiques » (PANELS_7, état local, renderCustomPanel pour les 7 panneaux, navigation)
 *   2) V120 · détection session admin (?admin=1 / Ctrl+Shift+A)
 *   3) V121 · en-tête de panneau actif, modale « Créer mon cockpit », jauge VICAM (v127)
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

  /* =====================================================================
       V118 · MOTEUR ESPACE PRO À 7 PANNEAUX-BOUTIQUES (100 % LOCAL)
  ===================================================================== */
    (function () {
      const STORAGE_KEY = "teha_v118_local_pro_state_v1";

      const PANELS_7 = [
        {
          id: "revelation",
          num: "1",
          shortTitle: "PANNEAU DE<br/>LA RÉVÉLATION TEHA™",
          fullTitle: "PANNEAU DE LA RÉVÉLATION TEHA™",
          subtitle: "Bâtiment Trophée & pertes révélées",
          priceLabel: "0,68 €/jour · 250 €/an",
          cumulLabel: "",
          cockpitMode: "trophy",
          videoNote: "Capsule Tom · Comment révéler les pertes cachées de son immeuble",
          benefits: "Tableau multi-biens évolutif où vous encodez vos pertes révélées et voyez en miroir le modèle Classe A."
        },
        {
          id: "position",
          num: "2",
          shortTitle: "PANNEAU DE LA<br/>CARTOGRAPHIE DES PERTES TEHA™",
          fullTitle: "PANNEAU DE LA CARTOGRAPHIE DES PERTES TEHA™",
          subtitle: "Quadrant du Patrimoine (Ligne Énergie · Colonne Brique)",
          priceLabel: "0,68 €/jour · 250 €/an",
          cumulLabel: "",
          cockpitMode: "quadrants",
          videoNote: "Capsule Tom · Lire la Double Perte avant ou après achat",
          benefits: "78 positions (Patrimoine + Décision) pour situer un bien avant d'acheter (ex. E·B3) et détecter ses codes de perte."
        },
        {
          id: "cam",
          num: "3",
          shortTitle: "PANNEAU DES<br/>MODÈLES DE PERFORMANCE TEHA™",
          fullTitle: "PANNEAU DES MODÈLES DE PERFORMANCE TEHA™",
          subtitle: "Modèles de performance & écarts (vs Classe A)",
          priceLabel: "1,37 €/jour · 500 €/an",
          cumulLabel: "",
          cockpitMode: "cams",
          videoNote: "Capsule Tom · Chiffrer les angles morts avec les disques CAM",
          benefits: "Relie chaque bien aux disques (Brique, PEB, Énergie, Facture…) pour chiffrer au centime près les pertes cachées."
        },
        {
          id: "connexion",
          num: "4",
          shortTitle: "PANNEAU DES<br/>JARGONS &amp; DE VEILLE TEHA™",
          fullTitle: "PANNEAU DES JARGONS & DE VEILLE TEHA™",
          subtitle: "Décryptage du jargon, veille prix/tech/normes & connexion qualifiée",
          priceLabel: "2,74 €/jour · 1 000 €/an",
          cumulLabel: "",
          cockpitMode: "babel",
          videoNote: "Capsule Tom · Tours de Babel, jargon & tickets experts",
          benefits: "Décryptage des 28 acteurs du bâtiment et ouverture de tickets de mise en relation qualifiée."
        },
        {
          id: "biopat",
          num: "5",
          shortTitle: "PANNEAU DE<br/>PILOTER SES DÉCISIONS TEHA™",
          fullTitle: "PILOTER SES DÉCISIONS",
          subtitle: "Repérer sa zone · Charger ses batteries · Élever sa compétence · Tenir la Zone 5–6 avec le Double Staff",
          priceLabel: "6,85 €/jour · 2 500 €/an",
          cumulLabel: "",
          cockpitMode: "genesis",
          videoNote: "Capsule · Repérer sa zone, charger ses batteries et tenir la Zone 5–6",
          benefits: "Repérer sa zone de décision (5–6), charger ses 6 Batteries MEP, élever sa compétence face aux 28 acteurs et activer le Double Staff."
        },
        {
          id: "reflexion",
          num: "6",
          shortTitle: "PANNEAU DE<br/>LA CONVERSION TEHA™",
          fullTitle: "PANNEAU DE LA CONVERSION TEHA™",
          subtitle: "Conversion des pertes en enveloppe",
          priceLabel: "1,37 €/jour · 500 €/an",
          cumulLabel: "",
          cockpitMode: "reflexion",
          videoNote: "Capsule Tom · Comparer gains industrialisés vs pertes industrialisées",
          benefits: "Une fois toutes les pertes identifiées, priorisez leur conversion vers la Classe A avant de rencontrer les experts."
        },
        {
          id: "engagement",
          num: "7",
          shortTitle: "PANNEAU DU<br/>COCKPIT LOUNGE TEHA™",
          fullTitle: "PANNEAU DU COCKPIT LOUNGE TEHA™",
          subtitle: "Rendez-vous qualifiés (En ligne & Présentiel) · 5 Univers",
          priceLabel: "Offre Partenaire",
          cumulLabel: "",
          cockpitMode: "engagement",
          videoNote: "Capsule · Réservation en 5 temps & Ticket expert pré-encodé",
          benefits: "Rencontres professionnelles qualifiées (En ligne & Présentiel) dans les 5 salles dédiées (Brique, Énergie, PEB, Lead, Staff des Décideurs) via ticket expert pré-encodé."
        }
      ];

      function defaultProState() {
        return {
          activePanelId: "revelation",
          activePropertyId: "prop-tom-1",
          properties: [
            {
              id: "prop-tom-1",
              name: "bâtiment de Tom",
              peb: "F",
              brique: "B2",
              targetPeb: "A",
              targetBrique: "B6",
              surface: 380,
              annualLoss: 20600,
              worksBudget: 65000,
              annualGainTarget: 28400,
              promiseText: "Réduire mes pertes PEB et passer l'immeuble de Tom en trajectoire Classe A sur 12 mois.",
              promiseDate: "",
              vicamPct: 25
            },
            {
              id: "prop-tom-2",
              name: "Bien #2 · Appartement de Tom (Ixelles)",
              peb: "E",
              brique: "B3",
              targetPeb: "A",
              targetBrique: "B6",
              surface: 95,
              annualLoss: 9200,
              worksBudget: 28000,
              annualGainTarget: 13500,
              promiseText: "Optimiser la performance énergétique avant revente ou remise en location.",
              promiseDate: "",
              vicamPct: 25
            }
          ],
          videoUrls: {},
          stripeUrls: {
            revelation: "",
            position: "",
            cam: "",
            reflexion: "",
            engagement: "",
            connexion: "",
            biopat: "",
            agence_pro: ""
          },
          lastSavedAt: new Date().toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" })
        };
      }

      function loadProState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return defaultProState();
          const parsed = JSON.parse(raw);
          return Object.assign(defaultProState(), parsed);
        } catch (e) {
          return defaultProState();
        }
      }

      window.v118State = loadProState();

      function saveProState() {
        try {
          window.v118State.lastSavedAt = new Date().toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(window.v118State));
          const badge = document.getElementById("v118SaveBadge");
          if (badge) badge.textContent = "● Local · Sauvegardé (" + window.v118State.lastSavedAt + ")";
        } catch (e) {}
      }

      function getActiveProperty() {
        return window.v118State.properties.find(p => p.id === window.v118State.activePropertyId) || window.v118State.properties[0];
      }

      function fmtEur(n) {
        return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
      }

      window.v118SelectProperty = function (id) {
        window.v118State.activePropertyId = id;
        saveProState();
        renderV118Chrome();
        if (window.v118State.activePanelId === "reflexion" || window.v118State.activePanelId === "engagement") {
          renderCustomPanel(window.v118State.activePanelId);
        }
      };

      window.v118AddPropertyPrompt = function () {
        const name = prompt("Nom du nouveau bien (ex. Bien #2 · Immeuble Ixelles) :");
        if (!name || !name.trim()) return;
        const id = "prop-" + Date.now();
        window.v118State.properties.push({
          id,
          name: name.trim(),
          peb: "E",
          brique: "B3",
          targetPeb: "A",
          targetBrique: "B6",
          surface: 120,
          annualLoss: 14500,
          worksBudget: 50000,
          annualGainTarget: 21000,
          promiseText: "Positionner et optimiser ce bien avant décision.",
          promiseDate: "",
          vicamPct: 25
        });
        window.v118State.activePropertyId = id;
        saveProState();
        renderV118Chrome();
        if (window.v118State.activePanelId === "reflexion" || window.v118State.activePanelId === "engagement") {
          renderCustomPanel(window.v118State.activePanelId);
        }
      };

      window.v118ExportBackup = function () {
        const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data: window.v118State }, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "teha-espace-pro-sauvegarde.json";
        a.click();
        URL.revokeObjectURL(a.href);
      };

      window.v118ToggleAdmin = function () {
        if (typeof appState !== "undefined") {
          appState.isAdminMode = !appState.isAdminMode;
          if (typeof renderCockpit === "function") renderCockpit();
        }
        renderV118Chrome();
      };

      window.v118OpenPanel = function (panelId) {
        const panel = PANELS_7.find(p => p.id === panelId) || PANELS_7[0];
        window.v118State.activePanelId = panel.id;
        saveProState();

        const chassis = document.getElementById("tehaInnerChassis");
        if (chassis) chassis.classList.add("is-panel-only-mode");
        document.body.classList.toggle("is-panel-7-active", panel.id === "biopat");

        if (panel.id === "reflexion" || panel.id === "engagement") {
          if (typeof appState !== "undefined") {
            appState.focusView = null;
            appState.pendingChoiceMode = null;
          }
          renderCustomPanel(panel.id);
          renderV118Chrome();
          return;
        }

        if (typeof setCockpitMode === "function") {
          setCockpitMode(panel.cockpitMode);
        }
        renderV118Chrome();
      };

      window.v124ClosePanelMode = function () {
        const chassis = document.getElementById("tehaInnerChassis");
        const panel1 = PANELS_7.find(p => p.id === "revelation") || PANELS_7[0];
        window.v118State.activePanelId = panel1.id;
        saveProState();
        if (typeof appState !== "undefined") {
          appState.focusView = null;
          appState.pendingChoiceMode = null;
        }
        if (chassis) {
          chassis.classList.remove("is-panel-only-mode");
          chassis.classList.remove("is-focus-mode");
          chassis.classList.remove("is-choice-mode");
        }
        document.body.classList.remove("is-panel-7-active");
        if (typeof setCockpitMode === "function") {
          setCockpitMode(panel1.cockpitMode);
        }
        renderV118Chrome();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      window.v124StepPanel = function (delta) {
        const idx = PANELS_7.findIndex(p => p.id === window.v118State.activePanelId);
        const cur = idx >= 0 ? idx : 0;
        const nextIdx = (cur + delta + PANELS_7.length) % PANELS_7.length;
        window.v118OpenPanel(PANELS_7[nextIdx].id);
      };

      function ensureV122ReflectionRows(prop) {
        if (!Array.isArray(prop.reflectionRows) || prop.reflectionRows.length === 0) {
          prop.reflectionRows = [
            {
              lossCode: "F · B2",
              lossDesc: "Surfacturation électrique : contrat maintenu alors que la puissance est inférieure à 56 kVA.",
              status: "imm",
              targetPosCode: "C · B3",
              targetDecCode: "E5 · C5",
              recommendation: "connexion",
              validated: false
            },
            {
              lossCode: "E · B2",
              lossDesc: "Charges communes non ventilées entre les lots du bâtiment.",
              status: "fac",
              targetPosCode: "C · B4",
              targetDecCode: "E5 · C4",
              recommendation: "both",
              validated: false
            },
            {
              lossCode: "G · B1",
              lossDesc: "Travaux énergétiques planifiés sans arbitrage sur les aides et le phasage fiscal.",
              status: "moy",
              targetPosCode: "B · B4",
              targetDecCode: "E6 · C5",
              recommendation: "biopat",
              validated: false
            }
          ];
        }
        prop.reflectionRows.forEach(r => {
          if (!r.targetPosCode) r.targetPosCode = "C · B3";
          if (!r.targetDecCode) r.targetDecCode = "E5 · C5";
          if (!r.recommendation) r.recommendation = "connexion";
          if (typeof r.validated !== "boolean") r.validated = false;
        });
        return prop.reflectionRows;
      }

      window.v147UpdateTargetPos = function (rowIdx, val) {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        if (!rows[rowIdx]) return;
        rows[rowIdx].targetPosCode = val;
        saveProState();
      };

      window.v147UpdateTargetDec = function (rowIdx, val) {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        if (!rows[rowIdx]) return;
        rows[rowIdx].targetDecCode = val;
        saveProState();
      };

      window.v122UpdateRowStatus = function (rowIdx, val) {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        if (!rows[rowIdx]) return;
        rows[rowIdx].status = val;
        saveProState();
        renderCustomPanel("reflexion");
      };

      window.v149UpdateRecommendation = function (rowIdx, val) {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        if (!rows[rowIdx]) return;
        rows[rowIdx].recommendation = val;
        saveProState();
      };

      window.v149ToggleValidation = function (rowIdx, isChecked) {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        if (!rows[rowIdx]) return;
        rows[rowIdx].validated = Boolean(isChecked);
        saveProState();
        renderCustomPanel("reflexion");
      };

      window.v122AddDemoLoss = function () {
        const p = getActiveProperty();
        const rows = ensureV122ReflectionRows(p);
        const samples = [
          {
            lossCode: "POS-F05 · DEC-27",
            lossDesc: "Clause d'assurance doublon non repérée faute de relecture des conditions particulières.",
            status: "fac",
            targetPosCode: "C · B4",
            targetDecCode: "E5 · C4",
            recommendation: "connexion",
            validated: false
          },
          {
            lossCode: "F · B1",
            lossDesc: "Décision d'emprunt prise sous pression sans alignement avec la saison patrimoniale.",
            status: "dif",
            targetPosCode: "B · B4",
            targetDecCode: "E6 · C5",
            recommendation: "both",
            validated: false
          }
        ];
        rows.push(samples[rows.length % samples.length]);
        saveProState();
        renderCustomPanel("reflexion");
      };

      function renderCustomPanel(panelId) {
        const screen = document.getElementById("oledScreen");
        const heading = document.getElementById("panelMainHeading");
        const p = getActiveProperty();
        if (!screen) return;

        if (panelId === "reflexion") {
          if (heading) heading.textContent = "6. PANNEAU DE LA CONVERSION TEHA™ — PERTES, STATUT, POSITIONS CIBLES & RECOMMANDATIONS";
          const rows = ensureV122ReflectionRows(p);
          const posOptions = ["A · B4", "B · B4", "C · B4", "C · B3", "D · B3", "E · B2", "F · B2", "G · B1"];
          const decOptions = ["E6 · C6", "E6 · C5", "E5 · C5", "E5 · C4", "E4 · C4", "E3 · C3", "E2 · C2", "E1 · C1"];
          const doneCount = rows.filter(r => r.validated).length;

          const rowsHtml = rows.map((r, idx) => {
            const posOptsHtml = posOptions.map(c => `<option value="${c}" ${r.targetPosCode === c ? "selected" : ""}>${c}</option>`).join("");
            const decOptsHtml = decOptions.map(c => `<option value="${c}" ${r.targetDecCode === c ? "selected" : ""}>${c}</option>`).join("");
            return `
              <tr style="${r.validated ? 'background:rgba(16,185,129,0.08);' : ''}">
                <td>
                  <span class="v122-loss-code">${r.lossCode}</span>
                  <div style="font-size:11px; color:#cbd5e1; line-height:1.38;">${r.lossDesc}</div>
                </td>
                <td>
                  <select class="v122-status-sel ${r.status}" onchange="v122UpdateRowStatus(${idx}, this.value)">
                    <option value="imm" ${r.status === "imm" ? "selected" : ""}>Immédiatement convertible</option>
                    <option value="fac" ${r.status === "fac" ? "selected" : ""}>Facilement convertible</option>
                    <option value="moy" ${r.status === "moy" ? "selected" : ""}>Moyennement convertible</option>
                    <option value="dif" ${r.status === "dif" ? "selected" : ""}>Difficilement convertible</option>
                  </select>
                </td>
                <td>
                  <select class="v147-target-sel v147-target-sel--pos" onchange="v147UpdateTargetPos(${idx}, this.value)">
                    ${posOptsHtml}
                  </select>
                  <select class="v147-target-sel" onchange="v147UpdateTargetDec(${idx}, this.value)">
                    ${decOptsHtml}
                  </select>
                  <div style="font-size:9px; color:#94a3b8;">Haut : Brique · Bas : Décision</div>
                </td>
                <td>
                  <select class="v122-status-sel" style="border-color:rgba(244,213,141,0.5); color:#fde68a;" onchange="v149UpdateRecommendation(${idx}, this.value)">
                    <option value="connexion" ${r.recommendation === "connexion" ? "selected" : ""}>Panneau de la Connexion</option>
                    <option value="biopat" ${r.recommendation === "biopat" ? "selected" : ""}>Panneau de Pilotage Bio-Patrimonial</option>
                    <option value="both" ${r.recommendation === "both" ? "selected" : ""}>Les deux (Connexion + Bio-Pilotage)</option>
                  </select>
                </td>
                <td style="text-align:center;">
                  <label class="v147-check-item${r.validated ? " is-on" : ""}" style="justify-content:center; margin-bottom:5px;">
                    <input type="checkbox" ${r.validated ? "checked" : ""} onchange="v149ToggleValidation(${idx}, this.checked)"/>
                    <span>${r.validated ? "Validé" : "À faire"}</span>
                  </label>
                  ${r.validated
                    ? `<button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="width:100%; padding:4px 6px; font-size:8px;" onclick="v118OpenPanel('cam')">↻ Recalculer</button>`
                    : `<div style="font-size:8.5px; color:#94a3b8;">Retour vers Calculateurs après validation</div>`
                  }
                </td>
              </tr>
            `;
          }).join("");

          screen.innerHTML = `
            <div style="padding:18px; background:#010307; display:flex; flex-direction:column; gap:14px;">
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; padding:9px 14px; border-radius:9px; background:#030814; border:1px solid rgba(244,213,141,0.34);">
                <span style="font-size:10.5px; color:#e2e8f0;">Pertes converties &amp; validées : <strong style="color:#6ee7b7;">${doneCount} / ${rows.length}</strong></span>
                <span style="font-size:9.5px; color:#93c5fd;">Chaque validation renvoie vers les <strong>Calculateurs TEHA™</strong> pour recalculer votre position.</span>
              </div>
              <div class="v122-table-wrap">
                <table class="v122-ref-table">
                  <thead>
                    <tr>
                      <th style="width:26%;">Perte détectée (Codes)</th>
                      <th style="width:18%;">Statut de conversion</th>
                      <th style="width:18%;">Positions cibles (Brique &amp; Décision)</th>
                      <th style="width:22%;">Recommandation</th>
                      <th style="width:16%;">Validation</th>
                    </tr>
                  </thead>
                  <tbody>${rowsHtml}</tbody>
                </table>
              </div>

              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
                <span style="font-size:10px; color:#94a3b8;">Le chiffrage final des coûts se fait lors du contact avec les experts et du <strong>matching d'altitude</strong> (Tours de Babel).</span>
                <button type="button" class="cockpit-lux-btn" style="padding:7px 14px; font-size:9.5px;" onclick="v122AddDemoLoss()">+ Simuler un déclic automatique</button>
              </div>
            </div>
          `;
        } else if (panelId === "engagement") {
          if (heading) heading.textContent = "7. PANNEAU DU COCKPIT LOUNGE TEHA™ — 2 H → 30 MIN QUALIFIÉES";
          const mode = window.v150LoungeMode || "online";

          const SALLES = [
            { num: 1, title: "Experts de la Brique", img: "images/lounge_salle_1_brique.webp", desc: "Travaux, audit du bâti, humidité, gestion locative et achat/revente." },
            { num: 2, title: "Experts de l'Énergie", img: "images/lounge_salle_2_energie.webp", desc: "Chaudière, solaire, régulation, factures et puissance (> 56 kVA)." },
            { num: 3, title: "Experts de la PEB", img: "images/lounge_salle_3_peb.webp", desc: "Certificat PEB/EPC, trajectoire Classe A, primes et preuves documentaires." },
            { num: 4, title: "Experts Lead", img: "images/lounge_salle_4_lead.webp", desc: "Coordination de projet, réunions, contrats, communication et pilotage global." },
            { num: 5, title: "Staff des Décideurs", img: "images/lounge_salle_5_decideurs.webp", desc: "6 Batteries MEP, Pilot & Food, Pilot & Coffee et arbitrage GO / NO-GO." }
          ];

          const onlineRoomsHtml = SALLES.map(s => `
            <div style="border-radius:12px; overflow:hidden; background:#05070c; border:1px solid rgba(244,213,141,0.22); box-shadow:0 12px 32px rgba(0,0,0,0.55);">
              <div style="position:relative; width:100%;">
                <img src="${s.img}" alt="Salle ${s.num} — ${s.title}" style="width:100%; height:auto; display:block;" />
                <!-- Zone cliquable : Calendrier + Lien 'Voir la programmation et les prochaines réunions' -->
                <button type="button" aria-label="Voir la programmation et les prochaines réunions — Salle ${s.num}"
                  onclick="v150OpenMemberGateModal('Programmation & prochaines réunions — Salle ${s.num} (${s.title})')"
                  style="position:absolute; left:28%; top:55%; width:32%; height:18%; background:transparent; border:none; cursor:pointer;"></button>
                <!-- Zone cliquable : Entrée Pilote -->
                <button type="button" aria-label="Entrée Pilote — Salle ${s.num}"
                  onclick="v150OpenLoungeBookingModal('online','Salle ${s.num} — ${s.title} (Entrée Pilote)')"
                  style="position:absolute; left:83%; top:29%; width:10%; height:16%; background:transparent; border:none; cursor:pointer;"></button>
                <!-- Zone cliquable : Entrée Expert -->
                <button type="button" aria-label="Entrée Expert — Salle ${s.num}"
                  onclick="v150OpenLoungeBookingModal('online','Salle ${s.num} — ${s.title} (Entrée Expert)')"
                  style="position:absolute; left:83%; top:47%; width:10%; height:16%; background:transparent; border:none; cursor:pointer;"></button>
                <!-- Zone cliquable : Infos sur la salle -->
                <button type="button" aria-label="Infos sur la salle ${s.num}"
                  onclick="v150OpenRoomInfoModal(${s.num},'${s.title}','${s.desc}')"
                  style="position:absolute; left:83%; top:64%; width:10%; height:8%; background:transparent; border:none; cursor:pointer;"></button>
              </div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 14px; background:linear-gradient(90deg, rgba(8,12,20,0.98) 0%, rgba(15,23,42,0.95) 100%); border-top:1px solid rgba(244,213,141,0.16);">
                <div style="font-size:10.5px; color:#cbd5e1; line-height:1.35;">
                  <strong style="color:#f4d58d;">Salle ${s.num} · ${s.title}</strong> — ${s.desc}
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                  <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px; border-color:rgba(244,213,141,0.48); color:#f4d58d; display:inline-flex; align-items:center; gap:6px;" onclick="v150OpenRoomContactModal(${s.num},'${s.title}')">
                    <span aria-hidden="true">✉</span> Nous contacter à propos de cette salle
                  </button>
                </div>
              </div>
            </div>
          `).join("");

          const onsiteHtml = `
            <div style="padding:26px 22px; border-radius:12px; background:linear-gradient(180deg, rgba(8,14,26,0.96) 0%, rgba(2,5,12,0.99) 100%); border:1px solid rgba(244,213,141,0.38); text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px;">
              <div style="font-size:9px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">Cockpit Lounge TEHA™ · Présentiel</div>
              <div style="font-family:'Cinzel',Georgia,serif; font-size:20px; color:#fff; letter-spacing:0.05em;">Hôtel Partenaire 4–5 étoiles</div>
              <div style="max-width:620px; font-size:12px; color:#cbd5e1; line-height:1.55;">
                Les rencontres en présentiel (<strong>Pilot &amp; Food</strong>, <strong>Pilot &amp; Coffee</strong> et rendez-vous professionnels qualifiés) ont lieu dans notre hôtel partenaire 4–5 étoiles.<br/>
                <span style="color:#f4d58d;">L'adresse exacte, le calendrier et les modalités d'accès sont réservés aux membres et partenaires connectés.</span>
              </div>
              <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin-top:6px;">
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:9px 18px; font-size:9.5px; font-weight:700;" onclick="v150OpenMemberGateModal('Cockpit Lounge Présentiel — Hôtel Partenaire')">
                  Accès membres &amp; partenaires
                </button>
                <button type="button" class="cockpit-lux-btn" style="padding:9px 18px; font-size:9.5px; border-color:rgba(125,211,252,0.5); color:#bae6fd;" onclick="v150OpenLoungeBookingModal('onsite','Offre Partenaire — Présentiel')">
                  Demander l'Offre Partenaire
                </button>
              </div>
            </div>
          `;

          screen.innerHTML = `
            <div style="padding:18px; background:#010307; display:flex; flex-direction:column; gap:16px;">
              <!-- SÉLECTEUR EN LIGNE (EN PREMIER) / PRÉSENTIEL -->
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <button type="button" class="cockpit-lux-btn ${mode === "online" ? "cockpit-lux-btn--gold" : ""}" style="padding:11px 14px; font-size:10.5px; font-weight:600; justify-content:center; gap:7px;" onclick="v150SetLoungeMode('online')">
                  💻 Cockpit Lounge · En ligne (5 Salles)
                </button>
                <button type="button" class="cockpit-lux-btn ${mode === "onsite" ? "cockpit-lux-btn--gold" : ""}" style="padding:11px 14px; font-size:10.5px; font-weight:600; justify-content:center; gap:7px;" onclick="v150SetLoungeMode('onsite')">
                  🏨 Cockpit Lounge · Présentiel (Hôtel 4–5★)
                </button>
              </div>

              <div style="padding:18px 20px; border-radius:12px; background:linear-gradient(135deg, rgba(5,11,24,0.97) 0%, rgba(10,22,42,0.94) 55%, rgba(5,11,24,0.97) 100%); border:1px solid rgba(244,213,141,0.38); box-shadow:inset 0 0 32px rgba(56,189,248,0.06); text-align:center; display:flex; flex-direction:column; align-items:center; gap:9px;">
                <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">
                  Rencontres professionnelles qualifiées · Concept Matching d'attitude
                </div>
                <div style="font-family:'Cinzel',Georgia,serif; font-size:clamp(18px,2.4vw,26px); font-weight:600; color:#f4d58d; letter-spacing:0.03em; line-height:1.25;">
                  Remplacer 2 h de réunion par 30 minutes qualifiées
                </div>
                <div style="max-width:720px; font-size:11.5px; color:#cbd5e1; line-height:1.5;">
                  Ici, personne ne perd 2 heures à découvrir un dossier. Grâce au <strong style="color:#fff;">ticket expert pré-encodé</strong> (3 coordonnées : <em>patrimoine, décision, angle mort</em> + photos + choix binaire <strong style="color:#6ee7b7;">GO / NO-GO</strong>), la demande rencontre naturellement la réponse à la bonne assiette — <strong style="color:#f4d58d;">chacun gagne avant la rencontre</strong>.
                </div>
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:4px;">
                  <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px; border-color:rgba(125,211,252,0.48); color:#bae6fd;" onclick="v150OpenVideoGuideModal('client')">▶ Vidéo d'accueil (90 s)</button>
                  <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px; border-color:rgba(244,213,141,0.48); color:#fde68a;" onclick="v150OpenVideoGuideModal('expert')">▶ Guide Expert (45 s)</button>
                  <button type="button" class="cockpit-lux-btn" style="padding:6px 12px; font-size:8.8px; border-color:rgba(52,211,153,0.48); color:#6ee7b7;" onclick="v150OpenVerdictModal('Cockpit Lounge TEHA™', true)">Fiche Verdict 30 min</button>
                </div>
              </div>

              ${mode === "online"
                ? `<div style="display:flex; flex-direction:column; gap:18px;">${onlineRoomsHtml}</div>`
                : onsiteHtml
              }

              <!-- PROCÉDURE EN 5 TEMPS -->
              <div style="padding:13px 15px; border-radius:10px; background:#030814; border:1px solid rgba(125,211,252,0.28);">
                <div style="font-size:9px; color:#f4d58d; letter-spacing:0.14em; text-transform:uppercase; font-weight:700; margin-bottom:8px;">
                  Procédure de réservation en 5 temps (pour tout le monde)
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px; font-size:10px; color:#e2e8f0; line-height:1.35;">
                  <div style="padding:8px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.22);"><strong style="color:#f4d58d;">1.</strong> Ticket expert (3 positions + photos + choix binaire)</div>
                  <div style="padding:8px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.22);"><strong style="color:#f4d58d;">2.</strong> Réponse qualifiée de l'expert</div>
                  <div style="padding:8px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.22);"><strong style="color:#f4d58d;">3.</strong> Confirmation du matching par le client</div>
                  <div style="padding:8px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.22);"><strong style="color:#f4d58d;">4.</strong> Validation finale du créneau</div>
                  <div style="padding:8px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.22);"><strong style="color:#f4d58d;">5.</strong> Réunion 30 min &amp; fiche Verdict GO / NO-GO</div>
                </div>
              </div>
            </div>
          `;
        }
      }

            window.v133OpenModelisationInfoModal = function () {
        const modal = document.getElementById("infoModal");
        const content = document.getElementById("modalCardContent");
        if (!modal || !content) return;
        content.className = "modal-card";
        content.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
            <div>
              <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">MODÉLISATION TEHA™ · PANNEAU DE LA SAISON</div>
              <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:400;">Modélisation TEHA de votre bâtiment</h3>
            </div>
            <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:9px; font-size:12.5px; color:#e2e8f0; line-height:1.55;">
            <p>Cette modélisation regroupe les <strong>4 postes annuels et quotidiens</strong> de votre bâtiment :</p>
            <p>• <strong style="color:#fff;">Charges</strong> : 24 000 €/an (<strong>65,75 €/jour</strong>)</p>
            <p>• <strong style="color:#fff;">Prêts</strong> : 20 000 €/an (<strong>54,79 €/jour</strong>)</p>
            <p>• <strong style="color:#fff;">Travaux</strong> : 9 000 €/an (<strong>24,66 €/jour</strong>)</p>
            <p>• <strong style="color:#fff;">Expansion</strong> : 5 000 €/an (<strong>13,70 €/jour</strong>)</p>
            <p style="margin-top:4px; color:#f4d58d;">Total modélisé : <strong>58 000 €/an</strong> (<strong>158,90 €/jour</strong>). L'objectif des paliers VICAM est de couvrir tout ou partie de ces coûts grâce aux pertes récupérées.</p>
          </div>
        `;
        modal.classList.add("is-open");
      };

      window.v123OpenVicamInfoModal = function () {
        const modal = document.getElementById("infoModal");
        const content = document.getElementById("modalCardContent");
        if (!modal || !content) return;
        content.className = "modal-card";
        content.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
            <div>
              <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">DÉFINITION · PANNEAU DE SAISON</div>
              <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:400;">Qu'est-ce que les VICAM ?</h3>
            </div>
            <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
          </div>
          <div style="font-size:12.5px; color:#cbd5e1; line-height:1.6; display:flex; flex-direction:column; gap:9px;">
            <p>Les <strong style="color:#f4d58d;">VICAM</strong> mesurent la part de vos coûts annuels modélisés (charges, prêts, travaux, expansion) qui est effectivement couverte par la valeur récupérée et générée grâce à votre saison patrimoniale.</p>
            <p>• <strong style="color:#fff;">VICAM 25</strong> : 25 % des coûts couverts — premier cap rapide pour valider la dynamique.</p>
            <p>• <strong style="color:#fff;">VICAM 50</strong> : 50 % des coûts couverts — la moitié des dépenses annuelles est absorbée.</p>
            <p>• <strong style="color:#fff;">VICAM 75</strong> : 75 % des coûts couverts — trajectoire avancée d'autofinancement.</p>
            <p>• <strong style="color:#6ee7b7;">VICAM 100</strong> : 100 % des coûts couverts — le bâtiment cesse d'être un coût.</p>
          </div>
        `;
        modal.classList.add("is-open");
      };

      function renderV118Chrome() {
        const sel = document.getElementById("v118PropSelect");
        if (sel) {
          sel.innerHTML = window.v118State.properties.map(pr =>
            `<option value="${pr.id}" ${pr.id===window.v118State.activePropertyId ? "selected" : ""}>${pr.name} (${pr.peb}·${pr.brique})</option>`
          ).join("");
        }
        const adminBtn = document.getElementById("v118AdminBtn");
        if (adminBtn && typeof appState !== "undefined") {
          adminBtn.textContent = appState.isAdminMode ? "🔓 Admin (ouvert)" : "🔒 Mode Visiteur";
          adminBtn.classList.toggle("cockpit-lux-btn--gold", Boolean(appState.isAdminMode));
        }
        const nav = document.getElementById("v118PanelNav");
        if (nav) {
          nav.innerHTML = PANELS_7.map(p => {
            const parts = String(p.shortTitle || "").split(/<br\s*\/?>/i);
            const line1 = parts[0] || "PANNEAU DE";
            const line2 = parts[1] || "";
            return `
            <button type="button" class="v118-pnav-btn ${window.v118State.activePanelId===p.id ? "is-active" : ""}" onclick="v118OpenPanel('${p.id}')">
              <span class="v126-declic-gold-thin" style="font-size:8.2px; line-height:1.15; margin-bottom:2px;">Déclic PEB ${p.num}</span>
              <span style="display:inline-flex; align-items:center; justify-content:center; gap:4px; line-height:1.15;">
                <span class="v126-panel-dot" style="margin-right:0;"></span>
                <span class="v133-panneau-thin">${line1}</span>
              </span>
              <span class="v133-panel-gold-luxe" style="margin-top:1px;">${line2}</span>
              <span class="v118-pnav-price" style="margin-top:3px;">${p.priceLabel}</span>
            </button>`;
          }).join("");
        }
        const badge = document.getElementById("v118SaveBadge");
        if (badge && window.v118State.lastSavedAt) {
          badge.textContent = "● Local · Sauvegardé (" + window.v118State.lastSavedAt + ")";
        }
        document.body.classList.toggle("is-panel-7-active", window.v118State.activePanelId === "biopat");
        if (typeof window.v121RenderPanelHeader === "function") {
          window.v121RenderPanelHeader(PANELS_7, getActiveProperty());
        }
        window.v118RenderFooter();
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderV118Chrome);
      } else {
        setTimeout(renderV118Chrome, 0);
      }
    })();

  /* =====================================================================
       V120 · DÉTECTION SESSION ADMIN (?admin=1 ou Ctrl+Shift+A)
       Par défaut (Vercel / clients) : tous les boutons techniques sont masqués.
  ===================================================================== */
    (function () {
      const ADMIN_SESSION_KEY = "teha_v120_admin_session";

      function applyAdminVisibility(isOn) {
        document.body.classList.toggle("is-teha-admin", Boolean(isOn));
        try {
          if (isOn) sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
          else sessionStorage.removeItem(ADMIN_SESSION_KEY);
        } catch (e) {}
      }

      // Check URL parameter ?admin=1 or ?admin=0
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("admin") === "1") {
          applyAdminVisibility(true);
        } else if (params.get("admin") === "0") {
          applyAdminVisibility(false);
        } else if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
          applyAdminVisibility(true);
        }
      } catch (e) {}

      // Keyboard shortcut: Ctrl+Shift+A (or Cmd+Shift+A on Mac)
      document.addEventListener("keydown", function (e) {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "A" || e.key === "a")) {
          e.preventDefault();
          const next = !document.body.classList.contains("is-teha-admin");
          applyAdminVisibility(next);
        }
      });

      window.v120SetAdminSession = applyAdminVisibility;
    })();

  /* =====================================================================
       V121 · EN-TÊTE DE PANNEAU ACTIF & MODALE "CRÉER MON COCKPIT"
  ===================================================================== */
    window.v121RenderPanelHeader = function (panelsList, activeProp) {
      const hdr = document.getElementById("v121PanelHeader");
      if (!hdr || !panelsList) return;
      window.v84LastPanelsRef = panelsList;
      const activeId = (window.v118State && window.v118State.activePanelId) || "revelation";
      const p = panelsList.find(x => x.id === activeId) || panelsList[0];
      const cleanCode = activeProp ? (activeProp.peb + "·" + activeProp.brique) : "F·B2";
      const ctaLine1 = p.priceLabel === "Inclus" ? "DÉJÀ INCLUS DANS MON COCKPIT TEHA™" : "+ AJOUTER CE PANNEAU À MON COCKPIT TEHA™";
      const declicPrefix = `<div class="v126-declic-gold-thin" style="font-size:11.5px; margin-bottom:1px;">Déclic PEB</div>`;

      hdr.innerHTML = `
        <div style="width:100%; display:grid; grid-template-columns:minmax(0, 1fr) 1px auto; align-items:center; gap:20px;">
          <div class="v121-panel-header-left" style="max-width:none; min-width:0; gap:4px; justify-content:center;">
            <div class="v121-panel-kicker-row" style="gap:7px;">
              <span class="v121-panel-kicker" style="display:inline-flex; align-items:center; padding:1.5px 9px; font-size:8.5px;"><span class="v126-panel-dot" style="background:#f4d58d; box-shadow:0 0 7px rgba(244,213,141,0.95);"></span><span class="v126-declic-gold-thin" style="font-size:9.8px; letter-spacing:0.12em;">Déclic PEB ${p.num}</span></span>
            </div>
            <div style="display:inline-grid; grid-template-columns:max-content; max-width:100%; margin-top:4px; gap:4px;">
              <div class="v121-panel-title" style="font-family:'Cinzel','Cormorant Garamond',Georgia,serif; font-size:22px; font-weight:700; letter-spacing:0.12em; line-height:1.18; background:linear-gradient(125deg,#a67819 0%,#e6c25b 24%,#fff8db 46%,#f4d58d 66%,#fffbeb 80%,#b38424 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; filter:drop-shadow(0 2px 12px rgba(244,213,141,0.38)); white-space:normal;">${p.fullTitle}</div>
              ${p.id === "biopat"
                ? `<div class="v121-panel-desc" style="width:0; min-width:100%; font-size:14.5px; font-weight:400; line-height:1.32; color:#e0f2fe; letter-spacing:0.01em; text-align:left; text-transform:none;">Le Staff des Décideurs pour aligner ses Journées, ses Décisions et ses Bâtiments en Classe A</div>`
                : `<div class="v121-panel-desc" style="width:0; min-width:100%; font-size:10.6px; font-weight:300; line-height:1.38; color:#cbd5e1; text-align:left;">${p.benefits}</div>`}
            </div>
          </div>

          <div aria-hidden="true" style="width:1px; height:100%; min-height:106px; background:linear-gradient(180deg, transparent 0%, rgba(125,211,252,0.45) 22%, rgba(244,213,141,0.95) 50%, rgba(125,211,252,0.45) 78%, transparent 100%); box-shadow:0 0 12px rgba(244,213,141,0.48);"></div>

          <div class="v121-panel-header-right" style="flex-direction:column; align-items:stretch; gap:5px; min-width:264px; max-width:300px; padding:8px 10px; border-radius:10px; background:linear-gradient(180deg, rgba(6,13,28,0.88) 0%, rgba(3,7,16,0.94) 100%); border:1px solid rgba(244,213,141,0.34); box-shadow:inset 0 1px 0 rgba(255,248,220,0.14), 0 6px 18px rgba(0,0,0,0.55);">
            <div class="v124-plain-asset" style="justify-content:flex-end; align-items:center; gap:4px; margin:0 0 2px 0; font-size:7.5px !important; white-space:nowrap;">
              <span style="width:5px; height:5px; border-radius:50%; background:#10b981; box-shadow:0 0 6px #10b981; flex-shrink:0;"></span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#f4d58d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; opacity:0.92; margin-right:1px;">
                <path d="M3 10.5L12 3l9 7.5"></path>
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"></path>
                <path d="M9 21v-6h6v6"></path>
              </svg>
              <span style="white-space:nowrap;">Patrimoine piloté : bâtiment de Tom · <span class="v124-asset-code">${cleanCode}</span></span>
            </div>

            <button type="button" class="v128-video-card v128-video-card--gold" style="width:100%; padding:4.5px 9px; gap:8px;" onclick="handleRitualSelection('declic_series')" title="Comprendre le Déclic PEB ${p.num}">
              <span class="v128-vid-thumb v128-vid-thumb--gold" style="width:24px; height:18px; font-size:8.5px;" aria-hidden="true">▶</span>
              <span class="v128-vid-meta">
                <span class="v128-vid-kicker" style="color:#fde68a; font-size:6.4px;">VIDÉO 1</span>
                <span class="v126-declic-gold-thin" style="font-size:9.4px; letter-spacing:0.09em; line-height:1.1;">Déclic PEB ${p.num}</span>
              </span>
            </button>

            <button type="button" class="v128-video-card v128-video-card--blue" style="width:100%; padding:4.5px 9px; gap:8px;" onclick="v118WatchVideoAction('${p.id}')" title="Visionnage muet (sous-titré) ou avec voix">
              <span class="v128-vid-thumb v128-vid-thumb--blue" style="width:24px; height:18px; font-size:8.5px;" aria-hidden="true">▶</span>
              <span class="v128-vid-meta">
                <span class="v128-vid-kicker" style="color:#7dd3fc; font-size:6.4px;">VIDÉO 2</span>
                <span class="v128-vid-title" style="color:#e0f2fe; font-size:8.6px; white-space:normal; line-height:1.15;">Vidéo du ${p.fullTitle.toLowerCase().replace("teha™", "TEHA™").replace(/\bcam\b/g, "CAM")}</span>
              </span>
            </button>

            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold v125-cta-stacked" style="width:100%; padding:6px 10px !important; min-width:0; gap:1.5px; text-transform:none;" onclick="v121AddPanelAction('${p.id}')">
              <span class="cta-line-main" style="font-family:'Inter',sans-serif; font-size:8.6px; font-weight:500 !important; letter-spacing:0.02em; text-transform:none;">${p.priceLabel.startsWith("Inclus") ? "Déjà inclus dans mon cockpit TEHA™" : "Ajouter ce panneau à mon cockpit TEHA™"}</span>
              <span class="cta-line-main" style="font-family:'Inter',sans-serif; font-size:8.6px; font-weight:400 !important; letter-spacing:0.03em; text-transform:none;">Saison Patrimoniale 2027</span>
              <span class="cta-line-main" style="font-family:'Inter',sans-serif; font-size:9px; font-weight:400 !important; letter-spacing:0.02em; text-transform:none;"><span class="cta-line-price" style="font-family:'Inter',sans-serif; font-size:9.6px; font-weight:600 !important;">${p.priceLabel}</span></span>
            </button>
            <button type="button" class="cockpit-lux-btn" style="width:100%; justify-content:flex-start; text-align:left; padding:5px 10px; font-size:8.4px; font-weight:400; letter-spacing:0.04em; text-transform:none; border-color:rgba(125,211,252,0.48); color:#bae6fd; background:linear-gradient(180deg, rgba(12,26,48,0.95) 0%, rgba(4,10,22,0.98) 100%);" onclick="v149OpenBlackBoxModal('${p.id}')" title="Ouvrir la Boîte Noire TEHA™ et vérifier le ROI de ce panneau">
              Vérifier le ROI · La Boîte Noire
            </button>
          </div>
        </div>
      `;

      const autoStripEl = document.getElementById("v137AutoStrip");
      if (autoStripEl) {
        const autoMap = {
          revelation: {
            k: "PANNEAU DE LA RÉVÉLATION & SAISON · PILOTE AUTOMATIQUE ACTIF",
            t: "1. En haut : le Bâtiment Trophée de Tom et ses pertes. 2. Au milieu : les Classes Patrimoniales (F → A). 3. En bas : votre Tableau de bord de la Saison et vos paliers VICAM."
          },
          position: {
            k: "PANNEAU DE LA CARTOGRAPHIE DES PERTES · ALTIMÈTRE 1–6",
            t: "Votre position s'actualise en temps réel : évitez la zone rouge (double crash 1–2–3) et la zone de décrochage (perte de compétence C1–C3) pour voler en croisière (5–6)."
          },
          cam: {
            k: "PANNEAU DES CALCULATEURS TEHA™ · INSTRUMENTS DE BORD",
            t: "Vos disques d'angles morts (Brique, PEB, Énergie, Facture…) alimentent en pilote automatique la révélation de vos pertes quotidiennes."
          },
          reflexion: {
            k: "PANNEAU DE LA CONVERSION TEHA™ · PLAN DE VOL OPÉRATIONNEL",
            t: "Déposez votre Plan de vol : qualifiez chaque perte, fixez vos positions cibles (Brique & Décision), choisissez le canal (Connexion / Staff) et validez pour recalculer."
          },
          connexion: {
            k: "PANNEAU DE LA CONNEXION · TOUR DE CONTRÔLE, PHRASÉOLOGIE & LIAISON RADIO",
            t: "Matching d'altitude avec les 28 acteurs, décryptage du jargon (Phraséologie TEHA™) et tickets experts pré-encodés (Ticket expert pré-encodé : 3 coordonnées + photos)."
          },
          biopat: {
            k: "PANNEAU 5 · PILOTER SES DÉCISIONS · OBJECTIF ZONE 5–6",
            t: "01. Repérez votre zone (5–6 = faibles pertes) · 02. Chargez vos batteries (axe vertical) · 03. Élevez votre compétence (axe horizontal) · 04. Maintenez le cap avec le Double Staff."
          },
          engagement: {
            k: "PANNEAU DU COCKPIT LOUNGE TEHA™ · EN LIGNE & PRÉSENTIEL · 5 UNIVERS",
            t: "Réservez vos rencontres pré-qualifiées de 20 min en 5 temps (Brique, Énergie, PEB, Lead, Décision). Le Pass Invité permet à vos clients de déposer leur Ticket expert pré-encodé gratuitement."
          }
        };
        const info = autoMap[p.id] || autoMap.revelation;
        const v84PanelMeta = {
          position:  { scope: "pos",  key: "main", title: "Panneau 2 · Cartographie des pertes",   fillLabel: "Remplissage mixte (auto + manuel)", fillColor: "#a3e635", fillBg: "rgba(77,124,15,0.20)", fillBd: "rgba(163,230,53,0.58)" },
          cam:       { scope: "cam",  key: "main", title: "Panneau 3 · Modèles de performance",    fillLabel: "Remplissage mixte (auto + manuel)", fillColor: "#a3e635", fillBg: "rgba(77,124,15,0.20)", fillBd: "rgba(163,230,53,0.58)" },
          connexion: { scope: "conn", key: "main", title: "Panneau 4 · Jargons & Veille",          fillLabel: "Remplissage mixte (auto + manuel)", fillColor: "#a3e635", fillBg: "rgba(77,124,15,0.20)", fillBd: "rgba(163,230,53,0.58)" },
          biopat:    { scope: "bat",  key: "sens", title: "Panneau 5 · Piloter ses décisions",     fillLabel: "Remplissage mixte (auto + manuel)", fillColor: "#a3e635", fillBg: "rgba(77,124,15,0.20)", fillBd: "rgba(163,230,53,0.58)" },
          reflexion: { scope: "refl", key: "main", title: "Panneau 6 · Conversion patrimoniale",   fillLabel: "Remplissage mixte (auto + manuel)", fillColor: "#a3e635", fillBg: "rgba(77,124,15,0.20)", fillBd: "rgba(163,230,53,0.58)" }
        };

        const pm = v84PanelMeta[p.id];
        if (pm) {
          const isConvTotal = (p.id === "reflexion");
          const stats = (typeof window.v79ComputeDashboardLosses === "function")
            ? window.v79ComputeDashboardLosses()
            : { buckets: {}, totalLoss: 0, totalGain: 0 };
          const allBuckets = Object.values(stats.buckets || {});
          const totalCount = allBuckets.reduce((s, b) => s + (Number(b && b.count) || 0), 0);
          const bucket = (stats.buckets && stats.buckets[p.id]) || { loss: 0, gain: 0, count: 0 };

          const lossYear = isConvTotal
            ? Math.max(0, Number(stats.totalLoss) || 0)
            : Math.max(0, Number(bucket.loss) || 0);
          const lossDay  = Math.round(lossYear / 365);
          const vicamVal = isConvTotal
            ? Math.max(0, Number(stats.totalGain) || 0)
            : Math.max(0, Number(bucket.gain) || 0);
          const potYear  = Math.max(0, lossYear - Math.min(lossYear, vicamVal));
          const potDay   = Math.round(potYear / 365);
          const countVal = isConvTotal ? totalCount : (Number(bucket.count) || 0);

          const lblLoss = isConvTotal ? "Total des pertes des angles morts démasquées" : "Pertes des angles morts démasquées";
          const lblPot  = isConvTotal ? "Total du potentiel des pertes convertibles" : "Potentiel de pertes convertibles";
          const lblConv = isConvTotal ? "Total des pertes déjà converties en valeur patrimoniale" : "Pertes déjà converties en valeur patrimoniale";
          const fmtE = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";

          autoStripEl.innerHTML = `
            <div style="width:100%; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                <div style="display:flex; flex-direction:column; gap:2px; min-width:0; flex:1;">
                  <div style="font-size:8.6px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">${info.k}</div>
                  <div style="font-size:10.6px; color:#cbd5e1; line-height:1.3;">${info.t}</div>
                </div>
                <span class="v137-auto-badge" style="background:linear-gradient(180deg, rgba(20,38,8,0.88) 0%, rgba(7,16,4,0.94) 100%); border:1px solid ${pm.fillBd}; box-shadow:inset 0 1px 0 rgba(217,249,157,0.22), 0 0 12px rgba(132,204,22,0.18); padding:4.5px 12px; gap:7px;">
                  <span style="width:5.5px; height:5.5px; border-radius:50%; background:#a3e635; box-shadow:0 0 8px #a3e635; flex-shrink:0;"></span>
                  <span style="font-family:'Inter',sans-serif; font-size:8.6px; font-weight:300; letter-spacing:0.12em; text-transform:uppercase; background:linear-gradient(90deg, #84cc16 0%, #d9f99d 32%, #f7fee7 50%, #a3e635 76%, #65a30d 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">${pm.fillLabel}</span>
                </span>
              </div>

              <div style="display:grid; grid-template-columns:auto repeat(3, minmax(140px, 1fr)); gap:8px; align-items:stretch;">
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold"
                        style="padding:9px 14px; font-size:9px; font-weight:700; letter-spacing:0.06em; white-space:nowrap; display:inline-flex; align-items:center; gap:7px;"
                        onclick="v84OpenPanelCamCalc('${p.id}')">
                  <span>Calculateur d'angles morts</span>
                  <span>→</span>
                </button>

                <div style="padding:7px 10px; border-radius:8px; background:linear-gradient(180deg, rgba(115,10,16,0.42) 0%, rgba(58,4,8,0.58) 100%); border:1px solid rgba(185,28,28,0.85); box-shadow:inset 0 1px 0 rgba(239,68,68,0.28); display:flex; flex-direction:column; justify-content:center;">
                  <span style="font-size:7.4px; text-transform:uppercase; letter-spacing:0.07em; color:#ef4444; font-weight:600;">${lblLoss}</span>
                  <div style="display:flex; align-items:baseline; justify-content:space-between; gap:6px; margin-top:2px;">
                    <strong class="elec-num" style="font-size:12.5px; color:#dc2626; text-shadow:0 0 8px rgba(185,28,28,0.55);">${lossYear > 0 ? '-' + fmtE(lossYear) + '/an' : '0 €/an'}</strong>
                    <span class="elec-num" style="font-size:9px; color:#ef4444;">${lossDay > 0 ? '-' + fmtE(lossDay) + '/j' : '0 €/j'}</span>
                  </div>
                </div>

                <div style="padding:7px 10px; border-radius:8px; background:linear-gradient(180deg, rgba(51,65,85,0.42) 0%, rgba(30,41,59,0.55) 100%); border:1px solid rgba(148,163,184,0.52); display:flex; flex-direction:column; justify-content:center;">
                  <span style="font-size:7.4px; text-transform:uppercase; letter-spacing:0.07em; color:#cbd5e1; font-weight:600;">${lblPot}</span>
                  <div style="display:flex; align-items:baseline; justify-content:space-between; gap:6px; margin-top:2px;">
                    <strong class="elec-num" style="font-size:12.5px; color:#e2e8f0;">${potYear > 0 ? fmtE(potYear) + '/an' : '0 €/an'}</strong>
                    <span class="elec-num" style="font-size:9px; color:#94a3b8;">${potDay > 0 ? fmtE(potDay) + '/j' : '0 €/j'}</span>
                  </div>
                </div>

                <div style="padding:7px 10px; border-radius:8px; background:linear-gradient(180deg, rgba(161,116,24,0.34) 0%, rgba(92,64,11,0.44) 100%); border:1px solid rgba(244,213,141,0.78); box-shadow:inset 0 1px 0 rgba(255,248,220,0.22); display:flex; flex-direction:column; justify-content:center;">
                  <span style="font-size:7.4px; text-transform:uppercase; letter-spacing:0.07em; color:#f4d58d; font-weight:600;">${lblConv}</span>
                  <div style="display:flex; align-items:baseline; justify-content:space-between; gap:6px; margin-top:2px;">
                    <strong class="elec-num" style="font-size:12.5px; color:#fde68a; text-shadow:0 0 8px rgba(244,213,141,0.45);">${vicamVal > 0 ? '+' + fmtE(vicamVal) : '0 €'}</strong>
                    <span style="font-size:8.2px; color:#fef3c7;">${countVal > 0 ? countVal + ' calcul(s)' : 'À initier'}</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        } else {
          autoStripEl.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:2px; min-width:0; flex:1;">
              <div style="font-size:8.6px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d;">${info.k}</div>
              <div style="font-size:11px; color:#e2e8f0; line-height:1.35;">${info.t}</div>
            </div>
            <span class="v137-auto-badge"><span style="width:6px; height:6px; border-radius:50%; background:#10b981; box-shadow:0 0 8px #10b981;"></span>Remplissage automatique</span>
          `;
        }
      }
    };

    window.v84RefreshPanelStrip = function () {
      const hdrFn = window.v121RenderPanelHeader;
      if (typeof hdrFn === "function" && window.v118State) {
        const sel = document.getElementById("v118PanelNav");
        if (sel && typeof window.v118OpenPanel === "function") {
          const activeId = window.v118State.activePanelId || "revelation";
          const st = window.v118State;
          const props = Array.isArray(st.properties) ? st.properties : [];
          const activeProp = props.find(x => x.id === st.activePropertyId) || props[0];
          if (typeof window.v84LastPanelsRef !== "undefined") {
            hdrFn(window.v84LastPanelsRef, activeProp);
          }
        }
      }
    };

    window.v84OpenPanelCamCalc = function (panelId) {
      const MAP = {
        position:  { scope: "pos",  key: "main", title: "PANNEAU 2 · CARTOGRAPHIE DES PERTES" },
        cam:       { scope: "cam",  key: "main", title: "PANNEAU 3 · MODÈLES DE PERFORMANCE" },
        connexion: { scope: "conn", key: "main", title: "PANNEAU 4 · JARGONS & VEILLE" },
        biopat:    { scope: "bat",  key: "sens", title: "PANNEAU 5 · PILOTER SES DÉCISIONS" },
        reflexion: { scope: "refl", key: "main", title: "PANNEAU 6 · CONVERSION PATRIMONIALE" }
      };
      const cfg = MAP[panelId] || MAP.position;
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content || typeof window.v78BuildCamCalcHtml !== "function") return;
      content.className = "modal-card";
      content.style.cssText = "width:min(94vw, 880px); max-width:none; padding:20px 24px; display:flex; flex-direction:column; gap:12px; overflow:auto;";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:1px solid rgba(244,213,141,0.38); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">SYNCHRONISÉ AVEC LE PANNEAU 1 · RÉVÉLATION TEHA™</div>
            <h3 style="font-family:'Cinzel',Georgia,serif; font-size:18px; color:#ffffff; margin-top:2px; font-weight:700;">${cfg.title}</h3>
          </div>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 12px; font-size:9.5px;" onclick="const c=document.getElementById('modalCardContent'); if(c) c.removeAttribute('style'); closeModal();">✕ Fermer</button>
        </div>
        ${window.v78BuildCamCalcHtml(cfg.scope, cfg.key, cfg.title)}
      `;
      modal.classList.add("is-open");
    };

    window.v121AddPanelAction = function (panelId) {
      if (typeof v118BuyPanel === "function") {
        v118BuyPanel(panelId);
      } else {
        window.v121OpenCreateCockpitModal();
      }
    };


    window.v121OpenLossInfoModal = function (type) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const isBien = type === "bien";
      content.className = "modal-card";
      content.innerHTML = isBien ? `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(248,113,113,0.4); padding-bottom:10px;">
          <div>
            <div style="font-size:9.5px; color:#fda4af; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">DOUBLE PERTE · 1 / 2</div>
            <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:400;">Pertes liées au bien</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:13px; color:#e2e8f0; line-height:1.55; display:flex; flex-direction:column; gap:10px;">
          <p>Ce sont les pertes financières provoquées directement par l'<strong>état physique, technique et énergétique</strong> du bâtiment lui-même.</p>
          <div style="padding:11px 13px; border-radius:10px; background:rgba(127,29,29,0.22); border:1px solid rgba(248,113,113,0.4);">
            <strong style="color:#fecdd3;">Exemples concrets :</strong><br/>
            • Surconsommation énergétique (isolation, châssis, chauffage, ventilation)<br/>
            • Décote liée à un mauvais score PEB / EPC<br/>
            • Défauts cachés ou travaux imprévus qui grèvent le rendement<br/>
            • Valeur patrimoniale immobilisée chaque jour sans action
          </div>
          <p style="font-size:12px; color:#cbd5e1;">Le Cockpit les détecte et les chiffre via les <strong>PANNEAUX DE RÉVÉLATION</strong> et <strong>PANNEAU CAM</strong>.</p>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); v118OpenPanel('revelation');">Voir le Panneau de Révélation</button>
        </div>
      ` : `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.4); padding-bottom:10px;">
          <div>
            <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">DOUBLE PERTE · 2 / 2</div>
            <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:400;">Pertes liées aux décisions</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:13px; color:#e2e8f0; line-height:1.55; display:flex; flex-direction:column; gap:10px;">
          <p>Même avec un bon bâtiment, un propriétaire ou un investisseur peut perdre beaucoup d'argent à cause de sa <strong>zone de décision</strong>.</p>
          <div style="padding:11px 13px; border-radius:10px; background:rgba(120,80,10,0.22); border:1px solid rgba(244,213,141,0.45);">
            <strong style="color:#fef3c7;">Exemples concrets :</strong><br/>
            • Acheter au mauvais prix ou sans voir les angles morts avant signature<br/>
            • Lancer les mauvais travaux ou au mauvais moment<br/>
            • Décider sous fatigue ou sous pression (hors zone verte et dorée)<br/>
            • Mal s'entourer ou mal décrypter le jargon des intervenants
          </div>
          <p style="font-size:12px; color:#cbd5e1;">Le Cockpit vous aide à les éviter via les <strong>PANNEAU DE LA CARTOGRAPHIE DES PERTES</strong>, <strong>PANNEAU DE CONNEXION</strong> et <strong>PANNEAU DU STAFF DES DÉCIDEURS TEHA™</strong>.</p>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); v118OpenPanel('position');">Voir le Panneau de la Cartographie des Pertes</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    window.v121OpenCreateCockpitModal = function () {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const saved = (window.v118State && window.v118State.userProfile) || {};
      content.className = "modal-card";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9.5px; color:#f4d58d; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">MON ESPACE TEHA™</div>
            <h3 style="font-size:19px; color:#fff; margin-top:3px; font-weight:400;">Créer mon cockpit</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <form onsubmit="v125SubmitCreateCockpit(event)" style="display:flex; flex-direction:column; gap:12px; margin-top:4px;">
          <div style="font-size:12px; color:#cbd5e1; line-height:1.45;">
            Renseignez simplement vos coordonnées pour ouvrir votre cockpit personnel et ajouter ensuite les panneaux de votre choix.
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div style="display:flex; flex-direction:column; gap:5px;">
              <label for="v125Nom" style="font-size:9.5px; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase; font-weight:600;">Nom</label>
              <input id="v125Nom" type="text" required class="v118-input" placeholder="Votre nom" value="${saved.nom ? String(saved.nom).replace(/"/g,'&quot;') : ''}" />
            </div>
            <div style="display:flex; flex-direction:column; gap:5px;">
              <label for="v125Prenom" style="font-size:9.5px; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase; font-weight:600;">Prénom</label>
              <input id="v125Prenom" type="text" required class="v118-input" placeholder="Votre prénom" value="${saved.prenom ? String(saved.prenom).replace(/"/g,'&quot;') : ''}" />
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:5px;">
            <label for="v125Email" style="font-size:9.5px; color:#f4d58d; letter-spacing:0.12em; text-transform:uppercase; font-weight:600;">Adresse e-mail</label>
            <input id="v125Email" type="email" required class="v118-input" placeholder="prenom.nom@exemple.com" value="${saved.email ? String(saved.email).replace(/"/g,'&quot;') : ''}" />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
            <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Annuler</button>
            <button type="submit" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:9px 18px; font-weight:700;">Créer mon cockpit</button>
          </div>
        </form>
      `;
      modal.classList.add("is-open");
    };

    window.v125SubmitCreateCockpit = function (e) {
      e.preventDefault();
      const nom = (document.getElementById("v125Nom")?.value || "").trim();
      const prenom = (document.getElementById("v125Prenom")?.value || "").trim();
      const email = (document.getElementById("v125Email")?.value || "").trim();
      if (!nom || !prenom || !email) return;
      if (window.v118State) {
        window.v118State.userProfile = { nom, prenom, email, createdAt: new Date().toISOString() };
        if (typeof saveProState === "function") saveProState();
      }
      const content = document.getElementById("modalCardContent");
      if (content) {
        content.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(52,211,153,0.4); padding-bottom:10px;">
            <div>
              <div style="font-size:9.5px; color:#6ee7b7; letter-spacing:0.18em; text-transform:uppercase; font-weight:600;">● COCKPIT CRÉÉ</div>
              <h3 style="font-size:18px; color:#fff; margin-top:3px; font-weight:400;">Bienvenue ${prenom} ${nom}</h3>
            </div>
            <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
          </div>
          <div style="font-size:12.5px; color:#cbd5e1; line-height:1.55;">
            Votre cockpit est prêt avec l'adresse <strong style="color:#f4d58d;">${email}</strong>. Vous pouvez maintenant parcourir les panneaux et ajouter librement ceux dont vous avez besoin.
          </div>
          <div style="display:flex; justify-content:flex-end; margin-top:6px;">
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:9px 18px; font-weight:700;" onclick="closeModal()">Commencer</button>
          </div>
        `;
      }
    };
  
    // V83 · Statut d'abonnement du Panneau 1 & calcul automatique VICAM réel
    window.v83IsPanel1Subscribed = function () {
      const st = window.v118State || {};
      if (st.subscribedPanels && typeof st.subscribedPanels.revelation === "boolean") {
        return st.subscribedPanels.revelation;
      }
      if (typeof st.isSubscribed === "boolean") return st.isSubscribed;
      try {
        return localStorage.getItem("teha_v83_panel1_subscribed") === "1";
      } catch (e) {
        return false;
      }
    };

    window.v83SetPanel1Subscribed = function (flag) {
      const isOn = Boolean(flag);
      if (window.v118State) {
        if (!window.v118State.subscribedPanels || typeof window.v118State.subscribedPanels !== "object") {
          window.v118State.subscribedPanels = {};
        }
        window.v118State.subscribedPanels.revelation = isOn;
        if (typeof saveProState === "function") saveProState();
      }
      try {
        localStorage.setItem("teha_v83_panel1_subscribed", isOn ? "1" : "0");
      } catch (e) {}
      if (typeof window.v79RefreshSeasonDashboard === "function") {
        window.v79RefreshSeasonDashboard();
      }
    };

    window.v83ComputeVicamMetrics = function (totalAnnual, totalGain) {
      const costs = Math.max(0, Number(totalAnnual) || 0);
      const recovered = Math.max(0, Number(totalGain) || 0);
      const rawPct = costs > 0 ? (recovered / costs) * 100 : 0;
      const pct = Math.max(0, Math.min(100, Math.round(rawPct)));
      const pctLabel = rawPct >= 100 ? "100" : (rawPct > 0 ? rawPct.toFixed(1).replace(".", ",") : "0");
      const tier = pct >= 100 ? 100 : (pct >= 75 ? 75 : (pct >= 50 ? 50 : (pct >= 25 ? 25 : 0)));
      return { costs, recovered, rawPct, pct, pctLabel, tier };
    };

    // V127 / V83 · Mise à jour du cadran VICAM :
    // - Non abonné : clic libre (25 / 50 / 75 / 100) qui déplace l'aiguille manuellement
    // - Abonné Panneau 1 : aiguille pilotée automatiquement par le VICAM réel (pertes récupérées / coûts totaux)
    window.v127SetVicam = function (val) {
      if (window.v83IsPanel1Subscribed()) {
        // Mode abonné : l'aiguille suit automatiquement le VICAM réel calculé
        if (typeof window.v79RefreshSeasonDashboard === "function") {
          window.v79RefreshSeasonDashboard();
        }
        return;
      }
      const pct = Math.max(0, Math.min(100, Number(val) || 25));
      const angle = -90 + (pct / 100) * 180;
      const needle = document.getElementById("v127NeedleGroup");
      if (needle) needle.setAttribute("transform", `rotate(${angle} 150 155)`);
      const lbl = document.getElementById("v127ReadoutLabel");
      const subEl = document.getElementById("v127ReadoutSub");
      const pEl = document.getElementById("v127ReadoutPct");
      const colMain = pct <= 25 ? "#f87171" : pct <= 50 ? "#fb923c" : pct <= 75 ? "#34d399" : "#f4d58d";
      const colSub  = pct <= 25 ? "#fca5a5" : pct <= 50 ? "#fdba74" : pct <= 75 ? "#6ee7b7" : "#fef3c7";
      if (lbl) { lbl.textContent = "VICAM " + pct; lbl.style.color = colMain; }
      if (pEl) { pEl.textContent = pct + " %"; pEl.style.color = colSub; }
      // Met à jour le montant équivalent en €/an et €/j selon les coûts totaux du bâtiment
      if (subEl && typeof window.v80LoadMyBuilding === "function") {
        const b = window.v80LoadMyBuilding();
        const totalAnnual = (Number(b.env5)||0) + (Number(b.env4)||0) + (Number(b.env3)||0) + (Number(b.env2)||0) + (Number(b.env1)||0);
        const rec = Math.round(totalAnnual * (pct / 100));
        const fmtE = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
        subEl.textContent = fmtE(rec) + "/an (" + fmtE(Math.round(rec / 365)) + "/j)";
      }
      // Met à jour l'état actif des 4 boutons
      [25, 50, 75, 100].forEach(v => {
        const b = document.querySelector(`.v127-vicam-btn--${v}`);
        if (b) b.classList.toggle("is-active", v === pct);
      });
      // Persiste la simulation manuelle (clé activePropertyId corrigée)
      const activeId = window.v118State && (window.v118State.activePropertyId || window.v118State.activePropId);
      const prop = (window.v118State && window.v118State.properties || []).find(x => x.id === activeId);
      if (prop) {
        prop.vicamPct = pct;
        if (typeof saveProState === "function") saveProState();
      }
    };

    window.v149OpenBlackBoxModal = function (panelId) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;

      const BLACK_BOX_DATA = {
        revelation: {
          title: "Panneau de la Révélation TEHA™",
          costDay: "0,68 €/jour",
          lossExample: "~1 800 € – 3 600 €/an",
          payback: "Amorti dès la 1re perte révélée",
          losses: [
            "Surfacturation électrique ou abonnement > 56 kVA maintenu à tort.",
            "Charges communes oubliées ou non refacturées d'une année à l'autre.",
            "Pertes invisibles qui s'accumulent chaque jour sans tableau de bord."
          ],
          procedure: "Encodage structuré des pertes en miroir du modèle Classe A pour rendre visible ce que le bâtiment coûte réellement chaque jour."
        },
        position: {
          title: "Panneau de la Cartographie des Pertes TEHA™",
          costDay: "0,68 €/jour",
          lossExample: "~15 000 € – 50 000 €+",
          payback: "Rembourse 3 à 10 ans d'abonnement",
          losses: [
            "Achat d'un bien en position 1–2–3 sans mesurer sa décote PEB/Brique.",
            "Décision prise dans le rouge (E1–E3 × C1–C3) sous pression ou urgence.",
            "Confusion entre perte de brique (convertible) et perte de décision (sèche)."
          ],
          procedure: "Repérer les 3 coordonnées exactes (bâtiment, pilotage, décision) avant toute signature pour sortir de 1–2–3 vers 5–6."
        },
        cam: {
          title: "Panneau des Calculateurs TEHA™",
          costDay: "1,37 €/jour",
          lossExample: "~1 500 € – 3 000 €/an",
          payback: "Amorti en 2 à 4 mois",
          losses: [
            "Panneaux solaires sous-exploités (< 10 % d'autoconsommation).",
            "Travaux lancés sans calcul des primes ni de l'impact réel sur le PEB.",
            "Tarifs dynamiques ou heures gratuites ignorés faute de mesure."
          ],
          procedure: "Chiffrer chaque angle mort (Brique, PEB, Énergie, Facture) avant de dépenser un euro."
        },
        reflexion: {
          title: "Panneau de la Conversion TEHA™",
          costDay: "1,37 €/jour",
          lossExample: "~3 000 € – 15 000 €",
          payback: "Amorti en moins d'un an",
          losses: [
            "Devis signés avec options doublons ou travaux mal phasés.",
            "Inaction prolongée face à une perte pourtant immédiatement convertible.",
            "Absence de priorisation entre pertes faciles et difficiles à convertir."
          ],
          procedure: "Qualifier chaque perte, fixer les positions cibles (Brique & Décision), choisir le bon canal (Connexion / Bio-Pilotage) et valider pour recalculer."
        },
        connexion: {
          title: "Panneau de la Connexion TEHA™",
          costDay: "2,74 €/jour",
          lossExample: "~2 500 € – 12 000 €",
          payback: "Amorti dès la 1re négociation",
          losses: [
            "Jargon technique mal compris face à un expert, banquier ou assureur.",
            "Réunions de 2 heures sans diagnostic préalable ni coordonnées précises.",
            "Mauvais choix d'interlocuteur faute de matching par altitude."
          ],
          procedure: "Envoyer un ticket expert pré-encodé avec vos coordonnées exactes (bien, pilotage, problème) pour obtenir une réponse ciblée."
        },
        biopat: {
          title: "Panneau du Staff des Décideurs TEHA™",
          costDay: "6,85 €/jour",
          lossExample: "~15 000 € – 50 000 €+",
          payback: "1 erreur évitée couvre plusieurs années",
          losses: [
            "Décisions importantes prises sous fatigue ou cortisol chronique (CORTISOL++™).",
            "Inaction répétée par surcharge mentale (DANGERSTORY / mode Pompier).",
            "Isolement du décideur qui porte seul ses arbitrages patrimoniaux."
          ],
          procedure: "Appliquer la checklist GO / NO-GO (Ressources > Défi) et les rituels Pilot & Food / Pilot & Coffee pour rester en E5–E6 × C5–C6."
        },
        engagement: {
          title: "Panneau de la Saison TEHA™",
          costDay: "Inclus · Saison 2027",
          lossExample: "Objectif 100 % VICAM",
          payback: "Pilotage continu sur l'année",
          losses: [
            "Absence de cap chiffré : retour progressif vers les positions 1–2–3.",
            "Actions isolées sans suivi des paliers 25 % → 50 % → 75 % → 100 %."
          ],
          procedure: "Verrouiller un objectif VICAM mesurable pour convertir les pertes récupérées en financement du bâtiment."
        }
      };

      const d = BLACK_BOX_DATA[panelId] || BLACK_BOX_DATA.revelation;
      content.className = "modal-card";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(125,211,252,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9.5px; color:#7dd3fc; letter-spacing:0.18em; text-transform:uppercase; font-weight:700;">LA BOÎTE NOIRE TEHA™</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">${d.title}</h3>
            <div style="font-size:10.5px; color:#f4d58d; margin-top:2px;">Mémoire des pertes · Procédures anti-erreurs (positions 1–2–3 → 5–6)</div>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px;">
          <div style="padding:9px; border-radius:8px; background:#030917; border:1px solid rgba(244,213,141,0.35); text-align:center;">
            <div style="font-size:8px; color:#94a3b8; text-transform:uppercase;">Coût du panneau</div>
            <div class="elec-num" style="font-size:12px; color:#f4d58d; font-weight:700; margin-top:2px;">${d.costDay}</div>
          </div>
          <div style="padding:9px; border-radius:8px; background:#140306; border:1px solid rgba(248,113,113,0.45); text-align:center;">
            <div style="font-size:8px; color:#fecdd3; text-transform:uppercase;">1 perte (illustratif)</div>
            <div class="elec-num" style="font-size:11.5px; color:#fda4af; font-weight:700; margin-top:2px;">${d.lossExample}</div>
          </div>
          <div style="padding:9px; border-radius:8px; background:#021710; border:1px solid rgba(52,211,153,0.45); text-align:center;">
            <div style="font-size:8px; color:#a7f3d0; text-transform:uppercase;">ROI indicatif</div>
            <div style="font-size:9.8px; color:#6ee7b7; font-weight:600; margin-top:3px; line-height:1.25;">${d.payback}</div>
          </div>
        </div>

        <div style="padding:11px 13px; border-radius:10px; background:rgba(127,29,29,0.2); border:1px solid rgba(248,113,113,0.38);">
          <div style="font-size:9.5px; color:#fda4af; letter-spacing:0.1em; text-transform:uppercase; font-weight:700; margin-bottom:6px;">
            Mémoire des pertes (positions 1 · 2 · 3 — sans ce panneau)
          </div>
          <ul style="margin:0; padding-left:16px; font-size:11.5px; color:#f1f5f9; line-height:1.5; display:flex; flex-direction:column; gap:4px;">
            ${d.losses.map(l => `<li>${l}</li>`).join("")}
          </ul>
        </div>

        <div style="padding:11px 13px; border-radius:10px; background:rgba(6,78,59,0.24); border:1px solid rgba(52,211,153,0.42);">
          <div style="font-size:9.5px; color:#6ee7b7; letter-spacing:0.1em; text-transform:uppercase; font-weight:700; margin-bottom:5px;">
            Procédure anti-erreur (vers les positions 5 · 6)
          </div>
          <p style="margin:0; font-size:11.5px; color:#e2e8f0; line-height:1.5;">${d.procedure}</p>
        </div>

        <div style="font-size:9px; color:#94a3b8; line-height:1.35;">
          Ordres de grandeur illustratifs avant retour de dossiers clients anonymisés.
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); v121AddPanelAction('${panelId}');">Accéder à ce panneau</button>
        </div>
      `;
      modal.classList.add("is-open");
    };


    // V150 · Mode Cockpit Lounge (online / onsite) & modale de réservation 5 temps
    window.v150LoungeMode = "online";
    window.v150SetLoungeMode = function (m) {
      window.v150LoungeMode = (m === "onsite") ? "onsite" : "online";
      if (window.v118State && window.v118State.activePanelId === "engagement") {
        window.v118OpenPanel("engagement");
      }
    };

    window.v150OpenLoungeBookingModal = function (mode, universName) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const isOnline = mode === "online";
      const safeName = String(universName || "Cockpit Lounge TEHA™").replace(/'/g, "&#39;");
      content.className = "modal-card";
      content.style.maxWidth = "720px";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">COCKPIT LOUNGE TEHA™ · ${isOnline ? "EN LIGNE (30 MIN)" : "PRÉSENTIEL · HÔTEL 4–5★"}</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">${universName} — Ticket expert pré-encodé</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; border-radius:8px; background:rgba(15,23,42,0.85); border:1px solid rgba(125,211,252,0.28);">
          <div style="font-size:10.5px; color:#bae6fd;">
            <strong>Préparation de vol :</strong> <span id="v153PrepScore" style="color:#f4d58d; font-weight:700;">0 %</span>
            <span style="color:#94a3b8; font-size:9.5px; margin-left:6px;">(3 positions + arbitrage requis)</span>
          </div>
          <div style="flex:1; min-width:120px; max-width:200px; height:6px; border-radius:99px; background:rgba(148,163,184,0.22); overflow:hidden;">
            <div id="v153PrepBar" style="width:0%; height:100%; background:linear-gradient(90deg,#f59e0b,#34d399); transition:width 0.25s ease;"></div>
          </div>
        </div>

        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.45; display:flex; flex-direction:column; gap:9px; max-height:60vh; overflow-y:auto; padding-right:4px;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="display:block; font-size:9.5px; color:#f4d58d; margin-bottom:3px; font-weight:600;">1. Position du patrimoine (Cadran Patrimoine) *</label>
              <input id="v153PosBien" type="text" class="v118-input" placeholder="Ex. F · B2 (Immeuble locatif 4 unités)" oninput="v153UpdatePrepScore()" />
            </div>
            <div>
              <label style="display:block; font-size:9.5px; color:#f4d58d; margin-bottom:3px; font-weight:600;">2. Position de pilotage / décision (Cadran Décision) *</label>
              <input id="v153PosPilot" type="text" class="v118-input" placeholder="Ex. E4 · C4 (Prêt à arbitrer)" oninput="v153UpdatePrepScore()" />
            </div>
          </div>

          <div>
            <label style="display:block; font-size:9.5px; color:#f4d58d; margin-bottom:3px; font-weight:600;">3. Position exacte du problème (Calculateur des angles morts / CAM) *</label>
            <input id="v153PosProb" type="text" class="v118-input" placeholder="Ex. Chaudière > 56 kVA, pont thermique, certificat PEB, coordination chantier" oninput="v153UpdatePrepScore()" />
          </div>

          <div>
            <label style="display:block; font-size:9.5px; color:#f4d58d; margin-bottom:3px; font-weight:600;">4. Arbitrage attendu à la fin des 30 min (Choix binaire principal) *</label>
            <select id="v153Arbitrage" class="v118-input" onchange="v153UpdatePrepScore()" style="background:#071120; color:#e2e8f0;">
              <option value="">— Sélectionner la réponse attendue —</option>
              <option>Diagnostic : Problème / Pas de problème</option>
              <option>Risque financier : Perte / Pas de perte</option>
              <option>Viabilité : Rentable / Pas rentable</option>
              <option>Arbitrage final : GO / NO-GO</option>
              <option>Priorité d'action : Urgent / Peut attendre</option>
              <option>Faisabilité : Réalisable / Non réalisable</option>
              <option>Budget &amp; chiffrage : Sous-évalué / Cohérent</option>
              <option>Conformité (PEB / droit) : Conforme / Non conforme</option>
              <option>Choix de solution : Réparer / Remplacer</option>
              <option>Périmètre : Simple (seul) / Complexe (expert requis)</option>
            </select>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="display:block; font-size:9.5px; color:#93c5fd; margin-bottom:3px;">Photos &amp; preuves techniques (facultatif)</label>
              <input id="v153Files" type="file" multiple class="v118-input" style="font-size:10px; padding:6px;" />
            </div>
            <div>
              <label style="display:block; font-size:9.5px; color:#93c5fd; margin-bottom:3px;">Créneaux souhaités</label>
              <input id="v153Slot" type="text" class="v118-input" placeholder="Ex. Mardi 10h–12h ou Jeudi 14h–17h" />
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="display:block; font-size:9.5px; color:#cbd5e1; margin-bottom:3px;">Nom &amp; e-mail (libérés après matching)</label>
              <input id="v153Contact" type="text" class="v118-input" placeholder="Votre nom · email@domaine.be" />
            </div>
            <div>
              <label style="display:block; font-size:9.5px; color:#6ee7b7; margin-bottom:3px;">🛡️ Code Pass Invité (priorité expert)</label>
              <input id="v153PassCode" type="text" class="v118-input" placeholder="Ex. EXP-BRIQUE-2026 (Client protégé)" oninput="v153UpdatePrepScore()" />
            </div>
          </div>

          <div id="v153ProtectedBadge" style="display:none; padding:7px 10px; border-radius:7px; background:rgba(6,78,59,0.35); border:1px solid rgba(52,211,153,0.45); font-size:10px; color:#6ee7b7;">
            🛡️ <strong>Badge « Client protégé » activé :</strong> ce ticket sera transmis en priorité exclusive à l'expert émetteur de votre Pass Invité.
          </div>

          <div id="v153ReportPreview" style="display:none; padding:10px 12px; border-radius:8px; background:#030814; border:1px solid rgba(244,213,141,0.35); font-size:10.5px; color:#e2e8f0; line-height:1.45;"></div>
        </div>

        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-top:10px; border-top:1px solid rgba(148,163,184,0.2); padding-top:10px;">
          <button type="button" class="cockpit-lux-btn" style="font-size:9px;" onclick="v153PreviewTicketReport('${safeName}')">Prévisualiser la fiche métier</button>
          <div style="display:flex; gap:8px;">
            <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Annuler</button>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="v153SubmitTicket('${safeName}')">Envoyer le Ticket expert</button>
          </div>
        </div>
      `;
      modal.classList.add("is-open");
    };

    window.v153UpdatePrepScore = function () {
      const b = (document.getElementById("v153PosBien")?.value || "").trim();
      const p = (document.getElementById("v153PosPilot")?.value || "").trim();
      const pr = (document.getElementById("v153PosProb")?.value || "").trim();
      const arb = (document.getElementById("v153Arbitrage")?.value || "").trim();
      const pass = (document.getElementById("v153PassCode")?.value || "").trim();
      let score = 0;
      if (b) score += 25;
      if (p) score += 25;
      if (pr) score += 25;
      if (arb) score += 25;
      const elScore = document.getElementById("v153PrepScore");
      const elBar = document.getElementById("v153PrepBar");
      const elBadge = document.getElementById("v153ProtectedBadge");
      if (elScore) elScore.textContent = score + " %";
      if (elBar) elBar.style.width = score + "%";
      if (elBadge) elBadge.style.display = pass ? "block" : "none";
    };

    window.v153PreviewTicketReport = function (roomLabel) {
      const b = (document.getElementById("v153PosBien")?.value || "Non renseignée").trim();
      const p = (document.getElementById("v153PosPilot")?.value || "Non renseignée").trim();
      const pr = (document.getElementById("v153PosProb")?.value || "Non renseignée").trim();
      const arb = (document.getElementById("v153Arbitrage")?.value || "Non sélectionné").trim();
      const slot = (document.getElementById("v153Slot")?.value || "À convenir").trim();
      const pass = (document.getElementById("v153PassCode")?.value || "").trim();
      const box = document.getElementById("v153ReportPreview");
      if (!box) return;
      box.style.display = "block";
      box.innerHTML = `
        <div style="color:#f4d58d; font-weight:700; text-transform:uppercase; font-size:9px; letter-spacing:0.12em; margin-bottom:4px;">Rapport synthétique pré-rempli pour l'expert · ${roomLabel}</div>
        <div>• <strong>Patrimoine :</strong> ${b}</div>
        <div>• <strong>Pilotage / Décision :</strong> ${p}</div>
        <div>• <strong>Angle mort / Problème :</strong> ${pr}</div>
        <div>• <strong>Verdict attendu (30 min) :</strong> ${arb}</div>
        <div>• <strong>Créneau souhaité :</strong> ${slot}</div>
        ${pass ? `<div style="color:#6ee7b7; margin-top:4px;">🛡️ <strong>Client protégé :</strong> priorité exclusive à l'expert <code>${pass}</code></div>` : ""}
      `;
    };

    window.v153SubmitTicket = function (roomLabel) {
      const scoreText = document.getElementById("v153PrepScore")?.textContent || "0 %";
      const pass = (document.getElementById("v153PassCode")?.value || "").trim();
      if (scoreText !== "100 %") {
        alert("Veuillez compléter les 3 positions et le choix d'arbitrage binaire pour atteindre 100 % de préparation de vol.");
        return;
      }
      closeModal();
      alert(
        "Ticket expert envoyé (" + roomLabel + ") — Préparation : 100 %." +
        (pass ? "\nAttribution exclusive (Client protégé) : code " + pass + "." : "") +
        "\nProchaine étape : réponse qualifiée de l'expert, puis confirmation du matching."
      );
    };

    // V80 · Tableau de bord de ma Saison Patrimoniale
    //       1. Modélisation TEHA de mon bâtiment (MAN · identique au bâtiment de Tom + modal d'encodage)
    //       2. Les pertes de mes angles morts (i) (AUTO · identique aux pertes de Tom + cavités lumineuses)
    //       3. Paliers VICAM (25 % → 100 %) (i) (AUTO · bouton "Suivre mes VICAM" uniquement)
    window.v80LoadMyBuilding = function () {
      try {
        const raw = localStorage.getItem("teha_v80_my_building");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") return parsed;
        }
      } catch (e) {}
      return {
        env5: 36000, note5: "",
        env4: 14000, note4: "",
        env3: 15000, note3: "",
        env2: 10000, note2: "",
        env1: 5000,  note1: ""
      };
    };

    window.v80OpenBuildingModal = function () {
      const b = window.v80LoadMyBuilding();
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const fields = [
        { k: "5", label: "5 · EXPANSION (€/an)", val: b.env5, note: b.note5, ph: "Ex. réserve développement, extension, aménagements..." },
        { k: "4", label: "4 · TRAVAUX ÉNERGIE / PEB (€/an)", val: b.env4, note: b.note4, ph: "Ex. isolation, PAC, châssis, panneaux solaires..." },
        { k: "3", label: "3 · TRAVAUX BRIQUE (€/an)", val: b.env3, note: b.note3, ph: "Ex. toiture, façade, gros œuvre, entretien..." },
        { k: "2", label: "2 · CHARGES (€/an)", val: b.env2, note: b.note2, ph: "Ex. électricité, gaz, eau, assurance, syndic..." },
        { k: "1", label: "1 · PRÊT HYPOTHÉCAIRE (€/an)", val: b.env1, note: b.note1, ph: "Ex. mensualités crédit, taux, durée restante..." }
      ];
      content.className = "modal-card";
      content.style.maxWidth = "640px";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.42); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">SAISIE MANUELLE (MAN) · MON BÂTIMENT</div>
            <h3 style="font-size:18px; color:#ffffff; margin-top:3px; font-weight:500;">Modélisation TEHA de mon bâtiment</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <p style="font-size:11.5px; color:#cbd5e1; line-height:1.48; margin:0;">
          Encodez vos coûts annuels réels pour les 5 enveloppes. Les montants <strong>par jour</strong> se calculent automatiquement et s’affichent en bleu dans votre maison.
        </p>
        <div style="display:flex; flex-direction:column; gap:9px; max-height:58vh; overflow-y:auto; padding-right:4px;">
          ${fields.map(f => `
            <div style="padding:10px 12px; border-radius:9px; background:rgba(2,8,22,0.88); border:1px solid rgba(147,197,253,0.26); display:grid; grid-template-columns:150px minmax(0,1fr); gap:10px; align-items:center;">
              <div>
                <label style="display:block; font-size:9px; font-weight:700; color:#f4d58d; letter-spacing:0.06em; margin-bottom:4px;">${f.label}</label>
                <input id="v80_env_${f.k}" type="number" min="0" step="100" value="${Number(f.val) || 0}" class="v118-input" style="font-family:'JetBrains Mono',monospace; font-size:12px;" />
              </div>
              <div>
                <label style="display:block; font-size:8.5px; color:#93c5fd; margin-bottom:4px;">Note / détail (facultatif)</label>
                <input id="v80_note_${f.k}" type="text" value="${String(f.note || '').replace(/"/g, '&quot;')}" placeholder="${f.ph}" class="v118-input" style="font-size:11px;" />
              </div>
            </div>
          `).join("")}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08);">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Annuler</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="font-weight:700;" onclick="v80SaveMyBuilding()">Enregistrer ma modélisation</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    window.v80SaveMyBuilding = function () {
      const data = {
        env5: Math.max(0, Number((document.getElementById("v80_env_5") || {}).value) || 0),
        note5: ((document.getElementById("v80_note_5") || {}).value || "").trim(),
        env4: Math.max(0, Number((document.getElementById("v80_env_4") || {}).value) || 0),
        note4: ((document.getElementById("v80_note_4") || {}).value || "").trim(),
        env3: Math.max(0, Number((document.getElementById("v80_env_3") || {}).value) || 0),
        note3: ((document.getElementById("v80_note_3") || {}).value || "").trim(),
        env2: Math.max(0, Number((document.getElementById("v80_env_2") || {}).value) || 0),
        note2: ((document.getElementById("v80_note_2") || {}).value || "").trim(),
        env1: Math.max(0, Number((document.getElementById("v80_env_1") || {}).value) || 0),
        note1: ((document.getElementById("v80_note_1") || {}).value || "").trim()
      };
      try {
        localStorage.setItem("teha_v80_my_building", JSON.stringify(data));
      } catch (e) {}
      closeModal();
      window.v79RefreshSeasonDashboard();
    };

    window.v79ComputeDashboardLosses = function () {
      let camLedger = {};
      try {
        camLedger = window.v78CamLedger || JSON.parse(localStorage.getItem("teha_v78_cam_ledger") || "{}");
      } catch (e) {}

      const buckets = {
        position:  { loss: 0, gain: 0, count: 0 },
        cam:       { loss: 0, gain: 0, count: 0 },
        connexion: { loss: 0, gain: 0, count: 0 },
        biopat:    { loss: 0, gain: 0, count: 0 },
        reflexion: { loss: 0, gain: 0, count: 0 }
      };

      Object.keys(camLedger).forEach(k => {
        const ent = camLedger[k];
        if (!ent || typeof ent !== "object") return;
        const p = Math.max(0, Number(ent.picam) || 0);
        const d = Math.max(0, Number(ent.dicam) || 0);
        const g = Math.max(0, Number(ent.gicam) || 0);
        const v = Math.max(0, Number(ent.vicam) || 0);
        const totL = p + d;
        const totG = g + v;
        if (totL <= 0 && totG <= 0) return;

        let target = "biopat";
        if (k.startsWith("pos:")) target = "position";
        else if (k.startsWith("cam:")) target = "cam";
        else if (k.startsWith("conn:") || k.startsWith("babel:")) target = "connexion";
        else if (k.startsWith("refl:") || k.startsWith("conv:")) target = "reflexion";
        else target = "biopat";

        buckets[target].loss += totL;
        buckets[target].gain += totG;
        buckets[target].count += 1;
      });

      const totalLoss = Object.values(buckets).reduce((s, b) => s + b.loss, 0);
      const totalGain = Object.values(buckets).reduce((s, b) => s + b.gain, 0);
      return { buckets, totalLoss, totalGain };
    };

    window.v79RefreshSeasonDashboard = function () {
      const host = document.getElementById("v79SeasonDashboardRoot");
      if (!host) return;
      host.outerHTML = window.v150BuildSeasonDashboardHtml();
    };

    window.v150BuildSeasonDashboardHtml = function () {
      const st = window.v118State || {};
      const props = Array.isArray(st.properties) ? st.properties : [];
      const p = props.find(x => x.id === st.activePropertyId) || props[0] || { name: "mon bâtiment", vicamPct: 25 };

      const myBld = window.v80LoadMyBuilding();
      const myEnvelopes = [
        { num: "5", name: "EXPANSION", infoKey: "env_5", amount: Number(myBld.env5) || 0, note: myBld.note5 || "" },
        { num: "4", name: "TRAVAUX ÉNERGIE / PEB", infoKey: "env_4", amount: Number(myBld.env4) || 0, note: myBld.note4 || "" },
        { num: "3", name: "TRAVAUX BRIQUE", infoKey: "env_3", amount: Number(myBld.env3) || 0, note: myBld.note3 || "" },
        { num: "2", name: "CHARGES", infoKey: "env_2", amount: Number(myBld.env2) || 0, note: myBld.note2 || "" },
        { num: "1", name: "PRÊT HYPOTHÉCAIRE", infoKey: "env_1", amount: Number(myBld.env1) || 0, note: myBld.note1 || "" }
      ];
      const totalAnnual = myEnvelopes.reduce((s, e) => s + e.amount, 0);
      const totalDaily = Math.round(totalAnnual / 365);

      const dStats = window.v79ComputeDashboardLosses();
      const isSub = window.v83IsPanel1Subscribed();
      const vMetrics = window.v83ComputeVicamMetrics(totalAnnual, dStats.totalGain);
      const vicam = [25, 50, 75, 100].includes(Number(p.vicamPct)) ? Number(p.vicamPct) : 25;
      const displayPct = isSub ? vMetrics.pct : vicam;
      const displayLabel = isSub ? ("VICAM " + vMetrics.pctLabel + " %") : ("VICAM " + vicam);
      const recoverable = isSub ? vMetrics.recovered : Math.round(totalAnnual * (vicam / 100));
      const activeTier = isSub ? vMetrics.tier : vicam;
      const angle = -90 + (displayPct / 100) * 180;
      const fmtE = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";

      const lossRows = [
        { num: "1", title: "PERTES DE", accent: "LECTURE", sub: "Acheter, vendre ou exploiter sans situer sa zone de perte", panelId: "position", panelTag: "Panneau TEHA™ 2", b: dStats.buckets.position },
        { num: "2", title: "PERTES DE", accent: "MODÈLE DE PERFORMANCE", sub: "Écarts de trajectoire, surconsommations et primes oubliées (vs Classe A)", panelId: "cam", panelTag: "Panneau TEHA™ 3", b: dStats.buckets.cam },
        { num: "3", title: "PERTES DE", accent: "JARGON & DE VEILLE", sub: "Modèle caché derrière le jargon, prix, technologies & normes", panelId: "connexion", panelTag: "Panneau TEHA™ 4", b: dStats.buckets.connexion },
        { num: "4", title: "PERTES DE", accent: "DÉCISION", sub: "Décider sous fatigue ou pression (mode Pompier)", panelId: "biopat", panelTag: "Panneau TEHA™ 5", b: dStats.buckets.biopat },
        { num: "5", title: "PERTES DE", accent: "CONVERSION", sub: "Travaux mal phasés et devis sans retour sur investissement", panelId: "reflexion", panelTag: "Panneau TEHA™ 6", b: dStats.buckets.reflexion }
      ];

      let ticksSvg = "";
      for (let i = 0; i <= 100; i += 5) {
        const aDeg = -180 + (i / 100) * 180;
        const aRad = (aDeg * Math.PI) / 180;
        const isMajor = i % 25 === 0;
        const x1 = (150 + 126 * Math.cos(aRad)).toFixed(1);
        const y1 = (155 + 126 * Math.sin(aRad)).toFixed(1);
        const x2 = (150 + (isMajor ? 114 : 120) * Math.cos(aRad)).toFixed(1);
        const y2 = (155 + (isMajor ? 114 : 120) * Math.sin(aRad)).toFixed(1);
        ticksSvg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? "#f4d58d" : "rgba(148,163,184,0.45)"}" stroke-width="${isMajor ? "2.2" : "1"}" stroke-linecap="round"/>`;
        if (isMajor) {
          const lx = (150 + 139 * Math.cos(aRad)).toFixed(1);
          const ly = (155 + 139 * Math.sin(aRad) + 3.5).toFixed(1);
          ticksSvg += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${i === 100 ? "#6ee7b7" : "#f4d58d"}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${i}%</text>`;
        }
      }

      return `
        <div id="v79SeasonDashboardRoot" class="studio-digital-cavity v24-hero-cavity v123-season-shell" style="margin:0 12px 14px 12px; padding:14px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <div style="font-size:10.5px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">
              Tableau de bord de ma Saison Patrimoniale
            </div>
            <span style="font-size:9px; color:#93c5fd; padding:3px 9px; border-radius:999px; border:1px solid rgba(125,211,252,0.35); background:rgba(2,8,22,0.75);">
              Synchronisé avec vos Calculateurs d'angles morts
            </span>
          </div>

          <div class="v123-season-grid" style="grid-template-columns: minmax(290px, 0.96fr) minmax(360px, 1.24fr) minmax(250px, 0.86fr);">
            <!-- 1. GAUCHE : MODÉLISATION TEHA DE MON BÂTIMENT (MAN · IDENTIQUE AU BÂTIMENT DE TOM) -->
            <div class="v123-card" style="padding:14px 16px;">
              <div class="v123-card-title">
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <span>Modélisation TEHA de mon bâtiment</span>
                  <button type="button" class="info-i-btn" onclick="if(typeof showGlossary==='function'){showGlossary('brique_model');}" title="Comprendre la Modélisation TEHA">i</button>
                </span>
                <span class="elec-num" style="color:#7dd3fc; font-size:8.5px;">MAN</span>
              </div>

              <div class="building-wrap" style="margin-top:4px; max-width:100%;">
                <svg viewBox="0 0 440 54" style="width:100%; height:auto; display:block;" preserveAspectRatio="none">
                  <rect x="78" y="3" width="16" height="14" fill="#080c15" stroke="#222b3d" stroke-width="0.9" />
                  <rect x="50" y="9" width="340" height="2" rx="1" fill="#D4AF37" fill-opacity="0.65" />
                  <polygon points="52,11 388,11 440,49 0,49" fill="#0b101b" stroke="#222b3d" stroke-width="1" />
                  <rect x="0" y="49" width="440" height="4" fill="#121826" stroke="#273145" stroke-width="0.75" />
                </svg>
                <div class="building-body">
                  ${myEnvelopes.map(env => `
                    <div class="building-floor-row" onclick="v80OpenBuildingModal()" title="${env.note ? env.note.replace(/"/g, '&quot;') : 'Cliquer pour modifier ce poste'}">
                      <div class="floor-left">
                        <div class="floor-icon-box">✉</div>
                        <div class="floor-label">
                          <span class="elec-num" style="color:#f3d078;">${env.num}</span>
                          <span>${env.name}</span>
                          <button type="button" class="info-i-btn" onclick="event.stopPropagation(); showGlossary('${env.infoKey}');">i</button>
                        </div>
                      </div>
                      <div class="luxury-led-cavity floor-amount-box elec-num" style="height:auto; min-height:36px; padding:3px 10px; flex-direction:column; align-items:flex-end; justify-content:center; gap:1px;">
                        <span style="line-height:1.1; color:#ffffff;">${fmtE(env.amount)}/an</span>
                        <span style="font-size:8.2px; color:#7dd3fc; opacity:0.95; letter-spacing:0.03em; line-height:1.05;">${fmtE(Math.round(env.amount / 365))}/jour</span>
                      </div>
                    </div>
                  `).join("")}
                </div>
                <div class="building-plinth">
                  <div class="plinth-step-1"></div>
                  <div class="plinth-step-2"></div>
                </div>
              </div>

              <div class="v123-total-strip" style="margin-top:4px; align-items:center;">
                <div>
                  <span style="display:block; text-transform:uppercase; letter-spacing:0.08em; font-size:8px; color:#93c5fd;">Total des coûts</span>
                  <strong class="elec-num" style="font-size:12px; color:#ffffff;">${fmtE(totalAnnual)}/an</strong>
                  <span class="elec-num" style="font-size:9px; color:#7dd3fc; margin-left:6px;">${fmtE(totalDaily)}/jour</span>
                </div>
                <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 11px; font-size:8.6px; font-weight:700; white-space:nowrap;" onclick="v80OpenBuildingModal()">
                  Encoder / Modéliser
                </button>
              </div>
            </div>

            <!-- 2. MILIEU : LES PERTES DE MES ANGLES MORTS (AUTO · IDENTIQUE AUX PERTES DE TOM) -->
            <div class="v123-card" style="padding:14px 16px;">
              <div class="v123-card-title">
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <span>Les pertes de mes angles morts</span>
                  <button type="button" class="info-i-btn" onclick="if(typeof showGlossary==='function'){showGlossary('cam_model');}" title="Comprendre les pertes des angles morts">i</button>
                </span>
                <span class="elec-num" style="color:#f4d58d; font-size:8.5px;">AUTO</span>
              </div>

              <div style="display:flex; flex-direction:column; gap:6px; flex:1; justify-content:center;">
                ${lossRows.map(loss => `
                  <div class="cam-row-entry" onclick="if(typeof v118OpenPanel==='function'){v118OpenPanel('${loss.panelId}');}">
                    <div style="min-width:0;">
                      <div style="font-size:10.5px; color:#f8fafc; letter-spacing:0.05em; display:flex; align-items:center; gap:5px;">
                        <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                          <span style="color:#d4af37;">${loss.num}. ${loss.title}</span> <strong style="color:#ffffff; font-weight:500;">${loss.accent}</strong>
                        </span>
                      </div>
                      <div style="font-size:8.6px; color:#8b9bb4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${loss.sub}
                      </div>
                    </div>
                    <div class="luxury-led-cavity cam-cavity-entry" style="width:225px; min-width:205px;">
                      <span class="elec-num" style="font-size:9.8px; color:${loss.b.loss > 0 ? '#fda4af' : '#f8fafc'}; text-shadow:0 0 10px rgba(147,197,253,0.55);">
                        ${loss.b.loss > 0 ? fmtE(Math.round(loss.b.loss / 365)) + '/jour' : '0 €/jour'}
                      </span>
                      <span style="font-size:8.6px; color:#f4d58d; font-weight:500; white-space:nowrap;">
                        ${loss.panelTag} →
                      </span>
                    </div>
                  </div>
                `).join("")}
              </div>

              <div class="v123-total-strip" style="margin-top:4px; gap:10px;">
                <div>
                  <span style="display:block; text-transform:uppercase; letter-spacing:0.08em; font-size:7.8px; color:#f4d58d;">Potentiel des pertes à convertir en valeur patrimoniale</span>
                  <strong class="elec-num" style="font-size:12px; color:#f87171;">${dStats.totalLoss > 0 ? fmtE(dStats.totalLoss) + '/an' : '0 €/an'}</strong>
                  <span class="elec-num" style="font-size:9px; color:#7dd3fc; margin-left:5px;">(${fmtE(Math.round(dStats.totalLoss / 365))}/jour)</span>
                </div>
                <div style="text-align:right; flex-shrink:0;">
                  <span style="display:block; text-transform:uppercase; letter-spacing:0.08em; font-size:7.8px; color:#6ee7b7;">Réduit / VICAM</span>
                  <strong class="elec-num" style="font-size:12px; color:#6ee7b7;">${dStats.totalGain > 0 ? '+' + fmtE(dStats.totalGain) : '0 €'}</strong>
                </div>
              </div>
            </div>

            <!-- 3. DROITE : PALIERS VICAM (25 % → 100 %) (i) (DÉMO CLIQUABLE SI NON ABONNÉ / AUTO RÉEL SI ABONNÉ) -->
            <div class="v123-card" style="padding:14px 16px;">
              <div class="v123-card-title">
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <span>Paliers VICAM (25 % → 100 %)</span>
                  <button type="button" class="info-i-btn" onclick="if(typeof v123OpenVicamInfoModal==='function'){v123OpenVicamInfoModal();}" title="Comprendre les paliers VICAM">i</button>
                </span>
                <span class="elec-num" style="color:${isSub ? '#6ee7b7' : '#f4d58d'}; font-size:8.5px;" title="${isSub ? 'Aiguille pilotée automatiquement par vos pertes récupérées en VICAM par rapport aux coûts totaux de votre bâtiment.' : 'Mode découverte : cliquez sur 25, 50, 75 ou 100 pour simuler.'}">${isSub ? 'AUTO · ABONNÉ' : 'DÉMO'}</span>
              </div>
              <div class="v123-gauge-bezel">
                <svg viewBox="0 0 320 232" id="v127SeasonGaugeSvg" style="width:100%; max-width:305px; height:auto; display:block; margin:0 auto;">
                  <path d="M 40 155 A 110 110 0 0 1 72.22 77.22" fill="none" stroke="#dc2626" stroke-width="18" style="cursor:${isSub ? 'default' : 'pointer'};" ${isSub ? '' : 'onclick="v127SetVicam(25)"'}/>
                  <path d="M 72.22 77.22 A 110 110 0 0 1 150 45" fill="none" stroke="#ea580c" stroke-width="18" style="cursor:${isSub ? 'default' : 'pointer'};" ${isSub ? '' : 'onclick="v127SetVicam(50)"'}/>
                  <path d="M 150 45 A 110 110 0 0 1 227.78 77.22" fill="none" stroke="#059669" stroke-width="18" style="cursor:${isSub ? 'default' : 'pointer'};" ${isSub ? '' : 'onclick="v127SetVicam(75)"'}/>
                  <path d="M 227.78 77.22 A 110 110 0 0 1 260 155" fill="none" stroke="#d4a12a" stroke-width="18" style="cursor:${isSub ? 'default' : 'pointer'};" ${isSub ? '' : 'onclick="v127SetVicam(100)"'}/>
                  ${ticksSvg}
                  <g style="cursor:${isSub ? 'default' : 'pointer'};" ${isSub ? '' : 'onclick="v127SetVicam(100)"'} title="Objectif 100 % : Conquérir le Trophée Patrimonial">
                    <rect x="234" y="162" width="80" height="64" rx="10" fill="#000000" stroke="rgba(244,213,141,0.85)" stroke-width="1.6"/>
                    <image href="images/teha_img_08.webp" x="239" y="166" width="70" height="56" preserveAspectRatio="xMidYMid meet"/>
                  </g>
                  <g id="v127NeedleGroup" transform="rotate(${angle} 150 155)" style="transition: transform 0.5s ease;">
                    <polygon points="146,155 150,48 154,155" fill="#fffbeb" stroke="#0f172a" stroke-width="0.6"/>
                  </g>
                  <circle cx="150" cy="155" r="11" fill="#d4af37" stroke="#fff8d6" stroke-width="1.5"/>
                </svg>
                <div style="text-align:center; margin-top:-38px; padding-right:84px;">
                  <span id="v127ReadoutLabel" class="elec-num" style="font-size:15.5px; color:${displayPct <= 25 ? '#f87171' : displayPct <= 50 ? '#fb923c' : displayPct <= 75 ? '#34d399' : '#f4d58d'};">${displayLabel}</span>
                  <div id="v127ReadoutSub" class="elec-num" style="font-size:9.8px; color:#7dd3fc; margin-top:2px;">${fmtE(recoverable)}/an (${fmtE(Math.round(recoverable / 365))}/j)</div>
                </div>
              </div>
              <div style="font-size:8.6px; color:${isSub ? '#6ee7b7' : '#94a3b8'}; text-align:center; margin-top:2px; line-height:1.3;">
                ${isSub
                  ? `<strong>${vMetrics.pctLabel} %</strong> des coûts et charges couverts (${fmtE(vMetrics.recovered)} / ${fmtE(vMetrics.costs)})`
                  : `Simulation libre : cliquez sur 25, 50, 75 ou 100 pour déplacer l'aiguille`}
              </div>
              <div class="v140-vicam-row" style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:4px; margin-top:4px;">
                ${[25, 50, 75, 100].map(v => `<button type="button" ${isSub ? 'disabled' : ''} class="v127-vicam-btn v127-vicam-btn--${v} ${activeTier === v ? "is-active" : ""}" style="padding:5px 2px; font-size:8.2px; ${isSub ? 'opacity:0.72; cursor:not-allowed;' : ''}" ${isSub ? '' : `onclick="v127SetVicam(${v})"`}>VICAM ${v}</button>`).join("")}
              </div>
              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="width:100%; padding:9px 12px; font-size:9px; font-weight:700; margin-top:6px;" onclick="if(typeof v123OpenVicamInfoModal==='function'){v123OpenVicamInfoModal();}">
                Suivre mes VICAM
              </button>
            </div>
          </div>

          <div class="v123-season-banner">
            Vivez la saison patrimoniale et transformez votre bâtiment qui coûte en bâtiment trophée
          </div>
        </div>
      `;
    };

    // V151 · Accès calendrier / présentiel réservé aux membres et experts
    window.v150OpenMemberGateModal = function (titleLabel) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      content.className = "modal-card";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">ACCÈS RÉSERVÉ · COCKPIT LOUNGE TEHA™</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">${titleLabel}</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:12px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:10px;">
          <p>Cette section est réservée aux <strong>membres pilotes</strong> et aux <strong>experts partenaires</strong> connectés.</p>
          <input type="email" class="v118-input" placeholder="Votre adresse e-mail membre ou expert" />
          <input type="password" class="v118-input" placeholder="Votre code d'accès Cockpit TEHA™" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); alert('Connexion membre/expert requise sur la version en ligne.');">Se connecter</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    window.v150OpenRoomInfoModal = function (num, title, desc) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const safeTitle = String(title || "").replace(/'/g, "&#39;");
      content.className = "modal-card";
      content.style.maxWidth = "700px";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">COCKPIT LOUNGE TEHA™ · SALLE ${num}</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">${title} — De 2 h à 30 min qualifiées</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>

        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:10px;">
          <p style="margin:0;"><strong style="color:#f4d58d;">Périmètre de la salle :</strong> ${desc}</p>
          <p style="margin:0; color:#bae6fd;"><strong>Matching d'attitude :</strong> alignement préalable de la position du bien, de la position du décideur et de l'angle mort avant d'allumer la caméra.</p>

          <div style="overflow-x:auto; border-radius:8px; border:1px solid rgba(148,163,184,0.25);">
            <table style="width:100%; border-collapse:collapse; font-size:10.5px;">
              <thead>
                <tr style="background:rgba(15,23,42,0.95); color:#f4d58d; text-align:left;">
                  <th style="padding:7px 9px; border-bottom:1px solid rgba(244,213,141,0.25);">Critère</th>
                  <th style="padding:7px 9px; border-bottom:1px solid rgba(244,213,141,0.25);">Client (Pilote)</th>
                  <th style="padding:7px 9px; border-bottom:1px solid rgba(244,213,141,0.25);">Expert (Partenaire)</th>
                </tr>
              </thead>
              <tbody>
                <tr style="background:rgba(8,14,26,0.75);">
                  <td style="padding:6px 9px; color:#f4d58d; font-weight:600;">Temps</td>
                  <td style="padding:6px 9px;">Zéro déplacement, 30 min utiles</td>
                  <td style="padding:6px 9px;">Passe de 2 h à 30 min, zéro tri à vide</td>
                </tr>
                <tr>
                  <td style="padding:6px 9px; color:#f4d58d; font-weight:600;">Compréhension</td>
                  <td style="padding:6px 9px;">Ticket structuré (3 positions + photos)</td>
                  <td style="padding:6px 9px;">Dossier pré-rempli lu avant la réunion</td>
                </tr>
                <tr style="background:rgba(8,14,26,0.75);">
                  <td style="padding:6px 9px; color:#f4d58d; font-weight:600;">Communication</td>
                  <td style="padding:6px 9px;">Une question claire, zéro répétition</td>
                  <td style="padding:6px 9px;">Demande qualifiée &amp; alignée</td>
                </tr>
                <tr>
                  <td style="padding:6px 9px; color:#f4d58d; font-weight:600;">Décision</td>
                  <td style="padding:6px 9px;">Verdict clair (GO / NO-GO)</td>
                  <td style="padding:6px 9px;">Client protégé via Pass Invité exclusif</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; margin-top:10px;">
          <button type="button" class="cockpit-lux-btn" style="font-size:9px;" onclick="v150OpenVideoGuideModal('client')">▶ Vidéo d'accueil (90 s)</button>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="cockpit-lux-btn" style="font-size:9px; border-color:rgba(125,211,252,0.5); color:#bae6fd;" onclick="v150OpenRoomContactModal(${num}, '${safeTitle}')">Offre Partenaire</button>
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="font-size:9px;" onclick="v150OpenLoungeBookingModal('online', 'Salle ${num} — ${safeTitle}')">Ouvrir un Ticket expert</button>
          </div>
        </div>
      `;
      modal.classList.add("is-open");
    };

    // V153 · Modale Vidéo d'accueil (90 s) & Micro-guide Expert (45 s)
    window.v150OpenVideoGuideModal = function (role) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      const isClient = role !== "expert";
      content.className = "modal-card";
      content.style.maxWidth = "640px";
      content.innerHTML = isClient ? `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#7dd3fc; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">SCRIPT VIDÉO D'ACCUEIL · CLIENT / VISITEUR</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">Comment préparer votre réunion en 90 secondes</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:8px;">
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #f4d58d;"><strong style="color:#f4d58d;">Plan 1 (0–15 s) — Promesse :</strong> « Bienvenue dans le Cockpit Lounge. Ici, on ne perd pas 2 heures à découvrir un dossier : on aligne votre position en 3 clics pour 30 minutes utiles. »</div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #7dd3fc;"><strong style="color:#7dd3fc;">Plan 2 (15–45 s) — 3 coordonnées :</strong> montrer la sélection sur les cadrans Patrimoine, Décision et calculateur des angles morts (CAM) + ajout d'une photo.</div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #34d399;"><strong style="color:#34d399;">Plan 3 (45–70 s) — Choix binaire :</strong> montrer le menu <em>GO / NO-GO, Rentable / Pas rentable, Problème / Pas de problème…</em></div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #f4d58d;"><strong style="color:#f4d58d;">Plan 4 (70–90 s) — Matching :</strong> « Vous envoyez le ticket, l'expert répond d'abord par écrit. Vous n'entrez en salle que si sa réponse vous convainc. »</div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
          <button type="button" class="cockpit-lux-btn" onclick="v150OpenVideoGuideModal('expert')">Voir le Guide Expert (45 s)</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
        </div>
      ` : `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">MICRO-GUIDE · EXPERT PARTENAIRE</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">Où retrouver vos tickets protégés (45 secondes)</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:8px;">
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #34d399;"><strong style="color:#6ee7b7;">1. Réception prioritaire :</strong> chaque client venu via votre <em>Pass Invité</em> porte le badge <strong>Client protégé</strong> et vous est attribué en exclusivité.</div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #7dd3fc;"><strong style="color:#7dd3fc;">2. Fiche pré-remplie :</strong> ouvrez le ticket pour lire les 3 positions, les photos et le verdict binaire attendu en 2 minutes.</div>
          <div style="padding:8px 10px; border-radius:8px; background:rgba(15,23,42,0.75); border-left:3px solid #f4d58d;"><strong style="color:#f4d58d;">3. Réponse &amp; Salle 30 min :</strong> envoyez votre première réponse qualifiée. Dès que le client confirme le matching, la salle s'ouvre.</div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
          <button type="button" class="cockpit-lux-btn" onclick="v150OpenVideoGuideModal('client')">Voir la Vidéo Client (90 s)</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">Fermer</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    // V153 · Fiche de clôture « Verdict 30 min »
    window.v150OpenVerdictModal = function (roomLabel, isGuest) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      content.className = "modal-card";
      content.style.maxWidth = "600px";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#6ee7b7; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">FICHE DE CLÔTURE · ${roomLabel}</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">Verdict 30 minutes (GO / NO-GO)</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:9px;">
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">
            <label style="display:flex; align-items:center; justify-content:center; gap:6px; padding:8px; border-radius:8px; border:1px solid rgba(52,211,153,0.45); background:rgba(6,78,59,0.25); cursor:pointer;"><input type="radio" name="v153Verdict" value="GO" /> <strong style="color:#6ee7b7;">GO</strong></label>
            <label style="display:flex; align-items:center; justify-content:center; gap:6px; padding:8px; border-radius:8px; border:1px solid rgba(248,113,113,0.45); background:rgba(127,29,29,0.25); cursor:pointer;"><input type="radio" name="v153Verdict" value="NO-GO" /> <strong style="color:#f87171;">NO-GO</strong></label>
            <label style="display:flex; align-items:center; justify-content:center; gap:6px; padding:8px; border-radius:8px; border:1px solid rgba(251,191,36,0.45); background:rgba(120,53,15,0.25); cursor:pointer;"><input type="radio" name="v153Verdict" value="A corriger" /> <strong style="color:#fde68a;">À corriger</strong></label>
          </div>
          <input type="text" class="v118-input" placeholder="Action 1 — Priorité immédiate" />
          <input type="text" class="v118-input" placeholder="Action 2 — Preuve ou devis à obtenir" />
          <input type="text" class="v118-input" placeholder="Action 3 — Prochaine échéance / validation" />
          ${isGuest ? `
            <div style="padding:9px 11px; border-radius:8px; background:rgba(244,213,141,0.1); border:1px solid rgba(244,213,141,0.42); font-size:10.5px; color:#fde68a;">
              <strong>Mode Visiteur (Pass Invité) :</strong> cette fiche s'affiche à l'écran mais n'est pas sauvegardée. Activez votre <strong>Cockpit TEHA™</strong> pour enregistrer cette décision et la relier à vos autres biens.
            </div>
          ` : `
            <div style="padding:9px 11px; border-radius:8px; background:rgba(6,78,59,0.28); border:1px solid rgba(52,211,153,0.42); font-size:10.5px; color:#6ee7b7;">
              <strong>Membre abonné :</strong> cette fiche Verdict 30 min est sauvegardée et reliée automatiquement à l'historique de votre Cockpit.
            </div>
          `}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Fermer</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); alert('Fiche Verdict 30 min validée.');">Valider la fiche</button>
        </div>
      `;
      modal.classList.add("is-open");
    };

    // V152 · Formulaire de contact dédié par salle
    window.v150OpenRoomContactModal = function (num, title) {
      const modal = document.getElementById("infoModal");
      const content = document.getElementById("modalCardContent");
      if (!modal || !content) return;
      content.className = "modal-card";
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid rgba(244,213,141,0.35); padding-bottom:10px;">
          <div>
            <div style="font-size:9px; color:#f4d58d; letter-spacing:0.16em; text-transform:uppercase; font-weight:700;">COCKPIT LOUNGE TEHA™ · SALLE ${num}</div>
            <h3 style="font-size:17px; color:#fff; margin-top:3px; font-weight:500;">Nous contacter — ${title}</h3>
          </div>
          <button type="button" class="cockpit-lux-btn" style="padding:4px 9px;" onclick="closeModal()">✕</button>
        </div>
        <div style="font-size:12px; color:#cbd5e1; line-height:1.5; display:flex; flex-direction:column; gap:9px;">
          <input type="text" class="v118-input" placeholder="Votre nom / société" />
          <input type="email" class="v118-input" placeholder="Votre adresse e-mail" />
          <textarea class="v118-input" rows="3" placeholder="Votre message à propos de la Salle ${num} (${title})..."></textarea>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Annuler</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal(); alert('Message envoyé pour la Salle ${num} — ${title}.');">Envoyer</button>
        </div>
      `;
      modal.classList.add("is-open");
    };
