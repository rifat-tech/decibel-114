// Admin → Money receipts → New / Edit. Form on the left, the receipt (two copies on A4) updates live
// on the right. "?from=<invoice id>" fills the customer, the invoice no. and the bill total.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import MoneyReceipt, { METHODS } from '../../components/MoneyReceipt';
import { Preview } from './NewInvoice';
import { Field, Spinner, useTitle } from '../../components/ui';
import { adminGetOrder, adminListReceipts, createOrder, errText, getSettings, updateOrder } from '../../lib/db';
import { nextReceiptNo, toR } from '../../lib/receipt';
import { useAuth } from '../../context/AuthContext';

const num = (v) => Number(String(v ?? '').replace(/[^\d.]/g, '')) || 0;
const toDateInput = (t) => (t ? new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '');
const fromDateInput = (v) => { const [y, m, d] = String(v).split('-').map(Number); return y ? new Date(y, m - 1, d, 12).getTime() : 0; };

const EMPTY = { no: '', date: toDateInput(Date.now()), copies: 2, name: '', company: '', phone: '', address: '', amount: '', method: 'Cash', ref: '', bank: '', refDate: '', against: '', purpose: '', billTotal: '', paidBefore: '', receivedBy: '', receivedByTitle: '', note: '' };

export default function ReceiptEdit() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { user } = useAuth();
  useTitle(id ? 'Edit money receipt' : 'New money receipt');
  const [s, setS] = useState(null);
  const [all, setAll] = useState(null);
  const [orig, setOrig] = useState(null);
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [st, list] = await Promise.all([getSettings(), adminListReceipts()]);
        setS(st); setAll(list);
        if (id) {
          const o = await adminGetOrder(id);
          if (!o || o.source !== 'receipt') { toast.error('Receipt not found'); nav('/admin/receipts'); return; }
          const r = toR(o);
          setOrig(o);
          setF({ ...EMPTY, ...r, date: toDateInput(r.date), refDate: toDateInput(r.refDate), amount: String(r.amount || ''), billTotal: r.billTotal ? String(r.billTotal) : '', paidBefore: r.paidBefore ? String(r.paidBefore) : '' });
          return;
        }
        const base = { ...EMPTY, no: nextReceiptNo(list, new Date().getFullYear()) };
        const from = sp.get('from');
        if (from) {
          const inv = await adminGetOrder(from);
          if (inv) {
            const due = Math.max(0, (Number(inv.total) || 0) - (Number(inv.advance) || 0));
            Object.assign(base, {
              name: inv.customer?.name || '', company: inv.customer?.company || '', phone: inv.customer?.phone || '',
              address: [inv.address?.line, inv.address?.city].filter(Boolean).join(', '),
              against: inv.invoiceNo || inv.quoteNo || inv.orderNumber || '', billTotal: String(inv.total || ''),
              paidBefore: inv.advance ? String(inv.advance) : '', amount: String(due || ''), purpose: inv.subject || 'Payment against invoice',
            });
          }
        }
        setF(base);
      } catch (e) { toast.error(errText(e)); }
    })();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = useMemo(() => (f ? {
    ...f, date: fromDateInput(f.date), refDate: fromDateInput(f.refDate), amount: num(f.amount), billTotal: num(f.billTotal), paidBefore: num(f.paidBefore), copies: Number(f.copies),
  } : null), [f]);

  if (!s || !f) return <Spinner />;
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const cheque = f.method !== 'Cash';

  async function save() {
    if (!f.no.trim()) return toast.error('Add the receipt number.');
    if (!(f.name.trim() || f.company.trim())) return toast.error('Who paid? Add a name or company.');
    if (!(num(f.amount) > 0)) return toast.error('Add the amount received.');
    if (all.some((o) => o.receiptNo === f.no.trim() && o.id !== orig?.id)) return toast.error(`Receipt no. ${f.no.trim()} is already used.`);
    const { no, date, name, company, phone, address, amount, ...rest } = r;
    const doc = {
      source: 'receipt', receiptNo: no.trim(), receiptDate: date || Date.now(),
      customer: { name: name.trim(), company: company.trim(), phone: phone.trim() }, address: { line: address.trim() },
      items: [], total: amount, subtotal: amount,
      receipt: { ...rest, ref: rest.ref.trim(), bank: rest.bank.trim(), against: rest.against.trim(), purpose: rest.purpose.trim(), receivedBy: rest.receivedBy.trim(), receivedByTitle: rest.receivedByTitle.trim(), note: rest.note.trim() },
    };
    setBusy(true);
    try {
      let newId = orig?.id;
      if (orig) await updateOrder(orig, doc, user?.profile?.name || user?.email || 'staff');
      else newId = (await createOrder(doc, user)).id;
      toast.success(`Receipt ${doc.receiptNo} saved`);
      nav(`/admin/receipt/${newId}`);
    } catch (e) { toast.error(errText(e)); } finally { setBusy(false); }
  }

  return (
    <div className="ni-wrap">
        <div className="ni-form">
          <div className="page-head">
            <div><h1>{orig ? `Edit ${orig.receiptNo}` : 'New money receipt'}</h1><p className="muted">Two copies print on one A4: customer copy and office copy.</p></div>
            <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save receipt'}</button>
          </div>
          <section className="panel">
            <h2>Receipt</h2>
            <div className="ni-3">
              <Field label="Receipt no."><input value={f.no} onChange={set('no')} /></Field>
              <Field label="Date"><input type="date" value={f.date} onChange={set('date')} /></Field>
              <Field label="Copies"><select value={f.copies} onChange={set('copies')}><option value={2}>2 (customer + office)</option><option value={1}>1</option></select></Field>
            </div>
          </section>
          <section className="panel">
            <h2>Received from</h2>
            <div className="ni-3">
              <Field label="Company"><input value={f.company} onChange={set('company')} placeholder="e.g. Team Pharmaceuticals Ltd." /></Field>
              <Field label="Name"><input value={f.name} onChange={set('name')} /></Field>
              <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field>
            </div>
            <Field label="Address"><input value={f.address} onChange={set('address')} /></Field>
          </section>
          <section className="panel">
            <h2>Payment</h2>
            <div className="ni-3">
              <Field label="Amount received (BDT)"><input inputMode="decimal" value={f.amount} onChange={set('amount')} /></Field>
              <Field label="Paid by"><select value={f.method} onChange={set('method')}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
              {cheque && <Field label={f.method === 'Cheque' ? 'Cheque no.' : 'Txn ID / ref.'}><input value={f.ref} onChange={set('ref')} /></Field>}
            </div>
            {cheque && (
              <div className="ni-3">
                <Field label="Bank / branch"><input value={f.bank} onChange={set('bank')} /></Field>
                <Field label={f.method === 'Cheque' ? 'Cheque date' : 'Payment date'}><input type="date" value={f.refDate} onChange={set('refDate')} /></Field>
              </div>
            )}
            <div className="ni-3">
              <Field label="Against (invoice / quotation no.)"><input value={f.against} onChange={set('against')} /></Field>
              <Field label="Purpose"><input value={f.purpose} onChange={set('purpose')} placeholder="e.g. Advance payment for desktop PC" /></Field>
            </div>
            <div className="ni-3">
              <Field label="Total bill (optional)" hint="Shows the balance due"><input inputMode="decimal" value={f.billTotal} onChange={set('billTotal')} /></Field>
              <Field label="Paid before (optional)"><input inputMode="decimal" value={f.paidBefore} onChange={set('paidBefore')} /></Field>
            </div>
          </section>
          <section className="panel">
            <h2>Signature &amp; note</h2>
            <div className="ni-3">
              <Field label="Received by" hint="Optional — shown small under “Authorised signature”. Leave empty for no name."><input value={f.receivedBy} onChange={set('receivedBy')} /></Field>
              {f.receivedBy && <Field label="Their designation"><input value={f.receivedByTitle} onChange={set('receivedByTitle')} /></Field>}
            </div>
            <Field label="Note under the totals (optional)" hint="Empty = “Cheque and online payments are subject to realisation.”"><input value={f.note} onChange={set('note')} /></Field>
          </section>
          <div className="ni-save"><button className="btn btn-primary btn-lg" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save receipt'}</button></div>
        </div>
        <aside className="ni-side">
          <Preview><MoneyReceipt r={r} settings={s} base={import.meta.env.BASE_URL.replace(/\/$/, '')} /></Preview>
        </aside>
    </div>
  );
}
