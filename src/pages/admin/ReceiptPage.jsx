// Admin → one money receipt on A4 (customer copy + office copy), with Edit, Print and Download PDF.
// /admin/receipt/blank prints an empty receipt to fill in by hand.
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuArrowLeft, LuCopy, LuDownload, LuPencil, LuPrinter } from 'react-icons/lu';
import MoneyReceipt from '../../components/MoneyReceipt';
import { Spinner } from '../../components/ui';
import { adminGetOrder, getSettings } from '../../lib/db';
import { downloadPdf } from '../../lib/pdf';
import { receiptFile, toR } from '../../lib/receipt';

export default function ReceiptPage() {
  const { id } = useParams();
  const blank = id === 'blank';
  const [sp] = useSearchParams();
  const [o, setO] = useState(blank ? null : undefined);
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { getSettings().then(setS); if (!blank) adminGetOrder(id).then((x) => setO(x?.source === 'receipt' ? x : null)).catch(() => setO(null)); }, [id, blank]);
  const name = blank ? 'Decibel-114_Money-receipt_blank' : o ? receiptFile(o) : '';
  useEffect(() => { if (name) document.title = name; }, [name]);

  const pdf = async () => {
    const el = document.querySelector('#print-area .ix');
    if (!el || busy) return;
    setBusy(true);
    try { await downloadPdf(el, name); } catch { toast.error('Could not make the PDF. Use Print → Save as PDF instead.'); } finally { setBusy(false); }
  };
  useEffect(() => { if ((o || blank) && s && sp.get('pdf')) { const t = setTimeout(pdf, 1200); return () => clearTimeout(t); } return undefined; }, [o, s]); // eslint-disable-line react-hooks/exhaustive-deps

  if (o === undefined || !s) return <Spinner />;
  if (!o && !blank) return <div className="inv-page"><p>Receipt not found. <Link to="/admin/receipts">Back to money receipts</Link></p></div>;
  return (
    <div className="inv-page">
      <div className="inv-bar no-print">
        <Link to="/admin/receipts" className="btn btn-ghost"><LuArrowLeft /> All money receipts</Link>
        <div className="row-gap">
          {!blank && <Link className="btn btn-ghost" to={`/admin/receipts/${id}/edit`}><LuPencil /> Edit</Link>}
          {!blank && <Link className="btn btn-ghost" to={`/admin/receipts/new`}><LuCopy /> New receipt</Link>}
          <button className="btn btn-ghost" onClick={() => setTimeout(() => window.print(), 50)}><LuPrinter /> Print</button>
          <button className="btn btn-primary" onClick={pdf} disabled={busy}><LuDownload /> {busy ? 'Making PDF…' : 'Download PDF'}</button>
        </div>
      </div>
      <p className="inv-hint no-print">“Download PDF” saves {name}.pdf to your Downloads folder.</p>
      <div id="print-area"><MoneyReceipt r={blank ? {} : toR(o)} settings={s} base={import.meta.env.BASE_URL.replace(/\/$/, '')} /></div>
    </div>
  );
}
