// Admin → Cost sheets → one sheet. Same columns and formulas as the team's Excel cost sheet,
// usable on a phone (each line becomes a card) or a laptop (a table). Saved online, so the
// whole team sees the same numbers from any device.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuArrowLeft, LuCopy, LuDownload, LuFileSignature, LuPlus, LuSave, LuTrash2, LuUpload } from 'react-icons/lu';
import { Spinner, useTitle } from '../../components/ui';
import { adminGetOrder, createOrder, errText, updateOrder } from '../../lib/db';
import { useAuth } from '../../context/AuthContext';
import { DEFAULTS, blankLine, bdt, calcSheet, fromExcel, n, toExcel } from '../../lib/costsheet';

const UOM = ['Pcs', 'Set', 'Lot', 'Box', 'Roll', 'Metre', 'Feet', 'Job', 'Month', 'Year'];
const empty = () => ({ title: '', customer: '', date: new Date().toISOString().slice(0, 10), status: 'draft', margin: String(DEFAULTS.margin), mushak: String(DEFAULTS.mushak), vatRate: String(DEFAULTS.vatRate), vatMode: DEFAULTS.vatMode, note: '', lines: [blankLine()] });

export default function CostSheet() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  useTitle(isNew ? 'New cost sheet' : 'Cost sheet');
  const nav = useNavigate();
  const { user } = useAuth();
  const by = user?.profile?.name || user?.email || 'staff';
  const [s, setS] = useState(isNew ? empty() : null);
  const [orig, setOrig] = useState(null);
  const [busy, setBusy] = useState('');
  const [dirty, setDirty] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isNew) return;
    adminGetOrder(id).then((o) => {
      if (!o || o.source !== 'costsheet') { toast.error('Cost sheet not found'); nav('/admin/costsheets'); return; }
      setOrig(o);
      setS({ ...empty(), ...o.sheet, lines: (o.sheet?.lines || []).length ? o.sheet.lines : [blankLine()] });
    }).catch((e) => toast.error(errText(e)));
  }, [id, isNew, nav]);
  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const r = useMemo(() => (s ? calcSheet(s) : null), [s]);
  if (!s) return <Spinner />;

  const up = (patch) => { setS((x) => ({ ...x, ...patch })); setDirty(true); };
  const setLine = (i, patch) => up({ lines: s.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  const addLine = () => up({ lines: [...s.lines, blankLine(s.lines.at(-1)?.factor || DEFAULTS.factor)] });
  const dupLine = (i) => up({ lines: [...s.lines.slice(0, i + 1), { ...s.lines[i] }, ...s.lines.slice(i + 1)] });
  const delLine = (i) => up({ lines: s.lines.length > 1 ? s.lines.filter((_, j) => j !== i) : [blankLine()] });

  const payload = () => ({
    source: 'costsheet',
    sheet: { ...s, lines: s.lines.filter((l) => l.category || l.description || l.model || n(l.lp)) },
    customer: { name: s.customer.trim() || s.title.trim() || 'Cost sheet', phone: '' },
    items: [], total: Math.round(r.quoted * 100) / 100,
    summary: { net: r.net, totalCost: r.totalCost, profit: r.profit, profitPct: r.profitPct, quoted: r.quoted },
  });
  async function save() {
    if (!s.title.trim() && !s.customer.trim()) return toast.error('Give the sheet a title or customer name.');
    setBusy('save');
    try {
      if (orig) { await updateOrder(orig, payload(), by); setOrig({ ...orig, ...payload() }); toast.success('Saved'); }
      else { const { id: newId } = await createOrder({ ...payload(), createdBy: by }, null); toast.success('Cost sheet saved'); setDirty(false); nav(`/admin/costsheets/${newId}`, { replace: true }); return; }
      setDirty(false);
    } catch (e) { toast.error(errText(e)); } finally { setBusy(''); }
  }
  async function excel() {
    setBusy('xlsx');
    try {
      const blob = await toExcel(s);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `${(s.title || s.customer || 'Cost-sheet').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')}_cost-sheet.xlsx`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    } catch (e) { toast.error(errText(e)); } finally { setBusy(''); }
  }
  async function importFile(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setBusy('import');
    try {
      const { lines, customer } = await fromExcel(f);
      if (!lines.length) throw new Error('No product lines found in that file.');
      const keep = s.lines.filter((l) => l.category || l.description || l.model || n(l.lp));
      up({ lines: [...keep, ...lines], customer: s.customer || customer, title: s.title || f.name.replace(/\.xlsx?$/i, '') });
      toast.success(`${lines.length} lines added from ${f.name}`);
    } catch (err) { toast.error(err.message || 'Could not read that file'); } finally { setBusy(''); }
  }
  // Quotation from this sheet: unit receivable prices; VAT carried as a rate (gross-up turned into the same amount).
  function toQuotation() {
    const r2 = n(s.vatRate) / 100;
    const vatRate = r2 ? Math.round((s.vatMode === 'ontop' ? r2 : r2 / (1 - r2)) * 10000) / 100 : 0;
    const draft = {
      customer: { company: s.customer || '', name: '', designation: '', phone: '', email: '' },
      subject: s.title ? `Quotation for ${s.title}` : '',
      items: r.lines.filter((l) => l.c.qty > 0 && l.c.unitRec > 0 && (l.description || l.category)).map((l) => ({
        name: l.description || l.category, note: [l.brand && `Brand: ${l.brand}`, l.model && `Model: ${l.model}`].filter(Boolean).join('\n'),
        unit: l.uom || 'Pcs', quantity: l.c.qty, price: Math.round(l.c.unitRec * 100) / 100,
      })),
      vatRate, toggles: { vat: vatRate > 0 },
    };
    sessionStorage.setItem('d114-quote-draft', JSON.stringify(draft));
    nav('/admin/quotations/new?draft=1');
  }

  const K = (label, val, strong) => <div className={`cs-k${strong ? ' strong' : ''}`}><span>{label}</span><b>{val}</b></div>;

  return (
    <div className="admin-page cs">
      <div className="page-head">
        <div>
          <Link to="/admin/costsheets" className="link-back"><LuArrowLeft /> All cost sheets</Link>
          <h1>{isNew ? 'New cost sheet' : s.title || s.customer || 'Cost sheet'}</h1>
          <p className="muted">Fill in quantity and LP price; every other column works itself out, like the Excel sheet.</p>
        </div>
        <div className="row-gap cs-actions">
          <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={importFile} />
          <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()} disabled={!!busy}><LuUpload /> {busy === 'import' ? 'Reading…' : 'Import Excel'}</button>
          <button className="btn btn-ghost btn-sm" onClick={excel} disabled={!!busy}><LuDownload /> {busy === 'xlsx' ? 'Making…' : 'Excel'}</button>
          <button className="btn btn-ghost btn-sm" onClick={toQuotation}><LuFileSignature /> Make quotation</button>
          <button className="btn btn-primary" onClick={save} disabled={!!busy}><LuSave /> {busy === 'save' ? 'Saving…' : dirty || isNew ? 'Save' : 'Saved'}</button>
        </div>
      </div>

      <section className="panel cs-head">
        <label className="field"><span className="field-label">Title / project</span><input value={s.title} onChange={(e) => up({ title: e.target.value })} placeholder="PRAN network upgrade" /></label>
        <label className="field"><span className="field-label">Customer</span><input value={s.customer} onChange={(e) => up({ customer: e.target.value })} placeholder="PRAN" /></label>
        <label className="field"><span className="field-label">Date</span><input type="date" value={s.date} onChange={(e) => up({ date: e.target.value })} /></label>
        <label className="field"><span className="field-label">Status</span><select value={s.status} onChange={(e) => up({ status: e.target.value })}><option value="draft">Draft</option><option value="quoted">Quoted</option><option value="won">Won</option><option value="lost">Lost</option></select></label>
        <label className="field"><span className="field-label">Margin %</span><input inputMode="decimal" value={s.margin} onChange={(e) => up({ margin: e.target.value })} /><small className="hint">10% = cost ÷ 0.9</small></label>
        <label className="field"><span className="field-label">Mushak 6.3 %</span><input inputMode="decimal" value={s.mushak} onChange={(e) => up({ mushak: e.target.value })} /></label>
        <label className="field"><span className="field-label">VAT &amp; tax %</span><input inputMode="decimal" value={s.vatRate} onChange={(e) => up({ vatRate: e.target.value })} /></label>
        <label className="field"><span className="field-label">VAT method</span><select value={s.vatMode} onChange={(e) => up({ vatMode: e.target.value })}><option value="grossup">Gross-up (Net ÷ (1 − rate))</option><option value="ontop">On top (Net × rate)</option></select></label>
      </section>

      <section className="panel cs-lines">
        <div className="cs-row cs-th" aria-hidden="true">
          <span>SL</span><span>Category / description</span><span>Brand · model</span><span>UoM</span><span>Qty</span><span>LP unit</span><span>Factor</span><span className="r">LP total</span><span className="r">Unit LIM</span><span className="r">Total LIM</span><span className="r">Unit receivable</span><span className="r">Total receivable</span><span>Supplier</span><span />
        </div>
        {r.lines.map((l, i) => (
          <div key={i} className="cs-row">
            <span className="cs-sl">{i + 1}</span>
            <span className="cs-desc">
              <input aria-label={`Line ${i + 1} category`} value={l.category} onChange={(e) => setLine(i, { category: e.target.value })} placeholder="Category (e.g. 24 Port PoE L2 switch)" />
              <input aria-label={`Line ${i + 1} description`} value={l.description} onChange={(e) => setLine(i, { description: e.target.value })} placeholder="Product description" />
            </span>
            <span className="cs-bm">
              <input aria-label={`Line ${i + 1} brand`} value={l.brand} onChange={(e) => setLine(i, { brand: e.target.value })} placeholder="Brand" />
              <input aria-label={`Line ${i + 1} model`} value={l.model} onChange={(e) => setLine(i, { model: e.target.value })} placeholder="Model" />
            </span>
            <label className="cs-cell"><i>UoM</i><select value={l.uom} onChange={(e) => setLine(i, { uom: e.target.value })}>{[...new Set([l.uom, ...UOM])].filter(Boolean).map((u) => <option key={u}>{u}</option>)}</select></label>
            <label className="cs-cell"><i>Qty</i><input inputMode="decimal" value={l.qty} onChange={(e) => setLine(i, { qty: e.target.value })} /></label>
            <label className="cs-cell"><i>LP unit</i><input inputMode="decimal" value={l.lp} onChange={(e) => setLine(i, { lp: e.target.value })} placeholder="0" /></label>
            <label className="cs-cell"><i>Factor</i><input inputMode="decimal" value={l.factor} onChange={(e) => setLine(i, { factor: e.target.value })} /></label>
            <span className="cs-out r"><i>LP total</i>{bdt(l.c.lpTotal)}</span>
            <span className="cs-out r"><i>Unit LIM</i>{bdt(l.c.unitLim)}</span>
            <span className="cs-out r"><i>Total LIM</i>{bdt(l.c.totalLim)}</span>
            <span className="cs-out r cs-rec"><i>Unit receivable</i>{bdt(l.c.unitRec)}</span>
            <span className="cs-out r cs-rec"><i>Total receivable</i><b>{bdt(l.c.totalRec)}</b></span>
            <label className="cs-cell cs-sup"><i>Supplier</i><input value={l.supplier} onChange={(e) => setLine(i, { supplier: e.target.value })} placeholder="Supplier" /></label>
            <span className="cs-tools">
              <button type="button" className="icon-btn" onClick={() => dupLine(i)} aria-label={`Copy line ${i + 1}`} title="Copy line"><LuCopy /></button>
              <button type="button" className="icon-btn danger" onClick={() => delLine(i)} aria-label={`Delete line ${i + 1}`} title="Delete line"><LuTrash2 /></button>
            </span>
          </div>
        ))}
        <div className="cs-row cs-total">
          <span /><span><b>Sub total</b></span><span /><span /><span className="cs-out"><i>Qty</i>{bdt(r.qty, 0)}</span><span /><span />
          <span className="cs-out r"><i>LP total</i><b>{bdt(r.lpTotal)}</b></span><span />
          <span className="cs-out r"><i>Total LIM</i><b>{bdt(r.totalLim)}</b></span><span />
          <span className="cs-out r"><i>Total receivable</i><b>{bdt(r.totalRec)}</b></span><span /><span />
        </div>
        <button type="button" className="btn btn-ghost" onClick={addLine}><LuPlus /> Add line</button>
      </section>

      <section className="panel cs-sum">
        <h2>Summary</h2>
        {K('Total LIM cost', bdt(r.totalLim))}
        {K(`Mushak 6.3 (${n(s.mushak)}% of LP total)`, bdt(r.mushak))}
        {K('Total cost', bdt(r.totalCost), true)}
        <div className={`cs-k strong ${r.profit < 0 ? 'neg' : 'pos'}`}><span>Total profit <em>{(r.profitPct * 100).toFixed(2)}%</em></span><b>{bdt(r.profit)}</b></div>
        {K('Net receivable from customer', bdt(r.net), true)}
        {K(`VAT & tax (${n(s.vatRate)}%, ${s.vatMode === 'ontop' ? 'on top' : 'gross-up'})`, bdt(r.vat))}
        <div className="cs-k cs-final"><span>Quoted price with VAT &amp; tax</span><b>BDT {bdt(r.quoted)}</b></div>
        <label className="field"><span className="field-label">Note</span><textarea rows={2} value={s.note} onChange={(e) => up({ note: e.target.value })} placeholder="Supplier quote refs, delivery time, anything the team should know" /></label>
      </section>
      <div className="cs-sticky"><span>Quoted <b>BDT {bdt(r.quoted)}</b> · Profit <b className={r.profit < 0 ? 'neg' : ''}>{(r.profitPct * 100).toFixed(1)}%</b></span><button className="btn btn-primary btn-sm" onClick={save} disabled={!!busy}>{busy === 'save' ? 'Saving…' : 'Save'}</button></div>
    </div>
  );
}
