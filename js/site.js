// Le site officiel d'IGTMAPSIG, privé pendant sa validation.
// Ce code ne contient aucun texte du site, aucune photo et aucun numéro : tout vient de la base Supabase, et c'est elle
// (RLS) qui décide. Site privé : elle ne donne le contenu validé qu'aux personnes autorisées, après la connexion. Site public
// (réglage changé par l'administrateur seul, dans l'application) : elle le donne à tout le monde, sauf les coordonnées et les
// messages. Le site ne décide de rien : sans compte, il demande les textes, et montre ce que la base veut bien donner.
// La clé ci-dessous est la clé publique (« publishable ») : tout le monde peut la lire, elle ne donne aucun droit à elle seule.
(() => {
  const URL_BASE = 'https://euaqjitdvgijcsuzzwjj.supabase.co';
  const CLE = 'sb_publishable_t5Dv92z4W5YtJ9qoN2gCIw_PI_6NTzC';
  const APP = 'https://serikevin07-glitch.github.io/sig-ci/';
  const INACTIVITE = 30 * 60 * 1000; // déconnexion après 30 minutes sans activité
  // La session du site est à part : gardée pour cet onglet seulement (fermée avec lui), et sous un autre nom que celle
  // de l'application, qui vit à la même adresse. Se déconnecter du site ne déconnecte pas l'application.
  const client = window.supabase.createClient(URL_BASE, CLE, {auth: {storageKey: 'igtmapsig-site-session', storage: window.sessionStorage,
    persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit'}});
  const $ = id => document.getElementById(id);
  // Les espaces françaises qui ne se coupent pas en fin de ligne : « mot », et avant : ; ! ? (et entre un nombre et Mo ou Ko)
  const insecables = t => String(t).replace(/« /g, '«\u00A0').replace(/ ([»:;!?])/g, '\u00A0$1').replace(/(\d) (Mo|ko)\b/g, '$1\u00A0$2');
  const el = (tag, texte, classe) => { const e = document.createElement(tag); if (texte != null) e.textContent = insecables(texte); if (classe) e.className = classe; return e; };
  const NAV = {presentation: 'Présentation', education: 'Éducation', pourquoi: 'Pourquoi', fonctionnement: 'Comment ça marche',
    telechargement: 'Télécharger', createur: 'Créateur', contact: 'Contact'};
  const GROUPES = {disponible: 'Disponibles', en_developpement: 'En développement', envisagee: 'Envisagées'};
  let emailCode = '', derniere = Date.now(), veille = null, arreterGlobeFond = null, arreterGlobeHero = null, monEmail = '';
  let contenu = null, monAcces = null, estPublic = false, apercu = false; // monAcces : null pour un visiteur sans compte

  // ---------- Les messages ----------
  function dire(texte, genre) { const m = $('a-message'); m.textContent = texte || ''; m.className = 'message' + (genre ? ' ' + genre : ''); }
  const jour = s => new Date(s).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
  const taille = o => (o >= 1048576 ? (o / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round((o || 0) / 1024)) + ' ko');

  // ---------- La page d'accès ----------
  // Quand le site est public, cette page n'est plus qu'un « Espace privé » : on y vient par le lien du pied de page
  function montrerAcces(etape, message, genre) {
    $('site').hidden = true;
    $('acces').hidden = false;
    $('acces').classList.remove('ouvre');
    $('acces-titre').textContent = estPublic ? 'Espace privé' : 'Accès réservé';
    $('acces-texte').textContent = insecables(estPublic ? 'Le site est ouvert à tous, sans compte. Ici se connectent seulement l’administrateur et les personnes autorisées.'
      : 'Ce site est en cours de validation. Seules les personnes autorisées peuvent le consulter.');
    $('a-retour').hidden = !estPublic || etape !== 'connexion';
    $('f-connexion').hidden = etape !== 'connexion';
    $('f-code').hidden = etape !== 'code' && etape !== 'totp';
    $('f-refus').hidden = etape !== 'refus';
    document.title = estPublic ? 'IGTMAPSIG : espace privé' : 'IGTMAPSIG : accès réservé';
    dire(message, genre);
    if (!arreterGlobeFond) arreterGlobeFond = Planete.demarrer($('globe-fond'));
    arreterVeille();
  }
  function montrerCode(texte) {
    $('c-explication').textContent = texte;
    $('c-code').value = '';
    montrerAcces($('f-code').dataset.mode === 'totp' ? 'totp' : 'code');
    $('c-code').focus();
  }
  async function seConnecter(e) {
    e.preventDefault();
    const email = $('a-email').value.trim(), mdp = $('a-mdp').value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return dire('Écris ton adresse e-mail.', 'erreur');
    if (!mdp) return dire('Écris ton mot de passe, ou demande un code par e-mail.', 'erreur');
    occupe(true); dire('Connexion…');
    const {error} = await client.auth.signInWithPassword({email, password: mdp});
    occupe(false);
    $('a-mdp').value = '';
    if (error) return dire(/invalid|credentials/i.test(error.message || '') ? 'Adresse ou mot de passe incorrect.' : 'La connexion n’a pas marché : ' + error.message, 'erreur');
    apresConnexion();
  }
  // Un code par e-mail : la même réponse que l'adresse ait un accès ou non (le site ne dit pas qui est inscrit)
  async function demanderCode() {
    const email = $('a-email').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return dire('Écris d’abord ton adresse e-mail.', 'erreur');
    occupe(true); dire('Envoi du code…');
    const {error} = await client.auth.signInWithOtp({email, options: {shouldCreateUser: true, data: {origine: 'site'}}});
    occupe(false);
    if (error && /rate|too many|429|seconds/i.test((error.code || '') + ' ' + (error.message || '') + ' ' + (error.status || '')))
      return dire('Trop de demandes : attends une minute avant de redemander un code.', 'erreur');
    if (error && error.status === 0) return dire('Pas de réseau : réessaie quand la connexion revient.', 'erreur');
    emailCode = email;
    $('f-code').dataset.mode = 'code';
    montrerCode('Si cette adresse a un accès au site, un code vient de lui être envoyé par e-mail (regarde aussi les courriers indésirables). Tape-le ici.');
  }
  async function validerCode(e) {
    e.preventDefault();
    const code = $('c-code').value.replace(/\s/g, '');
    if (!/^\d{6,10}$/.test(code)) return dire('Écris les chiffres du code.', 'erreur');
    occupe(true); dire('Vérification du code…');
    if ($('f-code').dataset.mode === 'totp') {
      const f = await client.auth.mfa.listFactors();
      const facteur = f.data && (f.data.totp || [])[0];
      const r = facteur ? await client.auth.mfa.challengeAndVerify({factorId: facteur.id, code}) : {error: {message: 'aucune application d’authentification'}};
      occupe(false);
      if (r.error) return dire('Code faux ou expiré : réessaie avec le code affiché maintenant.', 'erreur');
    } else {
      const r = await client.auth.verifyOtp({email: emailCode, token: code, type: 'email'});
      occupe(false);
      if (r.error) return dire('Code faux ou expiré. Tu peux redemander un code.', 'erreur');
    }
    $('c-code').value = '';
    apresConnexion();
  }
  function occupe(oui) { for (const b of document.querySelectorAll('#acces button')) b.disabled = oui; }

  // Après la connexion : la double authentification si le compte en a une, puis « mon accès », puis le site
  async function apresConnexion() {
    const niveau = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (niveau.data && niveau.data.nextLevel === 'aal2' && niveau.data.currentLevel !== 'aal2') {
      $('f-code').dataset.mode = 'totp';
      return montrerCode('Ce compte est protégé par la double authentification : écris le code à 6 chiffres de ton application d’authentification.');
    }
    const {data: acces, error} = await client.rpc('site_mon_acces');
    if (error || !acces) return montrerAcces('refus', 'La vérification de ton accès n’a pas marché. Réessaie plus tard.', 'erreur');
    estPublic = acces.public === true;
    if (!acces.autorise && !estPublic) { // (site public : ce compte le lit comme tout le monde)
      const maintenant = Date.now();
      const raison = acces.fin && Date.parse(acces.fin) <= maintenant ? 'Ton accès au site est terminé depuis le ' + jour(acces.fin) + '.'
        : acces.debut && Date.parse(acces.debut) > maintenant ? 'Ton accès au site commencera le ' + jour(acces.debut) + '.'
        : 'Cette adresse n’a pas accès au site. Demande-le à l’administrateur.';
      return montrerAcces('refus', raison, 'erreur');
    }
    const {data: u} = await client.auth.getUser();
    monEmail = (u && u.user && u.user.email) || '';
    await afficherSite(acces);
  }
  async function deconnexion(message) {
    arreterVeille();
    contenu = null; monAcces = null; monEmail = '';
    quitterApercu();
    // « local » : seulement cette session du site ; les autres appareils et l'application restent connectés
    await client.auth.signOut({scope: 'local'}).catch(() => {});
    viderSite();
    $('f-code').dataset.mode = '';
    montrerAcces('connexion', message || 'Tu es déconnecté.', message ? 'erreur' : 'ok');
  }

  function viderSite() { // rien ne reste derrière la page d'accès : ni texte, ni vidéo qui joue, ni planète qui tourne
    for (const id of ['contenu', 'nav', 'pied']) $(id).textContent = '';
    if (arreterGlobeHero) { arreterGlobeHero(); arreterGlobeHero = null; }
  }

  // ---------- 30 minutes sans activité : déconnexion ----------
  function bouger() { derniere = Date.now(); }
  function verifierVeille() { if (Date.now() - derniere >= INACTIVITE) deconnexion('Tu as été déconnecté après 30 minutes sans activité.'); }
  function lancerVeille() {
    derniere = Date.now();
    arreterVeille();
    veille = setInterval(verifierVeille, 30000);
  }
  function arreterVeille() { if (veille) clearInterval(veille); veille = null; }
  for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'wheel']) window.addEventListener(ev, bouger, {passive: true});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && veille) verifierVeille(); });

  // ---------- Le site ----------
  // Ce que la base veut bien donner. Les coordonnées ne sont demandées qu'avec un compte : la base les refuse aux visiteurs.
  async function lireContenu(connecte) {
    const lire = q => q.then(r => { if (r.error) throw r.error; return r.data || []; });
    const [sections, fonctionnalites, versions, contact] = await Promise.all([
      lire(client.from('site_sections').select('cle,ordre,titre,sous_titre,contenu,image,credit_image').eq('etat', 'valide').order('ordre')),
      lire(client.from('site_fonctionnalites').select('nom,description,etat,ordre').eq('valide', true).order('ordre')),
      lire(client.from('site_versions').select('plateforme,numero,fichier,empreinte,taille').eq('etat', 'validee').order('created_at', {ascending: false})),
      connecte ? lire(client.from('site_contact').select('email,telephone')) : []
    ]);
    return {sections, fonctionnalites, versions, contact: contact[0]};
  }
  async function afficherSite(acces) {
    try { contenu = await lireContenu(true); }
    catch (e) { return montrerAcces('refus', 'Le contenu du site ne se charge pas. Réessaie plus tard.', 'erreur'); }
    monAcces = acces;
    quitterApercu();
    dessinerSite();
    lancerVeille();
  }
  // L'administrateur voit le site comme un visiteur le verra, le jour où il sera public : mêmes données (les textes validés), sans
  // les coordonnées, sans le formulaire, sans le bandeau
  function quitterApercu() { apercu = false; document.body.classList.remove('apercu'); }
  function basculerApercu() {
    apercu = !apercu;
    document.body.classList.toggle('apercu', apercu);
    dessinerSite();
  }
  function noteAdmin() {
    $('note-admin').hidden = !(monAcces && monAcces.admin);
    if ($('note-admin').hidden) return;
    const cache = /noindex/.test((document.querySelector('meta[name="robots"]') || {}).content || ''); // la consigne aux moteurs de recherche
    $('note-texte').textContent = insecables(apercu ? '👁 Aperçu : voici ce que voit un visiteur sans compte' + (estPublic ? '.' : ', le jour où le site est public. Aujourd’hui, il est encore privé.')
      : estPublic ? '🌍 Le site est public : tout le monde le voit, sans tes coordonnées ni le formulaire.' + (cache ? ' 🔎 Les moteurs de recherche en sont encore écartés : une petite publication reste à faire.' : '')
      : '🔒 Le site est privé. Tu es connecté comme administrateur : tu vois exactement ce que voient les personnes autorisées (les textes validés).'
        + (cache ? '' : ' ⚠ La consigne « noindex » manque : les moteurs de recherche peuvent lire cette page.'));
    $('b-apercu').textContent = apercu ? '↩ Quitter l’aperçu' : '👁 Voir comme un visiteur';
  }
  function dessinerSite() {
    const {sections, fonctionnalites, versions} = contenu;
    const visiteur = apercu || !(monAcces && monAcces.autorise); // ni coordonnées, ni formulaire
    const S = Object.fromEntries(sections.map(s => [s.cle, s]));
    const main = $('contenu'), nav = $('nav');
    main.textContent = ''; nav.textContent = '';
    fermerMenu();
    $('bandeau').hidden = estPublic || apercu;
    $('b-deconnexion').hidden = !monAcces || apercu;
    noteAdmin();
    main.appendChild(hero(S.accueil, !sections.length, !!S.telechargement, !!S.fonctionnement && !!window.TutoVideo));
    let blanc = false;
    for (const s of sections) {
      if (s.cle === 'accueil' || s.cle === 'pied') continue;
      const sec = section(s, {fonctionnalites, versions, contact: contenu.contact, visiteur});
      sec.classList.toggle('blanc', blanc);
      blanc = !blanc;
      main.appendChild(sec);
      if (NAV[s.cle]) { const a = el('a', NAV[s.cle]); a.href = '#' + s.cle; a.onclick = () => fermerMenu(); nav.appendChild(a); }
    }
    if (monAcces && !apercu) {
      const deco = el('button', 'Se déconnecter', 'deco-mobile');
      deco.type = 'button'; deco.onclick = () => deconnexion();
      nav.appendChild(deco);
    }
    const pied = $('pied');
    pied.textContent = '';
    const dp = el('div', null, 'dedans');
    if (S.pied) dp.appendChild(rendre(S.pied.contenu));
    else dp.appendChild(el('p', 'IGTMAPSIG'));
    if (!monAcces || apercu) { // un visiteur : la porte de l'administrateur et des personnes autorisées, discrète
      const porte = el('button', 'Espace privé', 'lien-pied');
      porte.type = 'button';
      porte.onclick = () => { if (apercu) return basculerApercu(); viderSite(); montrerAcces('connexion'); };
      dp.appendChild(porte);
    }
    pied.appendChild(dp);
    document.title = apercu ? 'IGTMAPSIG : aperçu visiteur' : 'IGTMAPSIG : site officiel' + (estPublic ? '' : ' (version privée)');
    $('acces').hidden = true;
    $('site').hidden = false;
    if (arreterGlobeFond) { arreterGlobeFond(); arreterGlobeFond = null; }
    window.scrollTo(0, 0);
  }
  // L'accueil : surtitre, titre, chapeau, boutons ; la planète et les thèmes de la liste « - Nom : description »
  function hero(s, vide, installer, video) {
    const sec = el('section', null, 'hero');
    sec.id = 'accueil';
    const d = el('div', null, 'dedans');
    const t = el('div', null, 'hero-texte');
    const themes = [];
    if (s) {
      if (s.sous_titre) t.appendChild(el('p', s.sous_titre, 'surtitre'));
      t.appendChild(el('h1', s.titre));
      for (const b of blocs(s.contenu)) {
        for (const p of paragraphes(b)) t.appendChild(el('p', p, 'chapeau'));
        for (const l of lignesListe(b)) { const m = /^(.+?)\s*:\s*(.+)$/.exec(l); themes.push(m ? [m[1], m[2]] : [l, '']); }
      }
    } else {
      t.appendChild(el('h1', 'IGTMAPSIG'));
      t.appendChild(el('p', vide ? 'Le contenu du site est en cours de validation : il apparaîtra ici dès que l’administrateur l’aura validé.'
        : 'Application de géographie pour le terrain.', 'chapeau'));
    }
    const boutons = el('div', null, 'boutons');
    const a1 = el('a', 'Ouvrir l’application', 'bouton-orange'); a1.href = APP; a1.rel = 'noopener';
    boutons.appendChild(a1);
    if (video) { const a3 = el('a', '▶ Voir en vidéo', 'bouton-clair'); a3.href = '#video'; boutons.appendChild(a3); }
    if (!vide && installer) { const a2 = el('a', 'Installer', 'bouton-clair'); a2.href = '#telechargement'; boutons.appendChild(a2); }
    t.appendChild(boutons);
    if (themes.length) t.appendChild(el('p', 'Survolez ou touchez la planète et les thèmes qui en sortent.', 'astuce'));
    d.appendChild(t);
    const scene = el('div', null, 'scene');
    const zoom = el('div', null, 'zoom');
    zoom.appendChild(el('div', null, 'halo'));
    const c = el('canvas');
    c.width = 800; c.height = 800;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'La Terre qui tourne sur elle-même, avec la Côte d’Ivoire en orange');
    zoom.appendChild(c);
    const n = Math.min(8, themes.length);
    themes.slice(0, 8).forEach(([nom, info], i) => {
      const angle = (i / n) * 2 * Math.PI, rayon = i % 2 ? 222 : 226;
      const b = el('button', null, 'theme' + (Math.sin(angle - Math.PI / 2) > 0.3 ? ' bas' : ''));
      b.type = 'button';
      b.style.setProperty('--x', Math.round(Math.sin(angle) * rayon) + 'px');
      b.style.setProperty('--y', Math.round(-Math.cos(angle) * rayon) + 'px');
      b.style.setProperty('--retard', (-2 * i * 8 / n) + 's');
      const p = el('span', null, 'pastille');
      p.setAttribute('aria-hidden', 'true');
      p.innerHTML = icone(nom); // un dessin fixe d'IGTMAPSIG, jamais un texte venu de la base
      b.append(p, el('span', nom, 'nom'));
      if (info) b.appendChild(el('span', info, 'info'));
      zoom.appendChild(b);
    });
    scene.appendChild(zoom);
    d.appendChild(scene);
    sec.appendChild(d);
    if (arreterGlobeHero) arreterGlobeHero();
    requestAnimationFrame(() => { arreterGlobeHero = Planete.demarrer(c, scene); });
    return sec;
  }
  const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase().trim();
  function icone(nom) {
    const k = Object.keys(Planete.ICONES).find(x => sansAccent(x) === sansAccent(nom));
    return k ? Planete.ICONES[k] : '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/></svg>';
  }
  // Une section ordinaire, ou avec sa mise en forme propre (cartes, étapes, plateformes, créateur, contact)
  function section(s, d) {
    const sec = el('section', null, 'section');
    sec.id = s.cle;
    const dd = el('div', null, 'dedans');
    const b = blocs(s.contenu);
    const titre = el('h2', s.titre);
    if (s.cle === 'pourquoi') {
      dd.appendChild(titre);
      dd.appendChild(introduction(b));
      const cartes = el('div', null, 'cartes');
      b.filter(x => x.titre).forEach((x, i) => {
        const c = el('div', null, 'carte');
        const ic = el('span', null, 'icone'); ic.innerHTML = Planete.POURQUOI[i % Planete.POURQUOI.length]; // dessin fixe
        c.append(ic, el('h3', x.titre), corps(x));
        cartes.appendChild(c);
      });
      dd.appendChild(cartes);
    } else if (s.cle === 'fonctionnement') {
      dd.appendChild(titre);
      dd.appendChild(introduction(b));
      const etapes = el('ol', null, 'cartes etapes');
      b.filter(x => x.titre).forEach((x, i) => {
        const c = el('li', null, 'carte');
        c.append(el('span', String(i + 1), 'etape-num'), el('h3', x.titre), corps(x));
        etapes.appendChild(c);
      });
      dd.appendChild(etapes);
      if (window.TutoVideo) dd.appendChild(TutoVideo.creer(el)); // le tuto en vidéo (js/tuto.js)
      if (d.fonctionnalites.length) {
        dd.appendChild(el('h3', 'Les fonctionnalités', 'titre-fonctions'));
        const g = el('div', null, 'groupes');
        for (const [cle, nom] of Object.entries(GROUPES)) {
          const f = d.fonctionnalites.filter(x => x.etat === cle);
          if (!f.length) continue;
          const bloc = el('div', null, 'groupe');
          bloc.appendChild(el('h3', nom));
          const ul = el('ul');
          for (const x of f) ul.appendChild(el('li', x.nom + (x.description ? ' — ' + x.description : '')));
          bloc.appendChild(ul);
          g.appendChild(bloc);
        }
        dd.appendChild(g);
      }
    } else if (s.cle === 'telechargement') {
      dd.appendChild(titre);
      dd.appendChild(introduction(b));
      const cartes = el('div', null, 'cartes');
      for (const x of b.filter(y => y.titre)) cartes.appendChild(plateforme(x, d.versions));
      dd.appendChild(cartes);
    } else if (s.cle === 'createur') {
      const box = el('div', null, 'createur');
      const initiales = s.titre.split(/\s+/).filter(Boolean).map(m => m[0]).join('').slice(0, 3).toUpperCase();
      box.appendChild(el('div', initiales, 'monogramme'));
      const t = el('div', null, 'texte');
      if (s.sous_titre) t.appendChild(el('span', s.sous_titre, 'sur'));
      t.appendChild(titre);
      t.appendChild(rendre(s.contenu));
      box.appendChild(t);
      dd.appendChild(box);
    } else if (s.cle === 'contact') {
      dd.appendChild(titre);
      dd.appendChild(rendre(s.contenu));
      if (!d.visiteur) dd.append(coordonnees(d.contact), formulaireContact()); // la base n'accepte les messages que des personnes autorisées
    } else {
      const deux = el('div', null, 'deux');
      const t = el('div', null, 'texte');
      if (s.sous_titre) t.appendChild(el('span', s.sous_titre, 'sur'));
      t.appendChild(titre);
      t.appendChild(rendre(s.contenu, s.cle === 'education'));
      deux.appendChild(t);
      if (s.image) deux.appendChild(photo(s));
      dd.appendChild(deux);
    }
    sec.appendChild(dd);
    return sec;
  }
  // Une plateforme du téléchargement : le bouton n'existe que pour une version validée dont le fichier est dans la base.
  // Sans fichier, Windows s'installe depuis Edge ou Chrome (bouton « 📲 Installer IGTMAPSIG » de l'app, version 3.20, essayé) ;
  // l'iPhone passe par Safari, mais reste « non essayé » tant qu'aucune version iPhone n'est validée.
  function plateforme(x, versions) {
    const c = el('div', null, 'carte');
    const t = sansAccent(x.titre);
    const cle = /android/.test(t) ? 'android' : /windows/.test(t) ? 'windows' : /iphone|ipad/.test(t) ? 'iphone' : /navigateur|web/.test(t) ? 'web' : '';
    const v = versions.find(y => y.plateforme === cle);
    const parNavigateur = !(v && v.fichier) && (cle === 'windows' || cle === 'iphone');
    const [etat, classe] = cle === 'web' || (v && (v.fichier || cle === 'iphone')) ? ['Disponible', 'oui']
      : cle === 'windows' ? ['Depuis Edge ou Chrome', 'oui'] : cle === 'iphone' ? ['Non essayé', 'neutre'] : ['Pas encore disponible', 'non'];
    c.appendChild(el('span', etat, 'etat ' + classe));
    c.appendChild(el('h3', x.titre));
    c.appendChild(corps(x));
    if (v && v.fichier) {
      const bt = el('button', '⬇ Télécharger la version ' + v.numero + (v.taille ? ' (' + taille(v.taille) + ')' : ''), 'telecharger');
      bt.type = 'button';
      bt.onclick = () => telecharger(v.fichier, bt);
      c.appendChild(bt);
      if (v.empreinte) c.appendChild(el('p', 'Empreinte SHA-256 : ' + v.empreinte, 'empreinte'));
    } else if (cle === 'web' || parNavigateur) {
      const a = el('a', cle === 'windows' ? 'Ouvrir l’application pour l’installer' : cle === 'iphone' ? 'Ouvrir l’application dans Safari' : 'Ouvrir l’application', 'telecharger');
      a.href = APP; a.rel = 'noopener';
      c.appendChild(a);
    }
    return c;
  }
  async function telecharger(fichier, bouton) {
    bouton.disabled = true;
    const {data, error} = await client.storage.from('site').createSignedUrl(fichier, 300, {download: true});
    bouton.disabled = false;
    if (error || !data) { bouton.textContent = 'Le fichier ne s’ouvre pas : réessaie plus tard.'; return; }
    location.assign(data.signedUrl);
  }
  function photo(s) {
    const f = el('figure', null, 'photo');
    const cadre = el('div', null, 'cadre');
    const img = el('img');
    img.alt = s.titre;
    img.loading = 'lazy';
    cadre.appendChild(img);
    f.appendChild(cadre);
    if (s.credit_image) f.appendChild(el('figcaption', s.credit_image));
    client.storage.from('site').createSignedUrl(s.image, 600).then(r => { if (r.data) img.src = r.data.signedUrl; else f.hidden = true; });
    return f;
  }
  function coordonnees(c) {
    const p = el('div', null, 'coordonnees');
    if (!c) return p;
    const a = el('a', '✉ ' + c.email); a.href = 'mailto:' + c.email;
    p.appendChild(a);
    if (c.telephone) { const t = el('a', '☎ ' + c.telephone); t.href = 'tel:' + c.telephone.replace(/[^+0-9]/g, ''); p.appendChild(t); }
    return p;
  }
  function formulaireContact() {
    const f = el('form', null, 'contact-form');
    f.noValidate = true;
    const champ = (texte, tag, type, max) => {
      const l = el('label', texte), c = el(tag);
      if (type) c.type = type;
      c.maxLength = max;
      l.appendChild(c);
      f.appendChild(l);
      return c;
    };
    const nom = champ('Nom', 'input', 'text', 120), email = champ('Adresse e-mail', 'input', 'email', 254), msg = champ('Message', 'textarea', null, 4000);
    nom.id = 'm-nom'; email.id = 'm-email'; msg.id = 'm-message';
    email.value = monEmail;
    const bt = el('button', 'Envoyer', 'principal');
    bt.type = 'submit';
    const etat = el('p', '', 'message');
    etat.id = 'm-etat';
    etat.setAttribute('role', 'status');
    f.append(bt, etat);
    f.onsubmit = async e => {
      e.preventDefault();
      const n = nom.value.trim(), m = email.value.trim(), t = msg.value.trim();
      if (!n || !t || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { etat.textContent = 'Écris ton nom, ton adresse e-mail et ton message.'; etat.className = 'message erreur'; return; }
      bt.disabled = true;
      const {error} = await client.from('site_messages').insert({nom: n, email: m, message: t});
      bt.disabled = false;
      if (error) {
        etat.textContent = /42501|row-level security/i.test((error.code || '') + ' ' + (error.message || ''))
          ? 'Tu as déjà envoyé 5 messages dans l’heure : réessaie plus tard.' : 'Le message n’est pas parti : ' + (error.message || 'réessaie plus tard.');
        etat.className = 'message erreur';
        return;
      }
      msg.value = '';
      etat.textContent = 'Merci : ton message est arrivé dans l’administration du site.';
      etat.className = 'message ok';
    };
    return f;
  }

  // ---------- Le texte d'une section : paragraphes, petits titres (« ### »), listes (« - »), toujours mis en texte ----------
  function blocs(texte) {
    const res = [];
    let cour = null;
    for (const brut of String(texte || '').replace(/\r\n?/g, '\n').split('\n')) {
      const l = brut.trim();
      if (/^###\s+/.test(l)) { cour = {titre: l.replace(/^###\s+/, ''), morceaux: []}; res.push(cour); continue; }
      if (!cour) { cour = {titre: null, morceaux: []}; res.push(cour); }
      cour.morceaux.push(!l ? {vide: true} : /^-\s+/.test(l) ? {li: l.replace(/^-\s+/, '')} : {p: l});
    }
    return res.filter(b => b.titre || b.morceaux.some(m => !m.vide));
  }
  // Les paragraphes d'un bloc (lignes qui se suivent) et les lignes de sa liste
  function paragraphes(b) {
    const res = [];
    let cour = null;
    for (const m of b.morceaux) {
      if (m.p) { if (cour) cour.push(m.p); else { cour = [m.p]; res.push(cour); } } else cour = null;
    }
    return res.map(x => x.join(' '));
  }
  const lignesListe = b => b.morceaux.filter(m => m.li).map(m => m.li);
  // Une adresse e-mail écrite dans un texte se touche ; le reste est toujours mis en texte
  function ajouterTexte(e, t) {
    let fin = 0;
    for (const m of t.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g)) {
      e.appendChild(document.createTextNode(insecables(t.slice(fin, m.index))));
      const a = el('a', m[0]); a.href = 'mailto:' + m[0];
      e.appendChild(a);
      fin = m.index + m[0].length;
    }
    e.appendChild(document.createTextNode(insecables(t.slice(fin))));
    return e;
  }
  // Les paragraphes et listes d'un bloc
  function corps(b, avertir) {
    const frag = document.createDocumentFragment();
    let para = null, liste = null;
    for (const m of b.morceaux) {
      if (m.vide) { para = null; liste = null; continue; }
      if (m.li) { if (!liste) { liste = el('ul'); frag.appendChild(liste); para = null; } liste.appendChild(ajouterTexte(el('li'), m.li)); continue; }
      liste = null;
      if (!para) { para = el('p'); frag.appendChild(para); } else para.appendChild(document.createElement('br'));
      ajouterTexte(para, m.p);
      if (avertir && /agrément/i.test(m.p)) para.className = 'avertissement';
    }
    return frag;
  }
  const introduction = b => { const x = b.find(y => !y.titre); return x ? corps(x) : document.createDocumentFragment(); };
  function rendre(texte, avertir) {
    const frag = document.createDocumentFragment();
    for (const b of blocs(texte)) {
      if (b.titre) frag.appendChild(el('h3', b.titre));
      frag.appendChild(corps(b, avertir));
    }
    return frag;
  }

  // ---------- Le menu sur téléphone ----------
  function fermerMenu() { $('nav').classList.remove('ouvert'); $('b-menu').setAttribute('aria-expanded', 'false'); }
  $('b-menu').onclick = () => { const o = $('nav').classList.toggle('ouvert'); $('b-menu').setAttribute('aria-expanded', o ? 'true' : 'false'); };

  // ---------- Les boutons ----------
  $('f-connexion').onsubmit = seConnecter;
  $('a-demander').onclick = demanderCode;
  $('f-code').onsubmit = validerCode;
  $('c-retour').onclick = () => { $('f-code').dataset.mode === 'totp' ? deconnexion('Connexion annulée.') : montrerAcces('connexion'); };
  $('r-deconnexion').onclick = () => deconnexion();
  $('b-deconnexion').onclick = () => deconnexion();
  $('b-apercu').onclick = basculerApercu;
  $('a-retour').onclick = () => ouvrir();
  $('o-encore').onclick = () => ouvrir();
  window.addEventListener('online', () => { if (!$('o-encore').hidden) ouvrir(); }); // le réseau revient : on réessaie tout seul

  // ---------- Au chargement : une session de cet onglet, sinon le site s'il est public, sinon la page d'accès ----------
  function ouverture(panne) { // panne : on ne sait pas si le site est public ou privé, donc on ne dit ni l'un ni l'autre
    $('site').hidden = true;
    $('acces').hidden = false;
    $('acces').classList.add('ouvre');
    $('o-texte').textContent = panne ? insecables('Le site ne répond pas : vérifiez la connexion.') : 'Ouverture…';
    $('o-longue').hidden = panne;
    $('o-encore').hidden = !panne;
  }
  async function ouvrir() {
    ouverture(false);
    const {data} = await client.auth.getSession().catch(() => ({data: null}));
    if (data && data.session) return apresConnexion();
    let lu;
    try { lu = await lireContenu(false); } catch (e) { return ouverture(true); }
    estPublic = lu.sections.length > 0; // site privé : la base ne donne rien à un visiteur
    if (!estPublic) return montrerAcces('connexion');
    contenu = lu; monAcces = null;
    quitterApercu();
    dessinerSite();
  }
  window.SiteOfficiel = {etat: () => ({connecte: !$('site').hidden && !!monAcces, visible: !$('site').hidden, public: estPublic, apercu, veille: !!veille, derniere})}; // pour les essais
  arreterGlobeFond = Planete.demarrer($('globe-fond')); // la planète tourne pendant l'ouverture
  ouvrir();
})();
