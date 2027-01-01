'use strict';
function memoire(cle, valeur) {
  try { if (valeur === undefined) return localStorage.getItem(cle); localStorage.setItem(cle, valeur); } catch (e) { }
  return null;
}
function creer(balise, texte) { var e = document.createElement(balise); if (texte !== undefined) e.textContent = texte; return e; }
