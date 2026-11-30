const {test} = require('node:test');
const assert = require('node:assert/strict');
const {parseMetaGameUrl, validateSnapshot, makeStore, PATH} = require('./vrCatalogStore');
const makeSnapshot=(main=40,indie=10,updatedAt=100,offset=0)=>({updatedAt,catalogs:[{key:'main',gameCount:main},{key:'indie',gameCount:indie}],games:[...Array.from({length:main},(_,i)=>({metaId:String(100000000+offset+i),title:`Game ${i}`,catalogs:['main'],maxPlayers:null})),...Array.from({length:indie},(_,i)=>({metaId:String(200000000+offset+i),title:`Indie ${i}`,catalogs:['indie']}))]});
function fakeDB(){let value=null;return {ref(path){assert.equal(path,PATH);return {once:async()=>({val:()=>value}),transaction:async fn=>{const next=fn(value);if(next!==undefined)value=JSON.parse(JSON.stringify(next));return {snapshot:{val:()=>value},committed:next!==undefined};}};}};}
test('supports slug and bare ID links from Meta, rejects sections and foreign domains',()=>{
 for(const url of ['/experiences/quest/2448060205267927/','/experiences/beat-saber/2448060205267927/','/experiences/quest/beat-saber/2448060205267927/?x=1','/experiences/2448060205267927/']) assert.equal(parseMetaGameUrl(url).metaId,'2448060205267927');
 for(const url of ['/experiences/section/746836817401205/','/experiences/view/777072216186618/','https://evil.test/experiences/game/2448060205267927/','/experiences/quest/']) assert.equal(parseMetaGameUrl(url),null);
});
test('rejects empty or partial catalog and duplicate IDs',()=>{
 assert.throws(()=>validateSnapshot(makeSnapshot(0,10)));assert.throws(()=>validateSnapshot(makeSnapshot(40,0)));assert.throws(()=>validateSnapshot(makeSnapshot(30,5),makeSnapshot(90,20)));
 const bad=makeSnapshot();bad.games.push(bad.games[0]);assert.throws(()=>validateSnapshot(bad));
});
test('shared title in two catalogs counted once globally and in both groups',()=>{
 const s=makeSnapshot();s.games[0].catalogs.push('indie');s.catalogs[1].gameCount++;assert.equal(validateSnapshot(s),s);
});
test('new store instance restores persistent catalog and later update replaces removed games',async()=>{
 const db=fakeDB(),store=makeStore(db);assert.equal(await store.read(),null);await store.save(makeSnapshot());
 assert.equal((await makeStore(db).read()).games.length,50);const newList=makeSnapshot(40,10,200,500);await store.save(newList);const saved=await makeStore(db).read();assert.equal(saved.updatedAt,200);assert.equal(saved.games[0].metaId,newList.games[0].metaId);assert.equal(saved.games.some(g=>g.metaId==='100000000'),false);
});
test('partial failure or older concurrent snapshot leaves last known good intact',async()=>{
 const db=fakeDB(),store=makeStore(db);await store.save(makeSnapshot(80,20,300));await assert.rejects(store.save(makeSnapshot(30,5,400)));await store.save(makeSnapshot(80,20,200));assert.equal((await store.read()).updatedAt,300);
});
