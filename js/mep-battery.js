/* ===== TEHA MODULE · js/mep-battery.js ===== 
 * Web component <mep-battery> : boîtier or brossé, bornes noires anodisées, double cavité LED bleue.
 * Doit rester chargé en PREMIER (les panneaux 6 et 7 l'utilisent via le DOM).
 * (Découpage v148 → modules : contenu repris ligne pour ligne, aucune logique modifiée.)
 * ===================================== */

  /* COMPOSANT OFFICIEL DES 6 BATTERIES MEP (<mep-battery>) — BOÎTIER OR BROSSÉ RÉALISTE, BORNES NOIRES ANODISÉES & DOUBLE CAVITÉ LED BLEUE */
    (function () {
      if (window.customElements.get('mep-battery')) return;

      var LEVELS = [
        {
          n: 1,
          label: 'EFFONDREMENT',
          c: '#991b1b',
          hi: '#fca5a5',
          grad: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 52%, #7f1d1d 100%)',
          textGrad: 'linear-gradient(180deg, #ffffff 0%, #ffe4e6 100%)',
          border: 'rgba(254, 202, 202, 0.85)'
        },
        {
          n: 2,
          label: 'DÉSENGAGEMENT',
          c: '#dc2626',
          hi: '#fecaca',
          grad: 'linear-gradient(180deg, #f87171 0%, #dc2626 52%, #991b1b 100%)',
          textGrad: 'linear-gradient(180deg, #ffffff 0%, #fef2f2 100%)',
          border: 'rgba(254, 226, 226, 0.88)'
        },
        {
          n: 3,
          label: 'INSTABILITÉ',
          c: '#d97706',
          hi: '#fde68a',
          grad: 'linear-gradient(180deg, #fbbf24 0%, #d97706 52%, #b45309 100%)',
          textGrad: 'linear-gradient(180deg, #ffffff 0%, #fefce8 100%)',
          border: 'rgba(254, 243, 199, 0.90)'
        },
        {
          n: 4,
          label: 'STABILITÉ',
          c: '#059669',
          hi: '#6ee7b7',
          grad: 'linear-gradient(180deg, #10b981 0%, #059669 52%, #047857 100%)',
          textGrad: 'linear-gradient(180deg, #ffffff 0%, #ecfdf5 100%)',
          border: 'rgba(167, 243, 208, 0.90)'
        },
        {
          n: 5,
          label: 'MAÎTRISE',
          c: '#65a30d',
          hi: '#d9f99d',
          grad: 'linear-gradient(180deg, #a3e635 0%, #65a30d 52%, #4d7c0f 100%)',
          textGrad: 'linear-gradient(180deg, #ffffff 0%, #f7fee7 100%)',
          border: 'rgba(217, 249, 157, 0.92)'
        },
        {
          n: 6,
          label: 'CONQUÊTE',
          c: '#d4af37',
          hi: '#fffbeb',
          grad: 'linear-gradient(180deg, #fff5cc 0%, #f3d078 48%, #c8962e 100%)',
          textGrad: 'linear-gradient(180deg, #1a1102 0%, #050300 100%)',
          border: '#fffbeb'
        }
      ];

      var PRESETS = {
        sens:      { name: 'Sens',      subtitle: 'Direction intérieure' },
        vision:    { name: 'Vision',    subtitle: 'Clarté' },
        serenite:  { name: 'Sérénité',  subtitle: 'Stabilité émotionnelle' },
        lucidite:  { name: 'Lucidité',  subtitle: 'Vitesse mentale' },
        cohesion:  { name: 'Relation',  subtitle: 'Cohésion' },
        vitalite:  { name: 'Vitalité',  subtitle: 'Force & endurance' }
      };

      function perfMode(n) { return n <= 3 ? 'POMPIER' : (n <= 5 ? 'ARCHITECTE' : 'CHAMPION'); }
      function rgba(hex, a) {
        var h = hex.replace('#', '');
        return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
      }
      function clampLevel(n) { n = Math.round(Number(n)); return isNaN(n) ? 4 : Math.max(1, Math.min(6, n)); }

      var CSS = [
        ':host{display:block;position:relative;width:100%;font-size:var(--mep-u,6.4px);font-family:"Inter",-apple-system,BlinkMacSystemFont,sans-serif;color:#f8fafc;user-select:none}',
        '*{box-sizing:border-box}',
        'button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;margin:0}',

        '.root{--c:#059669;--hi:#6ee7b7;--glow:rgba(5,150,105,.65);position:relative;width:100%;padding-top:1.65em;display:flex;flex-direction:column;align-items:center}',

        /* DEUX BORNES DE RECHARGE EN MÉTAL NOIR ANODISÉ BROSSÉ (SOBRES, SANS HALO PARASITE) */
        '.terminals{position:absolute;top:0;left:0;right:0;height:1.75em;display:flex;justify-content:center;align-items:flex-end;gap:4.4em;z-index:2;pointer-events:none}',
        '.term{position:relative;width:3.1em;height:1.45em;border-radius:.55em .55em 0 0;background:linear-gradient(90deg,#06070a 0%,#1f232b 24%,#343a46 44%,#14171d 68%,#050608 100%);border:1px solid rgba(255,255,255,.16);border-bottom:none;box-shadow:inset 0 .12em .2em rgba(255,255,255,.22),0 .2em .5em rgba(0,0,0,.95)}',
        '.term::after{content:"";position:absolute;bottom:0;left:-.35em;right:-.35em;height:.32em;border-radius:.22em .22em 0 0;background:linear-gradient(90deg,#040507 0%,#1c2028 50%,#040507 100%);border-top:1px solid rgba(255,255,255,.12)}',

        /* BOÎTIER MÉTALLIQUE OR BROSSÉ ULTRA-RÉALISTE (CONTOUR ARRONDI UNIFORME EN HAUT ET EN BAS, SANS DOUBLE COIN) */
        '.gold-shell{position:relative;width:100%;border-radius:2.4em;padding:.52em;z-index:3;background-color:#9e7724;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.045) 0px,rgba(255,255,255,.045) 1px,rgba(0,0,0,.04) 1px,rgba(0,0,0,.04) 3px),linear-gradient(135deg,#f5dc93 0%,#c79c3b 18%,#7d5a16 42%,#e8ca74 62%,#9a7220 84%,#52390b 100%);border:1px solid rgba(255,244,204,.55);box-shadow:0 1.4em 2.8em rgba(0,0,0,.94),inset 0 1px 1px rgba(255,252,235,.78),inset 0 -1px 2px rgba(42,28,5,.92)}',
        '.gold-shell::before{content:"";position:absolute;inset:.18em;border-radius:2.22em;border:1px solid rgba(66,45,8,.55);box-shadow:inset 0 1px 0 rgba(255,248,220,.38);pointer-events:none}',

        /* CHÂSSIS INTERNE NOIR PROFOND ENCASTRÉ DANS LE BOÎTIER OR BROSSÉ */
        '.inner{position:relative;width:100%;border-radius:1.95em;padding:.88em .72em .92em;display:flex;flex-direction:column;gap:.8em;background:linear-gradient(180deg,#090b10 0%,#040508 55%,#020305 100%);border:1.5px solid #120d04;box-shadow:inset 0 .35em .8em rgba(0,0,0,1),0 1px 0 rgba(255,248,220,.35)}',

        /* CAVITÉ D'AFFICHAGE LED BLEUE QUADRILLÉE (COMMUNE EN HAUT ET EN BAS) */
        '.led-blue-cavity{position:relative;overflow:hidden;border-radius:1.25em;background-color:#020816;background-image:radial-gradient(95% 75% at 50% 0%,rgba(56,189,248,.28) 0%,rgba(14,116,144,.09) 55%,rgba(2,6,16,.98) 100%),linear-gradient(rgba(56,189,248,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.09) 1px,transparent 1px);background-size:100% 100%,4px 4px,4px 4px;border-top:1.6px solid #000000;border-left:1.3px solid #000000;border-right:1px solid rgba(147,197,253,.42);border-bottom:1px solid rgba(147,197,253,.52);box-shadow:inset 0 .45em 1em rgba(0,0,0,.96),inset 0 1px 12px rgba(125,211,252,.24)}',
        '.led-blue-cavity::before{content:"";position:absolute;top:0;left:12%;right:12%;height:1.1px;background:linear-gradient(90deg,transparent,rgba(186,230,253,.78),rgba(255,255,255,.96),rgba(186,230,253,.78),transparent);box-shadow:0 1px 8px rgba(125,211,252,.75);pointer-events:none;z-index:2}',
        '.led-blue-cavity::after{content:"";position:absolute;inset:0;background:linear-gradient(132deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,.025) 34%,transparent 52%);pointer-events:none}',

        /* ÉCRAN SUPÉRIEUR DU TITRE */
        '.plate{padding:.88em .55em .82em;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}',
        '.brand{position:relative;z-index:2;margin:0;font-size:.92em;font-weight:500;letter-spacing:.28em;text-transform:uppercase;color:#cbd5e1}',
        '.brand b{font-weight:700;background:linear-gradient(90deg,#d4af37,#fff9db,#f4d58d);-webkit-background-clip:text;-webkit-text-fill-color:transparent}',
        '.rule{position:relative;z-index:2;display:block;width:4.4em;height:.12em;margin:.44em auto .38em;background:linear-gradient(90deg,transparent,#7dd3fc,transparent)}',
        '.name{position:relative;z-index:2;margin:0;font-family:"Cormorant Garamond",Georgia,serif;font-weight:700;font-size:3.0em;line-height:.96;letter-spacing:.02em;background:linear-gradient(180deg,#ffffff 0%,#f0f9ff 62%,#bae6fd 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .14em .28em rgba(0,0,0,.95))}',
        '.sub{position:relative;z-index:2;margin:.36em 0 0;font-family:"Inter",sans-serif;font-weight:300;font-size:1.0em;letter-spacing:.06em;color:#e0f2fe}',
        '.root.is-generic .plate{padding:1.35em .35em 1.25em}',
        '.root.is-generic .brand{font-size:1.38em;letter-spacing:.12em;line-height:1.15;color:#e2e8f0}',
        '.root.is-generic .rule,.root.is-generic .name,.root.is-generic .sub{display:none}',
        '.root.is-generic .seg{height:4.65em}',
        '.root.is-generic .inner{padding:1.05em .58em 1.05em;gap:.88em}',
        '.root.is-generic .screen{gap:.64em;padding:.78em .48em}',

        /* ZONE INTÉRIEURE : BANDEAU TEXTE LIBRE GAUCHE (GEDOSANA vert pomme / T vert foncé / CORTISOL++ rouge) + ACCOLADES */
        '.screen-row{position:relative;display:grid;grid-template-columns:3.25em minmax(0,1fr);gap:.26em;align-items:stretch;width:100%}',
        '.zone-strip{display:grid;grid-template-rows:2fr 1fr 3fr;gap:.45em;padding:.65em 0;align-items:stretch}',
        '.zone-group{display:grid;grid-template-columns:minmax(0,1fr) .95em;align-items:stretch;gap:.12em;cursor:pointer;background:none;border:none;padding:0;transition:opacity .15s ease,filter .15s ease}',
        '.zone-group--t{grid-template-columns:1fr;align-items:center;justify-items:center}',
        '.zone-group:hover{opacity:.92;filter:brightness(1.2)}',
        '.zone-label-inner{writing-mode:vertical-rl;transform:rotate(180deg);display:flex;align-items:center;justify-content:center;gap:.3em;line-height:1}',
        '.zone-brace{width:.95em;height:100%;display:block}',
        '.zone-txt{font-family:"Inter",sans-serif;font-size:.78em;font-weight:700;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap}',
        '.zone-group--g .zone-txt{color:#a3e635;text-shadow:0 0 8px rgba(163,230,53,.48)}',
        '.zone-group--g .zone-brace{color:#84cc16;filter:drop-shadow(0 0 4px rgba(132,204,22,.48))}',
        '.zone-group--t .zone-txt{color:#059669;text-shadow:0 0 6px rgba(5,150,105,.42);font-size:1.0em}',
        '.zone-group--r .zone-txt{color:#ef4444;text-shadow:0 0 8px rgba(239,68,68,.48)}',
        '.zone-group--r .zone-brace{color:#ef4444;filter:drop-shadow(0 0 4px rgba(239,68,68,.48))}',
        '.zone-i{display:inline-flex;align-items:center;justify-content:center;width:1.25em;height:1.25em;border-radius:50%;font-family:Georgia,serif;font-style:italic;font-size:.66em;font-weight:700;line-height:1;flex-shrink:0;transform:rotate(90deg);border:1px solid currentColor;opacity:.92}',
        '.zone-group--g .zone-i{color:#bef264}',
        '.zone-group--t .zone-i{color:#059669}',
        '.zone-group--r .zone-i{color:#f87171}',

        /* CAVITÉ NOIRE ENCASTRÉE DES 6 NIVEAUX LUMINEUX (1 À 6) */
        '.screen{position:relative;display:flex;flex-direction:column;gap:.58em;padding:.72em .58em;border-radius:1.25em;background:#010204;border-top:2.2px solid #000000;border-left:1.8px solid #000000;border-right:1px solid rgba(255,255,255,.11);border-bottom:1px solid rgba(255,255,255,.14);box-shadow:inset 0 .65em 1.4em rgba(0,0,0,1),inset 0 -.25em .7em rgba(0,0,0,.95),0 1px 0 rgba(255,255,255,.06);overflow:hidden}',
        '.glass-glare{position:absolute;inset:0;background:linear-gradient(130deg,rgba(255,255,255,.055) 0%,rgba(255,255,255,.01) 30%,transparent 45%);pointer-events:none;z-index:4}',

        /* TOUCHES / NIVEAUX 1 À 6 DANS LA CAVITÉ NOIRE (PLUS HAUTES, PLUS PROPORTIONNÉES) */
        '.seg{position:relative;height:4.1em;display:flex;align-items:center;gap:.56em;padding:0 .55em 0 .52em;border-radius:.9em;text-align:left;background:linear-gradient(180deg,#11141c 0%,#080a0e 100%);border:1px solid rgba(255,255,255,.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 .18em .4em rgba(0,0,0,.9);transition:transform .16s ease,box-shadow .22s ease,border-color .22s ease;overflow:hidden}',
        '.seg-lock{position:relative;z-index:2;flex:none;display:inline-flex;align-items:center;justify-content:center;width:1.85em;height:1.85em;border-radius:50%;margin-left:auto;background:rgba(4,6,11,.55);border:1px solid rgba(255,255,255,.14);color:rgba(148,163,184,.72);transition:all .16s ease}',
        '.seg-lock svg{width:1.08em;height:1.08em;display:block}',
        '.seg.on .seg-lock{background:rgba(4,6,11,.58);border-color:rgba(255,255,255,.78);color:#ffffff;box-shadow:0 0 .45em rgba(255,255,255,.35)}',
        '.seg.on[data-n="6"] .seg-lock{background:rgba(20,15,3,.75);border-color:rgba(20,15,3,.85);color:#fff8d6}',
        '.seg:hover{transform:translateY(-.05em);border-color:rgba(244,213,141,.48)}',
        '.seg::before{content:"";position:absolute;inset:0;border-radius:inherit;opacity:0;transition:opacity .22s ease;background:var(--s-grad)}',
        '.seg::after{content:"";position:absolute;top:0;left:0;right:0;height:46%;background:linear-gradient(180deg,rgba(255,255,255,.20) 0%,rgba(255,255,255,.01) 100%);pointer-events:none;opacity:.35}',
        '.seg.on{z-index:3;transform:scale(1.014);border-color:var(--s-border);box-shadow:0 0 .8em var(--s-hi),0 0 1.55em color-mix(in srgb,var(--s-c) 72%,transparent),inset 0 1px 0 rgba(255,255,255,.72)}',
        '.seg.on::before{opacity:1}',
        '.seg.on::after{opacity:.88}',

        '.num{position:relative;z-index:2;flex:none;display:grid;place-items:center;width:2.05em;height:2.05em;border-radius:50%;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:1.04em;color:#64748b;background:#030407;border:1px solid rgba(255,255,255,.12)}',
        '.seg.on .num{color:#ffffff;background:rgba(4,6,11,.68);border-color:rgba(255,255,255,.82);box-shadow:0 0 .55em rgba(255,255,255,.55)}',

        '.lbl{position:relative;z-index:2;flex:1;min-width:0;font-family:"Inter",sans-serif;font-weight:300;font-size:1.06em;letter-spacing:.11em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#94a3b8}',
        '.seg.on .lbl{font-weight:600;background:var(--s-tgrad);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .08em .18em rgba(0,0,0,.55))}',
        '.seg.on[data-n="6"] .lbl{font-weight:700;filter:none}',

        /* CONSOLE INFÉRIEURE : BOUTONS - / + ET ÉCRAN MODE DE PILOTAGE EN CAVITÉ LED BLEUE QUADRILLÉE */
        '.controls{position:relative;display:grid;grid-template-columns:3.45em 1fr 3.45em;align-items:center;gap:.52em;padding:.08em 0 0}',
        '.mep-spacer{height:2.4em;border-radius:.6em;background:#020306;border:1px solid rgba(255,255,255,0.08);box-shadow:inset 0 2px 6px rgba(0,0,0,0.95);display:flex;align-items:center;justify-content:center;font-family:"Inter",sans-serif;font-size:.82em;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:#cbd5e1}',
        '.knob{position:relative;width:3.45em;height:3.45em;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#1f242e 0%,#0b0d12 100%);border:1.3px solid rgba(244,213,141,.68);box-shadow:0 .35em .75em rgba(0,0,0,.92),inset 0 1px 0 rgba(255,248,225,.35);transition:all .16s ease}',
        '.knob:hover{border-color:#fffbeb;box-shadow:0 0 .95em rgba(244,213,141,.55);transform:scale(1.06)}',
        '.knob:active{transform:scale(.95)}',
        '.knob svg{width:1.55em;height:1.55em;fill:none;stroke:#f7df94;stroke-width:2.5;stroke-linecap:round}',

        '.readout{position:relative;height:4.95em;padding:.38em .35em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.30em;text-align:center}',
        '.readout small{position:relative;z-index:2;font-family:"Inter",sans-serif;font-size:.85em;font-weight:400;letter-spacing:.14em;text-transform:uppercase;background:linear-gradient(90deg,#d4af37 0%,#f7df94 30%,#fffbeb 50%,#e2b84a 72%,#b88928 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.95)) drop-shadow(0 0 .45em rgba(244,213,141,0.45));line-height:1.1;white-space:nowrap}',
        '.readout .mname{position:relative;z-index:2;font-family:"Inter",sans-serif;font-weight:700;font-size:1.05em;letter-spacing:.11em;text-transform:uppercase;white-space:nowrap}',
        '.readout .mname.is-pompier{background:linear-gradient(90deg,#dc2626 0%,#fca5a5 28%,#fff1f2 50%,#f87171 74%,#b91c1c 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.98)) drop-shadow(0 0 .55em rgba(248,113,113,0.75))}',
        '.readout .mname.is-architecte{background:linear-gradient(90deg,#10b981 0%,#a7f3d0 28%,#ecfdf5 50%,#6ee7b7 74%,#059669 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.98)) drop-shadow(0 0 .55em rgba(52,211,153,0.75))}',
        '.readout .mname.is-champion{background:linear-gradient(90deg,#c99a32 0%,#f7df94 30%,#fffbeb 50%,#dfb448 74%,#b38424 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.98)) drop-shadow(0 0 .6em rgba(244,213,141,0.9))}'
      ].join('\n');

      var HTML =
        '<div class="root">' +
          '<div class="terminals" aria-hidden="true">' +
            '<span class="term"></span>' +
            '<span class="term"></span>' +
          '</div>' +
          '<div class="gold-shell">' +
            '<div class="inner">' +
              '<header class="plate led-blue-cavity">' +
                '<p class="brand">BATTERIE <b>MEP</b></p>' +
                '<span class="rule"></span>' +
                '<div class="name"></div>' +
                '<p class="sub"></p>' +
              '</header>' +
              '<div class="screen-row">' +
                '<div class="zone-strip" aria-label="Zones biochimiques">' +
                  '<button type="button" class="zone-group zone-group--g" data-zone="gedosana" title="GEDOSANA™ (Niveaux 5–6) — Explications">' +
                    '<span class="zone-label-inner"><span class="zone-txt">GEDOSANA™</span><span class="zone-i">i</span></span>' +
                    '<svg class="zone-brace" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 2 C5 2, 5 4, 5 10 L5 43 C5 47, 2 50, 1 50 C2 50, 5 53, 5 57 L5 90 C5 96, 5 98, 10 98" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                  '</button>' +
                  '<button type="button" class="zone-group zone-group--t" data-zone="transition" title="T — Transition (Niveau 4)">' +
                    '<span class="zone-label-inner"><span class="zone-txt">T</span><span class="zone-i">i</span></span>' +
                  '</button>' +
                  '<button type="button" class="zone-group zone-group--r" data-zone="cortisol" title="CORTISOL++™ (Niveaux 1–3) — Explications">' +
                    '<span class="zone-label-inner"><span class="zone-txt">CORTISOL++</span><span class="zone-i">i</span></span>' +
                    '<svg class="zone-brace" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 2 C5 2, 5 4, 5 10 L5 43 C5 47, 2 50, 1 50 C2 50, 5 53, 5 57 L5 90 C5 96, 5 98, 10 98" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                  '</button>' +
                '</div>' +
                '<div class="screen" role="group" aria-label="Niveau de batterie">' +
                  '<div class="glass-glare" aria-hidden="true"></div>' +
                '</div>' +
              '</div>' +
              '<div class="controls">' +
                '<button class="knob minus" type="button" title="Niveau inférieur (-1)" aria-label="Niveau inférieur"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>' +
                '<div class="mep-spacer" aria-label="Niveau d\'énergie">NIVEAU</div>' +
                '<button class="knob plus" type="button" title="Niveau supérieur (+1)" aria-label="Niveau supérieur"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button>' +
              '</div>' +
              '<div class="readout led-blue-cavity" style="width:100%; height:4.4em; margin-top:.12em;"><small>MODE DE PILOTAGE</small><span class="mname"></span></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      class MEPBattery extends HTMLElement {
        static get observedAttributes() { return ['battery', 'level', 'mode', 'generic']; }
        constructor() { super(); this._level = 4; this._mode = 'level'; this._segs = {}; this._ready = false; }
        connectedCallback() {
          if (this._ready) return;
          var root = this.attachShadow({ mode: 'open' });
          root.innerHTML = '<style>' + CSS + '</style>' + HTML;
          this._root = root; this._el = root.querySelector('.root'); this._screen = root.querySelector('.screen');
          var self = this;
          LEVELS.slice().reverse().forEach(function (L) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'seg';
            b.setAttribute('data-n', String(L.n));
            b.style.setProperty('--s-c', L.c);
            b.style.setProperty('--s-hi', L.hi);
            b.style.setProperty('--s-grad', L.grad);
            b.style.setProperty('--s-tgrad', L.textGrad);
            b.style.setProperty('--s-border', L.border);
            b.innerHTML = '<span class="num">' + L.n + '</span><span class="lbl">' + L.label + '</span><span class="seg-lock" aria-hidden="true"></span>';
            b.addEventListener('click', function (ev) {
              if (ev.target && ev.target.closest && ev.target.closest('.seg-lock')) {
                ev.stopPropagation();
                self.dispatchEvent(new CustomEvent('mep-lock-click', {
                  bubbles: true, composed: true,
                  detail: { battery: (self.getAttribute('battery') || '').toLowerCase(), level: L.n, unlocked: L.n <= self._level }
                }));
                return;
              }
              self.setLevel(L.n);
            });
            self._screen.appendChild(b);
            self._segs[L.n] = b;
          });
          root.querySelector('.minus').addEventListener('click', function () { self.setLevel(self._level - 1); });
          root.querySelector('.plus').addEventListener('click', function () { self.setLevel(self._level + 1); });
          root.querySelectorAll('.zone-group').forEach(function (btn) {
            btn.addEventListener('click', function (ev) {
              ev.stopPropagation();
              self.dispatchEvent(new CustomEvent('mep-zone-info', {
                bubbles: true, composed: true,
                detail: { zone: btn.getAttribute('data-zone'), battery: (self.getAttribute('battery') || '').toLowerCase() }
              }));
            });
          });
          this._ready = true;
          this._level = clampLevel(this.getAttribute('level') || 4);
          this._mode = this.getAttribute('mode') === 'charge' ? 'charge' : 'level';
          this._applyTitle();
          this._render();
        }
        attributeChangedCallback(attr, o, n) {
          if (!this._ready) return;
          if (attr === 'level') { this._level = clampLevel(n); this._render(); }
          else if (attr === 'mode') { this._mode = n === 'charge' ? 'charge' : 'level'; this._render(); }
          else this._applyTitle();
        }
        _applyTitle() {
          var isGeneric = this.getAttribute('generic') === 'true' || (this.getAttribute('battery') || '').toLowerCase() === 'generic';
          if (this._el) this._el.classList.toggle('is-generic', isGeneric);
          if (isGeneric) {
            this._name = 'Batterie MEP';
            this._root.querySelector('.brand').innerHTML = 'BATTERIE <b>MEP</b>';
            this._root.querySelector('.name').textContent = '';
            this._root.querySelector('.sub').textContent = '';
          } else {
            var preset = PRESETS[(this.getAttribute('battery') || '').toLowerCase()] || {};
            this._name = preset.name || 'Batterie';
            this._root.querySelector('.brand').innerHTML = 'BATTERIE <b>MEP</b>';
            this._root.querySelector('.name').textContent = this._name;
            this._root.querySelector('.sub').textContent = preset.subtitle || '';
          }
        }
        _render() {
          var L = LEVELS[this._level - 1];
          this._el.style.setProperty('--c', L.c);
          this._el.style.setProperty('--hi', L.hi);
          this._el.style.setProperty('--glow', rgba(L.c, .7));
          var mnameEl = this._root.querySelector('.mname');
          var modeLabel = perfMode(this._level);
          mnameEl.textContent = modeLabel;
          mnameEl.classList.toggle('is-pompier', this._level <= 3);
          mnameEl.classList.toggle('is-architecte', this._level === 4 || this._level === 5);
          mnameEl.classList.toggle('is-champion', this._level === 6);
          var LOCK_OPEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6"/></svg>';
          var LOCK_CLOSED_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
          for (var n = 1; n <= 6; n++) {
            var on = this._mode === 'charge' ? n <= this._level : n === this._level;
            var unlocked = n <= this._level;
            var seg = this._segs[n];
            seg.classList.toggle('on', on);
            var lk = seg.querySelector('.seg-lock');
            if (lk) {
              lk.innerHTML = unlocked ? LOCK_OPEN_SVG : LOCK_CLOSED_SVG;
              lk.setAttribute('title', unlocked ? 'Niveau ouvert (abonné)' : 'Niveau verrouillé (non abonné)');
            }
          }
        }
        setLevel(n) {
          n = clampLevel(n);
          if (n === this._level) return;
          this._level = n;
          this.setAttribute('level', n);
          this._render();
          this.dispatchEvent(new CustomEvent('mep-change', {
            bubbles: true, composed: true,
            detail: { battery: (this.getAttribute('battery') || '').toLowerCase(), name: this._name, level: n, performanceMode: perfMode(n) }
          }));
        }
      }
      window.customElements.define('mep-battery', MEPBattery);
    })();
