// Money receipts are stored in the orders collection (source: 'receipt'), like quotations and cost sheets.
// toR() flattens a stored receipt into what <MoneyReceipt r={...}> draws.
export const toR = (o) => ({
  ...(o.receipt || {}),
  no: o.receiptNo || '', date: o.receiptDate || o.createdAt,
  name: o.customer?.name || '', company: o.customer?.company || '', phone: o.customer?.phone || '',
  address: o.address?.line || '', amount: Number(o.total) || 0,
});
export const receiptFile = (o) => `${o.receiptNo || 'Money-receipt'}_${(o.customer?.company || o.customer?.name || 'Customer').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')}`;
export const nextReceiptNo = (list, year) => {
  const prefix = `D114-MR-${year}-`;
  const max = list.map((o) => o.receiptNo || '').filter((n) => n.startsWith(prefix)).map((n) => Number(n.slice(prefix.length)) || 0).reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}${String(max + 1).padStart(4, '0')}`;
};
