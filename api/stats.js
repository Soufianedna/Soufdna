// soufdna.com/api/stats : relais public en lecture seule, mis en cache par Vercel.
const SOURCE = 'https://script.google.com/macros/s/AKfycbzM3ehHEKvwrQxt4T_iG5jCzrAOY95AXxWuCArMD-ktsR2dP3bIoLBUBVf4mJda_L6r/exec';
const n = v => (Number.isInteger(v) && v > 0 ? v : null);

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; return res.end('{}'); }
  try {
    const r = await fetch(SOURCE, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
    const d = await r.json();
    const a = d.abonnes || {};
    const abonnes = { youtube: n(a.youtube), instagram: n(a.instagram), tiktok: n(a.tiktok) };
    if (!d.disponible || Object.values(abonnes).includes(null)) throw new Error('données indisponibles');
    const v = d.derniereVideo;
    const video = v && /^[\w-]{11}$/.test(v.id) && typeof v.titre === 'string' ? { id: v.id, titre: v.titre.slice(0, 150), date: String(v.date).slice(0, 10) } : null;
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800, stale-while-revalidate=604800');
    res.statusCode = 200;
    res.end(JSON.stringify({ misAJour: d.misAJour || null, abonnes, audienceTotale: abonnes.youtube + abonnes.instagram + abonnes.tiktok, vuesYoutube: n(d.vuesYoutube), derniereVideo: video }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 503;
    res.end('{"erreur":"indisponible"}');
  }
};
