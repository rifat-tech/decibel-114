import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { compareTable, specRows } from '../lib/specs';
import { AnimatePresence, motion } from 'framer-motion';
import { LuArrowRight, LuHeart, LuMinus, LuPlus, LuShieldCheck, LuTruck, LuFileText, LuRotateCcw, LuStore, LuArrowLeftRight } from 'react-icons/lu';
import { FaWhatsapp } from 'react-icons/fa6';
import { PhotoPending } from '../components/DeviceArt';
import ProductCard from '../components/ProductCard';
import ZoomImage from '../components/ZoomImage';
import { thumb } from '../lib/img';
import { Empty, Spinner, StockTag } from '../components/ui';
import { abs, productLd, useSeo } from '../lib/seo';
import { getProductBySlug } from '../lib/db';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useShopper } from '../context/ShopperContext';
import { discountPct, money, priceText, quoteLink, waLink } from '../config';
import { trackProduct } from '../lib/analytics';
import { solutionsFor } from '../segments';

export default function Product() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { products, catById, settings: st, content } = useStore();
  const cart = useCart();
  const sh = useShopper();
  const [p, setP] = useState(undefined);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [opt, setOpt] = useState(null);

  useEffect(() => { setP(undefined); setImg(0); setQty(1); setOpt(null); getProductBySlug(slug).then(setP).catch(() => setP(null)); }, [slug]);
  useEffect(() => { if (p?.id) { sh.viewed(p.id); trackProduct(p.slug); } }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const seoSpecs = p ? [...specRows(p).rows].map(([id, v]) => [id.split('|')[1], v]).slice(0, 14) : [];
  const keyLine = seoSpecs.slice(0, 3).map(([, v]) => String(v).slice(0, 40)).join(', ');
  const shortName = p && p.name.length > 52 ? p.name.slice(0, 52).replace(/\s\S*$/, '') : p?.name;
  useSeo(p ? {
    title: p.price ? `${shortName} Price in BD` : shortName,
    description: `${p.name}${p.price ? ` price ${money(p.price)}` : ''} in Bangladesh. ${keyLine ? `${keyLine}. ` : ''}Official warranty & fast delivery.`.slice(0, 158),
    path: `/product/${p.slug}`,
    image: abs(p.images?.[0]),
    jsonLd: productLd(p, seoSpecs),
  } : { title: 'Product' });
  // Closest matches first: same subcategory, then same brand, then nearest price. Eight links keep every product reachable.
  const related = useMemo(() => {
    if (!p) return [];
    const score = (x) => (p.subcategory && x.subcategory === p.subcategory ? 0 : 2) + (x.brand === p.brand ? 0 : 1);
    return products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id)
      .sort((a, b) => score(a) - score(b) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 8);
  }, [p, products]);
  const solutions = useMemo(() => (p ? solutionsFor(p, content.it, content.agri) : []), [p, content]);
  const sheet = useMemo(() => compareTable(p ? [p] : []), [p]);

  if (p === undefined) return <Spinner full />;
  if (!p) return <div className="container"><Empty title="This product is no longer listed" action="Browse all products" to="/shop">It may have been renamed or sold out.</Empty></div>;

  const cat = catById[p.categoryId];
  const images = p.images || [];
  const price = opt?.price || p.price;
  const off = discountPct(p);
  const options = p.options?.[0];
  const wa = waLink(st.whatsapp || st.phone, `Hi Decibel-114, I'm interested in ${p.name}${opt ? ` (${opt.label})` : ''}.`);
  const fee = st.freeShippingOver && price >= st.freeShippingOver ? 'Free delivery' : `Delivery from ${money(st.shippingInsideDhaka)}`;

  return (
    <div className="container product">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span>
        {cat && <><Link to={`/shop?cat=${cat.id}`}>{cat.name}</Link><span>/</span></>}
        {p.subcategory && <Link to={`/shop?cat=${cat?.id || ''}&sub=${encodeURIComponent(p.subcategory)}`}>{p.subcategory}</Link>}
      </nav>

      <div className="product-top">
        <h1>{p.name}</h1>
        <div className="product-ids"><span>Brand: <Link to={p.brand === 'Apple' ? '/brand/apple' : `/shop?brand=${encodeURIComponent(p.brand)}`}>{p.brand}</Link></span>{p.sku && <span>Model: {p.sku}</span>}<span>Item: {p.id.toUpperCase()}</span></div>
      </div>

      <div className="product-grid">
        <div className="gallery">
          <div className="gallery-main">
            <AnimatePresence mode="wait">
              <motion.div key={img} className="gallery-frame" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {images.length ? <ZoomImage images={images} index={img} alt={p.name} onIndex={setImg} /> : <PhotoPending product={p} />}
              </motion.div>
            </AnimatePresence>
          </div>
          {images.length > 1 && <div className="thumbs">{images.map((s, i) => <button key={s} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}><img src={thumb(s)} alt="" /></button>)}</div>}
          <section className="pd-section">
            <h2>Overview</h2>
            <div className="prose">{String(p.description || p.shortDescription).split('\n').filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
          </section>
          <section className="pd-section">
            <div className="spec-head"><h2>Specifications</h2><button type="button" className="link-strong" onClick={() => { sh.setCompare([p.id, ...sh.compare.filter((x) => x !== p.id)]); nav('/compare'); }}><LuArrowLeftRight /> Compare with others</button></div>
            <table className="specs specs-grouped"><tbody>
              {sheet.groups.map((g) => [
                <tr key={g.group} className="spec-group"><th colSpan={2}>{g.group}</th></tr>,
                ...g.rows.map((r) => <tr key={g.group + r.label}><th>{r.label}</th><td>{r.values[0]}</td></tr>),
              ])}
              <tr className="spec-group"><th colSpan={2}>Warranty &amp; brand</th></tr>
              <tr><th>Brand</th><td>{p.brand}</td></tr>
              <tr><th>Warranty</th><td>{p.warranty || 'Ask us'}</td></tr>
            </tbody></table>
            {sheet.highlights[0]?.length > 0 && (
              <>
                <h3 className="spec-sub">Key features</h3>
                <ul className="spec-points">{sheet.highlights[0].map((t, i) => <li key={i}>{t}</li>)}</ul>
              </>
            )}
          </section>
        </div>

        <aside className="buybox">
          <div className="buy-price">
            {price ? <strong>{money(price)}</strong> : <strong>{priceText(p)}</strong>}
            {off > 0 && !opt && <div className="buy-save"><span className="save-pill big">Save {money(p.originalPrice - p.price)}</span><span>Was <s>{money(p.originalPrice)}</s></span></div>}
          </div>
          {options && (
            <div className="buy-options">
              <div className="buy-label">{options.name}: <b>{opt?.label || options.values[0]?.label}</b></div>
              <div className="opt-row">
                {options.values.map((v, i) => (
                  <button key={v.label} className={`opt ${(opt?.label || (i === 0 && !opt && options.values[0].label)) === v.label ? 'on' : ''}`} onClick={() => setOpt(v)}>
                    <b>{v.label}</b><small>{money(v.price)}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
          <StockTag p={p} />
          <ul className="buy-points">
            <li><LuTruck /><span><b>{fee}</b> across Bangladesh. Dhaka in 1 to 2 days.</span></li>
            <li><LuStore /><span>Cash on delivery{st.bkash ? ', bKash' : ''}{st.nagad ? ', Nagad' : ''} or bank transfer.</span></li>
            <li><LuShieldCheck /><span>{p.warranty || 'Warranty details on request'}</span></li>
            <li><LuRotateCcw /><span>{st.returnDays}-day return if unused and sealed.</span></li>
          </ul>
          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><LuMinus /></button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock || 99, q + 1))} aria-label="Increase"><LuPlus /></button>
            </div>
            {!p.price && !p.soon
              ? <Link to={quoteLink(p)} className="btn btn-cart btn-lg grow">Request price</Link>
              : <button className="btn btn-cart btn-lg grow" disabled={!p.price || p.stock <= 0} onClick={() => cart.add(p, qty, opt || options?.values?.[0] || null)}>{!p.price ? 'Coming soon' : p.stock <= 0 ? 'Sold out' : 'Add to cart'}</button>}
          </div>
          {p.price > 0 && p.stock > 0 && <button className="btn btn-yellow btn-lg btn-block" onClick={() => { cart.add(p, qty, opt || options?.values?.[0] || null); nav('/checkout'); }}>Buy now</button>}
          <div className="buy-alt">
            <button className={`btn btn-ghost ${sh.hasWish(p.id) ? 'on' : ''}`} onClick={() => sh.toggleWish(p.id)}><LuHeart /> {sh.hasWish(p.id) ? 'Saved' : 'Save'}</button>
            <button className="btn btn-ghost" onClick={() => { sh.setCompare([p.id, ...sh.compare.filter((x) => x !== p.id)]); nav('/compare'); }}><LuArrowLeftRight /> Compare</button>
            <Link to={`/quote?items=${encodeURIComponent(`${p.name} × ${Math.max(qty, 5)}`)}`} className="btn btn-ghost"><LuFileText /> Bulk quote</Link>
            {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn btn-ghost"><FaWhatsapp /> WhatsApp</a>}
          </div>
        </aside>
      </div>

      {solutions.length > 0 && (
        <section className="pd-solution">
          <div><h2>Need it installed?</h2><p>Our engineers design, install and support complete systems for offices, factories and farms.</p></div>
          <div className="pd-solution-links">
            {solutions.map((s) => <Link key={s.slug} to={s.href}><b>{s.t}</b><small>{s.area} · Price TBA</small><LuArrowRight /></Link>)}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section flush">
          <div className="section-head"><h2>Compare similar products</h2><Link to={`/shop?cat=${p.categoryId}`} className="link-strong">See all {cat?.name}</Link></div>
          <div className="prow">{related.map((r) => <ProductCard key={r.id} product={r} category={cat} />)}</div>
        </section>
      )}
    </div>
  );
}
