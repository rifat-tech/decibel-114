// Cost sheet maths, the same formulas as the team's Excel cost sheet (PRAN, Nov 2026):
//   LP total            = Qty × LP unit price
//   Unit LIM cost       = LP unit price × factor            (factor 1.0125 = landing + 1% OPEX)
//   Total LIM cost      = Unit LIM × Qty
//   Unit receivable     = Unit LIM ÷ (1 − margin)           (margin 10% → ÷ 0.9)
//   Total receivable    = Unit receivable × Qty
// Summary:
//   Total LIM cost      = Σ Total LIM
//   Mushak 6.3          = Σ LP total × Mushak rate          (3%)
//   Total cost          = Total LIM + Mushak
//   Total profit        = Σ Total receivable − Total cost   (profit % = profit ÷ total cost)
//   Net receivable      = Σ Total receivable
//   VAT & tax           = gross-up: Net ÷ (1 − rate) − Net   or   on top: Net × rate
//   Quoted price        = Net receivable + VAT & tax

export const DEFAULTS = { factor: 1.0125, margin: 10, mushak: 3, vatRate: 0, vatMode: 'grossup' };
export const n = (v) => { const x = Number(String(v ?? '').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? x : 0; };
export const blankLine = (factor = DEFAULTS.factor) => ({ category: '', description: '', brand: '', model: '', uom: 'Pcs', qty: '1', lp: '', factor: String(factor), supplier: '' });

export function calcLine(l, marginPct) {
  const qty = n(l.qty), lp = n(l.lp), factor = n(l.factor) || 1;
  const m = Math.min(Math.max(n(marginPct), 0), 95) / 100;
  const lpTotal = qty * lp;
  const unitLim = lp * factor;
  const totalLim = unitLim * qty;
  const unitRec = unitLim / (1 - m);
  const totalRec = unitRec * qty;
  return { qty, lp, factor, lpTotal, unitLim, totalLim, unitRec, totalRec };
}

export function calcSheet(s) {
  const lines = (s.lines || []).map((l) => ({ ...l, c: calcLine(l, s.margin) }));
  const sum = (k) => lines.reduce((a, l) => a + l.c[k], 0);
  const qty = sum('qty'), lpTotal = sum('lpTotal'), totalLim = sum('totalLim'), totalRec = sum('totalRec');
  const mushak = lpTotal * (n(s.mushak) / 100);
  const totalCost = totalLim + mushak;
  const profit = totalRec - totalCost;
  const profitPct = totalCost ? profit / totalCost : 0;
  const net = totalRec;
  const r = Math.min(Math.max(n(s.vatRate), 0), 95) / 100;
  const vat = s.vatMode === 'ontop' ? net * r : (r ? net / (1 - r) - net : 0);
  const quoted = net + vat;
  return { lines, qty, lpTotal, totalLim, totalRec, mushak, totalCost, profit, profitPct, net, vat, quoted };
}

export const bdt = (v, d = 2) => (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const COLS = ['SL', 'Category', 'Product Description', 'Brand', 'Model', 'UoM', 'Qty', 'LP Unit Price', 'LP Total Price', 'Factor with 1% OPEX', 'Unit LIM Cost (BDT)', 'Total LIM Cost (BDT)', 'Unit Receivable Amount (BDT)', 'Total Receivable Amount (BDT)', 'Customer Name', 'Supplier Name'];

// Excel file in the same layout as the original sheet, with live formulas.
export async function toExcel(s) {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Cost Sheet');
  ws.columns = [6, 26, 36, 12, 18, 8, 8, 14, 14, 12, 14, 16, 16, 18, 16, 20].map((w) => ({ width: w }));
  ws.addRow([`${s.title || 'Cost sheet'}${s.customer ? ` — ${s.customer}` : ''}`]).font = { bold: true, size: 13 };
  const head = ws.addRow(COLS);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A0A0A' } }; c.alignment = { wrapText: true, vertical: 'middle' }; });
  const m = 1 - n(s.margin) / 100;
  const first = 3;
  (s.lines || []).forEach((l, i) => {
    const r = first + i;
    ws.addRow([i + 1, l.category, l.description, l.brand, l.model, l.uom, n(l.qty), n(l.lp), { formula: `G${r}*H${r}` }, n(l.factor) || 1,
      { formula: `H${r}*J${r}` }, { formula: `K${r}*G${r}` }, { formula: `K${r}/${m}` }, { formula: `M${r}*G${r}` }, i === 0 ? s.customer : '', l.supplier]);
  });
  const last = first + Math.max((s.lines || []).length, 1) - 1;
  const tot = ws.addRow(['', '', 'Sub Total', '', '', '', { formula: `SUM(G${first}:G${last})` }, '', { formula: `SUM(I${first}:I${last})` }, '', '', { formula: `SUM(L${first}:L${last})` }, '', { formula: `SUM(N${first}:N${last})` }]);
  tot.font = { bold: true };
  const t = tot.number;
  ws.addRow([]); ws.addRow([]);
  const add = (label, rate, formula) => { const row = ws.addRow([]); row.getCell(12).value = label; if (rate !== null) row.getCell(15).value = rate; row.getCell(16).value = { formula }; row.getCell(16).numFmt = '#,##0.00'; return row.number; };
  ws.getRow(ws.addRow([]).number).getCell(12).value = 'Summary Data';
  const a = add('Total LIM Cost', null, `L${t}`);
  const b = add('Mushak 6.3', n(s.mushak) / 100, `I${t}*O${a + 1}`);
  const c = add('Total Cost', null, `SUM(P${a}:P${b})`);
  const d = add('Total Profit', null, `N${t}-P${c}`); ws.getCell(`O${d}`).value = { formula: `P${d}/P${c}` }; ws.getCell(`O${d}`).numFmt = '0.00%';
  const e = add('Net Receivable from Customer', null, `SUM(P${c}:P${d})`);
  const f = add(`VAT and Tax (${s.vatMode === 'ontop' ? 'on top' : 'gross-up'})`, n(s.vatRate) / 100, s.vatMode === 'ontop' ? `P${e}*O${e + 1}` : `(P${e}/(1-O${e + 1}))-P${e}`);
  const g = add('Quoted Price with VAT & Tax', null, `SUM(P${e}:P${f})`);
  ws.getRow(g).font = { bold: true };
  for (let r = first; r <= t; r++) ['H', 'I', 'K', 'L', 'M', 'N'].forEach((col) => { ws.getCell(`${col}${r}`).numFmt = '#,##0.00'; });
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// Reads a sheet in the team's layout (header row with "Product Description", "LP Unit Price" …).
export async function fromExcel(file) {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  const val = (c) => { const v = c?.value; if (v && typeof v === 'object') return v.result ?? v.text ?? (v.richText ? v.richText.map((x) => x.text).join('') : ''); return v ?? ''; };
  let head = null, cols = {};
  ws.eachRow((row, i) => {
    if (head) return;
    const names = row.values.map((v) => String(val({ value: v }) || '').trim().toLowerCase());
    if (names.some((x) => x.startsWith('product description')) && names.some((x) => x.startsWith('lp unit'))) {
      head = i;
      names.forEach((x, k) => {
        if (x === 'category') cols.category = k; else if (x.startsWith('product description')) cols.description = k; else if (x === 'brand') cols.brand = k;
        else if (x === 'model') cols.model = k; else if (x === 'uom') cols.uom = k; else if (x === 'qty') cols.qty = k; else if (x.startsWith('lp unit')) cols.lp = k;
        else if (x.startsWith('factor')) cols.factor = k; else if (x.startsWith('customer')) cols.customer = k; else if (x.startsWith('supplier')) cols.supplier = k;
      });
    }
  });
  if (!head) throw new Error('No header row with “Product Description” and “LP Unit Price” found.');
  const lines = []; let customer = '';
  for (let i = head + 1; i <= ws.rowCount; i++) {
    const row = ws.getRow(i);
    const g = (k) => (cols[k] ? String(val(row.getCell(cols[k])) ?? '').trim() : '');
    if (/sub ?total/i.test(row.values.map((v) => String(val({ value: v }) || '')).join(' '))) break;
    const l = { category: g('category'), description: g('description'), brand: g('brand'), model: g('model'), uom: g('uom') || 'Pcs', qty: g('qty'), lp: g('lp'), factor: g('factor') || String(DEFAULTS.factor), supplier: g('supplier') };
    if (!customer && g('customer')) customer = g('customer');
    if (l.category || l.description || l.model || n(l.lp)) lines.push(l);
  }
  return { lines, customer };
}
