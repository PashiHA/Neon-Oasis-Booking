import {makeInventoryOperation, inventoryUpdates, sameInventoryOperation} from './inventoryOperations';
const drinks = {cola:{name:'Cola',price:18}, monster:{name:'Monster',price:32}};
const base = {id:'test-id', drinks, timestamp:1796040000000, dayKey:'2026-11-30'};
const inc = amount => ({'.sv':{increment:amount}});

test('two-product sale builds one atomic write with the exact stock, history and revenue changes', () => {
  const sale = makeInventoryOperation({...base,type:'sale',entries:[['cola',2],['monster',1]]});
  expect(sale.totalSum).toBe(68);
  const u = inventoryUpdates(sale,drinks,inc);
  expect(u['drinks/stock/cola']).toEqual(inc(-2));
  expect(u['drinks/stock/monster']).toEqual(inc(-1));
  expect(u['dailyStats/2026-11-30/revenueMDL']).toEqual(inc(68));
  expect(u['sales/2026-11-30/drinks/test-id_cola'].total).toBe(36);
  expect(u['sales/2026-11-30/drinks/test-id_monster'].total).toBe(32);
  expect(u['drinks/operations/test-id']).toEqual(sale);
  expect(u['inventoryOperationsV6/test-id']).toEqual(sale);
  expect(u['logs/2026-11-30/test-id_cola'].entry).toContain('36 MDL');
});

test('shipment changes only stock and operation/log records, not revenue or sales', () => {
  const shipment = makeInventoryOperation({...base,type:'shipment',entries:[['cola',5]]});
  const u = inventoryUpdates(shipment,drinks,inc);
  expect(shipment.totalSum).toBe(0);
  expect(u['drinks/stock/cola']).toEqual(inc(5));
  expect(Object.keys(u).some(key=>key.startsWith('sales/')||key.startsWith('dailyStats/'))).toBe(false);
});

test.each([0,-1,1.5,Infinity,NaN,100001])('rejects invalid quantity %s', quantity=>{
  expect(()=>makeInventoryOperation({...base,type:'sale',entries:[['cola',quantity]]})).toThrow();
});

test('rejects duplicate and unknown SKU',()=>{
  expect(()=>makeInventoryOperation({...base,type:'sale',entries:[['cola',1],['cola',2]]})).toThrow();
  expect(()=>makeInventoryOperation({...base,type:'sale',entries:[['missing',1]]})).toThrow();
});

test('receipt check detects same operation across reloads and rejects a different cart',()=>{
  const sale=makeInventoryOperation({...base,type:'sale',entries:[['cola',2],['monster',1]]});
  expect(sameInventoryOperation(JSON.parse(JSON.stringify(sale)),sale)).toBe(true);
  expect(sameInventoryOperation({...sale,items:{cola:1,monster:1}},sale)).toBe(false);
  expect(sameInventoryOperation({...sale,totalSum:0},sale)).toBe(false);
});
