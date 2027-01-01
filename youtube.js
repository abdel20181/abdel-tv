'use strict';
/* Lecteur intégré officiel de YouTube. cible : { direct: idChaine } ou { liste: idListe }.
   evenements : listeVideos(ids), change(id), absent() quand il n'y a rien à jouer. */
var YouTube = (function () {
  var lecteur = null, surveillance = null, jeton = 0;
  var pret = new Promise(function (ok) { window.onYouTubeIframeAPIReady = ok; });
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(s);

  // Retard de l'image sur l'heure réelle, en secondes ; null si YouTube ne le donne pas.
  function retard() {
    var r = lecteur.playerInfo && lecteur.playerInfo.mediaReferenceTime, e = Date.now() / 1000 - r;
    return r > 0 && e > -600 && e < 604800 ? e : null;
  }
  // YouTube commence parfois un direct plusieurs heures en arrière (vu avec franceinfo) : on revient près de la fin.
  // Une pause ou un retour en arrière demandé ensuite est respecté : on ne corrige qu'au démarrage.
  function caler() {
    var sauts = 0, tours = 0;
    clearInterval(surveillance);
    surveillance = setInterval(function () {
      if (!lecteur || !lecteur.getPlayerState) return;
      if (++tours > 40) { clearInterval(surveillance); return; }
      if (lecteur.getPlayerState() !== 1) return;
      var r = retard();
      if (r === null) return;
      if (r < 90 || sauts >= 3) { clearInterval(surveillance); return; }
      if (tours % 4 === 0) { sauts++; lecteur.seekTo(lecteur.getCurrentTime() + r - 30, true); }
    }, 1000);
  }
  function fermer() {
    jeton++;
    clearInterval(surveillance);
    lecteur = null;
    document.getElementById('cadre').textContent = '';
  }
  function ouvrir(cible, ev) {
    fermer();
    var j = jeton, f = document.createElement('iframe'), vu = false;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.title = 'Lecteur YouTube';
    f.src = 'https://www.youtube.com/embed/' + (cible.direct ? 'live_stream?channel=' + cible.direct : 'videoseries?list=' + cible.liste)
      + '&autoplay=1&playsinline=1&rel=0&hl=fr&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    document.getElementById('cadre').appendChild(f);
    pret.then(function () {
      if (j !== jeton) return;
      var l = new YT.Player(f, { events: {
        onReady: function () {
          if (j !== jeton) return;
          lecteur = l;
          if (!cible.direct && ev.listeVideos) ev.listeVideos(l.getPlaylist() || []);
        },
        onStateChange: function (e) {
          if (j !== jeton) return;
          if (e.data === 1 && cible.direct && !vu) { vu = true; caler(); }
          if (e.data === 1 && ev.change) ev.change((l.getVideoData && l.getVideoData() || {}).video_id);
        },
        onError: function (e) { if (j === jeton && ev.absent) ev.absent(e.data, vu); }
      } });
    });
  }
  return { ouvrir: ouvrir, fermer: fermer, aller: function (i) { if (lecteur) lecteur.playVideoAt(i); } };
})();
