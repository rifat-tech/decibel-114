// Money receipt on A4: two identical copies (Customer copy above, Office copy below) with a
// cut line between them. Each copy carries the Decibel-114 header, receipt no. and date, who paid,
// the amount in figures and words, how it was paid, what it was against, and both signatures.
// With no data (r = {}) it prints as a blank receipt to fill in by hand.
import Seal from './Seal';
import { takaInWords } from '../lib/words';

export const METHODS = ['Cash', 'Cheque', 'Bank transfer', 'bKash', 'Nagad', 'Card'];
const day = (t) => (t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const amt = (n) => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);

function Line({ label, children, wide }) {
  return (
    <div className={`mr-line${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      <b>{children || ' '}</b>
    </div>
  );
}

function Copy({ r, s, base, copy }) {
  const store = s.storeName || 'Decibel-114';
  const site = (s.website || 'decibel-114.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const phone = s.padPhone || s.phone;
  const blank = !r.amount;
  const from = [r.company, r.name].filter(Boolean).join(r.company && r.name ? ' — ' : '');
  const bill = Number(r.billTotal) || 0;
  const paidBefore = Number(r.paidBefore) || 0;
  const due = Math.max(0, bill - paidBefore - (Number(r.amount) || 0));
  const signName = s.quoteSignName || s.signatoryName || '';
  const signTitle = s.quoteSignTitle || s.signatoryTitle || '';
  return (
    <section className="mr-copy">
      <div className="ix-bar"><span /></div>
      <header className="mr-head">
        <div className="mr-brand">
          <img src={`${base}/brand/logo-dark.png`} alt={store} />
          <p>{lines(s.padAddress).join(', ')}</p>
          <p>{[phone, s.padEmail, site].filter(Boolean).join('  ·  ')}</p>
        </div>
        <div className="mr-title">
          <h1>MONEY RECEIPT</h1>
          <em>{copy}</em>
        </div>
      </header>

      <div className="mr-meta">
        <div><span>Receipt no.</span><b>{r.no || ' '}</b></div>
        <div><span>Date</span><b>{r.date ? day(r.date) : ' '}</b></div>
        <div className="mr-amt"><span>Amount (BDT)</span><b>{blank ? ' ' : amt(r.amount)}</b></div>
      </div>

      <div className="mr-body">
        <Line label="Received with thanks from" wide>{from}</Line>
        <Line label="Address / phone" wide>{[r.address, r.phone].filter(Boolean).join('  ·  ')}</Line>
        <Line label="The sum of taka (in words)" wide>{blank ? '' : takaInWords(r.amount)}</Line>
        <div className="mr-pay">
          <span>Paid by</span>
          {METHODS.map((m) => <i key={m} className={r.method === m ? 'on' : ''}><u />{m}</i>)}
        </div>
        <div className="mr-row3">
          <Line label={r.method === 'Cheque' ? 'Cheque no.' : r.method === 'Bank transfer' ? 'Txn / ref. no.' : r.method === 'bKash' || r.method === 'Nagad' ? 'Txn ID' : 'Cheque / txn no.'}>{r.ref}</Line>
          <Line label="Bank / branch">{r.bank}</Line>
          <Line label="Dated">{r.refDate ? day(r.refDate) : ''}</Line>
        </div>
        <div className="mr-row2">
          <Line label="Against (invoice / quotation)">{r.against}</Line>
          <Line label="Purpose">{r.purpose}</Line>
        </div>
      </div>

      <div className="mr-foot">
        <div className="mr-sum">
          {bill > 0 ? (
            <dl>
              <div><dt>Total bill</dt><dd>{amt(bill)}</dd></div>
              {paidBefore > 0 && <div><dt>Paid before</dt><dd>{amt(paidBefore)}</dd></div>}
              <div><dt>Received now</dt><dd>{amt(r.amount)}</dd></div>
              <div className="mr-due"><dt>{due > 0 ? 'Balance due' : 'Paid in full'}</dt><dd>{due > 0 ? amt(due) : '✓'}</dd></div>
            </dl>
          ) : (
            <dl className="mr-sum-blank">
              <div><dt>Total bill</dt><dd /></div>
              <div><dt>Received now</dt><dd /></div>
              <div className="mr-due"><dt>Balance due</dt><dd /></div>
            </dl>
          )}
          <p>{r.note || 'Cheque and online payments are subject to realisation.'}</p>
        </div>
        <div className="mr-sign">
          <div className="mr-sign-art" />
          <div className="mr-sign-line"><b>Customer’s signature</b></div>
        </div>
        <div className="mr-sign">
          <div className="mr-sign-art">
            {s.quoteSignature && !blank && <img className="ix-signature" src={s.quoteSignature} alt="Signature" />}
            {s.invoiceSeal !== false && (s.invoiceSealImage ? <img className="ix-seal" src={s.invoiceSealImage} alt="Company seal" /> : <Seal name={store} place={s.sealPlace || 'Dhaka • Bangladesh'} base={base} />)}
          </div>
          <div className="mr-sign-line"><b>{r.receivedBy || signName || 'Authorised signature'}</b>{(r.receivedBy ? r.receivedByTitle : signTitle) && <span>{r.receivedBy ? r.receivedByTitle : signTitle}</span>}<span>For {store}</span></div>
        </div>
      </div>
    </section>
  );
}

export default function MoneyReceipt({ r = {}, settings: s, base = '' }) {
  const two = r.copies !== 1;
  return (
    <article className="ix mr" aria-label={`Money receipt ${r.no || ''}`}>
      <Copy r={r} s={s} base={base} copy={two ? 'Customer copy' : 'Original'} />
      {two && <div className="mr-cut" aria-hidden="true"><span>✂</span></div>}
      {two && <Copy r={r} s={s} base={base} copy="Office copy" />}
    </article>
  );
}
