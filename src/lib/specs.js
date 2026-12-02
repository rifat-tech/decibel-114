// Turns a product's free-form spec list into GSMArena-style groups (Display, Platform, Memory …)
// so different products line up row by row on the Compare page.
// Spec keys come from many suppliers and are written many ways ("RAM & Storage", "Memory",
// "Refresh Rate (Max)"), so each known key is mapped to one group and one row label.

export const GROUPS = ['Display', 'Platform', 'Memory', 'Graphics', 'Camera', 'Audio', 'Connectivity', 'Battery', 'Printing', 'Body', 'Features', 'Other'];

// [group, row label, ...keys that mean it] — keys are matched case-insensitively, ignoring punctuation.
const MAP = [
  ['Display', 'Screen', 'display', 'screen', 'screen size', 'panel', 'display size'],
  ['Display', 'Resolution', 'resolution', 'native resolution', 'max resolution'],
  ['Display', 'Refresh rate', 'refresh rate', 'refresh rate max'],
  ['Display', 'Response time', 'response time'],
  ['Display', 'Brightness', 'brightness'],
  ['Platform', 'Chip', 'chip', 'chipset', 'soc'],
  ['Platform', 'Processor', 'processor', 'cpu'],
  ['Platform', 'Socket', 'socket'],
  ['Platform', 'OS', 'os', 'operating system'],
  ['Memory', 'RAM & storage', 'ram storage', 'memory storage', 'ram rom'],
  ['Memory', 'RAM', 'ram', 'memory', 'system memory'],
  ['Memory', 'Storage', 'storage', 'ssd', 'hdd', 'rom'],
  ['Memory', 'Capacity', 'capacity'],
  ['Graphics', 'Graphics', 'graphics', 'gpu', 'graphics card'],
  ['Graphics', 'Integrated graphics', 'igpu', 'integrated graphics'],
  ['Graphics', 'Video memory', 'video memory', 'vram'],
  ['Camera', 'Camera', 'camera', 'rear camera', 'main camera'],
  ['Camera', 'Front camera', 'front camera', 'selfie camera'],
  ['Camera', 'Webcam', 'webcam'],
  ['Camera', 'Sensor', 'optical sensor resolution', 'sensor', 'image sensor'],
  ['Audio', 'Audio', 'audio', 'sound', 'speakers', 'speaker'],
  ['Audio', 'Drivers', 'driver', 'drivers'],
  ['Audio', 'Output', 'output', 'power', 'output power'],
  ['Audio', 'Frequency', 'frequency', 'frequency response'],
  ['Audio', 'Noise cancelling', 'noise cancelling', 'anc'],
  ['Connectivity', 'Ports', 'i o ports', 'io ports', 'ports', 'interface', 'connector', 'inputs'],
  ['Connectivity', 'Wireless', 'connectivity', 'connection', 'wireless', 'wifi', 'wi fi', 'bluetooth', 'network'],
  ['Connectivity', 'Band', 'band', 'frequency band'],
  ['Connectivity', 'Speed', 'speed', 'data speed', 'transmission speed', 'data rate', 'mbps', 'print speed'],
  ['Connectivity', 'Antenna', 'antenna', 'antennas'],
  ['Battery', 'Battery', 'battery', 'battery life', 'charging'],
  ['Body', 'Build', 'build', 'design', 'material', 'form factor'],
  ['Body', 'Colour', 'color', 'colour', 'colors'],
  ['Body', 'Water & dust', 'water', 'water and dust', 'ip rating'],
  ['Body', 'Dimensions', 'dimensions', 'size'],
  ['Body', 'Weight', 'weight'],
  ['Body', 'Certification', 'certification', 'certifications'],
  ['Features', 'Features', 'features', 'feature', 'key features'],
  ['Features', 'Sensors', 'sensors'],
  ['Features', 'Fan', 'fan speed', 'fan size', 'rpm'],
  ['Display', 'Panel', 'panel type'],
  ['Connectivity', 'Wi-Fi', 'wi fi standard'],
  ['Connectivity', 'Mobile network', 'mobile network', 'cellular'],
  ['Battery', 'Battery life', 'battery life hours'],
  ['Camera', 'Lens', 'lens'],
  ['Camera', 'Night vision', 'night vision', 'ir distance', 'ir range'],
  ['Printing', 'Print type', 'print method', 'printing technology', 'print technology'],
  ['Printing', 'Colour', 'printing color', 'print color', 'colors'],
  ['Printing', 'Functions', 'functions', 'function'],
  ['Printing', 'Print speed', 'print speed'],
  ['Printing', 'Print resolution', 'print resolution'],
  ['Other', 'Model', 'model'],
];
const norm = (k) => String(k || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const LOOKUP = new Map();
MAP.forEach(([g, label, ...keys]) => keys.forEach((k) => LOOKUP.set(norm(k), { group: g, label })));
const JUNK = new Set(['call for details', 'brand']);


// ── Specs read out of the product name and its feature lines ─────────────────────────────
// Most supplier listings put the real specs in the title ("Core i5-13420H 16GB RAM 512GB SSD
// 15.3-inch WUXGA") or in loose bullet points. These patterns lift them into proper rows so every
// product lines up on Compare, even when no one typed a "RAM" or "Screen" spec by hand.
const uniq = (a) => [...new Set(a.map((x) => x.trim()).filter(Boolean))];
const all = (t, re) => uniq([...t.matchAll(re)].map((m) => m[0]));
const first = (t, re) => (t.match(re) || [])[0];
const SCREENS = ['laptop', 'monitor', 'phone', 'tablet', 'desktop', 'gadget', 'office', 'gaming', 'security'];
const COMPUTERS = ['laptop', 'desktop', 'server', 'gaming', 'tablet', 'phone'];
const EXTRACT = [
  ['Display', 'Screen', SCREENS, (t) => { const m = t.match(/(\d{1,3}(?:\.\d{1,2})?)\s?(?:"|”|″|''|-?\s?inch(?:es)?\b)/i); return m && +m[1] >= 1 && +m[1] <= 120 ? `${m[1]}-inch` : null; }],
  ['Display', 'Resolution', SCREENS, (t) => {
    const px = t.match(/\b(\d{3,4})\s?[x×*]\s?(\d{3,4})\b/);
    const name = first(t, /\b(?:8K|4K UHD|4K|UHD|QHD\+?|WQHD|2K|FHD\+?|Full HD|WUXGA|WQXGA\+?|2\.8K|3K|2\.5K|HD\+|WXGA|1080p|1440p|2160p)\b/i);
    return [name, px && `${px[1]} × ${px[2]}`].filter(Boolean).join(' · ') || null;
  }],
  ['Display', 'Refresh rate', ['laptop', 'monitor', 'phone', 'tablet', 'gaming', 'desktop'], (t) => { const m = t.match(/\b(\d{2,3})\s?Hz\b/i); return m && +m[1] >= 50 && +m[1] <= 600 ? `${m[1]}Hz` : null; }],
  ['Display', 'Panel', SCREENS, (t) => first(t, /\b(?:Fast[- ]IPS|Nano IPS|IPS|VA|TN|QD-OLED|AMOLED|Super AMOLED|OLED|Mini[- ]LED|Retina|LTPO)\b/i)],
  ['Display', 'Response time', ['monitor', 'gaming', 'laptop'], (t) => first(t, /\b\d(?:\.\d+)?\s?ms\b/i)],
  ['Platform', 'Processor', COMPUTERS.concat('component'), (t) => first(t, /\b(?:\d{1,2}(?:st|nd|rd|th) Gen )?(?:Intel(?:®)? )?Core(?:™)? (?:Ultra )?(?:i[3579]|[3579])(?:[- ]\d{3,5}[A-Z]{0,3})?|\bAMD Ryzen(?:™)? (?:AI )?(?:[3579]|PRO [3579]|AI \d{3})(?: \d{3,4}[A-Z]{0,3})?|\bRyzen [3579](?: \d{4}[A-Z]{0,3})?|\bApple M[1-5](?: Pro| Max| Ultra)?|\bA1\d(?: Pro| Bionic)?|\bSnapdragon(?: \d| X)[\w ]{0,14}|\bMediaTek (?:Dimensity|Helio) \w+|\bExynos \d+|\bIntel(?:®)? (?:Xeon(?:®)? [\w-]+ ?\w*|Celeron(?:®)? \w+|Pentium(?:®)? \w+|N\d{3})/i)],
  ['Platform', 'OS', COMPUTERS.concat('office', 'gadget'), (t) => first(t, /\b(?:Windows 1[01](?: Home| Pro)?|Free ?DOS|No OS|macOS|iPadOS|iOS \d+|Android(?: \d+)?|HarmonyOS|Chrome OS|Ubuntu|Linux)\b/i)],
  ['Memory', 'RAM', COMPUTERS, (t) => { const m = t.match(/\b(\d{1,3})\s?GB\s?(?:(LP)?DDR\d[X]?\S*\s?)?(?:RAM|Memory|Unified Memory)\b/i) || t.match(/\b(\d{1,3})\s?GB\s?((?:LP)?DDR\d\w*)/i); return m ? `${m[1]}GB${m[2] && /ddr/i.test(m[2]) ? ` ${m[2].toUpperCase()}` : ''}` : null; }],
  ['Memory', 'Storage', COMPUTERS, (t) => { const m = t.match(/\b(\d{3,4}\s?GB|\d(?:\.\d)?\s?TB)\s?(?:(?:M\.2|PCIe|NVMe|Gen ?\d|[\d.x]+|SATA)\s?){0,4}(SSD|HDD|eMMC|UFS)\b/i) || t.match(/\b(\d{2,4}\s?GB|\d\s?TB)\s?(?:Storage|ROM)\b/i); return m ? `${m[1].replace(/\s/, '')}${m[2] && /ssd|hdd|emmc|ufs/i.test(m[2]) ? ` ${m[2].toUpperCase()}` : ''}` : null; }],
  ['Memory', 'Capacity', ['component', 'accessories', 'server', 'security'], (t) => first(t, /\b\d+(?:\.\d)?\s?(?:TB|GB)\b/i)],
  ['Graphics', 'Graphics', ['laptop', 'desktop', 'gaming', 'component'], (t) => first(t, /\b(?:NVIDIA(?:®)? )?(?:GeForce(?:®)? )?RTX(?:™)? ?(?:A?\d{3,4})(?: Ti| SUPER)?(?: Laptop GPU)?(?: \d{1,2}GB)?|\bGTX ?\d{3,4}(?: Ti)?|\bRadeon(?:™)? (?:RX ?)?\w+|\bIntel(?:®)? Arc(?:™)? ?\w*|\bIris(?:®)? Xe|\bIntel UHD/i)],
  ['Camera', 'Camera', ['phone', 'tablet', 'security', 'gadget', 'accessories', 'office'], (t) => { const a = all(t, /\b\d{1,3}(?:\.\d)?\s?MP\b/gi); return a.length ? a.slice(0, 3).join(' + ') : null; }],
  ['Camera', 'Lens', ['security'], (t) => first(t, /\b\d(?:\.\d+)?\s?(?:-\s?\d+(?:\.\d+)?\s?)?mm\b/i)],
  ['Camera', 'Night vision', ['security'], (t) => { const m = t.match(/\b(?:IR|EXIR|Smart IR|ColorVu)[^.;,]{0,30}?(\d{1,3})\s?m\b/i) || t.match(/\b(\d{1,3})\s?m\s?(?:IR|night)/i); return m ? `Up to ${m[1]} m` : /colorvu|full colou?r|lighthunter/i.test(t) ? 'Colour night vision' : null; }],
  ['Audio', 'Noise cancelling', ['sound', 'accessories', 'gadget'], (t) => (/\b(?:ANC|active noise cancell?ing|noise cancell?(?:ing|ation))\b/i.test(t) ? 'Yes' : null)],
  ['Audio', 'Output', ['sound', 'accessories', 'component', 'office'], (t) => first(t, /\b\d{1,4}(?:\.\d)?\s?W(?:atts?)?\b(?! ?h)/i)],
  ['Connectivity', 'Wi-Fi', null, (t) => { const a = uniq([first(t, /\bWi-?Fi ?(?:7|6E|6|5)\b/i), first(t, /\b(?:AX|BE|AC)\d{3,5}\b/), first(t, /\b802\.11 ?(?:be|ax|ac|n)\b/i)].filter(Boolean)); return a.length ? a.join(' · ') : null; }],
  ['Connectivity', 'Bluetooth', null, (t) => { const m = t.match(/\b(?:Bluetooth|BT)\s?v?(\d\.\d)\b/i); return m ? `Bluetooth ${m[1]}` : /\bbluetooth\b/i.test(t) ? 'Yes' : null; }],
  ['Connectivity', 'Ports', null, (t) => {
    const n = t.match(/\b(\d{1,2})[- ]?Port\b/i);
    const kinds = uniq((t.match(/\b(?:Thunderbolt ?\d|USB[- ]?C|USB ?\d\.\d|HDMI(?: \d\.\d)?|DisplayPort|DP ?1\.\d|VGA|RJ-?45|SFP\+?|SFP28|PoE\+\+|PoE\+|PoE|2\.5G|10G|Gigabit|Lightning|3\.5 ?mm)\b/gi) || []).map((x) => x.replace(/^usb[- ]?c$/i, 'USB-C')));
    const out = [n && `${n[1]} ports`, ...kinds.slice(0, 6)].filter(Boolean);
    return out.length ? out.join(', ') : null;
  }],
  ['Connectivity', 'Speed', ['network', 'accessories', 'component'], (t) => first(t, /\b\d+(?:\.\d+)?\s?(?:Gbps|Mbps|Gb\/s|MB\/s)\b/i)],
  ['Connectivity', 'Mobile network', ['phone', 'tablet', 'network', 'gadget'], (t) => first(t, /\b(?:5G|4G LTE|4G|LTE)\b/)],
  ['Battery', 'Battery', null, (t) => { const m = t.match(/\b(\d{3,6})\s?mAh\b/i) || t.match(/\b(\d{2,3}(?:\.\d)?)\s?Wh\b/i) || t.match(/\b(\d{2,4})\s?AH\b/); return m ? m[0].replace(/\s/, '') : null; }],
  ['Battery', 'Battery life', null, (t) => { const m = t.match(/\b(?:up to )?(\d{1,3})\+?\s?(?:hours|hrs?)\b/i); return m ? `Up to ${m[1]} hours` : null; }],
  ['Battery', 'Charging', null, (t) => first(t, /\b\d{2,3}\s?W (?:fast |super ?fast |wired |wireless )?charg\w*/i)],
  ['Body', 'Water & dust', null, (t) => first(t, /\bIP[X\d]\d\b/i)],
  ['Body', 'Weight', null, (t) => first(t, /\b\d+(?:\.\d+)?\s?kg\b/i)],
  ['Printing', 'Print type', ['printer', 'office'], (t) => first(t, /\b(?:Laser|Ink ?Tank|Inkjet|Dot[- ]Matrix|Thermal|Dye[- ]sublimation)\b/i)],
  ['Printing', 'Colour', ['printer'], (t) => (/\bcolou?r\b/i.test(t) && !/mono(chrome)?\b/i.test(t) ? 'Colour' : /\bmono(chrome)?\b|black and white|\bB\/W\b/i.test(t) ? 'Monochrome' : null)],
  ['Printing', 'Functions', ['printer'], (t) => { const f = ['Print', /\bscan/i.test(t) && 'Scan', /\bcop(y|ier)/i.test(t) && 'Copy', /\bfax/i.test(t) && 'Fax'].filter(Boolean); return f.length > 1 ? f.join(' / ') : null; }],
  ['Printing', 'Print speed', ['printer'], (t) => first(t, /\b\d{1,3}\s?(?:ppm|pages per minute|ipm)\b/i)],
  ['Printing', 'Print resolution', ['printer'], (t) => first(t, /\b\d{3,4}\s?(?:x\s?\d{3,4}\s?)?dpi\b/i)],
];
export function derivedSpecs(p) {
  const text = [p?.name, ...(p?.specs || []).map((x) => `${x.key || ''} ${x.value || ''}`)].join(' ; ').replace(/\s+/g, ' ');
  const out = [];
  EXTRACT.forEach(([group, label, cats, fn]) => {
    if (cats && !cats.includes(p?.categoryId)) return;
    let v = null;
    try { v = fn(text); } catch { v = null; }
    if (v) out.push({ group, label, value: v });
  });
  return out;
}

// → { rows: Map<"Group|Label", value>, highlights: [text] }
export function specRows(p) {
  const rows = new Map();
  const highlights = [];
  (p?.specs || []).forEach(({ key, value }) => {
    const v = String(value || '').trim();
    const k = norm(key);
    if (!v || JUNK.has(k)) return;
    if (!k || k.length > 40) { highlights.push(key && k.length > 40 ? `${key}: ${v}` : v); return; }
    const hit = LOOKUP.get(k);
    const id = hit ? `${hit.group}|${hit.label}` : `Other|${String(key).trim().replace(/^./, (c) => c.toUpperCase())}`;
    rows.set(id, rows.has(id) ? `${rows.get(id)}; ${v}` : v);
  });
  // Fill gaps from the name and feature lines; a row someone typed by hand always wins.
  const has = (g, label) => rows.has(`${g}|${label}`) || (g === 'Memory' && (label === 'RAM' || label === 'Storage') && rows.has('Memory|RAM & storage'))
    || (g === 'Display' && label === 'Screen' && rows.has('Display|Screen'));
  derivedSpecs(p).forEach(({ group, label, value }) => { if (!has(group, label)) rows.set(`${group}|${label}`, value); });
  return { rows, highlights };
}

// Rows for several products, grouped and ordered: [{ group, rows: [{ label, values: [] }] }]
export function compareTable(products) {
  const parsed = products.map(specRows);
  const ids = [];
  parsed.forEach(({ rows }) => rows.forEach((_, id) => { if (!ids.includes(id)) ids.push(id); }));
  const order = (id) => {
    const [g, label] = id.split('|');
    const gi = GROUPS.indexOf(g);
    const li = MAP.findIndex((m) => m[0] === g && m[1] === label);
    return gi * 1000 + (li < 0 ? 999 : li);
  };
  ids.sort((a, b) => order(a) - order(b));
  const groups = [];
  ids.forEach((id) => {
    const [g, label] = id.split('|');
    let grp = groups.find((x) => x.group === g);
    if (!grp) { grp = { group: g, rows: [] }; groups.push(grp); }
    grp.rows.push({ label, values: parsed.map(({ rows }) => rows.get(id) || '') });
  });
  return { groups, highlights: parsed.map((x) => x.highlights) };
}
