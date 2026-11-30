// Persistent last-known-good Meta snapshot. Only the trusted server writes it.
const PATH = 'metaVrCatalogV7';
const MIN_COUNTS = {main: 30, indie: 5};
function parseMetaGameUrl(href = '') {
  try {
    const u = new URL(href, 'https://www.meta.com');
    if (u.protocol !== 'https:' || !['www.meta.com','meta.com'].includes(u.hostname)) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.shift() !== 'experiences') return null;
    if (parts[0] === 'quest') parts.shift();
    const id = parts.pop();
    if (!/^\d{8,}$/.test(id || '') || parts.length > 1 || ['section','view','collection','meta-horizon-plus'].includes(parts[0])) return null;
    return {metaId:id, slug:parts[0] || '', url:`https://www.meta.com/experiences/${parts.length ? parts[0]+'/' : 'quest/'}${id}/`};
  } catch { return null; }
}
function validateSnapshot(snapshot, previous) {
  if (!snapshot || !Array.isArray(snapshot.games) || !Array.isArray(snapshot.catalogs) || !Number.isFinite(snapshot.updatedAt) || snapshot.updatedAt <= 0) throw Error('Некорректный ответ Meta');
  const ids = new Set();
  for (const game of snapshot.games) {
    if (!game || !/^\d{8,}$/.test(String(game.metaId)) || !game.title?.trim() || !Array.isArray(game.catalogs) || !game.catalogs.length || game.catalogs.some(k=>!Object.hasOwn(MIN_COUNTS,k)) || ids.has(String(game.metaId))) throw Error('Некорректная карточка или дубликат Meta');
    ids.add(String(game.metaId));
  }
  for (const [key,min] of Object.entries(MIN_COUNTS)) {
    const count = snapshot.games.filter(g=>g.catalogs.includes(key)).length;
    const meta = snapshot.catalogs.find(c=>c.key===key);
    const old = previous?.catalogs?.find(c=>c.key===key)?.gameCount || 0;
    if (!meta || count !== meta.gameCount || count < min || count < Math.ceil(old * 0.65)) throw Error(`Каталог ${key} неполный (${count}); предыдущий список сохранён`);
  }
  return snapshot;
}
function firebaseValue(value) {
  if (Array.isArray(value)) return value.map(firebaseValue);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined && v!==null).map(([k,v])=>[k,firebaseValue(v)]));
  return value;
}
function makeStore(db) {
  const target = db.ref(PATH);
  return {
    async read() { const snap = (await target.once('value')).val(); return snap ? validateSnapshot(snap) : null; },
    async save(candidate) {
      validateSnapshot(candidate);
      let rejected;
      const result = await target.transaction(old=>{
        rejected = null;
        if (old?.updatedAt >= candidate.updatedAt) return undefined;
        try { validateSnapshot(candidate,old); } catch(e) { rejected=e; return undefined; }
        return firebaseValue(candidate);
      });
      if (rejected) throw rejected;
      return validateSnapshot(result.snapshot.val());
    }
  };
}
module.exports = {PATH, parseMetaGameUrl, validateSnapshot, makeStore};
