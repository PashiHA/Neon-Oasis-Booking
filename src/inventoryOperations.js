// Keep legacy Firebase paths intact; a new receipt path makes retries idempotent.
export const PENDING_INVENTORY_KEY = 'neon-oasis:inventory:v6:pending';

export function makeInventoryOperation({id, type, entries, drinks, timestamp, dayKey}) {
  if (!['sale', 'shipment'].includes(type) || !entries.length) throw new Error('Нет позиций для операции.');
  const items = {};
  let totalSum = 0;
  for (const [sku, quantity] of entries) {
    const drink = drinks[sku];
    if (!drink || !Number.isSafeInteger(quantity) || quantity <= 0 || quantity > 100000 || Object.prototype.hasOwnProperty.call(items, sku)) {
      throw new Error('Проверьте количество напитков: только целые положительные числа.');
    }
    items[sku] = quantity;
    if (type === 'sale') totalSum += drink.price * quantity;
  }
  return {id, type, timestamp, dayKey, totalSum, items};
}

export function inventoryUpdates(operation, drinks, increment) {
  const {id, type, timestamp, dayKey, totalSum, items} = operation;
  const updates = {
    [`inventoryOperationsV6/${id}`]: operation,
    [`drinks/operations/${id}`]: operation,
  };
  for (const [sku, quantity] of Object.entries(items)) {
    const drink = drinks[sku];
    updates[`drinks/stock/${sku}`] = increment(type === 'sale' ? -quantity : quantity);
    if (type === 'sale') {
      updates[`sales/${dayKey}/drinks/${id}_${sku}`] = {
        operationId: id, timestamp, sku, name: drink.name, quantity, qty: quantity,
        price: drink.price, total: drink.price * quantity,
      };
    }
    updates[`logs/${dayKey}/${id}_${sku}`] = {
      timestamp,
      entry: type === 'sale'
        ? `Продажа: ${drink.name} × ${quantity} = ${drink.price * quantity} MDL`
        : `Поступление напитков: ${drink.name} × ${quantity}`,
    };
  }
  if (type === 'sale') {
    updates[`dailyStats/${dayKey}/revenueMDL`] = increment(totalSum);
    updates[`dailyStats/${dayKey}/revenueOperations/${id}`] = {timestamp, totalSum};
  }
  return updates;
}

export function sameInventoryOperation(a, b) {
  if (!a || !b) return false;
  return ['id','type','timestamp','dayKey','totalSum'].every(key => a[key] === b[key]) &&
    Object.keys(a.items || {}).length === Object.keys(b.items || {}).length &&
    Object.entries(b.items || {}).every(([key, value]) => a.items?.[key] === value);
}
