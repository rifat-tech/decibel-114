// Compare page, GSMArena style: up to 3 products side by side, each slot has its own search,
// specs line up in groups (Display, Platform, Memory …), differences can be highlighted or
// shown alone, and the link (/compare?p=slug,slug) can be shared.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuX, LuSearch, LuShare2, LuShoppingCart, LuArrowLeftRight, LuCheck } from 'react-icons/lu';
import { ProductVisual } from '../components/DeviceArt';
import { useTitle } from '../components/ui';
import { useStore } from '../context/StoreContext';
import { useShopper, COMPARE_MAX } from '../context/ShopperContext';
import { useCart } from '../context/CartContext';
import { money, priceText } from '../config';
import { compareTable } from '../lib/specs';

const flat = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

// Search box inside an empty (or "change") slot.
function Picker({ products, exclude, near, onPick, autoFocus, onClose }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(!!autoFocus);
  const box = useRef(null);
  useEffect(() => {
    const out = (e) => { if (box.current && !box.current.contains(e.target)) { setOpen(false); onClose?.(); } };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, [onClose]);
  const list = useMemo(() => {
    const pool = products.filter((p) => !exclude.includes(p.id));
    const words = flat(q).split(' ').filter(Boolean);
    if (words.length) {
      return pool.filter((p) => { const h = flat(`${p.name} ${p.brand} ${p.subcategory}`); return words.every((w) => h.includes(w)); })
        .sort((a, b) => (b.price > 0) - (a.price > 0) || a.name.length - b.name.length).slice(0, 8);
    }
    if (!near) return [];
    // Nothing typed yet: suggest same-category products closest in price to the first product.
    return pool.filter((p) => p.categoryId === near.categoryId && (!near.subcategory || p.subcategory === near.subcategory || p.price))
      .sort((a, b) => Math.abs((a.price || 9e9) - near.price) - Math.abs((b.price || 9e9) - near.price)).slice(0, 6);
  }, [products, exclude, q, near]);
  return (
    <div className="cmpx-pick" ref={box}>
      <label className="cmpx-search">
        <LuSearch aria-hidden="true" />
        <input autoFocus={autoFocus} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search a product" aria-label="Search a product to compare" />
      </label>
      {open && list.length > 0 && (
        <ul className="cmpx-sugg" role="listbox">
          {!q && <li className="cmpx-sugg-h">Similar products</li>}
          {list.map((p) => (
            <li key={p.id}><button type="button" onClick={() => { onPick(p); setQ(''); setOpen(false); }}>
              <span className="cmpx-sugg-img"><ProductVisual product={p} sizes="64px" /></span>
              <span><b>{p.name}</b><small>{priceText(p)}</small></span>
            </button></li>
          ))}
        </ul>
      )}
      {open && q && !list.length && <p className="cmpx-none">No product matches “{q}”.</p>}
    </div>
  );
}

export default function Compare() {
  const { products, catById, full } = useStore();
  const sh = useShopper();
  const cart = useCart();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [hl, setHl] = useState(true);
  const [only, setOnly] = useState(false);
  const [changing, setChanging] = useState(-1);
  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);

  // A shared link (?p=slug,slug) fills the compare list once the products are loaded.
  // Products stream in (a short list first, the full ~6k list after), so wait until every slug is
  // found or the full list is in before taking over the compare list and the address bar.
  const shared = sp.get('p');
  const [synced, setSynced] = useState(!shared);
  useEffect(() => {
    if (synced || !products.length) return;
    const slugs = shared.split(',').filter(Boolean);
    const ids = slugs.map((x) => bySlug.get(x)?.id).filter(Boolean);
    if (ids.length < slugs.length && !full) return;
    if (ids.length) sh.setCompare(ids.slice(0, COMPARE_MAX));
    setSynced(true);
  }, [synced, shared, products.length, full]); // eslint-disable-line react-hooks/exhaustive-deps

  const items = sh.compare.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, COMPARE_MAX);
  // Keep the address bar in step so the page can always be shared as it is.
  useEffect(() => {
    if (!synced || !products.length) return;
    const want = items.map((p) => p.slug).join(',');
    if ((sp.get('p') || '') !== want) nav(want ? `/compare?p=${want}` : '/compare', { replace: true });
  }, [synced, items.map((p) => p.id).join(), products.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useTitle(items.length > 1 ? `${items.map((p) => p.name).join(' vs ')} – Compare` : 'Compare products');

  const put = (slot, p) => {
    const ids = items.map((x) => x.id);
    if (slot < ids.length) ids[slot] = p.id; else ids.push(p.id);
    sh.setCompare(ids.slice(0, COMPARE_MAX)); setChanging(-1);
  };
  const share = async () => {
    const url = `${window.location.origin}/compare?p=${items.map((p) => p.slug).join(',')}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Compare on Decibel-114', text: items.map((p) => p.name).join(' vs '), url });
      else { await navigator.clipboard.writeText(url); toast.success('Link copied'); }
    } catch { /* closed */ }
  };

  const { groups, highlights } = useMemo(() => compareTable(items), [items]);
  const slots = Math.max(items.length < COMPARE_MAX ? items.length + 1 : items.length, 2);
  const priced = items.filter((p) => p.price > 0).map((p) => p.price);
  const lowest = priced.length > 1 ? Math.min(...priced) : null;
  const differs = (vals) => items.length > 1 && new Set(vals.slice(0, items.length).map(flat)).size > 1;

  const overview = [
    { label: 'Price', values: items.map((p) => p.price), render: (p) => (
      <span className="cmpx-price">{priceText(p)}{p.originalPrice > p.price && p.price > 0 && <s>{money(p.originalPrice)}</s>}{lowest && p.price === lowest && <em><LuCheck /> Lowest price</em>}</span>
    ) },
    { label: 'Brand', values: items.map((p) => p.brand) },
    { label: 'Category', values: items.map((p) => [catById[p.categoryId]?.name, p.subcategory].filter(Boolean).join(' · ')) },
    { label: 'Availability', values: items.map((p) => (p.stock > 0 ? 'In stock' : p.price ? 'Out of stock' : 'Price on request')) },
    { label: 'Warranty', values: items.map((p) => p.warranty || '') },
  ];

  const Row = ({ label, values, render }) => {
    const d = differs(values);
    if (only && !d && items.length > 1) return null;
    return (
      <div className={`cmpx-row${hl && d ? ' diff' : ''}`}>
        <div className="cmpx-lab">{label}</div>
        {Array.from({ length: slots }, (_, i) => (
          <div key={i} className={`cmpx-val${items[i] ? '' : ' blank'}`}>{items[i] ? (render ? render(items[i]) : (values[i] || <span className="cmpx-na">—</span>)) : ''}</div>
        ))}
      </div>
    );
  };
  const Section = ({ title, rows }) => {
    const shown = rows.filter((r) => !(only && items.length > 1 && !differs(r.values)));
    if (!shown.length) return null;
    return (
      <section className="cmpx-sec">
        <h2 className="cmpx-sec-h">{title}</h2>
        {shown.map((r) => <Row key={r.label} {...r} />)}
      </section>
    );
  };

  return (
    <div className="container cmpx" style={{ '--n': slots }}>
      <div className="cmpx-top">
        <div>
          <h1><LuArrowLeftRight aria-hidden="true" /> Compare products</h1>
          <p className="muted">Pick up to {COMPARE_MAX} products. Specs line up side by side; differences are highlighted.</p>
        </div>
        {items.length > 0 && (
          <div className="cmpx-tools">
            <label className="cmpx-toggle"><input type="checkbox" checked={hl} onChange={(e) => setHl(e.target.checked)} /> Highlight differences</label>
            <label className="cmpx-toggle"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Differences only</label>
            {items.length > 1 && <button className="btn btn-ghost btn-sm" onClick={share}><LuShare2 /> Share</button>}
            <button className="btn btn-ghost btn-sm" onClick={sh.clearCompare}>Clear all</button>
          </div>
        )}
      </div>

      <div className="cmpx-head">
        <div className="cmpx-lab cmpx-head-lab">{items.length > 1 ? <b>{items.length} products</b> : <span className="muted">Add products to start</span>}</div>
        {Array.from({ length: slots }, (_, i) => {
          const p = items[i];
          if (!p || changing === i) {
            return (
              <div key={i} className="cmpx-slot empty">
                <span className="cmpx-slot-n">{p ? 'Change product' : `Product ${i + 1}`}</span>
                <Picker products={products} exclude={items.map((x) => x.id)} near={items[0]} onPick={(np) => put(i, np)} autoFocus={changing === i} onClose={changing === i ? () => setChanging(-1) : undefined} />
              </div>
            );
          }
          return (
            <div key={p.id} className="cmpx-slot">
              <button className="icon-btn cmpx-x" onClick={() => sh.toggleCompare(p.id)} aria-label={`Remove ${p.name}`}><LuX /></button>
              <Link to={`/product/${p.slug}`} className="cmpx-img"><ProductVisual product={p} category={catById[p.categoryId]} /></Link>
              <Link to={`/product/${p.slug}`} className="cmpx-name">{p.name}</Link>
              <strong className="cmpx-hprice">{priceText(p)}</strong>
              <div className="cmpx-actions">
                <button className="btn btn-cart btn-sm" disabled={!p.price || p.stock <= 0} onClick={() => cart.add(p)}><LuShoppingCart /> Add</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setChanging(i)}>Change</button>
              </div>
            </div>
          );
        })}
      </div>

      {items.length > 0 && (
        <div className="cmpx-body">
          <Section title="Overview" rows={overview} />
          {groups.map((g) => <Section key={g.group} title={g.group} rows={g.rows} />)}
          {highlights.some((h) => h.length) && !only && (
            <section className="cmpx-sec">
              <h2 className="cmpx-sec-h">Highlights</h2>
              <div className="cmpx-row">
                <div className="cmpx-lab">Key points</div>
                {Array.from({ length: slots }, (_, i) => (
                  <div key={i} className={`cmpx-val${items[i] ? '' : ' blank'}`}>{items[i] && (highlights[i].length ? <ul className="cmpx-ul">{highlights[i].slice(0, 8).map((t, k) => <li key={k}>{t}</li>)}</ul> : <span className="cmpx-na">—</span>)}</div>
                ))}
              </div>
            </section>
          )}
          {only && items.length > 1 && groups.every((g) => g.rows.every((r) => !differs(r.values))) && overview.every((r) => !differs(r.values)) && <p className="muted cmpx-same">These products have the same listed specs.</p>}
        </div>
      )}

      {items.length === 0 && (
        <div className="cmpx-empty">
          <p>Search a product above, or tick <b>Compare</b> on any product in the <Link to="/shop">shop</Link>.</p>
        </div>
      )}
    </div>
  );
}
