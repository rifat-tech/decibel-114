// Admin → Cost sheets: every costing the team has made, newest first.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuCalculator, LuCopy, LuPlus, LuTrash2 } from 'react-icons/lu';
import { Spinner, useTitle } from '../../components/ui';
import { adminDeleteOrder, adminListCostSheets, createOrder, errText } from '../../lib/db';
import { useAuth } from '../../context/AuthContext';
import { bdt } from '../../lib/costsheet';

const STATUS = { draft: 'Draft', quoted: 'Quoted', won: 'Won', lost: 'Lost' };

export default function CostSheets() {
  useTitle('Cost sheets');
  const nav = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.profile?.role === 'admin';
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  useEffect(() => { adminListCostSheets().then(setList).catch((e) => { toast.error(errText(e)); setList([]); }); }, []);
  const shown = useMemo(() => (list || []).filter((o) => !q || `${o.sheet?.title} ${o.sheet?.customer} ${(o.sheet?.lines || []).map((l) => `${l.model} ${l.brand} ${l.supplier}`).join(' ')}`.toLowerCase().includes(q.toLowerCase())), [list, q]);

  async function duplicate(o) {
    try {
      const sheet = { ...o.sheet, title: `${o.sheet?.title || 'Cost sheet'} (copy)`, status: 'draft', date: new Date().toISOString().slice(0, 10) };
      const { id } = await createOrder({ source: 'costsheet', sheet, customer: o.customer, items: [], total: o.total, summary: o.summary, createdBy: user?.profile?.name || user?.email || 'staff' }, null);
      nav(`/admin/costsheets/${id}`);
    } catch (e) { toast.error(errText(e)); }
  }
  async function remove(o) {
    if (!window.confirm(`Delete the cost sheet “${o.sheet?.title || o.sheet?.customer}”? This cannot be undone.`)) return;
    try { await adminDeleteOrder(o.id); setList((l) => l.filter((x) => x.id !== o.id)); toast.success('Deleted'); } catch (e) { toast.error(errText(e)); }
  }

  if (!list) return <Spinner />;
  return (
    <div className="admin-page">
      <div className="page-head">
        <div><h1>Cost sheets</h1><p className="muted">Costing for projects and quotations: LP price, landing factor, Mushak, margin and VAT, worked out the same way as the Excel sheet.</p></div>
        <Link className="btn btn-primary" to="/admin/costsheets/new"><LuPlus /> New cost sheet</Link>
      </div>
      <div className="toolbar"><input placeholder="Search title, customer, model, brand or supplier" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {shown.length === 0 ? (
        <div className="panel empty-panel"><LuCalculator size={28} /><p>No cost sheets yet.</p><Link className="btn btn-primary" to="/admin/costsheets/new"><LuPlus /> Make the first one</Link></div>
      ) : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Title</th><th>Customer</th><th>Date</th><th className="num">Lines</th><th className="num">Total cost</th><th className="num">Quoted (BDT)</th><th className="num">Profit</th><th>Status</th><th /></tr></thead>
          <tbody>
            {shown.map((o) => {
              const sm = o.summary || {}; const st = o.sheet?.status || 'draft';
              return (
                <tr key={o.id}>
                  <td><Link to={`/admin/costsheets/${o.id}`}><b>{o.sheet?.title || '—'}</b></Link></td>
                  <td>{o.sheet?.customer}</td>
                  <td>{o.sheet?.date}</td>
                  <td className="num">{(o.sheet?.lines || []).length}</td>
                  <td className="num">{bdt(sm.totalCost)}</td>
                  <td className="num"><b>{bdt(sm.quoted)}</b></td>
                  <td className={`num ${sm.profit < 0 ? 'neg' : ''}`}>{bdt(sm.profit)} <small className="muted">({((sm.profitPct || 0) * 100).toFixed(1)}%)</small></td>
                  <td><span className={`inv-status cs-${st}`}>{STATUS[st] || st}</span></td>
                  <td className="inv-actions">
                    <button className="icon-btn" title="Duplicate" aria-label="Duplicate" onClick={() => duplicate(o)}><LuCopy /></button>
                    {isAdmin && <button className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => remove(o)}><LuTrash2 /></button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
