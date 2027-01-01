/** L'arrière-plan du lecteur : une page enluminée, dessin original fait par le code (aucune image, aucun texte). */
/** L et H : taille en points ; la bande fait 23 points. */
function dessinerPage(toile, L, H) {
  L = Math.round(L * 2); H = Math.round(H * 2);
  var B = 46, M = 14, c = toile.getContext('2d'), graine = 7;
  var OR = '#C9973B', OR_CLAIR = '#F0D58C', OR_SOMBRE = '#8A5F1C', VERT = '#0E4636', BLEU = '#163E6B', ROUGE = '#9C3B2E', IVOIRE = '#FBF1D6';
  function hasard() { graine = graine * 16807 % 2147483647; return graine / 2147483647; }
  function disque(x, y, r, couleur) { c.fillStyle = couleur; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function cadre(d, e, couleur) { c.strokeStyle = couleur; c.lineWidth = e; c.strokeRect(d, d, L - 2 * d, H - 2 * d); }
  function petale(a, r, l, couleur) { c.save(); c.rotate(a); c.fillStyle = couleur; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l, -r * .55, 0, -r); c.quadraticCurveTo(-l, -r * .55, 0, 0); c.fill(); c.restore(); }
  function fleur(x, y, r, couleur) {
    c.save(); c.translate(x, y);
    for (var i = 0; i < 6; i++) petale(i * Math.PI / 3, r, r * .5, couleur);
    disque(0, 0, r * .27, OR_CLAIR);
    c.restore();
  }
  function etoile(r, couleur, trait, e) {
    c.beginPath();
    for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, d = i % 2 ? r * .765 : r; c.lineTo(Math.sin(a) * d, -Math.cos(a) * d); }
    c.closePath();
    c.fillStyle = couleur; c.fill();
    if (e) { c.strokeStyle = trait; c.lineWidth = e; c.stroke(); }
  }
  /** Une bande de rinceaux, de longueur l, centrée sur l'axe des x. */
  function bande(x, y, a, l) {
    var n = 2 * Math.round(l / 104), p = l / n, i, s, t;
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = VERT; c.fillRect(0, -B / 2, l, B);
    for (i = 0; i < n; i++) {
      c.save(); c.translate((i + .5) * p, 0);
      c.fillStyle = i % 2 ? BLEU : VERT; c.fillRect(-p / 2, -B / 2, p, B);
      for (s = -1; s < 2; s += 2) for (t = -1; t < 2; t += 2) {
        c.save(); c.translate(t * p / 2, s * 19); petale(-t * Math.PI / 2, 17, 7, OR); c.restore();
      }
      c.restore();
    }
    for (s = -1; s < 2; s += 2) for (t = 0; t < 2; t++) {
      c.beginPath();
      for (i = 0; i <= l; i += 2) c.lineTo(i, s * 19 * Math.abs(Math.sin(Math.PI * i / p)) + s * 1);
      c.strokeStyle = t ? OR_CLAIR : OR_SOMBRE; c.lineWidth = t ? 2 : 5; c.stroke();
    }
    for (i = 0; i < n; i++) { fleur((i + .5) * p, 0, 14, i % 2 ? IVOIRE : '#E9B7A0'); disque(i * p, 0, 4.5, OR_CLAIR); disque(i * p, 0, 2, ROUGE); }
    c.restore();
  }
  toile.width = L; toile.height = H;
  var g = c.createRadialGradient(L / 2, H / 2, 150, L / 2, H / 2, Math.sqrt(L * L + H * H) / 2);
  g.addColorStop(0, '#FAF2DC'); g.addColorStop(.65, '#F4E7C6'); g.addColorStop(1, '#DFC893');
  c.fillStyle = g; c.fillRect(0, 0, L, H);
  for (var i = 0; i < L * H / 800; i++) {      // fibres du papier
    var x = hasard() * L, y = hasard() * H, a = hasard() * 6.3, d = 3 + hasard() * 15;
    c.strokeStyle = hasard() > .5 ? 'rgba(130,90,35,.07)' : 'rgba(255,255,255,.22)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke();
  }
  var m = M + B / 2, f = M + B;
  bande(f, m, 0, L - 2 * f); bande(f, H - m, 0, L - 2 * f);
  bande(m, f, Math.PI / 2, H - 2 * f); bande(L - m, f, Math.PI / 2, H - 2 * f);
  [[m, m], [L - m, m], [m, H - m], [L - m, H - m]].forEach(function (k) {
    c.save(); c.translate(k[0], k[1]);
    c.fillStyle = ROUGE; c.fillRect(-B / 2, -B / 2, B, B);
    etoile(26, OR, OR_CLAIR, 2); etoile(18, BLEU, OR_CLAIR, 1.5); fleur(0, 0, 13, IVOIRE);
    c.strokeStyle = OR_CLAIR; c.lineWidth = 2; c.strokeRect(-B / 2, -B / 2, B, B);
    c.restore();
  });
  cadre(M - 3, 6, OR); cadre(M - 6, 1.5, OR_SOMBRE); cadre(M, 1.5, OR_SOMBRE);
  cadre(f + 2, 5, OR); cadre(f - 1, 1.5, OR_SOMBRE); cadre(f + 5, 1.5, OR_SOMBRE); cadre(f + 10, 1.5, OR);
}
