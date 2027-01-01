'use strict';
/* Navigation : chaque écran est une étape de l'historique, pour que le geste « retour » de l'iPhone marche. */
function $(id) { return document.getElementById(id); }
var video = $('video'), courante = null, essai = 0, minuterie = null, cacheDepuis = 0;

function montrer(vue) {
  ['liste', 'chaine', 'coran', 'recite'].forEach(function (v) { $(v).hidden = v !== vue; });
  document.querySelector('meta[name=theme-color]').content = vue === 'recite' ? '#0E4636' : '#0B0F14';
}
function afficher(e) {
  if (e.vue !== 'chaine') fermerChaine();
  if (e.vue !== 'recite' && Coran.ouvert()) Coran.taire();
  if (e.vue === 'coran') Coran.preparerListe();
  montrer(e.vue);
  if (e.vue === 'coran') Coran.viser(); else scrollTo(0, e.haut || 0);
}
function aller(e, remplace) {
  if (!remplace) history.replaceState(Object.assign({}, history.state, { haut: scrollY }), '');
  history[remplace ? 'replaceState' : 'pushState'](e, '');
  afficher(e);
}
addEventListener('popstate', function (ev) {
  var e = ev.state || { vue: 'liste' };
  if (e.vue === 'recite') { history.back(); return; }      // « suivant » après un retour : rien à reprendre ici
  afficher(e);
  if (e.vue === 'chaine') ouvrir(CHAINES.filter(function (c) { return c.id === e.id; })[0]);
});
[].forEach.call(document.querySelectorAll('.retour'), function (b) { b.onclick = function () { history.back(); }; });

/* ---------- Tuiles ---------- */
function tuile(c) {
  var t = creer(c.web ? 'a' : 'button'), i = creer('img');
  t.className = 'tuile';
  i.src = 'logos/' + c.id + '.png';
  i.alt = '';
  t.append(i, creer('b', c.nom), creer('span', c.note));
  if (c.web) { t.href = c.web; t.target = '_blank'; t.rel = 'noopener'; return t; }
  t.onclick = function () {
    if (c.sourates) { aller({ vue: 'coran' }, courante); return; }
    aller({ vue: 'chaine', id: c.id }, courante);
    ouvrir(c);
  };
  return t;
}

/* ---------- Une chaîne ---------- */
function message(t) { $('message').textContent = t || ''; $('message').classList.toggle('oui', !!t); }
function fermerChaine() {
  courante = null;
  clearTimeout(minuterie);
  YouTube.fermer();
  video.hidden = true;
  if (video.getAttribute('src')) { video.pause(); video.removeAttribute('src'); video.load(); }
  message('');
}
function ouvrir(c) {
  fermerChaine();
  courante = c;
  $('nomChaine').textContent = c.nom;
  $('info').textContent = c.note;
  $('videos').textContent = '';
  $('autres').replaceChildren.apply($('autres'), CHAINES.filter(function (x) { return x !== c; }).map(tuile));
  var yt = c.direct || c.emissions;
  $('lienYouTube').hidden = !yt;
  if (yt) $('lienYouTube').href = 'https://www.youtube.com/channel/' + yt + (c.direct ? '/live' : '/videos');
  if (c.flux) { essai = 0; video.hidden = false; jouer(); }
  else if (c.direct) YouTube.ouvrir({ direct: c.direct }, { absent: function (code, vu) {
    if (vu) return;
    $('info').textContent = 'Pas de direct trouvé : voici les dernières vidéos.';
    $('lienYouTube').href = 'https://www.youtube.com/channel/' + yt + '/videos';
    emissions(c, yt);
  } });
  else emissions(c, yt);
}
/** Les dernières vidéos sans les petits clips : YouTube en tient la liste « UULF… ». */
function emissions(c, id) {
  YouTube.ouvrir({ liste: 'UULF' + id.slice(2) }, {
    listeVideos: function (ids) {
      $('videos').textContent = '';
      ids.slice(0, 15).forEach(function (v, i) {
        var b = creer('button'), im = creer('img'), t = creer('span', 'Vidéo ' + (i + 1));
        im.src = 'https://i.ytimg.com/vi/' + v + '/mqdefault.jpg';
        im.alt = '';
        im.loading = 'lazy';
        b.append(im, t);
        b.dataset.v = v;
        b.onclick = function () { YouTube.aller(i); scrollTo({ top: 0, behavior: 'smooth' }); };
        $('videos').appendChild(b);
        fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v))
          .then(function (r) { return r.json(); }).then(function (r) { if (r.title) t.textContent = r.title; }).catch(function () { });
      });
    },
    change: function (v) { [].forEach.call($('videos').children, function (b) { b.classList.toggle('actif', b.dataset.v === v); }); }
  });
}

/* ---------- Direct lu dans l'appli ---------- */
/** Essaie les adresses à tour de rôle ; sinon, « maintenance » et nouvel essai. */
function jouer() {
  var c = courante;
  clearTimeout(minuterie);
  if (essai < c.flux.length) { mettre(c.flux[essai]); return; }
  essai = 0;
  message(navigator.onLine === false ? 'Pas de connexion Internet\n\nNouvel essai automatique' : 'Chaîne en maintenance\n\nLe direct reprendra tout seul');
  minuterie = setTimeout(jouer, 20000);
}
function mettre(u) { video.src = u; var p = video.play(); if (p) p.catch(function () { }); }
video.addEventListener('error', function () {
  if (!courante || !video.getAttribute('src')) return;
  console.log('échec ' + video.src);
  essai++;
  minuterie = setTimeout(jouer, 800);
});
video.addEventListener('playing', function () { essai = 0; message(''); });
// Au retour dans l'appli après une absence, le direct est repris à l'heure actuelle.
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { cacheDepuis = Date.now(); return; }
  if (courante && courante.flux && Date.now() - cacheDepuis > 30000 && !document.pictureInPictureElement) { essai = 0; jouer(); }
});

/* ---------- Départ ---------- */
CHAINES.forEach(function (c) { $('grille').appendChild(tuile(c)); });
history.replaceState({ vue: 'liste' }, '');
var iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('installer').hidden = !iphone || navigator.standalone || matchMedia('(display-mode: standalone)').matches || memoire('installer') === 'non';
$('fermerInstaller').onclick = function () { memoire('installer', 'non'); $('installer').hidden = true; };
