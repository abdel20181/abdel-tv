'use strict';
/* Coran : une sourate au choix, puis les suivantes. Le texte suit la voix. */
var Coran = (function () {
  var $ = function (id) { return document.getElementById(id); }, audio = $('audio');
  var sourate = +memoire('sourate') || 1, essais = 0, relance = null, reprise = 0, ouvert = false, demande = 0;
  var temps = null, verset = null, adresse = '', glisse = false, verrou = null, cache = {};
  // Un son muet, joué au toucher : l'iPhone accepte ensuite la récitation, même si son adresse arrive un peu plus tard.
  var MUET = 'data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA';
  function recitateur() { return RECITATEURS.filter(function (r) { return r.id === memoire('recitateur'); })[0] || RECITATEURS[0]; }

  /* ---------- Liste ---------- */
  function chargerVersets() {
    if (window.VERSETS || $('versetsJs')) return;
    var s = document.createElement('script');
    s.id = 'versetsJs';
    s.src = 'versets.js';
    s.onload = function () { verset = undefined; suivreTexte(); };
    s.onerror = function () { s.remove(); };
    document.body.appendChild(s);
    if (document.fonts) document.fonts.load('40px Hafs', '\u0628').then(function () { if (verset !== null) ajuster(); });
  }
  function simple(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\u0621-\u064a]/g, ''); }
  function filtrer() {
    var q = simple($('recherche').value);
    [].forEach.call($('sourates').children, function (b, i) {
      b.hidden = !!q && (/^\d+$/.test(q) ? String(i + 1).indexOf(q) !== 0 : simple(SOURATES[i][0] + SOURATES[i][1] + ' ' + SOURATES[i][2]).indexOf(q) < 0);
    });
  }
  function marquer() {
    [].forEach.call($('recitateurs').children, function (b, i) { var a = RECITATEURS[i] === recitateur(); b.classList.toggle('actif', a); b.setAttribute('aria-pressed', a); });
    [].forEach.call($('sourates').children, function (b, i) { b.classList.toggle('actif', i + 1 === sourate); });
  }
  function preparerListe() {
    chargerVersets();
    if (!$('sourates').firstChild) {
      RECITATEURS.forEach(function (r) { var b = creer('button', r.nom); b.onclick = function () { memoire('recitateur', r.id); marquer(); }; $('recitateurs').appendChild(b); });
      SOURATES.forEach(function (s, i) {
        var b = creer('button'), d = creer('div'), ar = creer('em', s[0]);
        ar.lang = 'ar'; ar.dir = 'rtl';
        d.append(creer('b', s[1]), creer('small', s[2] + ' · ' + s[3] + ' versets'));
        b.append(creer('i', i + 1), d, ar);
        b.onclick = function () { aller({ vue: 'recite' }); reciter(i + 1); };
        $('sourates').appendChild(b);
      });
      $('recherche').oninput = filtrer;
    }
    marquer();
  }
  function viser() {
    var b = $('sourates').children[sourate - 1];
    if (sourate > 3 && b && !b.hidden) b.scrollIntoView({ block: 'center' });
  }

  /* ---------- Récitation ---------- */
  function json(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  /** L'enregistrement et le début de chaque verset, mesurés sur ce même fichier. Sans réponse : null, lecture sans texte. */
  function chercher(q, n) {
    var cle = q.id + n, url = MINUTAGES + q.code + '/surahs/' + n;
    if (cache[cle]) return cache[cle];
    return cache[cle] = Promise.race([
      Promise.all([json(url), json(url + '/ayah-timings')]).then(function (r) {
        var f = r[0].data.files.original.url, t = r[1].data.ayahs;
        return /^https:/.test(f) && t.length ? { audio: f, temps: t } : null;
      }),
      new Promise(function (ok, non) { setTimeout(non, 9000, new Error('trop long')); })
    ]).catch(function (e) { console.log('minutage ' + n + ' : ' + e.message); delete cache[cle]; return null; });
  }
  function reciter(n) {
    var s = SOURATES[n - 1], q = recitateur(), d = ++demande, pret = cache[q.id + n + 'ok'];
    sourate = n;
    ouvert = true;
    memoire('sourate', String(n));
    essais = reprise = 0;
    clearTimeout(relance);
    temps = null;
    montrerVerset(null);
    $('sAr').textContent = s[0];
    $('sNom').textContent = n + '. ' + s[1] + ' · ' + s[2];
    $('sQui').textContent = q.nom;
    $('sTemps').textContent = 'Chargement…';
    avancer(0);
    annoncer(s, q);
    dessiner();
    if (pret) { lancer(q, n, pret); return; }      // déjà connue : on enchaîne aussitôt, même écran verrouillé
    audio.src = MUET;
    jouer();
    chercher(q, n).then(function (r) { if (d === demande && ouvert) lancer(q, n, r); });
  }
  function lancer(q, n, r) {
    temps = r && r.temps;
    adresse = r ? r.audio : SECOURS + q.dossier + ('00' + n).slice(-3) + '.mp3';
    $('sQui').textContent = q.nom + ' · ' + (r ? 'MP3Quran.net · Traduction : Muhammad Hamidullah (tanzil.net) · Phonétique : corpus.quran.com' : 'QuranicAudio.com, Quran Foundation · sans le texte');
    lire();
  }
  function lire() {
    clearTimeout(relance);
    audio.src = adresse;
    jouer();
  }
  function jouer() { var p = audio.play(); if (p) p.catch(function () { boutons(); }); }
  function enVrai() { return ouvert && adresse && audio.src === adresse; }
  function preparerSuivante() {
    var q = recitateur(), n = sourate + 1;
    if (n <= 114) chercher(q, n).then(function (r) { if (r) cache[q.id + n + 'ok'] = r; });
  }
  function taire() {
    ouvert = false;
    demande++;
    clearTimeout(relance);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    adresse = '';
    if (verrou) { verrou.release(); verrou = null; }
    if (navigator.mediaSession) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; }
  }

  /* ---------- Texte ---------- */
  function montrerVerset(v) {
    var ok = window.VERSETS, t = !ok ? null : v === 0 ? VERSETS[0][0] : v > 0 ? VERSETS[sourate - 1][v - 1] : null;
    verset = v;
    $('recite').classList.toggle('texte', !!t);
    if (!t) return;
    $('verset').textContent = t;
    if (v) $('verset').append('\u00a0', creer('span', '\u06dd' + String(v).replace(/\d/g, function (c) { return String.fromCharCode(0x660 + +c); })));
    $('phonetique').textContent = v ? PHONETIQUE[sourate - 1][v - 1] : PHONETIQUE[0][0];
    $('francais').textContent = v ? TRADUCTION[sourate - 1][v - 1] : TRADUCTION[0][0];
    ajuster();
  }
  /** Le plus grand texte qui tient à l'écran ; un très long verset garde une taille lisible et se fait défiler. */
  function ajuster() {
    var place = $('cadreVerset').clientHeight, a = 46, petit;
    if (!place) return;
    do {
      a -= 2;
      petit = Math.max(15, Math.round(a * .46));
      $('verset').style.fontSize = a + 'px';
      $('phonetique').style.fontSize = $('francais').style.fontSize = petit + 'px';
    } while (a > 24 && $('pile').offsetHeight > place);
    $('cadreVerset').scrollTop = 0;
    $('cadreVerset').classList.toggle('long', $('pile').offsetHeight > place + 4);
  }
  function versetA(ms) {
    var v = null;
    for (var i = 0; i < temps.length && temps[i][1] <= ms; i++) if (temps[i][0] >= 0) v = temps[i][0];
    return v;
  }
  function suivreTexte() {
    if (!temps || !window.VERSETS || !enVrai()) return;
    var v = versetA(audio.currentTime * 1000);
    if (v !== verset) montrerVerset(v);
  }
  function sauter(sens) {
    var ms = audio.currentTime * 1000, i;
    if (!enVrai() || !audio.duration) return;
    if (!temps) { audio.currentTime = Math.max(0, Math.min(audio.duration - 1, audio.currentTime + 30 * sens)); return; }
    if (sens > 0) { for (i = 0; i < temps.length; i++) if (temps[i][1] > ms + 100) { audio.currentTime = temps[i][1] / 1000; return; } return; }
    for (i = temps.length - 1; i > 0; i--) if (temps[i][1] < ms - 2500) break;      // plus de 2,5 s dans un verset : on le reprend au début
    audio.currentTime = Math.max(0, i < 0 ? 0 : temps[i][1] / 1000);
  }

  /* ---------- Boutons, barre, écran verrouillé ---------- */
  function precedente() { if (sourate > 1) reciter(sourate - 1); }
  function suivante() { if (sourate < 114) reciter(sourate + 1); }
  function basculer() { if (!audio.paused) audio.pause(); else if (enVrai()) jouer(); else reciter(sourate); }
  [['a', 'Sourate', 'Sourate précédente', 'M5 5h3v14H5zM20 5v14L9 12z', precedente],
   ['b', 'Verset', 'Verset précédent', 'M12 5v14L2 12zM22 5v14L12 12z', function () { sauter(-1); }],
   ['c', 'Pause', '', '', basculer, 'principal'],
   ['d', 'Verset', 'Verset suivant', 'M2 5v14l10-7zM12 5v14l10-7z', function () { sauter(1); }, 'apres'],
   ['e', 'Sourate', 'Sourate suivante', 'M4 5v14l11-7zM16 5h3v14h-3z', suivante, 'apres'],
   ['f', 'Liste', 'Liste des sourates', 'M4 5h16v3H4zM4 10.5h16v3H4zM4 16h16v3H4z', function () { history.back(); }]
  ].forEach(function (b) {
    var d = creer('button');
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + b[3] + '"/></svg><span>' + b[1] + '</span>';
    d.style.gridArea = b[0];
    if (b[2]) d.setAttribute('aria-label', b[2]);
    d.className = b[5] || '';
    d.onclick = b[4];
    $('boutons').appendChild(d);
  });
  function boutons() {
    var b = $('boutons').children, pause = audio.paused;
    b[0].disabled = sourate === 1;
    b[4].disabled = sourate === 114;
    b[2].querySelector('span').textContent = pause ? 'Lecture' : 'Pause';
    b[2].querySelector('path').setAttribute('d', pause ? 'M6 4v16l14-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
    if (navigator.mediaSession && ouvert) navigator.mediaSession.playbackState = pause ? 'paused' : 'playing';
    garderAllume();
  }
  /** L'écran reste allumé pendant la lecture, si l'iPhone le permet. */
  function garderAllume() {
    if (!navigator.wakeLock) return;
    if (ouvert && !audio.paused && !document.hidden) {
      if (!verrou) { verrou = { release: function () { } }; navigator.wakeLock.request('screen').then(function (w) {
        if (!ouvert || audio.paused) { w.release(); verrou = null; return; }
        verrou = w; w.addEventListener('release', function () { if (verrou === w) verrou = null; });
      }, function () { verrou = null; }); }
    } else if (verrou) { verrou.release(); verrou = null; }
  }
  function annoncer(s, q) {
    var m = navigator.mediaSession;
    if (!m) return;
    m.metadata = new MediaMetadata({ title: sourate + '. ' + s[1], artist: q.nom, album: 'Coran · MP3Quran.net', artwork: [{ src: 'icone-512.png', sizes: '512x512', type: 'image/png' }] });
    [['play', function () { if (audio.paused) basculer(); }], ['pause', function () { audio.pause(); }], ['previoustrack', precedente], ['nexttrack', suivante],
     ['seekto', function (e) { audio.currentTime = e.seekTime; }]].forEach(function (a) { try { m.setActionHandler(a[0], a[1]); } catch (e) { } });
  }
  function avancer(p) { if (!glisse) $('barre').value = p * 1000; $('barre').style.setProperty('--p', $('barre').value / 10 + '%'); }
  $('barre').oninput = function () { glisse = true; avancer(); if (audio.duration) $('sTemps').textContent = duree(this.value / 1000 * audio.duration) + ' / ' + duree(audio.duration); };
  $('barre').onchange = function () { glisse = false; if (enVrai() && audio.duration) audio.currentTime = this.value / 1000 * audio.duration; };
  function duree(s) {
    var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + Math.floor(s % 60)).slice(-2);
  }
  audio.addEventListener('play', boutons);
  audio.addEventListener('pause', boutons);
  audio.addEventListener('timeupdate', function () {
    if (!enVrai() || !audio.duration) return;
    reprise = audio.currentTime || reprise;
    suivreTexte();
    if (!glisse) $('sTemps').textContent = duree(audio.currentTime) + ' / ' + duree(audio.duration);
    avancer(audio.currentTime / audio.duration);
  });
  audio.addEventListener('loadedmetadata', function () { if (enVrai() && reprise > 5) audio.currentTime = reprise; });
  audio.addEventListener('playing', function () { if (enVrai()) { essais = 0; preparerSuivante(); } });
  audio.addEventListener('waiting', function () { if (enVrai() && !audio.paused) $('sTemps').textContent = 'Chargement…'; });
  audio.addEventListener('ended', function () { if (enVrai() && sourate < 114) suivante(); });
  audio.addEventListener('error', function () {
    if (!enVrai()) return;
    if (++essais > 4) { $('sTemps').textContent = 'Ne répond pas'; adresse = ''; boutons(); return; }
    relance = setTimeout(lire, 2500);      // reprend où elle était
  });
  document.addEventListener('visibilitychange', function () { garderAllume(); if (!document.hidden) { suivreTexte(); } });

  var taille = '';
  function dessiner() {
    var f = $('feuille'), t = f.clientWidth + 'x' + f.clientHeight;
    if (!f.clientWidth || t === taille) return;
    taille = t;
    dessinerPage($('page'), f.clientWidth, f.clientHeight);
    if (verset !== null) ajuster();
  }
  addEventListener('resize', dessiner);

  return { preparerListe: preparerListe, viser: viser, taire: taire, ouvert: function () { return ouvert; } };
})();
