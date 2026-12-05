# Adds / updates the Uniview (UNV) Q4 2026 Bangladesh price list in public/catalog.json.
# Customer price = list price + 15%. Photos come from uniview.com product pages; where the
# BD model has no page of its own, the photo of the closest family model is used (REF).
import json, re, sys
R = 'https://www.uniview.com/res/'
IMG = {
 'UAC-B112-AF40-DL': '202611/12/20261112_2709333_UAC-B112-AF28(40)-DL_1004898_651984_0.png',
 'UAC-T112-AF28-DL': '202611/12/20261112_2709330_UAC-T112-AF28(40)-DL_1004890_651984_0.png',
 'UAC-B112-AF40G-W': '202611/13/20261113_2712106_UAC-B112-AF28(40)_1000832_651984_0.png',
 'UAC-T112-AF28G-W': '202611/13/20261113_2712103_UAC-T112-AF28(40)_1000822_651984_0.png',
 'UAC-B142-AF40-WL': '202611/12/20261112_2709378_UAC-B142-AF28-WL_1025430_651984_0.png',
 'UAC-B142-AF40LM-DL': '202611/12/20261112_2709441_UAC-B142-AF28(40)LM-DL_1000229_651984_0.png',
 'UAC-T142-AF28LM-DL': '202611/13/20261113_2712115_UAC-T142-AF28(40)LM-DL_1000209_651984_0.png',
 'UAC-B122-AF40M-W': '202611/12/20261112_2709402_UAC-B122-AF28(40)M-W_1003653_651984_0.png',
 'UAC-T122-AF28M-W': '202611/13/20261113_2712175_UAC-T122-AF28(40)M-W_1003633_651984_0.png',
 'UAC-B124-AF40MG-W': '202611/12/20261112_2709399_UAC-B125-AF28(40)M-W_1003643_651984_0.png',
 'UAC-T124-AF28MG-W': '202611/13/20261113_2712178_UAC-T125-AF28(40)M-W_1003663_651984_0.png',
 'UAC-B125-AF40M-W': '202611/12/20261112_2709399_UAC-B125-AF28(40)M-W_1003643_651984_0.png',
 'UAC-T125-AF28M-W': '202611/13/20261113_2712178_UAC-T125-AF28(40)M-W_1003663_651984_0.png',
 'XVR301-04F': '202611/14/20261114_2718800_XVR301-04F_1003615_651984_0.png',
 'XVR301-08F': '202611/14/20261114_2718800_XVR301-04F_1003615_651984_0.png',
 'XVR301-16F': '202611/14/20261114_2718800_XVR301-04F_1003615_651984_0.png',
 'XVR301-04G3': '202611/07/20261107_2697541_XVR301-04G3_1003334_651984_0.png',
 'XVR301-08G3': '202611/07/20261107_2697541_XVR301-04G3_1003334_651984_0.png',
 'XVR301-16G3': '202611/07/20261107_2697541_XVR301-04G3_1003334_651984_0.png',
 'XVR302-32Q3': '202611/14/20261114_2718764_XVR302-32Q3_1001137_651984_0.png',
 'IPC2122LB-SF40-A': '202610/21/20261021_2652506_IPC2122LB-SF28(40)-A_1002788_651984_0.png',
 'IPC3612LB-SF28-A': '202610/21/20261021_2652502_IPC3612LB-SF28(40)-A_1002770_651984_0.png',
 'IPC2122LB-AF40K-DL': '202612/01/20261201_2746694_IPC2122LB-AF28K-DL2_1025185_651984_0.png',
 'IPC3612LB-AF28K-DL': '202612/01/20261201_2746691_IPC3612LB-AF28K-DL2_1025169_651984_0.png',
 'IPC2122LB-AF40K-DL2': '202612/01/20261201_2746694_IPC2122LB-AF28K-DL2_1025185_651984_0.png',
 'IPC3612LB-AF28K-DL2': '202612/01/20261201_2746691_IPC3612LB-AF28K-DL2_1025169_651984_0.png',
 'IPC2122LB-AF40K-DL-A1': '202612/01/20261201_2746694_IPC2122LB-AF28K-DL2_1025185_651984_0.png',
 'IPC3612LB-AF28-DL-A1': '202610/21/20261021_2652344_IPC3612LB-AF28-DL-ECO_1179237_651984_0.png',
 'IPC2312LE-ADF40K-WP-L': '202610/29/20261029_2680520_IPC2122LE-ADF28K-DL3_1099093_651984_0.png',
 'IPC3622LE-ADF28K-WP-L': '202611/19/20261119_2726657_IPC3612LE-ADF28K-DL3_1099120_651984_0.png',
 'IPC2312LE-ADF40KM-WP': '202610/29/20261029_2680520_IPC2122LE-ADF28K-DL3_1099093_651984_0.png',
 'IPC3622LE-ADF28K-WP': '202611/19/20261119_2726657_IPC3612LE-ADF28K-DL3_1099120_651984_0.png',
 'IPC2124LB-SF40-A': '202610/21/20261021_2651836_IPC2124LB-SF28(40)-A_1003410_651984_0.png',
 'IPC3614LB-SF28-A': '202610/28/20261028_2677593_IPC3614LB-SF28(40)-A_1003420_651984_0.png',
 'IPC2124LB-AF40K-DL': '202610/21/20261021_2652464_IPC2124LB-AF28K-DL2_1025161_651984_0.png',
 'IPC3614LB-AF28K-DL': '202610/28/20261028_2677541_IPC3614LB-AF28K-DL2_1025177_651984_0.png',
 'IPC2124LB-AF40K-DL2': '202610/21/20261021_2652464_IPC2124LB-AF28K-DL2_1025161_651984_0.png',
 'IPC3614LB-AF28K-DL2': '202610/28/20261028_2677541_IPC3614LB-AF28K-DL2_1025177_651984_0.png',
 'IPC2314LB-AF40-DL-A1': '202610/21/20261021_2652372_IPC2124LB-AF28(40)-DL-ECO_1179448_651984_0.png',
 'IPC3614LB-AF28-DL-A1': '202610/21/20261021_2652374_IPC3614LB-AF28-DL-ECO_1179255_651984_0.png',
 'NVR301-04S3': '202611/14/20261114_2718938_NVR301-S3%20series_1002715_651984_0.png',
 'NVR301-08S3': '202611/14/20261114_2718938_NVR301-S3%20series_1002715_651984_0.png',
 'NVR301-16S3': '202611/14/20261114_2718938_NVR301-S3%20series_1002715_651984_0.png',
 'NVR302-32B-IQ': '202611/14/20261114_2718839_NVR302-09B-IQ_1001936_651984_0.png',
 'IPC2314LE-ADF40K-WP-L': '202610/29/20261029_2680518_IPC2124LE-ADF28K-DL3_1099084_651984_0.png',
 'IPC3624LE-ADF28K-WP-L': '202610/29/20261029_2680516_IPC3614LE-ADF28K-DL3_1099075_651984_0.png',
 'IPC2314LE-ADF40KM-WP': '202610/29/20261029_2680518_IPC2124LE-ADF28K-DL3_1099084_651984_0.png',
 'IPC3624LE-ADF28K-WP': '202610/29/20261029_2680516_IPC3614LE-ADF28K-DL3_1099075_651984_0.png',
 'NSW2010-6T-POE-S-IN': '202611/25/20261125_2734268_NSW2010-6T-POE-S-IN_1018735_651984_0.png',
 'NSW2010-10T-POE-S-IN': '202611/25/20261125_2734274_NSW2010-10T-POE-S-IN_1018741_651984_0.png',
 'NSW2100-17GT1GP1GC-POE-IN': '202611/25/20261125_2734307_NSW2100-17GT1GP1GC-POE-IN_1055184_651984_0.png',
 'CAB-LC3100B-CCA-W-IN': '202210/26/20221026_1906467_NetworkCable_995045_140445_0.png',
 'CAB-LC3100B-CCA-IN': '202210/26/20221026_1906467_NetworkCable_995045_140445_0.png',
}

