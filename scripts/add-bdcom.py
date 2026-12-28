# Adds the BDCOM switch range (Dec 2026 BDCOM price list, "User" prices) to public/catalog.json.
# Photos are the official BDCOM product images (bdcomnetworks.com / resource.fs.com).
import json, re
M = 'https://resource.fs.com/mall/generalImg/'
BD = 'https://resource.fs.com/boda/generalImg/'
I = {  # official series galleries
 'S1000P': [M+'20260826114748b6qtyl.jpg'],
 'S1200P': [M+'20260826115733810eql.jpg'],
 'S1500P': [M+'20260826115329xfmt9q.png'],
 'S1500P2': [M+'20260826115148j17wwj.png'],
 'S1500T': [M+'20260826114921bwmy6r.jpg'],
 'S2500W_P': [M+'202608261149001qendi.png', M+'20260826115014vhttgh.png'],
 'S2500W_T': [M+'202608261153028m4u3b.png'],
 'S2500P': [M+'20260826115301pt2o45.png'],
 'S25xxP': [M+'20260826115159crtqqv.jpg', M+'20260826115207jq2ebq.jpg', M+'202608261150318j4mbn.jpg'],
 'S2500T': [M+'20260826115322ccj4ek.png'],
 'S2528C': [M+'20260826114846akf2my.jpg', M+'202608261149483n0r9l.jpg', M+'20260826115221yguxs9.jpg'],
 'S2900_24': [M+'20260826115226muyzcp.jpg', M+'20260826115328cua91f.jpg', M+'202608261153002oqopx.jpg'],
 'S2900_48P': [M+'20260826115342str71n.png', M+'20260826114953x605qq.png', M+'20260826114924unifng.png'],
 'S2900_48T': [M+'20260826115220ywk8ha.jpg', M+'20260826114851vpdjc2.jpg', M+'20260826114857puq1cd.jpg'],
 'S2900_48S': [M+'20260826115112x0cbf8.jpg', M+'20260826114918r6kr0w.jpg', M+'20260826115257wd929y.jpg'],
 'S2900_8S': [BD+'20261217162039jfqgou.png', BD+'20261217162041g63i8x.png', BD+'20261217162034cz5lg9.png', BD+'20261217162044fekmqv.png'],
 'S2928': [M+'202608261151407cxa4m.png'],
 'S5612': [M+'20260826114948accy72.jpg'],
 'S3900': [M+'202608261152052kayfl.jpg', M+'202608261153598bqt8z.jpg'],
 'S5800': [M+'20260826115759wr4hsd.jpg', M+'202608261148280uj1na.jpg', M+'20260826114943up2xzd.jpg'],
}
UNM_P, UNM, L3L, L3, CLOUD = 'Unmanaged PoE Switch', 'Unmanaged Switch', 'L3-lite Managed Switch', 'L3 Managed Switch', 'Cloud Managed Switch'
# model, name tail, image key, price, [specs]
P = [
 ('S1000-4P2F', '4-Port 100M PoE Unmanaged Switch', 'S1000P', 2400, [('Ports', '4 x 10/100M PoE + 2 x 10/100M uplink'), ('PoE standard', 'IEEE 802.3af/at')]),
 ('S1000-8P2F', '8-Port 100M PoE Unmanaged Switch', 'S1000P', 3600, [('Ports', '8 x 10/100M PoE + 2 x 10/100M uplink'), ('PoE standard', 'IEEE 802.3af/at'), ('PoE budget', 'Up to 90W')]),
 ('S1200-8P2G', '8-Port 100M PoE Switch with 2 Gigabit Uplinks', 'S1200P', 4000, [('Ports', '8 x 10/100M PoE + 2 x Gigabit RJ45 uplink'), ('Mode', 'DIP switch: CCTV extend / VLAN isolation')]),
 ('S1200-16P2G1S', '16-Port 100M PoE Switch with Gigabit Uplinks', 'S1200P', 8000, [('Ports', '16 x 10/100M PoE + 2 x Gigabit RJ45 + 1 x Gigabit SFP'), ('Installation', 'Rack-mount, built-in AC power')]),
 ('S1200-24P2G1S', '24-Port 100M PoE Switch with Gigabit Uplinks', 'S1200P', 11000, [('Ports', '24 x 10/100M PoE + 2 x Gigabit RJ45 + 1 x Gigabit SFP'), ('Installation', 'Rack-mount, built-in AC power')]),
 ('S1200-24P2G1S-370', '24-Port 100M PoE Switch, 370W', 'S1200P', 14000, [('Ports', '24 x 10/100M PoE + 2 x Gigabit RJ45 + 1 x Gigabit SFP'), ('PoE budget', '370W'), ('Installation', 'Rack-mount')]),
 ('S1500-4P2G', '4-Port Gigabit PoE Unmanaged Switch', 'S1500P', 3800, [('Ports', '4 x Gigabit PoE+ + 2 x Gigabit RJ45 uplink')]),
 ('S1500-4P1G1S', '4-Port Gigabit PoE Unmanaged Switch with SFP', 'S1500P', 4000, [('Ports', '4 x Gigabit PoE+ + 1 x Gigabit RJ45 + 1 x Gigabit SFP')]),
 ('S1500-4P2S', '4-Port Gigabit PoE Unmanaged Switch with 2 SFP', 'S1500P', 5000, [('Ports', '4 x Gigabit PoE+ + 2 x Gigabit SFP uplink')]),
 ('S1500-8P2G', '8-Port Gigabit PoE Unmanaged Switch', 'S1500P', 5800, [('Ports', '8 x Gigabit PoE+ + 2 x Gigabit RJ45 uplink'), ('PoE budget', '90W')]),
 ('S1500-8P1G1S', '8-Port Gigabit PoE Unmanaged Switch with SFP', 'S1500P', 6000, [('Ports', '8 x Gigabit PoE+ + 1 x Gigabit RJ45 + 1 x Gigabit SFP')]),
 ('S1500-8P2S', '8-Port Gigabit PoE Unmanaged Switch with 2 SFP', 'S1500P', 7000, [('Ports', '8 x Gigabit PoE+ + 2 x Gigabit SFP uplink')]),
 ('S1500-16P2G2S', '16-Port Gigabit PoE Unmanaged Switch', 'S1500P2', 12000, [('Ports', '16 x Gigabit PoE+ + 2 x Gigabit RJ45 + 2 x Gigabit SFP'), ('PoE budget', '≤185W')]),
 ('S1500-24P2G2S', '24-Port Gigabit PoE Unmanaged Switch', 'S1500P2', 14500, [('Ports', '24 x Gigabit PoE+ + 2 x Gigabit RJ45 + 2 x Gigabit SFP'), ('PoE budget', '≤285W')]),
 ('S1500-24P2S-370', '24-Port Gigabit PoE Unmanaged Switch, 370W', 'S1500P', 21500, [('Ports', '24 x Gigabit PoE+ + 2 x Gigabit SFP'), ('PoE budget', '370W')]),
 ('S2500-8P2S-W', '8-Port Gigabit PoE Cloud Managed Switch', 'S2500W_P', 11000, [('Ports', '8 x Gigabit PoE+ + 2 x Gigabit SFP'), ('Management', 'Cloud managed + web')]),
 ('S2500-24P2G2S-W', '24-Port Gigabit PoE Cloud Managed Switch', 'S2500W_P', 27000, [('Ports', '24 x Gigabit PoE+ + 2 x Gigabit RJ45 + 2 x Gigabit SFP'), ('Management', 'Cloud managed + web')]),
 ('S2510-P', '8-Port Gigabit PoE L3-lite Managed Switch', 'S25xxP', 16000, [('Ports', '8 x Gigabit PoE+ + 2 x Gigabit SFP'), ('Management', 'L3-lite managed (web, CLI, SNMP)')]),
 ('S2500-16P4S', '16-Port Gigabit PoE Managed Switch', 'S2500P', 27500, [('Ports', '16 x Gigabit PoE+ + 4 x Gigabit SFP'), ('Management', 'L3-lite managed')]),
 ('S2528-P', '24-Port Gigabit PoE L3-lite Managed Switch', 'S25xxP', 33000, [('Ports', '24 x Gigabit PoE+ + 4 x Gigabit SFP'), ('Management', 'L3-lite managed (web, CLI, SNMP)')]),
 ('S2500-24P4S', '24-Port Gigabit PoE Managed Switch', 'S2500P', 33000, [('Ports', '24 x Gigabit PoE+ + 4 x Gigabit SFP'), ('Management', 'L3-lite managed')]),
 ('S2900-48P6X', '48-Port Gigabit PoE + 6x10G L3-lite Managed Switch', 'S2900_48P', 75000, [('Ports', '48 x Gigabit PoE+ + 6 x 10G SFP+'), ('Management', 'L3-lite managed, stackable')]),
 ('S1500-5T', '5-Port Gigabit Unmanaged Switch', 'S1500T', 1300, [('Ports', '5 x Gigabit RJ45'), ('Use', 'Plug and play')]),
 ('S1500-8T', '8-Port Gigabit Unmanaged Switch', 'S1500T', 2500, [('Ports', '8 x Gigabit RJ45'), ('Use', 'Plug and play')]),
 ('S1500-16T', '16-Port Gigabit Unmanaged Switch', 'S1500T', 5800, [('Ports', '16 x Gigabit RJ45'), ('Use', 'Plug and play')]),
 ('S1500-24T', '24-Port Gigabit Unmanaged Switch', 'S1500T', 7700, [('Ports', '24 x Gigabit RJ45'), ('Installation', 'Rack-mount')]),
 ('S1500-24T2S', '24-Port Gigabit Unmanaged Switch with 2 SFP', 'S1500T', 10500, [('Ports', '24 x Gigabit RJ45 + 2 x Gigabit SFP'), ('Installation', 'Rack-mount')]),
 ('S2500-8T2S-W', '8-Port Gigabit Cloud Managed Switch', 'S2500W_T', 7000, [('Ports', '8 x Gigabit RJ45 + 2 x Gigabit SFP'), ('Management', 'Cloud managed + web')]),
 ('S2500-24T2G2S-W', '24-Port Gigabit Cloud Managed Switch', 'S2500W_T', 15000, [('Ports', '24 x Gigabit RJ45 + 2 x Gigabit RJ45 + 2 x Gigabit SFP'), ('Management', 'Cloud managed + web')]),
 ('S2500-8T2S', '8-Port Gigabit L3-lite Managed Switch', 'S2500T', 10000, [('Ports', '8 x Gigabit RJ45 + 2 x Gigabit SFP'), ('Management', 'L3-lite managed')]),
 ('S2528-C', '24-Port Gigabit L3-lite Managed Switch', 'S2528C', 19500, [('Ports', '24 x Gigabit RJ45 + 4 x Gigabit SFP'), ('Management', 'L3-lite managed (web, CLI, SNMP)')]),
 ('S2900-8T4X-2AC', '8-Port Gigabit + 4x10G SFP+ L3-lite Managed Switch', None, 15000, [('Ports', '8 x Gigabit RJ45 + 4 x 10G SFP+'), ('Management', 'L3-lite managed, stackable')]),
 ('S2900-8S4C4X', '8-Port Gigabit SFP + 4 Combo + 4x10G L3-lite Managed Switch', 'S2900_8S', 24000, [('Ports', '8 x Gigabit SFP + 4 x Gigabit combo + 4 x 10G SFP+'), ('Management', 'L3-lite managed')]),
 ('S2900-24T4X-2AC', '24-Port Gigabit + 4x10G SFP+ L3-lite Managed Switch', 'S2900_24', 30000, [('Ports', '24 x Gigabit RJ45 + 4 x 10G SFP+'), ('Management', 'L3-lite managed, stackable'), ('Power', 'AC 100-240V')]),
 ('S2928EF-2AC', '24-Port Gigabit + 4x10G SFP+ Managed Switch', 'S2928', 47000, [('Ports', '24 x Gigabit + 4 x 10G SFP+'), ('Management', 'Managed (web, CLI, SNMP)')]),
 ('S2900-48T4X-2AC', '48-Port Gigabit + 4x10G SFP+ L3-lite Managed Switch', 'S2900_48T', 47000, [('Ports', '48 x Gigabit RJ45 + 4 x 10G SFP+'), ('Management', 'L3-lite managed, stackable')]),
 ('S2900-48T6X-2AC', '48-Port Gigabit + 6x10G SFP+ L3-lite Managed Switch', 'S2900_48T', 47000, [('Ports', '48 x Gigabit RJ45 + 6 x 10G SFP+'), ('Management', 'L3-lite managed, stackable')]),
 ('S2900-48S6X-2AC', '48-Port Gigabit SFP + 6x10G SFP+ L3-lite Managed Switch', 'S2900_48S', 80000, [('Ports', '48 x Gigabit SFP + 6 x 10G SFP+'), ('Management', 'L3-lite managed, stackable')]),
 ('S2900-2T10X-2AC', '10x10G SFP+ + 2 Gigabit L3-lite Managed Switch', 'S2900_48S', 34000, [('Ports', '2 x Gigabit RJ45 + 10 x 10G SFP+'), ('Management', 'L3-lite managed')]),
 ('S5612E-2AC', '12-Port 10G SFP+ L3 Managed Switch', 'S5612', 70000, [('Ports', '12 x 10G SFP+'), ('Management', 'L3 managed, stackable'), ('Power', 'Dual AC')]),
 ('S3900-48T6X-2AC', '48-Port Gigabit + 6x10G SFP+ L3 Managed Switch', 'S3900', 75000, [('Ports', '48 x Gigabit RJ45 + 6 x 10G SFP+'), ('Management', 'L3 managed, stackable')]),
 ('S3900-24S8T6X-AC', '24-Port Gigabit SFP + 8 RJ45 + 6x10G L3 Managed Switch', 'S3900', 75000, [('Ports', '24 x Gigabit SFP + 8 x Gigabit RJ45 + 6 x 10G SFP+'), ('Management', 'L3 managed, stackable')]),
 ('S3900-48M6X', '48-Port Multi-Gigabit + 6x10G SFP+ L3 Managed Switch', 'S3900', 72000, [('Ports', '48 x RJ45 + 6 x 10G SFP+'), ('Management', 'L3 managed, stackable')]),
 ('S5800-24X2C', '24-Port 10G SFP+ + 2x100G L3 Aggregation Switch', 'S5800', 85000, [('Ports', '24 x 10G SFP+ + 2 x 100G QSFP28'), ('Management', 'L3 managed, enterprise aggregation')]),
 ('S5800-16X8Y4X-2AC', '16x10G + 8x25G L3 Aggregation Switch', 'S5800', 126000, [('Ports', '16 x 10G SFP+ + 8 x 25G SFP28 + uplinks'), ('Management', 'L3 managed, enterprise aggregation'), ('Power', 'Dual AC')]),
]
slug = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')
path = 'public/catalog.json'
d = json.load(open(path)); prods = d['products']
# older BDCOM entries for the same models are replaced (their photos are kept as extra views)
old = {'bdcom-s2900-8t4x-8-port-gigabit-4x10g-sfp-managed-switch': 'S2900-8T4X-2AC',
       'bdcom-s1200-16p2g1s-16-port-unmanaged-poe-switch': 'S1200-16P2G1S',
       'bdcom-s1000-8p2f-8-port-unmanaged-poe-switch': 'S1000-8P2F'}
keep = {old[p['id']]: p['images'] for p in prods if p['id'] in old}
prods[:] = [p for p in prods if p['id'] not in old]
have = {p['id']: i for i, p in enumerate(prods)}
added = 0
for model, tail, key, price, specs in reversed(P):
    name = f'BDCOM {model} {tail}'; s = slug(name)
    imgs = (I[key] if key else []) + keep.get(model, [])
    kind = 'PoE' if ('PoE' in tail) else 'Non-PoE'
    e = {'id': s, 'slug': s, 'name': name, 'brand': 'BDCOM', 'categoryId': 'network', 'subcategory': 'Switch',
         'price': price, 'originalPrice': 0, 'stock': 5, 'newArrival': True, 'images': imgs,
         'specs': [{'key': 'Model', 'value': model}, {'key': 'Type', 'value': kind}] + [{'key': k, 'value': v} for k, v in specs],
         'warranty': '2-Year Brand Warranty'}
    if s in have: prods[have[s]] = e
    else: prods.insert(0, e); added += 1
json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('added', added, 'total', len(prods), 'models', len(P))
