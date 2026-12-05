// The shop's own photos (public/img/p) also exist as sharp 320 px (img/t) and 640 px (img/m) copies,
// made by scripts/thumbs.py. Small places load a copy near their real size so the browser
// (no full-size option here: Chrome reuses a cached big photo if it is offered, and shrinks it again)
// never has to shrink a 1,500 px photo into a tiny box (that is what makes it look blurred).
const isLocal = (u) => typeof u === 'string' && u.startsWith('/img/p/');
const cut = (u, d) => u.replace('/img/p/', `/img/${d}/`).replace(/\.(png|jpe?g)$/i, '.webp');
export const thumb = (u) => (isLocal(u) ? cut(u, 't') : u);
/* src/srcSet/sizes for an <img>. `sizes` = how wide it shows, e.g. '64px' or '(max-width: 640px) 46vw, 280px'. */
export function photo(u, sizes) {
  if (!isLocal(u)) return { src: u };
  return { src: cut(u, 'm'), srcSet: `${cut(u, 't')} 320w, ${cut(u, 'm')} 640w`, sizes };
}
