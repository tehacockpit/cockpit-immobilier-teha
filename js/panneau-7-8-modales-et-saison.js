/* ===== TEHA MODULE · js/panneau-7-saison.js ===== 
 * Panneau 7 · SAISON (mode « engagement ») + modales globales, Stripe, vidéos / PiP.
 * Contenu : openContactModal, submitCockpitContact, openLoginModal, buildInlineVideoBlock, saveInlineVideo, openDejaProuveModal, openGenesisModal, handleSeasonPromiseJoin, computeSeasonRrpMetrics, renderSeasonRrpModule, openStripeCheckout, saveAndOpenStripe, saveInlineMainVideo, openModeVideo, togglePipSize, closePipVideo, openPageVideoModal, openDeclicFlipPip, saveDeclicFlipPip, _legacyOpenPageVideoModal, savePageVideo, closeModal.
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

    // MODALE CONTACT
    function openContactModal() {
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">POSTE DE CONTACT · COCKPIT IMMOBILIER TEHA™</span>
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">✕ Fermer</button>
        </div>

        <div class="luxury-led-cavity" style="padding:13px 15px; border-radius:10px;">
          <p style="font-size:11.5px; color:#e2e8f0; line-height:1.55;">
            Vous pouvez nous contacter <strong>soit via le formulaire de contact ci-dessous</strong>, soit directement en envoyant un email à l'adresse :
            <a href="mailto:pilote@cockpitimmobilierteha.com?subject=Contact%20Cockpit%20Immobilier%20TEHA" style="color:#f4d58d; text-decoration:underline;">pilote@cockpitimmobilierteha.com</a>
          </p>
        </div>

        <form onsubmit="submitCockpitContact(event)" style="display:flex; flex-direction:column; gap:9px;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
            <input type="text" id="cntName" required placeholder="Votre nom / prénom" style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
            <input type="email" id="cntEmail" required placeholder="Votre adresse email" style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
          </div>
          <input type="text" id="cntSubject" placeholder="Objet (ex. Bâtiment Trophée, Saison Patrimoniale, Question PEB)" style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
          <textarea id="cntMsg" rows="4" required placeholder="Votre message au poste de pilotage..." style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px; resize:vertical;"></textarea>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="mailto:pilote@cockpitimmobilierteha.com" class="cockpit-lux-btn" style="text-decoration:none;">✉ Ouvrir ma messagerie</a>
            <button type="submit" class="cockpit-lux-btn cockpit-lux-btn--gold">✦ Envoyer le message →</button>
          </div>
        </form>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    function submitCockpitContact(ev) {
      ev.preventDefault();
      const name = document.getElementById("cntName").value.trim();
      const email = document.getElementById("cntEmail").value.trim();
      const subj = encodeURIComponent(document.getElementById("cntSubject").value.trim() || "Contact Cockpit Immobilier TEHA");
      const body = encodeURIComponent(`De : ${name} (${email})\n\n${document.getElementById("cntMsg").value.trim()}`);
      window.location.href = `mailto:pilote@cockpitimmobilierteha.com?subject=${subj}&body=${body}`;
      closeModal();
    }

    // MODALE ACCÈS MEMBRES ("Vous n'êtes pas encore membre ?")
    function openLoginModal() {
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">ACCÈS MEMBRES · ACCÉDER À MON COCKPIT</span>
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">✕ Fermer</button>
        </div>
        <div class="luxury-led-cavity" style="padding:14px; border-radius:10px;">
          <p style="font-size:11.5px; color:#cbd5e1; line-height:1.5;">
            Identifiez-vous pour accéder à votre Cockpit Immobilier, vos niveaux de Batteries MEP et vos tickets d'experts.
          </p>
        </div>
        <form onsubmit="event.preventDefault(); closeModal();" style="display:flex; flex-direction:column; gap:10px;">
          <input type="email" required placeholder="Email Membre" style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
          <input type="password" required placeholder="Code d'accès Membre" style="padding:9px 11px; border-radius:8px; border:1px solid #334155; background:#02050c; color:#fff; font-size:12px;" />
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cockpit-lux-btn" onclick="closeModal(); setCockpitMode('genesis');">Vous n'êtes pas encore membre ?</button>
            <button type="submit" class="cockpit-lux-btn cockpit-lux-btn--gold">✦ Accéder à mon Cockpit →</button>
          </div>
        </form>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    function buildInlineVideoBlock(videoKey, label, pitch) {
      const currentUrl = (appState.pageVideos[videoKey] || "").trim();
      if (currentUrl) {
        const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
        const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1` : currentUrl;
        return `
          <div style="border-radius:11px; overflow:hidden; border:1px solid rgba(244,213,141,0.45); background:#000;">
            <iframe src="${src}" style="width:100%; height:260px; border:none; display:block;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
          </div>
        `;
      }
      return `
        <div class="luxury-led-cavity" style="padding:12px 14px; border-radius:11px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; border-color:rgba(244,213,141,0.45);">
          <div style="flex:1; min-width:220px;">
            <div style="font-size:10px; color:#f4d58d; letter-spacing:0.12em;">▶ VIDÉO EXPLICATIVE · ${label}</div>
            <div style="font-size:11px; color:#e2e8f0; margin-top:2px;">${pitch}</div>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <input type="url" id="inlineVid_${videoKey}" placeholder="Lien YouTube..." style="padding:6px 9px; border-radius:7px; border:1px solid #334155; background:#020408; color:#fff; font-size:11px; width:190px;" />
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="saveInlineVideo('${videoKey}')">▶ Charger</button>
          </div>
        </div>
      `;
    }

    function saveInlineVideo(videoKey) {
      const inp = document.getElementById("inlineVid_" + videoKey);
      if (inp && inp.value.trim()) {
        appState.pageVideos[videoKey] = inp.value.trim();
        if (videoKey === "deja_prouve") openDejaProuveModal();
        else if (videoKey === "batteries") openBatteriesModal();
        else if (videoKey === "genesis_story") openGenesisModal();
        else if (videoKey === "calc_angles") openCalculatorModal();
      }
    }

    function openDejaProuveModal() {
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card modal-card--xl";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">TRANSPOSER LE DÉJÀ PROUVÉ · UNE MÉTHODE VALIDÉE SUR LE TERRAIN</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>

        ${buildInlineVideoBlock("deja_prouve", "TRANSPOSER LE DÉJÀ PROUVÉ", "Airbus Toulouse, 10 ans de Soulier d'Ébène et 15 ans d'ingénierie PEB : comment cette méthode a déjà fait ses preuves.")}

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px;">
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#93c5fd; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">01 · AÉRONAUTIQUE (COCKPIT AIRBUS)</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">Visite des usines Airbus à Toulouse et immersion en plein vol dans le cockpit d'un avion commercial (trajet Toulouse → Châteauroux) : une instrumentation qui rend chaque décision instantanément lisible.</p>
          </div>
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#34d399; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">02 · FOOTBALL (SOULIER D'ÉBÈNE)</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">10 ans de conception et de livraison officielle du prestigieux Trophée du Soulier d'Ébène en Belgique : la mesure de la performance humaine et des 6 batteries d'énergie MEP.</p>
          </div>
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#f4d58d; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">03 · 15 ANS D'INGÉNIERIE &amp; PIONNIÈRE PEB</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">Parmi les toutes premières conseillères PEB en Belgique : la modélisation financière rigoureuse de l'écart entre la Classe F et la Classe A.</p>
          </div>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    function openGenesisModal() {
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card modal-card--xl";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10.5px; color:#f4d58d; letter-spacing:0.14em;">TEHA™ · L'INTELLIGENCE PATRIMONIALE &amp; ÉNERGÉTIQUE · GENÈSE</span>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="closeModal()">✕ Fermer</button>
        </div>

        <div class="luxury-led-cavity" style="padding:14px 16px; border-radius:11px;">
          <div style="color:#f4d58d; font-size:10px; letter-spacing:0.14em; margin-bottom:5px;">L'INGÉNIERIE TEHA™ · RÉUNIR PERFORMANCE ÉNERGÉTIQUE &amp; RENTABILITÉ PATRIMONIALE</div>
          <p style="font-size:12px; color:#f1f5f9; line-height:1.6;">TEHA™ réunit pour la première fois deux mondes qui s'ignoraient : la performance énergétique (PEB, kWh, systèmes techniques) et la rentabilité patrimoniale chiffrée (€/an, €/jour, valorisation d'actif). Là où le marché impose des travaux coûteux en jargon technique, TEHA™ mesure l'écart réel par rapport à la Classe A, révèle les pertes cachées des angles morts (les CAM) et transforme chaque perte en levier d'autofinancement et en Bâtiment Trophée.</p>
        </div>

        ${buildInlineVideoBlock("genesis_story", "GENÈSE · D'OÙ VIENT LE COCKPIT IMMOBILIER TEHA™ ?", "Comment mon parcours en ingénierie (1ʳᵉ promotion PEB), dans le sport de haut niveau (Trophée du Soulier d'Ébène) et dans l'aéronautique (Cockpit Airbus) a donné naissance au Cockpit Immobilier TEHA™.")}

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px;">
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#f4d58d; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">01 · INGÉNIERIE &amp; 1ʳᵉ PROMOTION PEB</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">Issue de la toute première promotion de conseillers PEB : comprendre très tôt que la performance énergétique faisait basculer l'immobilier de la Brique 1D vers un pilotage 2D (Brique-Énergie).</p>
          </div>
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#34d399; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">02 · SPORT DE HAUT NIVEAU (SOULIER D'ÉBÈNE)</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">10 ans à concevoir et remettre le Trophée du Soulier d'Ébène : l'exigence de la performance durable et la maîtrise des 6 batteries d'énergie humaine (MEP) pour décider sous pression.</p>
          </div>
          <div class="luxury-led-cavity" style="padding:15px; border-radius:11px;">
            <div style="color:#93c5fd; font-size:10.5px; letter-spacing:0.12em; margin-bottom:6px;">03 · AÉRONAUTIQUE (COCKPIT AIRBUS)</div>
            <p style="font-size:11.5px; color:#cbd5e1; line-height:1.55;">Immersion chez Airbus à Toulouse et en plein vol dans le cockpit (Toulouse → Châteauroux) : traduire des données complexes en cadrans clairs pour piloter sans angles morts.</p>
          </div>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    function handleSeasonPromiseJoin() {
      if (!appState.bioPromiseAccepted) {
        alert("Veuillez d'abord valider votre Promesse sur vos propres calculs (Étape 3) avant de rejoindre la Saison Patrimoniale.");
        return;
      }
      openStripeCheckout();
    }

    function computeSeasonRrpMetrics() {
      const pebCatalog = [
        { cls: "G", label: "Classe G · Passoire critique", kwh: 450, rateDayPerM2: 1.52, color: "#ef4444" },
        { cls: "F", label: "Classe F · Déperditions élevées", kwh: 340, rateDayPerM2: 1.18, color: "#f87171" },
        { cls: "E", label: "Classe E · Sous-performance", kwh: 250, rateDayPerM2: 0.90, color: "#fb923c" },
        { cls: "D", label: "Classe D · Moyenne basse", kwh: 185, rateDayPerM2: 0.65, color: "#facc15" },
        { cls: "C", label: "Classe C · Intermédiaire", kwh: 130, rateDayPerM2: 0.42, color: "#34d399" },
        { cls: "B", label: "Classe B · Proche Classe A", kwh: 85,  rateDayPerM2: 0.22, color: "#6ee7b7" }
      ];
      const curPeb = appState.bioLossPebClass || "F";
      const curRow = pebCatalog.find(r => r.cls === curPeb) || pebCatalog[1];
      const surface = Math.max(30, Number(appState.bioLossSurface) || 250);
      const dailyLoss = Math.round(surface * curRow.rateDayPerM2);
      const monthlyLoss = dailyLoss * 30;
      const annualLoss = dailyLoss * 365;
      const fiveYearLoss = annualLoss * 5;

      const recoveryPct = Math.min(100, Math.max(10, Number(appState.bioReflRecoveryPct) || 55));
      const recoverableDaily = Math.round(dailyLoss * (recoveryPct / 100));
      const recoverableMonthly = recoverableDaily * 30;
      const recoverableAnnual = recoverableDaily * 365;

      const subDaily = 13.70;
      const subAnnual = 5000;
      const netDaily = Math.round((recoverableDaily - subDaily) * 100) / 100;
      const netAnnual = Math.round(netDaily * 365);
      const roiMultiple = (recoverableDaily / subDaily).toFixed(1);

      const worksBudget = Math.max(5000, Number(appState.bioReflWorksBudget) || 80000);
      const monthsToSelfFinance = recoverableMonthly > 0 ? (worksBudget / recoverableMonthly).toFixed(1) : "—";
      const targetClass = appState.bioReflTargetClass || "A";

      return {
        pebCatalog, curPeb, curRow, surface,
        dailyLoss, monthlyLoss, annualLoss, fiveYearLoss,
        recoveryPct, recoverableDaily, recoverableMonthly, recoverableAnnual,
        subDaily, subAnnual, netDaily, netAnnual, roiMultiple,
        worksBudget, monthsToSelfFinance, targetClass
      };
    }

    function renderSeasonRrpModule() {
      const m = computeSeasonRrpMetrics();
      const accepted = Boolean(appState.bioPromiseAccepted);

      return `
        <div style="display:flex; flex-direction:column; gap:14px;">
          <!-- EN-TÊTE DU MODULE DE RENTABILITÉ DE LA SAISON -->
          <div class="luxury-led-cavity" style="padding:14px 18px; border-radius:12px; border-color:rgba(244,213,141,0.55); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
            <div>
              <div style="font-size:9.5px; letter-spacing:0.2em; text-transform:uppercase; color:#f4d58d;">
                CALCUL DE RENTABILITÉ DE LA SAISON PATRIMONIALE · PARCOURS D'ENGAGEMENT EN 3 ÉTAPES
              </div>
              <div style="font-size:15px; color:#ffffff; font-weight:400; margin-top:3px;">
                1. <span style="color:#fda4af;">Révélation</span> (Votre Fondation) → 2. <span style="color:#7dd3fc;">Réflexion</span> (Arbitrage &amp; Récupérable) → 3. <span style="color:#f4d58d;">Promesse</span> (Votre Engagement Chiffré)
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="cockpit-lux-btn" style="border-color:rgba(244,213,141,0.65); color:#f4d58d;" onclick="selectModeView('genesis', 'video')">
                ▶ Voir la vidéo Saison
              </button>
              <button type="button" class="cockpit-lux-btn" style="border-color:rgba(125,211,252,0.65); color:#7dd3fc;" onclick="selectModeView('genesis', 'ui')">
                🖥️ Cockpit individuel
              </button>
            </div>
          </div>

          <!-- ÉTAPE 1 : LA RÉVÉLATION (SA FONDATION : CALCULER SES PROPRES PERTES + TABLEAU DE TOUTES LES PERTES POSSIBLES) -->
          <div class="luxury-led-cavity" style="padding:16px 18px; border-radius:12px; border-color:rgba(248,113,113,0.55); display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <span style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#fda4af; font-weight:600;">
                  ÉTAPE 1 · LA RÉVÉLATION (CRÉER VOTRE FONDATION)
                </span>
                <h4 style="font-size:15.5px; color:#fff; font-weight:400; margin-top:2px;">
                  Calculez d'abord ce que vous perdez déjà chaque jour dans vos angles morts par rapport à la Classe A
                </h4>
              </div>
              <span class="elec-num" style="padding:5px 11px; border-radius:7px; background:rgba(127,29,29,0.45); border:1px solid rgba(248,113,113,0.6); color:#ff6b6b; font-size:12px; font-weight:700;">
                FONDATION : -${m.dailyLoss} €/jour · -${m.annualLoss.toLocaleString("fr-FR")} €/an
              </span>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1.2fr; gap:14px; align-items:start;">
              <!-- PARAMÈTRES DU BIEN DU PROPRIÉTAIRE -->
              <div style="padding:13px; border-radius:10px; background:#030712; border:1px solid rgba(248,113,113,0.35); display:flex; flex-direction:column; gap:10px;">
                <div style="font-size:9.5px; letter-spacing:0.14em; text-transform:uppercase; color:#fca5a5;">
                  Vos paramètres patrimoniaux actuels
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                  <label style="font-size:10.5px; color:#cbd5e1;">
                    Classe PEB actuelle :
                    <select onchange="appState.bioLossPebClass=this.value; appState.bioPromiseAccepted=false; renderCockpit();" style="width:100%; margin-top:4px; padding:7px 9px; border-radius:7px; border:1px solid rgba(248,113,113,0.5); background:#02050c; color:#fff; font-size:11.5px;">
                      ${m.pebCatalog.map(r => `<option value="${r.cls}" ${m.curPeb===r.cls?'selected':''}>${r.label}</option>`).join('')}
                    </select>
                  </label>
                  <label style="font-size:10.5px; color:#cbd5e1;">
                    Surface chauffée (m²) :
                    <input type="number" min="30" max="50000" step="10" value="${m.surface}" onchange="appState.bioLossSurface=Number(this.value); appState.bioPromiseAccepted=false; renderCockpit();" style="width:100%; margin-top:4px; padding:7px 9px; border-radius:7px; border:1px solid rgba(248,113,113,0.5); background:#02050c; color:#fff; font-size:11.5px;" />
                  </label>
                </div>

                <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:7px; text-align:center;">
                  <div style="padding:8px 4px; border-radius:8px; background:rgba(127,29,29,0.3); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fca5a5; text-transform:uppercase;">Perte / Jour</div>
                    <div class="elec-num" style="font-size:14px; font-weight:700; color:#ff6b6b; margin-top:2px;">-${m.dailyLoss} €</div>
                  </div>
                  <div style="padding:8px 4px; border-radius:8px; background:rgba(127,29,29,0.3); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fca5a5; text-transform:uppercase;">Perte / Mois</div>
                    <div class="elec-num" style="font-size:14px; font-weight:700; color:#ff6b6b; margin-top:2px;">-${m.monthlyLoss.toLocaleString("fr-FR")} €</div>
                  </div>
                  <div style="padding:8px 4px; border-radius:8px; background:rgba(127,29,29,0.3); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fca5a5; text-transform:uppercase;">Perte / An</div>
                    <div class="elec-num" style="font-size:14px; font-weight:700; color:#ff6b6b; margin-top:2px;">-${m.annualLoss.toLocaleString("fr-FR")} €</div>
                  </div>
                  <div style="padding:8px 4px; border-radius:8px; background:rgba(127,29,29,0.3); border:1px solid rgba(248,113,113,0.4);">
                    <div style="font-size:8px; color:#fca5a5; text-transform:uppercase;">Sur 5 ans</div>
                    <div class="elec-num" style="font-size:14px; font-weight:700; color:#ff6b6b; margin-top:2px;">-${m.fiveYearLoss.toLocaleString("fr-FR")} €</div>
                  </div>
                </div>

                <div style="padding:9px 11px; border-radius:8px; background:rgba(248,113,113,0.1); border-left:3px solid #f87171; font-size:11px; color:#f1f5f9; line-height:1.45;">
                  <strong>Votre Révélation :</strong> Sans pilotage, chaque journée qui passe détruit silencieusement <strong>${m.dailyLoss} €</strong> de valeur patrimoniale et énergétique (surconsommation, phasage subi, décote vénale).
                </div>
              </div>

              <!-- TABLEAU DE TOUTES LES PERTES POSSIBLES PAR CLASSE (VS CLASSE A) -->
              <div style="padding:12px; border-radius:10px; background:#030712; border:1px solid rgba(255,255,255,0.12); overflow-x:auto;">
                <div style="font-size:9.5px; letter-spacing:0.14em; text-transform:uppercase; color:#f4d58d; margin-bottom:7px;">
                  Tableau complet des pertes possibles selon la classe PEB (pour ${m.surface} m² · cliquez une ligne pour simuler)
                </div>
                <table style="width:100%; border-collapse:collapse; font-size:10.5px; text-align:right;">
                  <thead>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.16); color:#94a3b8; font-size:9px; text-transform:uppercase;">
                      <th style="text-align:left; padding:5px 6px;">Classe</th>
                      <th style="padding:5px 6px;">Perte / Jour</th>
                      <th style="padding:5px 6px;">Perte / Mois</th>
                      <th style="padding:5px 6px;">Perte / An</th>
                      <th style="padding:5px 6px;">Perte 5 ans</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${m.pebCatalog.map(row => {
                      const dL = Math.round(m.surface * row.rateDayPerM2);
                      const isSel = row.cls === m.curPeb;
                      return `
                        <tr onclick="appState.bioLossPebClass='${row.cls}'; appState.bioPromiseAccepted=false; renderCockpit();" style="cursor:pointer; border-bottom:1px solid rgba(255,255,255,0.07); background:${isSel ? 'rgba(248,113,113,0.2)' : 'transparent'};">
                          <td style="text-align:left; padding:6px; font-weight:${isSel?'700':'400'}; color:${row.color};">${isSel ? '▶ ' : ''}${row.label}</td>
                          <td class="elec-num" style="padding:6px; color:#ff6b6b; font-weight:600;">-${dL} €/j</td>
                          <td class="elec-num" style="padding:6px; color:#fda4af;">-${(dL*30).toLocaleString("fr-FR")} €</td>
                          <td class="elec-num" style="padding:6px; color:#fda4af;">-${(dL*365).toLocaleString("fr-FR")} €</td>
                          <td class="elec-num" style="padding:6px; color:#94a3b8;">-${(dL*365*5).toLocaleString("fr-FR")} €</td>
                        </tr>
                      `;
                    }).join('')}
                    <tr style="background:rgba(244,213,141,0.16); color:#fffbeb; font-weight:600;">
                      <td style="text-align:left; padding:6px; color:#f4d58d;">★ Classe A · Bâtiment Trophée</td>
                      <td class="elec-num" style="padding:6px; color:#6ee7b7;">0 €/j</td>
                      <td class="elec-num" style="padding:6px; color:#6ee7b7;">0 €</td>
                      <td class="elec-num" style="padding:6px; color:#6ee7b7;">0 €</td>
                      <td class="elec-num" style="padding:6px; color:#f4d58d;">Autofinancé</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- ÉTAPE 2 : LA RÉFLEXION (POURQUOI SORTIR DE L'ARGENT ALORS QUE JE PERDS AUTANT ? -> CE QUI EST RÉCUPÉRABLE) -->
          <div class="luxury-led-cavity" style="padding:16px 18px; border-radius:12px; border-color:rgba(56,189,248,0.55); display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <span style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#7dd3fc; font-weight:600;">
                  ÉTAPE 2 · LA RÉFLEXION (ARBITRER &amp; MESURER CE QUI EST RÉCUPÉRABLE)
                </span>
                <h4 style="font-size:15.5px; color:#fff; font-weight:400; margin-top:2px;">
                  « Pourquoi sortir ${m.worksBudget.toLocaleString("fr-FR")} € de travaux ou 13,70 €/jour alors que je perds déjà ${m.dailyLoss} €/jour dans les temps morts ? »
                </h4>
              </div>
              <span class="elec-num" style="padding:5px 11px; border-radius:7px; background:rgba(6,78,59,0.5); border:1px solid rgba(52,211,153,0.65); color:#6ee7b7; font-size:12px; font-weight:700;">
                RÉCUPÉRABLE : +${m.recoverableDaily} €/jour · ${m.roiMultiple}x votre mise
              </span>
            </div>

            <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:14px; align-items:center;">
              <div style="padding:13px; border-radius:10px; background:#030712; border:1px solid rgba(56,189,248,0.32); display:flex; flex-direction:column; gap:11px;">
                <label style="font-size:11px; color:#e2e8f0;">
                  <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                    <span>Part des pertes quotidiennes que vous décidez de récupérer par arbitrage :</span>
                    <strong class="elec-num" style="color:#6ee7b7;">${m.recoveryPct}% (+${m.recoverableDaily} €/jour)</strong>
                  </div>
                  <input type="range" min="15" max="100" step="5" value="${m.recoveryPct}" oninput="appState.bioReflRecoveryPct=Number(this.value); appState.bioPromiseAccepted=false; renderCockpit();" style="width:100%; accent-color:#34d399;" />
                  <div style="display:flex; justify-content:space-between; font-size:9px; color:#64748b; margin-top:2px;">
                    <span>Prudent (25%)</span>
                    <span>Équilibré (55%)</span>
                    <span>Trajectoire Classe A (100%)</span>
                  </div>
                </label>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                  <label style="font-size:10.5px; color:#cbd5e1;">
                    Enveloppe travaux envisagée (€) :
                    <input type="number" min="5000" max="2000000" step="5000" value="${m.worksBudget}" onchange="appState.bioReflWorksBudget=Number(this.value); renderCockpit();" style="width:100%; margin-top:4px; padding:7px 9px; border-radius:7px; border:1px solid rgba(56,189,248,0.45); background:#02050c; color:#fff; font-size:11.5px;" />
                  </label>
                  <label style="font-size:10.5px; color:#cbd5e1;">
                    Classe cible visée :
                    <select onchange="appState.bioReflTargetClass=this.value; appState.bioPromiseAccepted=false; renderCockpit();" style="width:100%; margin-top:4px; padding:7px 9px; border-radius:7px; border:1px solid rgba(56,189,248,0.45); background:#02050c; color:#fff; font-size:11.5px;">
                      <option value="A" ${m.targetClass==='A'?'selected':''}>Classe A (Bâtiment Trophée)</option>
                      <option value="B" ${m.targetClass==='B'?'selected':''}>Classe B (Haute performance)</option>
                      <option value="C" ${m.targetClass==='C'?'selected':''}>Classe C (Performance maîtrisée)</option>
                    </select>
                  </label>
                </div>

                <p style="font-size:11px; color:#cbd5e1; line-height:1.5;">
                  En récupérant <strong>${m.recoverableDaily} €/jour</strong> (${m.recoverableMonthly.toLocaleString("fr-FR")} €/mois) dans vos angles morts au lieu de les laisser brûler, vous autofinancez vos <strong>${m.worksBudget.toLocaleString("fr-FR")} €</strong> de transformation vers la Classe ${m.targetClass} en <strong>${m.monthsToSelfFinance} mois</strong>.
                </p>
              </div>

              <!-- BILAN DE RENTABILITÉ DE LA SAISON (13,70 €/JOUR VS PERTES RÉCUPÉRÉES) -->
              <div style="padding:14px 16px; border-radius:10px; background:linear-gradient(135deg, rgba(16,185,129,0.18), rgba(14,116,144,0.22)); border:1px solid rgba(52,211,153,0.65); display:flex; flex-direction:column; gap:9px;">
                <div style="font-size:9.5px; letter-spacing:0.15em; text-transform:uppercase; color:#6ee7b7;">
                  RENTABILITÉ CHIFFRÉE DE VOTRE SAISON PATRIMONIALE
                </div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#f8fafc; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.1);">
                  <span>Pertes subies aujourd'hui sans pilotage :</span>
                  <strong class="elec-num" style="color:#ff6b6b;">-${m.dailyLoss} €/j (-${m.annualLoss.toLocaleString("fr-FR")} €/an)</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#f8fafc; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.1);">
                  <span>Pertes récupérées par votre arbitrage (${m.recoveryPct}%) :</span>
                  <strong class="elec-num" style="color:#6ee7b7;">+${m.recoverableDaily} €/j (+${m.recoverableAnnual.toLocaleString("fr-FR")} €/an)</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#f8fafc; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.1);">
                  <span>Abonnement Cockpit Saison Patrimoniale :</span>
                  <strong class="elec-num" style="color:#f4d58d;">-13,70 €/j (-5 000 €/an)</strong>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; padding-top:2px;">
                  <div>
                    <div style="font-size:9px; text-transform:uppercase; letter-spacing:0.12em; color:#f4d58d;">Gain Net Patrimonial</div>
                    <div class="elec-num" style="font-size:21px; font-weight:700; color:#fffbeb;">+${m.netDaily.toFixed(2)} € / jour</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:10px; color:#cbd5e1;">Soit <strong>+${m.netAnnual.toLocaleString("fr-FR")} € / an</strong></div>
                    <div style="font-size:12px; color:#6ee7b7; font-weight:700;">Rentabilité : ${m.roiMultiple}x votre mise</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ÉTAPE 3 : LA PROMESSE (S'ENGAGER SUR SES PROPRES CALCULS AVANT DE REJOINDRE LA SAISON) -->
          <div class="luxury-led-cavity" style="padding:16px 18px; border-radius:12px; border-color:${accepted ? '#34d399' : 'rgba(244,213,141,0.85)'}; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <span style="font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#f4d58d; font-weight:600;">
                  ÉTAPE 3 · LA PROMESSE (VOTRE ENGAGEMENT SUR VOS PROPRES CHIFFRES)
                </span>
                <h4 style="font-size:15.5px; color:#fff; font-weight:400; margin-top:2px;">
                  Vous entrez dans la Saison Patrimoniale avec votre propre Promesse — gage de sérieux, de protection et de crédibilité
                </h4>
              </div>
              <span style="font-size:10px; padding:4px 10px; border-radius:6px; background:${accepted ? 'rgba(16,185,129,0.22)' : 'rgba(244,213,141,0.14)'}; border:1px solid ${accepted ? '#34d399' : '#f4d58d'}; color:${accepted ? '#6ee7b7' : '#f4d58d'}; font-weight:600;">
                ${accepted ? '✓ PROMESSE VALIDÉE SUR VOS CHIFFRES' : 'EN ATTENTE DE VOTRE VALIDATION'}
              </span>
            </div>

            <div style="padding:13px 15px; border-radius:10px; background:#030816; border:1px solid rgba(244,213,141,0.42); font-size:12px; color:#f8fafc; line-height:1.6;">
              « <strong>Ma Révélation :</strong> Je constate que mon patrimoine (${m.surface} m², Classe ${m.curPeb}) perd actuellement <strong style="color:#ff6b6b;">${m.dailyLoss} €/jour</strong> (<strong style="color:#ff6b6b;">${m.annualLoss.toLocaleString("fr-FR")} €/an</strong>) dans ses angles morts.<br/>
              <strong>Ma Réflexion :</strong> Plutôt que de subir cette perte quotidienne, j'arbitre de récupérer <strong style="color:#6ee7b7;">${m.recoveryPct}%</strong> de ces pertes, soit <strong style="color:#6ee7b7;">+${m.recoverableDaily} €/jour</strong> (<strong style="color:#6ee7b7;">+${m.recoverableAnnual.toLocaleString("fr-FR")} €/an</strong>) vers l'Enveloppe VICAM.<br/>
              <strong>Ma Promesse :</strong> Je m'engage sur ces propres calculs à piloter mon bâtiment vers la <strong style="color:#f4d58d;">Classe ${m.targetClass}</strong> avec la discipline quotidienne du Cockpit TEHA™ (13,70 €/jour). »
            </div>

            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
              <label onclick="appState.bioPromiseAccepted=!appState.bioPromiseAccepted; renderCockpit();" style="display:flex; align-items:center; gap:9px; font-size:11.5px; color:#f8fafc; cursor:pointer; padding:8px 12px; border-radius:9px; border:1px solid ${accepted ? '#34d399' : 'rgba(244,213,141,0.5)'}; background:${accepted ? 'rgba(16,185,129,0.16)' : 'rgba(244,213,141,0.08)'};">
                <input type="checkbox" ${accepted ? 'checked' : ''} style="accent-color:#34d399; width:16px; height:16px; pointer-events:none;" />
                <span><strong>Je signe et valide ma Promesse</strong> sur la base de ma Révélation et de ma Réflexion</span>
              </label>

              <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:12px 22px; font-size:11px; opacity:${accepted ? '1' : '0.55'};" onclick="handleSeasonPromiseJoin()">
                ${accepted ? '✦ Rejoindre la Saison Patrimoniale avec ma Promesse (13,70 €/jour) →' : '🔒 Validez votre Promesse ci-contre pour rejoindre la Saison'}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function openStripeCheckout() {
      if (!appState.bioPromiseAccepted) {
        const card = document.getElementById("modalCardContent");
        card.className = "modal-card";
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:10px; color:#f4d58d; letter-spacing:0.16em;">FONDATION DE LA SAISON PATRIMONIALE · ÉTAPE PRÉALABLE</span>
            <button type="button" class="cockpit-lux-btn" onclick="closeModal()">✕ Fermer</button>
          </div>
          <div class="luxury-led-cavity" style="padding:16px; border-radius:12px; border-color:rgba(244,213,141,0.65);">
            <div style="font-size:15px; color:#ffffff; font-weight:500; margin-bottom:6px;">
              Avez-vous déjà posé la Fondation de votre Saison ?
            </div>
            <p style="font-size:12px; color:#cbd5e1; line-height:1.55;">
              Avant d'activer votre abonnement de <strong>Pilote TEHA™ (13,70 €/jour)</strong>, la Saison repose sur votre propre engagement chiffré :
              <br/>1. <strong>Révélation</strong> (mesurer les pertes actuelles de votre bâtiment)
              <br/>2. <strong>Réflexion</strong> (calculer le capital récupérable)
              <br/>3. <strong>Promesse</strong> (sceller votre objectif vers le Bâtiment Trophée)
            </p>
          </div>
          <div style="display:flex; flex-direction:column; gap:9px;">
            <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:11px 16px; font-size:11px; justify-content:center;" onclick="closeModal(); appState.bioTab='vicam'; openFocusView({ type: 'bio_patrimonial', returnMode: 'genesis' }, true);">
              1. Non, poser d'abord ma Fondation de la Saison (Révélation · Réflexion · Promesse) →
            </button>
            <button type="button" class="cockpit-lux-btn" style="padding:10px 16px; font-size:10.5px; justify-content:center; border-color:rgba(52,211,153,0.65); color:#6ee7b7;" onclick="appState.bioPromiseAccepted=true; closeModal(); openStripeCheckout();">
              2. Oui, j'ai déjà fait ma Fondation · Continuer vers l'adhésion (13,70 €/jour) →
            </button>
          </div>
        `;
        document.getElementById("infoModal").classList.add("is-open");
        return;
      }
      const m = computeSeasonRrpMetrics();
      const url = (appState.stripeUrl || "").trim();
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      const card = document.getElementById("modalCardContent");
      card.className = "modal-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:10px; color:#f4d58d; letter-spacing:0.14em;">ADHESION SAISON PATRIMONIALE · PROMESSE VALIDÉE</span>
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">✕ Fermer</button>
        </div>
        <div class="luxury-led-cavity" style="padding:14px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:12px; color:#f8fafc;">Saison Patrimoniale · Cockpit Immobilier TEHA™</div>
            <div style="font-size:10.5px; color:#94a3b8; margin-top:2px;">Accès complet au Cockpit Immobilier individuel</div>
          </div>
          <div class="elec-num" style="font-size:15px; color:#34d399;">13,70 €/jour</div>
        </div>
        <div style="padding:12px; border-radius:9px; background:#030816; border:1px solid rgba(52,211,153,0.55); font-size:11px; color:#e2e8f0; line-height:1.55;">
          <div style="font-size:9px; letter-spacing:0.14em; text-transform:uppercase; color:#6ee7b7; margin-bottom:4px;">✓ RÉCAPITULATIF DE VOTRE ENGAGEMENT (RÉVÉLATION · RÉFLEXION · PROMESSE)</div>
          • <strong>Révélation :</strong> Perte actuelle constatée de <strong style="color:#ff6b6b;">-${m.dailyLoss} €/jour</strong> (-${m.annualLoss.toLocaleString("fr-FR")} €/an) · ${m.surface} m², Classe ${m.curPeb}<br/>
          • <strong>Réflexion :</strong> Objectif de récupération de <strong style="color:#6ee7b7;">+${m.recoverableDaily} €/jour</strong> (+${m.recoverableAnnual.toLocaleString("fr-FR")} €/an, soit ${m.recoveryPct}%)<br/>
          • <strong>Promesse :</strong> Trajectoire engagée vers la <strong style="color:#f4d58d;">Classe ${m.targetClass}</strong> (Gain net : +${m.netDaily.toFixed(2)} €/jour)
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <label style="font-size:10.5px; color:#cbd5e1;">Votre lien de paiement Stripe (buy.stripe.com) :</label>
          <input type="url" id="stripeUrlField" placeholder="https://buy.stripe.com/..." value="${url}" style="width:100%; padding:8px 10px; border-radius:7px; border:1px solid #334155; background:#020408; color:#fff; font-size:12px;" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="cockpit-lux-btn" onclick="closeModal()">Annuler</button>
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" onclick="saveAndOpenStripe()">Continuer vers Stripe →</button>
        </div>
      `;
      document.getElementById("infoModal").classList.add("is-open");
    }

    function saveAndOpenStripe() {
      const val = document.getElementById("stripeUrlField").value.trim();
      if (val) {
        appState.stripeUrl = val;
        closeModal();
        window.open(val, "_blank", "noopener,noreferrer");
      }
    }

    function saveInlineMainVideo(mode) {
      const inp = document.getElementById("inlineMainVidInput");
      if (inp) {
        appState.pageVideos[mode] = inp.value.trim();
        renderCockpit();
      }
    }

    function openModeVideo(mode) {
      if (mode) {
        selectModeView(mode, "video");
        return;
      }
      openPageVideoModal(mode);
    }

    function togglePipSize() {
      appState.pipExpanded = !appState.pipExpanded;
      const dock = document.getElementById("pipVideoDock");
      if (dock) dock.classList.toggle("is-expanded", appState.pipExpanded);
    }

    function closePipVideo() {
      const dock = document.getElementById("pipVideoDock");
      const body = document.getElementById("pipDockBody");
      if (dock) dock.classList.remove("is-open");
      if (body) body.innerHTML = "";
    }

    function openPageVideoModal(forcedMode) {
      openFocusView({ type: 'declic_series', episode: forcedMode || appState.cockpitMode, capsuleIdx: 0, returnMode: appState.cockpitMode });
    }

    function openDeclicFlipPip(declicKey) {
      const catalog = {
        declic1: {
          tag: "DÉCLIC PEB #1 · CLASSES PEB & CLASSES DE JOURNÉES",
          pitch: "Parallèle entre la classe énergétique du bâtiment (A → G) et la classe de vos journées de pilote.",
          storeKey: "declic1"
        },
        declic2: {
          tag: "DÉCLIC PEB #2 · INVESTISSEUR & PROPRIÉTAIRE = PILOTE",
          pitch: "Comment la PEB vous a fait passer de simple propriétaire à pilote immobilier aux commandes.",
          storeKey: "declic2"
        },
        declic3: {
          tag: "DÉCLIC PEB #3 · VEILLE MARCHÉ & RÉGLEMENTATION",
          pitch: "Suivre le marché et la réglementation PEB en temps réel pour arbitrer sans subvention aveugle.",
          storeKey: "declic3"
        },
        declic4: {
          tag: "DÉCLIC PEB #4 · ANGLES MORTS & 6 CAM",
          pitch: "Aller chercher les pertes cachées dans les angles morts grâce aux 6 Calculateurs d'Angles Morts.",
          storeKey: "declic4"
        },
        declic5: {
          tag: "DÉCLIC PEB #5 · PILOTAGE CONNECTÉ (28 ACTEURS)",
          pitch: "Rester connecté à votre cockpit, votre ingénieur TEHA™ et décrypter les 28 acteurs sans jargon.",
          storeKey: "declic5"
        }
      };
      const item = catalog[declicKey] || catalog.declic1;
      const currentUrl = (appState.pageVideos[item.storeKey] || "").trim();
      let playerHtml = `
        <div style="font-size:11px; color:#e2e8f0; line-height:1.45;">${item.pitch}</div>
        <div style="display:flex; gap:6px;">
          <input type="url" id="declicPipInput" placeholder="Coller lien vidéo YouTube..." value="${currentUrl}" style="flex:1; padding:6px 8px; border-radius:7px; border:1px solid #334155; background:#020408; color:#fff; font-size:11px;" />
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 10px;" onclick="saveDeclicFlipPip('${item.storeKey}', '${declicKey}')">▶</button>
        </div>
      `;
      if (currentUrl) {
        const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
        const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : currentUrl;
        playerHtml = `
          <iframe src="${src}" style="width:100%; height:${appState.pipExpanded ? '360px' : '215px'}; border:none; border-radius:10px; background:#000;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
          <div style="font-size:10.5px; color:#cbd5e1;">${item.pitch}</div>
          <div style="display:flex; gap:6px;">
            <input type="url" id="declicPipInput" placeholder="Changer le lien vidéo..." value="${currentUrl}" style="flex:1; padding:5px 8px; border-radius:7px; border:1px solid #334155; background:#020408; color:#fff; font-size:10.5px;" />
            <button type="button" class="cockpit-lux-btn" style="padding:5px 9px; font-size:9px;" onclick="saveDeclicFlipPip('${item.storeKey}', '${declicKey}')">OK</button>
          </div>
        `;
      }
      const dock = document.getElementById("pipVideoDock");
      const tagEl = document.getElementById("pipDockTag");
      const bodyEl = document.getElementById("pipDockBody");
      if (tagEl) tagEl.textContent = item.tag;
      if (bodyEl) bodyEl.innerHTML = playerHtml;
      if (dock) {
        dock.classList.toggle("is-expanded", Boolean(appState.pipExpanded));
        dock.classList.add("is-open");
      }
    }

    function saveDeclicFlipPip(storeKey, declicKey) {
      const inp = document.getElementById("declicPipInput");
      if (inp) {
        appState.pageVideos[storeKey] = inp.value.trim();
        openDeclicFlipPip(declicKey);
      }
    }

    function _legacyOpenPageVideoModal(forcedMode) {
      const mode = forcedMode || appState.cockpitMode;
      // Toujours synchroniser l'interface affichée avec la vidéo demandée
      if (mode && appState.cockpitMode !== mode) {
        setCockpitMode(mode);
      }
      const titles = {
        trophy: "Déclic PEB #1 — Bâtiment Trophée",
        quadrants: "Déclic PEB #2 — Quadrants Miroirs",
        cams: "Déclic PEB #3 — CAM",
        babel: "Déclic PEB #4 — Tours de Babel",
        genesis: "Déclic PEB #5 — Saison Patrimoniale"
      };
      const pitches = {
        trophy: "Regardez comment l'interface ci-contre montre un bâtiment qui s'autofinance en résorbant ses angles morts.",
        quadrants: "Observez sur les deux Quadrants Miroirs comment la PEB vous a transformé en pilote patrimonial.",
        cams: "Déclic PEB : calculer ce que vous perdez déjà même dans ce qui marche par rapport à la Classe A.",
        babel: "Explorez les 28 acteurs sur les deux Tours de Babel et reprenez les commandes face au jargon.",
        genesis: "Comparez vos pertes quotidiennes actuelles avec l'accès complet au Cockpit (13,70 €/jour)."
      };
      const currentUrl = (appState.pageVideos[mode] || "").trim();
      let playerHtml = `
        <div style="font-size:11px; color:#e2e8f0; line-height:1.45;">${pitches[mode] || ""}</div>
        <div style="display:flex; gap:6px;">
          <input type="url" id="pageVidInput" placeholder="Coller lien YouTube (Non répertorié)..." value="${currentUrl}" style="flex:1; padding:6px 8px; border-radius:7px; border:1px solid #334155; background:#020408; color:#fff; font-size:11px;" />
          <button type="button" class="cockpit-lux-btn cockpit-lux-btn--gold" style="padding:6px 10px;" onclick="savePageVideo('${mode}')">▶</button>
        </div>
      `;
      if (currentUrl) {
        const m = currentUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
        const src = m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : currentUrl;
        playerHtml = `
          <iframe src="${src}" style="width:100%; height:${appState.pipExpanded ? '360px' : '215px'}; border:none; border-radius:9px; background:#000;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
          <div style="font-size:10.5px; color:#cbd5e1; line-height:1.4;">${pitches[mode] || ""}</div>
        `;
      }

      document.getElementById("pipDockTag").textContent = titles[mode] || "CAPSULE DÉCLIC PEB";
      document.getElementById("pipDockBody").innerHTML = playerHtml;
      document.getElementById("pipVideoDock").classList.add("is-open");
    }

    function savePageVideo(mode) {
      appState.pageVideos[mode] = document.getElementById("pageVidInput").value.trim();
      openPageVideoModal(mode);
    }

    function closeModal() {
      const _mc = document.getElementById("modalCardContent");
      if (_mc) _mc.removeAttribute("style");
      document.getElementById("infoModal").classList.remove("is-open");
      if (appState.modalReturnSnapshot) {
        const snap = appState.modalReturnSnapshot;
        appState.modalReturnSnapshot = null;
        restoreNavSnapshot(snap);
      }
    }
