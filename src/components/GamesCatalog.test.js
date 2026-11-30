import {mergeVrCatalog} from './GamesCatalog';
jest.mock('../firebase',()=>({db:{}}));
jest.mock('firebase/database',()=>({ref:jest.fn(),onValue:jest.fn()}));
test('keeps purchased/free games and replaces subscription titles with current Meta list',()=>{
 const first=mergeVrCatalog([{metaId:'999999991',title:'Test subscription A',catalogs:['main']}]);
 const second=mergeVrCatalog([{metaId:'999999992',title:'Test subscription B',catalogs:['main']}]);
 expect(first.some(g=>g.title==='Test subscription A')).toBe(true);
 expect(second.some(g=>g.title==='Test subscription A')).toBe(false);
 expect(second.some(g=>g.title==='Test subscription B')).toBe(true);
 expect(second.filter(g=>g.ownership==='purchased').length).toBeGreaterThan(0);
 expect(second.filter(g=>g.ownership==='free').length).toBeGreaterThan(0);
});