def slug(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')

def describe(model, desc):
    d = [x.strip() for x in desc.split(',')]
    mp = next((x for x in d if re.fullmatch(r'\d+MP', x)), '')
    specs = []
    def add(k, v):
        if v: specs.append({'key': k, 'value': v})
    if model.startswith('UAC-'):
        form = 'Bullet' if model[4] == 'B' else 'Turret'
        light = 'Smart Dual-Light' if 'DL Color' in desc else 'ColorHunter' if 'ColorHunter' in desc else 'Full-Colour' if 'Color' in d else ''
        ir = next((x for x in d if x.startswith('IR')), '')
        lens = '4mm' if 'AF40' in model else '2.8mm'
        body = 'Metal' if 'Metal' in d else 'Plastic' if 'Plastic' in d else ''
        name = f'Uniview {model} {mp} {light} {form} Analog Camera'.replace('  ', ' ')
        add('Resolution', mp); add('Type', f'{form} HD analog camera'); add('Lens', lens)
        add('Night vision', f'{light}, up to {ir[2:]} m' if ir else light); add('Audio', 'Built-in mic' if 'Audio' in d else '')
        add('Body', body); sub = 'CCTV camera'; cat = 'security'
    elif model.startswith('IPC'):
        form = 'Bullet' if model[3] == '2' else 'Turret'
        tech = 'Dual-Light' if re.search(r'\bDL\b', desc) else 'Wise-ISP' if 'Wise' in desc else 'IR'
        rng = next((x for x in d if re.fullmatch(r'\d+m', x)), '')
        lens = '4mm' if re.search(r'(A?D?F|SF)40', model) else '2.8mm'
        body = 'Metal' if 'Metal' in d else 'Plastic' if 'Plastic' in d else ''
        name = f'Uniview {model} {mp} {tech} {form} IP Camera'
        add('Resolution', mp); add('Type', f'{form} network (IP) camera, PoE'); add('Lens', lens)
        add('Night vision', f'{"Smart dual-light (IR + warm light)" if tech == "Dual-Light" else "Smart IR"}, up to {rng[:-1]} m' if rng else '')
        add('Audio', 'Built-in mic' if 'Audio' in d else ''); add('Storage', 'MicroSD card slot' if 'SD Card' in d else '')
        add('Image', 'Wise-ISP' if 'Wise' in desc else ''); add('Body', body); sub = 'CCTV camera'; cat = 'security'
    elif model.startswith(('XVR', 'NVR')):
        ch = re.search(r'(\d+)\s*ch', desc, re.I).group(1); sata = re.search(r'(\d)\s*Sata', desc, re.I).group(1)
        kind = model[:3]
        res = next((x for x in d if re.search(r'\dMP', x)), '').replace('XVR', '').strip()
        name = f'Uniview {model} {ch}-Channel {sata} SATA {kind}' + (f', {res}' if res else '')
        add('Channels', f'{ch} channels'); add('HDD bays', f'{sata} SATA'); add('Recording', f'Up to {res}' if res else '')
        add('Type', 'Hybrid DVR (analog + IP)' if kind == 'XVR' else 'Network video recorder'); sub = 'DVR, NVR & XVR'; cat = 'security'
    elif model.startswith('NSW'):
        name = f'Uniview {model} ' + (desc if 'Switch' in desc else desc.split(' Uplink')[0].replace(' PoE', '') + ' PoE Switch')
        poe = re.search(r'PoE\s*(\d+)W', desc); ports = re.search(r'(\d+)-Port', desc)
        add('Ports', f'{ports.group(1)} PoE ports' if ports else ''); add('PoE budget', f'{poe.group(1)}W' if poe else '')
        add('Speed', 'Gigabit' if 'Gigabit' in desc else 'Fast Ethernet (100 Mbps)'); add('Management', 'Cloud managed (Lite)' if 'Cloud' in desc else 'Unmanaged')
        sub = 'Switch'; cat = 'network'
    else:
        colour = 'White' if '-W-' in model else 'Orange'
        name = f'Uniview {model} CCA Network Cable, {colour}'
        add('Conductor', 'CCA (copper-clad aluminium)'); add('Colour', colour); sub = 'Network cable'; cat = 'network'
    return re.sub(r'\s+', ' ', name).strip(), cat, sub, specs

def main():
    rows = json.load(open(sys.argv[1]))
    path = 'public/catalog.json'
    data = json.load(open(path))
    ps = data['products']
    byid = {p['id']: p for p in ps}
    added = updated = 0
    for r in rows:
        m = r['model']; price = round(r['price'] * 1.15)
        img = R + IMG[m]
        name, cat, sub, specs = describe(m, r['desc'])
        if r.get('match') and r['match'] in byid:
            p = byid[r['match']]
            p['price'] = price; p['originalPrice'] = 0; p['stock'] = max(p.get('stock') or 0, 10)
            p['images'] = [img] + [x for x in p.get('images', []) if x != img][:2]
            have = {s['key'] for s in p.get('specs', [])} | {'Lens'}  # one listing covers both lens sizes
            p['specs'] = p.get('specs', []) + [s for s in specs if s['key'] not in have]
            updated += 1
        else:
            pid = slug(name)
            if pid in byid: pid = slug(f'uniview {m}')
            p = {'id': pid, 'slug': pid, 'name': name, 'brand': 'Uniview', 'categoryId': cat, 'subcategory': sub,
                 'price': price, 'originalPrice': 0, 'stock': 10, 'images': [img], 'specs': specs,
                 'warranty': 'Official brand warranty', 'newArrival': True}
            ps.append(p); byid[pid] = p; added += 1
    json.dump(data, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('updated', updated, 'added', added)

main()
