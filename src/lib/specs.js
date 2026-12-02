// Turns a product's free-form spec list into GSMArena-style groups (Display, Platform, Memory …)
// so different products line up row by row on the Compare page.
// Spec keys come from many suppliers and are written many ways ("RAM & Storage", "Memory",
// "Refresh Rate (Max)"), so each known key is mapped to one group and one row label.

export const GROUPS = ['Display', 'Platform', 'Memory', 'Graphics', 'Camera', 'Audio', 'Connectivity', 'Battery', 'Body', 'Features', 'Other'];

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
  ['Other', 'Model', 'model'],
];
const norm = (k) => String(k || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const LOOKUP = new Map();
MAP.forEach(([g, label, ...keys]) => keys.forEach((k) => LOOKUP.set(norm(k), { group: g, label })));
const JUNK = new Set(['call for details', 'brand']);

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
