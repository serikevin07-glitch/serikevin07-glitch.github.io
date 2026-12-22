// La planète d'IGTMAPSIG : la Terre en points (Natural Earth, domaine public), la Côte d'Ivoire en orange.
// Elle tourne lentement (30 images par seconde au plus), s'arrête quand elle est cachée ou quand l'appareil demande
// moins d'animations, et ralentit sous la souris en montrant « Côte d'Ivoire ».
const Planete = (() => {
  const B64 = 'AAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAACAAQAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAMABAAAAAAAAAAAADAAAAADgAAAAAAAAAAAAABAAAAAAgAcAAAAAAAAAAAACCAAAAACABwAAAAAAAAAAAABAAAAAAAD8AAAAAAAAAAAAwAEQAAAAAAD8AAAAAAAAAAAAAA8gAAAAAADgDwAAAAwAAAAADPwBAAAAAAAA+AcAAAA+AAAAAPj8AwAAAAAAAOA/AAAA+AEAAADA/z8AAAAAAAAA/A8AAAD/AAAAAPD/HwAAAAAAAAD8DwAAAP4BAAAA4P9/AAAAAAAAAOD/AAAA8B8GAAAA/v8DAAAAAAAAAPx/AAAA/ocBAAAA//+AAAAAAAAAAPz/AAAA/ocBAAAA/P8AAAAAAAAAAPj/AwAA/D8OAAAAgP8DAAAAAAAAAOD/PwAAwP/PAAAAAPAzAAAAAAAAAAD+/w8AAPD/QwAAAADACQAAAAAAAAAA//8PAADg/wMAAAAAgAkAAAAAAAAAAP//HwAA4P8DAAAAAAqAAAAAAAAAAAD+/38AAMD/BwAAAMABcAEAAAAAAAAA/P//AQAA/j8AAACAAICvAAAAAAAAAOD//wcAAPD/AwAAAIYAPwQAAAAAAAAA/P8PAACA/38AAAAwTtAAAAAAAAAAAMD/HwAAAPj/BwAAAOMBAAAAAAAAAAAA+P8BAACA//8BAAA4HAAAAAAAAAAAAID/DwAAAPz/PwAAQIMBAAAAAAAAAAAA+B8AAPDz//8DAAIIiAAAAAAAAAAAAOB/AADA////HwAIIAAHAAAAAAAAAAAYewAAwP///z8ACAACAAAAAAAAAAAAEAAAAMD///8HABhABwAAAAAAAAAAAB4AAADg////HwAM4AcDAAAAAAAAAOABAAAA8P//Px+AA/4gAAAAAAAAAIA/JAAAAP////sDfPADAgAAAAABAACPIAAAAPz///cf8OMnAAAAAIAAAAAPFAAAAPz///cf/Pc/AAAAAAAAANADAAAAAP//f//B//8fAAAAAAAAgD4gAAAA+P///fH///8AAAAAAAAA/0AAAADg/////v///wAAAAAAAID/EQAAAPD///////8fAAAAAAAA/v8AAADA/xn+////PwAAAAAAAP//AQAAgD8A/////wcDAAAAAPD/PwAAAOAB8P///z8zAAAAAOD/fwAAAByk//z//88QAAAAAP7/HwAAwBH67///fwMAAAAA+P9/AADAcyfm////IQAAAAD//w8AAHB9mP///58BAAAA//9fAAD4v87///8HAAAA8P//DADg//////8/AAAA+P9/AgDw//////8BAADA/+8PALT//////wMAAPD/+wGA4v////8DARDw//EAAKH/////YAAE/4cHAIT8////IcD3/2AAAJ7///9/Af//IRAA7v/////B/7/EIbD/////9//POQbf////579uPMDn//8fJ+/4gAH//wLoxgeA+CcACPABAAcAQPABxAEA+gEAAGCPIAD4AAA=';
  const CI = [[-7.2,4.6],[-7.2,5.2],[-6.6,5.2],[-6,5.2],[-5.4,5.2],[-4.8,5.2],[-4.2,5.2],[-3.6,5.2],[-3,5.2],[-7.2,5.8],[-6.6,5.8],[-6,5.8],[-5.4,5.8],[-4.8,5.8],[-4.2,5.8],[-3.6,5.8],[-8.4,6.4],[-7.8,6.4],[-7.2,6.4],[-6.6,6.4],[-6,6.4],[-5.4,6.4],[-4.8,6.4],[-4.2,6.4],[-3.6,6.4],[-8.4,7],[-7.8,7],[-7.2,7],[-6.6,7],[-6,7],[-5.4,7],[-4.8,7],[-4.2,7],[-3.6,7],[-8.4,7.6],[-7.8,7.6],[-7.2,7.6],[-6.6,7.6],[-6,7.6],[-5.4,7.6],[-4.8,7.6],[-4.2,7.6],[-3.6,7.6],[-3,7.6],[-7.8,8.2],[-7.2,8.2],[-6.6,8.2],[-6,8.2],[-5.4,8.2],[-4.8,8.2],[-4.2,8.2],[-3.6,8.2],[-3,8.2],[-7.8,8.8],[-7.2,8.8],[-6.6,8.8],[-6,8.8],[-5.4,8.8],[-4.8,8.8],[-4.2,8.8],[-3.6,8.8],[-3,8.8],[-7.8,9.4],[-7.2,9.4],[-6.6,9.4],[-6,9.4],[-5.4,9.4],[-4.8,9.4],[-4.2,9.4],[-3.6,9.4],[-3,9.4],[-7.8,10],[-7.2,10],[-6.6,10],[-6,10],[-5.4,10]];
  const D = Math.PI / 180;
  let points = null, ci = null;
  function charger() {
    if (points) return;
    const raw = atob(B64);
    points = [];
    let k = 0;
    for (let lat = -56; lat <= 82; lat += 2) {
      const n = Math.max(1, Math.round(180 * Math.cos(lat * D)));
      for (let i = 0; i < n; i++, k++) if (raw.charCodeAt(k >> 3) & (1 << (k & 7))) points.push([(-180 + (i + 0.5) * 360 / n) * D, lat * D]);
    }
    ci = CI.map(p => [p[0] * D, p[1] * D]);
  }
  // Une planète dans une toile (canvas) ; « survol » : l'élément qui la ralentit quand la souris passe dessus
  function demarrer(canvas, survol) {
    if (!canvas || !canvas.getContext) return () => {};
    charger();
    const x = canvas.getContext('2d'), W = canvas.width, R = W * 0.47, cx = W / 2, cy = W / 2;
    const sp = Math.sin(0.2), cp = Math.cos(0.2);
    let lam = 25 * D, raf = 0, cache = false, dessus = false, avant = null, dernier = -1e9;
    const calme = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const dessiner = () => {
      x.clearRect(0, 0, W, W);
      const g = x.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
      g.addColorStop(0, '#1F7A55'); g.addColorStop(0.6, '#0E4D3A'); g.addColorStop(1, '#062A1F');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 2 * Math.PI); x.fill();
      const tracer = (pts, couleur, taille) => {
        x.fillStyle = couleur;
        for (const p of pts) {
          const phi = p[1], cl = Math.cos(phi), d = p[0] - lam, cd = Math.cos(d), cosc = sp * Math.sin(phi) + cp * cl * cd;
          if (cosc <= 0) continue;
          x.globalAlpha = 0.3 + 0.7 * cosc;
          x.beginPath();
          x.arc(cx + R * cl * Math.sin(d), cy - R * (cp * Math.sin(phi) - sp * cl * cd), taille * (0.5 + 0.5 * cosc), 0, 2 * Math.PI);
          x.fill();
        }
        x.globalAlpha = 1;
      };
      tracer(points, '#F6F4EE', W / 280);
      tracer(ci, '#F08A24', W / 230);
      x.strokeStyle = 'rgba(246,244,238,0.28)'; x.lineWidth = W / 500;
      x.beginPath(); x.arc(cx, cy, R, 0, 2 * Math.PI); x.stroke();
      if (dessus) {
        const phi = 7.5 * D, d = -5.5 * D - lam, cl = Math.cos(phi), cd = Math.cos(d);
        if (sp * Math.sin(phi) + cp * cl * cd > 0.25) {
          x.font = '600 ' + Math.round(W / 34) + 'px Inter, system-ui, sans-serif';
          x.fillStyle = '#F6F4EE';
          x.fillText('Côte d’Ivoire', cx + R * cl * Math.sin(d) + W / 40, cy - R * (cp * Math.sin(phi) - sp * cl * cd) - W / 60);
        }
      }
    };
    const tic = t => {
      raf = requestAnimationFrame(tic);
      if (cache || document.hidden || t - dernier < 33) return;
      const dt = avant === null ? 0 : Math.min(0.1, (t - avant) / 1000);
      avant = t; dernier = t;
      lam -= (dessus ? 0.035 : 0.1) * dt;
      dessiner();
    };
    const boucle = () => { cancelAnimationFrame(raf); dessiner(); if (!(calme && calme.matches)) raf = requestAnimationFrame(tic); };
    let io = null;
    if (window.IntersectionObserver) { io = new IntersectionObserver(es => { cache = !es[0].isIntersecting; }); io.observe(canvas); }
    if (calme && calme.addEventListener) calme.addEventListener('change', boucle);
    if (survol) {
      survol.addEventListener('mouseenter', () => { dessus = true; if (calme && calme.matches) dessiner(); });
      survol.addEventListener('mouseleave', () => { dessus = false; if (calme && calme.matches) dessiner(); });
    }
    boucle();
    return () => { cancelAnimationFrame(raf); if (io) io.disconnect(); if (calme && calme.removeEventListener) calme.removeEventListener('change', boucle); };
  }
  // Les dessins des thèmes (faits pour IGTMAPSIG), par nom de thème
  const ICONES = {"Relief": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 20l6-11 4 6 3-4 5 9z\"/></svg>", "Climat": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6z\"/><path d=\"M8 18l-1 2M12 18l-1 2M16 18l-1 2\"/></svg>", "Cours d’eau": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2\"/><path d=\"M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2\"/><path d=\"M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2\"/></svg>", "Littoraux": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"16\" cy=\"7\" r=\"3\"/><path d=\"M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2\"/><path d=\"M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2\"/></svg>", "Forêts": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2l6 9h-4l5 7H5l5-7H6z\"/><path d=\"M12 18v4\"/></svg>", "Agriculture": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 21V11\"/><path d=\"M12 11C12 6 8 4 4 4c0 5 3 7 8 7z\"/><path d=\"M12 14c0-4 3-6 8-6 0 4-3 6-8 6z\"/></svg>", "Villes": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 21h18\"/><path d=\"M5 21V8l5-3v16\"/><path d=\"M14 21V10h5v11\"/><path d=\"M8 10h.01M8 14h.01M17 14h.01\"/></svg>", "Population": "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M15.5 14.2A5 5 0 0 1 21 19\"/></svg>"};
  const POURQUOI = ["<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#0E4D3A\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 2l20 20\"/><path d=\"M8.5 16.5a5 5 0 0 1 7 0\"/><path d=\"M5 12.9a10 10 0 0 1 5.2-2.8\"/><path d=\"M19 12.9a10 10 0 0 0-2.3-1.6\"/><path d=\"M12 20h.01\"/></svg>", "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#0E4D3A\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z\"/><path d=\"M9 4v14\"/><path d=\"M15 6v14\"/></svg>", "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#0E4D3A\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"4\"/><path d=\"M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7\"/><path d=\"M16 11l2 2 4-4\"/></svg>"];
  return {demarrer, ICONES, POURQUOI};
})();
