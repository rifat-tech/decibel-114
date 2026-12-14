// Admin → Money receipts: every receipt given to a customer, with search and quick actions.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuDownload, LuEye, LuFilePlus, LuFileText, LuPencil, LuTrash2 } from 'react-icons/lu';
import { Spinner, useTitle } from '../../components/ui';
import { adminDeleteOrder, adminListReceipts, errText } from '../../lib/db';
import { useAuth } from '../../context/AuthContext';

const day = (t) => (t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const amt = (n) => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Receipts() {
  useTitle('Money receipts');
  const nav = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.profile?.role === 'admin';
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  useEffect(() => { adminListReceipts().then(setList).catch((e) => { toast.error(errText(e)); setList([]); }); }, []);
  const shown = useMemo(() => (list || [])
    .filter((o) => !q || `${o.receiptNo} ${o.customer?.company} ${o.customer?.name} ${o.customer?.phone} ${o.receipt?.against} ${o.receipt?.ref}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (b.receiptDate || b.createdAt) - (a.receiptDate || a.createdAt)), [list, q]);

  async function remove(o) {
    if (!window.confirm(`Delete money receipt ${o.receiptNo}? This cannot be undone.`)) return;
    try { await adminDeleteOrder(o.id); setList((l) => l.filter((x) => x.id !== o.id)); toast.success('Receipt deleted'); } catch (e) { toast.error(errText(e)); }
  }
  if (!list) return <Spinner />;
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const thisMonth = list.filter((o) => (o.receiptDate || o.createdAt) >= month.getTime()).reduce((n, o) => n + (o.total || 0), 0);
  return (
    <div className="admin-page">
      <div className="page-head">
        <div><h1>Money receipts</h1><p className="muted">{list.length} receipts · BDT {amt(thisMonth)} received this month</p></div>
        <div className="row-gap">
          <Link className="btn btn-ghost" to="/admin/receipt/blank"><LuFileText /> Blank receipt</Link>
          <Link className="btn btn-primary" to="/admin/receipts/new"><LuFilePlus /> New receipt</Link>
        </div>
      </div>
      <div className="toolbar"><input placeholder="Search receipt no., customer, phone, invoice or cheque no." value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {shown.length === 0 ? (
        <div className="panel empty-panel"><p>No money receipts yet.</p><Link className="btn btn-primary" to="/admin/receipts/new"><LuFilePlus /> Make the first receipt</Link></div>
      ) : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Receipt no.</th><th>Date</th><th>Received from</th><th>Paid by</th><th>Against</th><th className="num">Amount (BDT)</th><th /></tr></thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/receipt/${o.id}`}><b>{o.receiptNo}</b></Link></td>
                <td>{day(o.receiptDate || o.createdAt)}</td>
                <td>{o.customer?.company || o.customer?.name}<br /><small className="muted">{o.customer?.company ? o.customer?.name : o.customer?.phone}</small></td>
                <td>{o.receipt?.method}{o.receipt?.ref ? <><br /><small className="muted">{o.receipt.ref}</small></> : null}</td>
                <td>{o.receipt?.against || '—'}</td>
                <td className="num">{amt(o.total)}</td>
                <td className="inv-actions">
                  <button className="icon-btn" title="View" aria-label="View" onClick={() => nav(`/admin/receipt/${o.id}`)}><LuEye /></button>
                  <button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => nav(`/admin/receipts/${o.id}/edit`)}><LuPencil /></button>
                  <button className="icon-btn" title="Download PDF" aria-label="Download PDF" onClick={() => nav(`/admin/receipt/${o.id}?pdf=1`)}><LuDownload /></button>
                  {isAdmin && <button className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => remove(o)}><LuTrash2 /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
