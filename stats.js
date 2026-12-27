/* Affiche les statistiques de DNA Studio. Aucun chiffre n'est écrit dans les pages.
   <b data-stat="youtube"></b>  <b data-stat="total" data-format="court"></b>  <div data-derniere-video></div>
   [data-stat-bloc] reste masqué tant qu'aucune donnée valide n'est disponible. */
(function () {
  var CLE = 'soufdna.stats', fin = '\u202f';
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)); } catch (e) { return null; } }
  function valide(d) { var a = d && d.abonnes; return !!(a && a.youtube > 0 && a.instagram > 0 && a.tiktok > 0 && d.audienceTotale > 0); }
  function entier(v) { return String(v).replace(/\B(?=(\d{3})+$)/g, fin); }
  function court(v) {
    if (v < 10000) return entier(v);
    var m = v >= 1e6, x = Math.floor(v / (m ? 1e5 : 1e2)) / 10; // arrondi vers le bas : jamais plus que la réalité
    return String(x).replace('.', ',') + '\u00a0' + (m ? 'M' : 'k');
  }
  function afficher(d) {
    var val = { youtube: d.abonnes.youtube, instagram: d.abonnes.instagram, tiktok: d.abonnes.tiktok, total: d.audienceTotale, vues: d.vuesYoutube };
    document.querySelectorAll('[data-stat]').forEach(function (e) {
      var v = val[e.dataset.stat]; if (v) e.textContent = (e.dataset.format === 'court' ? court : entier)(v);
    });
    document.querySelectorAll('[data-stat-bloc]').forEach(function (e) { e.hidden = false; });
    var v = d.derniereVideo;
    if (v) document.querySelectorAll('[data-derniere-video]').forEach(function (e) {
      var a = e.querySelector('a'); if (!a) return;
      a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
      var i = e.querySelector('img'), t = e.querySelector('[data-titre]'), j = e.querySelector('[data-date]');
      if (i) { i.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg'; i.alt = ''; }
      if (t) t.textContent = v.titre;
      if (j) j.textContent = new Date(v.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
      e.hidden = false;
    });
  }
  var garde = lire(); if (valide(garde)) afficher(garde);
  fetch('/api/stats').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    if (!valide(d)) return;
    try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {}
    afficher(d);
  }).catch(function () {});
})();
