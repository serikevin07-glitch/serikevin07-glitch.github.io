// Le tuto en vidéo, dans « Comment ça marche ». Comme tout le site, il n'est montré qu'à une personne autorisée, une fois connectée.
// - Sur un grand écran : la vidéo complète, couchée (video/tuto.mp4), avec son sommaire : toucher une partie y va tout de suite.
// - Sur un téléphone : les petites vidéos debout de l'application (dossier /sig-ci/tuto/), plus lisibles et plus légères. Elles
//   s'enchaînent, et toucher une partie lance la sienne.
// Rien n'est téléchargé avant qu'on lance une vidéo. Les vidéos ne montrent que des données inventées.
window.TutoVideo = (() => {
  const GRANDE = 'video/tuto.mp4?v=1', PETITES = '/sig-ci/tuto/';
  // Le début de chaque partie dans la vidéo complète, en secondes
  const PARTIES = [[0, 'Bonjour !'], [13.3, 'Ouvrir l’application'], [35.9, 'Se repérer sur la carte'], [56.1, 'Préparer son projet'], [74.4, 'Relever un point'], [94.1, 'Tracer une ligne ou une zone'],
    [110.7, 'Interroger la carte'], [124.8, 'Ajouter des couches'], [141.2, 'Analyser'], [153.6, 'Lire ses résultats'], [168.2, 'Faire son rapport'], [187.7, 'Faire une belle carte'], [200.6, 'Comparer deux dates'],
    [208.4, 'Réviser avant l’examen'], [217.5, 'Sans connexion, et à plusieurs'], [238.1, 'À toi de jouer !']];
  const minutes = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // el(balise, texte, classe) : le même outil que dans site.js
  function creer(el) {
    const bloc = el('div', null, 'tuto');
    bloc.id = 'video';
    bloc.appendChild(el('h3', 'L’application en vidéo', 'titre-fonctions'));
    bloc.appendChild(el('p', 'Awa montre les fonctions une par une. Touchez une partie pour y aller directement.', 'tuto-texte'));
    const cadre = el('div', null, 'tuto-cadre'), ecran = el('div', null, 'tuto-ecran'), video = el('video'), liste = el('ol', null, 'tuto-parties'), souci = el('p', '', 'message erreur');
    video.controls = true;
    video.preload = 'none';
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-label', 'Le tuto d’IGTMAPSIG en vidéo');
    souci.setAttribute('role', 'status');
    const boutons = PARTIES.map(([debut, nom], i) => {
      const li = el('li'), b = el('button');
      b.type = 'button';
      b.append(el('span', String(i + 1), 'tuto-num'), el('span', nom, 'tuto-nom'), el('span', minutes(debut), 'tuto-temps'));
      b.onclick = () => aller(i);
      li.appendChild(b);
      liste.appendChild(li);
      return b;
    });
    ecran.appendChild(video);
    cadre.append(ecran, liste);
    bloc.append(cadre, souci, el('p', 'Personnage et données inventés. Cartes : © les contributeurs d’OpenStreetMap, © OpenTopoMap (CC-BY-SA). Images satellite : EOxCloudless 2016 et 2025, EOX IT Services GmbH '
      + '(données Copernicus Sentinel modifiées, CC BY-NC-SA 4.0). Voix de synthèse : Kokoro, corpus SIWIS (CC BY 4.0).', 'tuto-sources'));

    const grand = window.matchMedia('(min-width: 860px)');
    let entiere = null, ici = -1;
    function marquer(i) {
      if (i === ici) return;
      ici = i;
      boutons.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      const b = boutons[i];
      if (b) liste.scrollTop = b.offsetTop - liste.clientHeight / 2 + b.offsetHeight / 2; // la partie en cours, au milieu du sommaire
    }
    function choisir() { // la vidéo selon l'écran
      if (entiere === grand.matches) return;
      entiere = grand.matches;
      bloc.classList.toggle('tuto-debout', !entiere);
      video.poster = entiere ? 'img/tuto-affiche.jpg?v=1' : 'img/tuto-affiche-debout.jpg?v=1';
      video.src = entiere ? GRANDE : PETITES + '01.mp4';
      boutons[PARTIES.length - 1].parentElement.hidden = !entiere; // « À toi de jouer ! » n'est que dans la vidéo complète
      ici = -1;
    }
    function aller(i) {
      souci.textContent = '';
      marquer(i);
      if (entiere) {
        const y = () => { video.currentTime = PARTIES[i][0]; };
        if (video.readyState >= 1) y(); else video.addEventListener('loadedmetadata', y, {once: true});
      } else {
        video.src = PETITES + String(i + 1).padStart(2, '0') + '.mp4';
        ecran.scrollIntoView({block: 'center'});
      }
      video.play().catch(() => {}); // si le navigateur refuse, le bouton ▶ de la vidéo est là
    }
    video.addEventListener('play', () => { souci.textContent = ''; if (ici < 0) marquer(0); });
    video.addEventListener('timeupdate', () => {
      if (!entiere || video.seeking) return;
      let i = 0;
      while (i + 1 < PARTIES.length && PARTIES[i + 1][0] <= video.currentTime + .05) i++;
      marquer(i);
    });
    video.addEventListener('ended', () => { if (!entiere && ici >= 0 && ici < PARTIES.length - 2) aller(ici + 1); });
    video.addEventListener('error', () => { if (video.error) souci.textContent = 'La vidéo ne s’ouvre pas : vérifiez la connexion, puis réessayez.'; });
    grand.addEventListener('change', () => { if (video.paused && !video.currentTime) choisir(); }); // un téléphone qu'on tourne : la vidéo commencée reste
    choisir();
    return bloc;
  }
  return {creer, PARTIES};
})();
