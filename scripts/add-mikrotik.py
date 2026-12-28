# Adds the MikroTik range listed by Star Tech (Dec 2026) to public/catalog.json, with specs and
# 1200 px product photos from mikrotik.com. Price: TBA.
import json, re
X = 'https://cdn.mikrotik.com/web-assets/rb_images/{}_xl.webp'
NOTE = 'TBA'
R, S, AP = 'Router', 'Switch', 'Access point & extender'
# model: (marketing name, type, subcategory, image ids, [specs])
P = {
 'RB941-2nD-TC': ('hAP lite TC', 'Small Home Wi-Fi Router', AP, [1766,1767,1768], 'CPU=QCA9533 650 MHz;RAM=32 MB;Ethernet=4 x 10/100;Wi-Fi=2.4 GHz Wi-Fi 4, 300 Mbit/s;RouterOS licence=Level 4;Max power=3.5 W'),
 'RB941-2nD': ('hAP lite', 'Home Wi-Fi Router & Access Point', AP, [1007], 'CPU=QCA9533 650 MHz;RAM=32 MB;Ethernet=4 x 10/100;Wi-Fi=2.4 GHz Wi-Fi 4, 300 Mbit/s;Power=USB powered;RouterOS licence=Level 4'),
 'RB750r2': ('hEX lite', '5-Port Ethernet Router', R, [1040,1041], 'CPU=QCA9533 850 MHz;RAM=64 MB;Ethernet=5 x 10/100;Body=Plastic case;RouterOS licence=Level 4'),
 'RB750Gr3': ('hEX', '5-Port Gigabit Ethernet Router', R, [1405,1406,1216], 'CPU=MT7621A dual-core 880 MHz;RAM=256 MB;Ethernet=5 x Gigabit;USB=1 x USB, microSD;RouterOS licence=Level 4'),
 'CRS305-1G-4S+IN': ('CRS305', '5-Port Desktop Switch with 4 SFP+ 10G', S, [1659,1660,1661], 'CPU=98DX3236 dual-core 800 MHz;RAM=512 MB;Ports=1 x Gigabit + 4 x 10G SFP+;OS=RouterOS / SwitchOS;Max power=18 W'),
 'CRS112-8P-4S-IN': ('CRS112', '8-Port Gigabit PoE Smart Switch with 4 SFP', S, [1466,1467], 'CPU=QCA8511 400 MHz;RAM=128 MB;Ports=8 x Gigabit PoE-out + 4 x SFP;OS=RouterOS L5;Max power=160 W'),
 'RB4011iGS+RM': ('RB4011', '10-Port Gigabit Rackmount Router with SFP+', R, [1633,1639,1640], 'CPU=AL21400 quad-core 1.4 GHz;RAM=1 GB;Ports=10 x Gigabit + 1 x 10G SFP+;PoE-out=Port 10;OS=RouterOS v7, L5'),
 'RB4011iGS+5HacQ2HnD-IN': ('RB4011 Wi-Fi', '10-Port Gigabit Dual-Band Wi-Fi Router', R, [1630,1632,1634], 'CPU=AL21400 quad-core 1.4 GHz;RAM=1 GB;Ports=10 x Gigabit + 1 x 10G SFP+;Wi-Fi=Dual band, 5 GHz Wi-Fi 5 1733 Mbit/s + 2.4 GHz 300 Mbit/s;OS=RouterOS v7, L5'),
 'RB1100AHx4': ('RB1100AHx4', '13-Port Gigabit Rackmount Router', R, [1344,1345,1346], 'CPU=AL21400 quad-core 1.4 GHz;RAM=1 GB;Ports=13 x Gigabit;Form factor=1U rackmount;OS=RouterOS L6'),
 'RB1100Dx4': ('RB1100AHx4 Dude Edition', '13-Port Gigabit Rackmount Router with M.2 Storage', R, [1285,1286,1330], 'CPU=AL21400 quad-core 1.4 GHz;RAM=1 GB;Ports=13 x Gigabit;Storage=60 GB M.2 drive for The Dude;Form factor=1U rackmount;OS=RouterOS L6'),
 'CCR2004-16G-2S+': ('CCR2004', '16-Port Gigabit Cloud Core Router with 2 SFP+', R, [2563,2565,2095], 'CPU=AL32400 quad-core 1.7 GHz;RAM=4 GB;Ports=16 x Gigabit + 2 x 10G SFP+;Form factor=1U rackmount;OS=RouterOS v7, L6'),
 'CCR2004-1G-12S+2XS': ('CCR2004', '12 x SFP+ 10G + 2 x SFP28 25G Cloud Core Router', R, [1935,1936,1937], 'CPU=AL32400 quad-core 1.7 GHz;RAM=4 GB;Ports=1 x Gigabit + 12 x 10G SFP+ + 2 x 25G SFP28;Form factor=1U rackmount;OS=RouterOS v7, L6'),
 'CRS326-24S+2Q+RM': ('CRS326', '24 x SFP+ 10G + 2 x QSFP+ 40G Cloud Router Switch', S, [1831,1832], 'Ports=24 x 10G SFP+ + 2 x 40G QSFP+ + 1 x 10/100 management;RAM=128 MB;OS=RouterOS v7 / SwitchOS;Form factor=1U rackmount'),
 'CCR2116-12G-4S+': ('CCR2116', '16-Core 12-Port Gigabit Router with 4 SFP+', R, [2625,2629,2632], 'CPU=AL73400 16-core 2 GHz;RAM=16 GB;Ports=13 x Gigabit + 4 x 10G SFP+;Form factor=1U rackmount;OS=RouterOS v7, L6'),
 'CCR1036-8G-2S+EM': ('CCR1036', '36-Core 8-Port Gigabit Rackmount Router', R, [1740,1741], 'CPU=TLR4-03680 36-core 1.2 GHz;RAM=8 GB;Ports=8 x Gigabit + 2 x 10G SFP+;Form factor=1U rackmount with LCD;OS=RouterOS L6'),
 'CCR2216-1G-12XS-2XQ': ('CCR2216', '100G Cloud Core Router, Dual PSU', R, [2122,2123,2124], 'CPU=AL73400 16-core 2 GHz;RAM=16 GB;Ports=1 x Gigabit + 12 x 25G SFP28 + 2 x 100G QSFP28;Power=Dual hot-swap PSU;OS=RouterOS v7, L6'),
 'RB931-2nD': ('hAP mini', '2.4 GHz Wireless Access Point', AP, [1283,1284], 'CPU=QCA9533 650 MHz;RAM=32 MB;Ethernet=3 x 10/100;Wi-Fi=2.4 GHz Wi-Fi 4, 300 Mbit/s;RouterOS licence=Level 4'),
 'RB951Ui-2nD': ('hAP', 'Wi-Fi Access Point Router', AP, [1059,1060], 'CPU=QCA9531 650 MHz;RAM=64 MB;Ethernet=5 x 10/100, PoE-out on port 5;Wi-Fi=2.4 GHz Wi-Fi 4, 300 Mbit/s;USB=1 x USB (3G/4G)'),
 'RBcAP2nD': ('cAP', '2.4 GHz Ceiling Access Point', AP, [1409,1358], 'CPU=QCA9533 650 MHz;RAM=64 MB;Ethernet=1 x 10/100;Wi-Fi=2.4 GHz dual chain, 300 Mbit/s;Power=802.3af/at PoE'),
 'RB750UPr2': ('hEX PoE lite', '5-Port Ethernet Router with 4 PoE-out', R, [1412,1085], 'CPU=QCA9531 650 MHz;RAM=64 MB;Ethernet=5 x 10/100, PoE-out on 4 ports;USB=1 x USB;RouterOS licence=Level 4'),
 'RB952Ui-5ac2nD-TC': ('hAP ac lite TC', 'Dual-Band Wi-Fi Router', AP, [1230,1231,1232], 'CPU=QCA9531 650 MHz;RAM=64 MB;Ethernet=5 x 10/100, PoE-out on port 5;Wi-Fi=Dual band, 5 GHz Wi-Fi 5 433 Mbit/s + 2.4 GHz 300 Mbit/s;USB=1 x USB'),
 'E50UG': ('hEX refresh', '5-Port Gigabit Ethernet Router', R, [2408,2409], 'CPU=EN7562CT dual-core 950 MHz;RAM=512 MB;Ethernet=5 x Gigabit;USB=1 x USB;OS=RouterOS v7, L4'),
 'RB951Ui-2HnD': ('RB951Ui-2HnD', '2.4 GHz Wi-Fi Access Point Router', AP, [902], 'CPU=AR9344 600 MHz;RAM=128 MB;Ethernet=5 x 10/100, PoE-out on port 5;Wi-Fi=2.4 GHz Wi-Fi 4, 300 Mbit/s;USB=1 x USB'),
 'RB760iGS': ('hEX S', '5-Port Gigabit Router with SFP', R, [1539,1540,1541], 'CPU=MT7621A dual-core 880 MHz;RAM=256 MB;Ports=5 x Gigabit + 1 x SFP;PoE-out=Port 5;USB=1 x USB, microSD'),
 'RBD52G-5HacD2HnD-TC': ('hAP ac²', 'Dual-Band Gigabit Wi-Fi Router', AP, [1468,1469,1470], 'CPU=IPQ-4018 quad-core 716 MHz;RAM=128 MB;Ethernet=5 x Gigabit;Wi-Fi=Dual band, 5 GHz Wi-Fi 5 867 Mbit/s + 2.4 GHz 300 Mbit/s;USB=1 x USB'),
 'RBcAPGi-5acD2nD': ('cAP ac', 'Dual-Band Ceiling / Wall Access Point', AP, [1447,1448,1449], 'CPU=IPQ-4018 quad-core 716 MHz;RAM=128 MB;Ethernet=2 x Gigabit (1 PoE-in, 1 PoE-out);Wi-Fi=Dual band, 5 GHz 867 Mbit/s + 2.4 GHz 300 Mbit/s;Mounting=Ceiling or wall'),
 'RBcAPGi-5acD2nD-XL': ('cAP XL ac', 'Dual-Band Ceiling / Wall Access Point', AP, [2099,2088,2089], 'CPU=IPQ-4018 quad-core 716 MHz;RAM=128 MB;Ethernet=2 x Gigabit (1 PoE-in, 1 PoE-out);Wi-Fi=Dual band, 5 GHz 867 Mbit/s + 2.4 GHz 300 Mbit/s;Coverage=Extended range antennas'),
 'RB960PGS': ('hEX PoE', '5-Port Gigabit Router with PoE-out and SFP', R, [1219,1220,1221], 'CPU=QCA9557 800 MHz;RAM=128 MB;Ports=5 x Gigabit + 1 x SFP;PoE-out=4 ports;USB=1 x USB'),
 'RB450Gx4': ('RB450Gx4', '5-Port Gigabit Router Board', R, [1533,1534], 'CPU=IPQ-4019 quad-core 716 MHz;RAM=1 GB;Ethernet=5 x Gigabit, PoE-out on port 5;Storage=512 MB;RouterOS licence=Level 5'),
 'RB2011UiAS-RM': ('RB2011', '10-Port Rackmount Router with SFP and LCD', R, [1505,1506], 'CPU=AR9344 600 MHz;RAM=128 MB;Ports=5 x Gigabit + 5 x 10/100 + 1 x SFP;PoE-out=Port 10;Form factor=1U rackmount with LCD'),
 'CRS125-24G-1S-IN': ('CRS125', '24-Port Gigabit Layer 3 Smart Switch', S, [797], 'CPU=AR9344 600 MHz;RAM=128 MB;Ports=24 x Gigabit + 1 x SFP;Display=LCD;OS=RouterOS L5'),
 'CSS610-8G-2S+IN': ('CSS610', '8-Port Gigabit Cloud Smart Switch with 2 SFP+', S, [1980,1981,1982], 'Ports=8 x Gigabit + 2 x 10G SFP+;OS=SwitchOS Lite;Max power=11 W;Body=Desktop metal case'),
 'CRS112-8G-4S-IN': ('CRS112', '8-Port Gigabit Layer 3 Smart Switch with 4 SFP', S, [1050,1051], 'CPU=QCA8511 400 MHz;RAM=128 MB;Ports=8 x Gigabit + 4 x SFP;OS=RouterOS L5;Body=Desktop case'),
 'L009UiGS-RM': ('L009', '8-Port Gigabit Rackmount Router with SFP', R, [2267,2268,2269], 'CPU=IPQ-5018 dual-core 800 MHz;RAM=512 MB;Ports=8 x Gigabit + 1 x 2.5G SFP;PoE-out=1 port;OS=RouterOS v7, L5'),
 'L009UiGS-2HaxD-IN': ('L009 Wi-Fi 6', '8-Port Gigabit Router with Wi-Fi 6', R, [2263,2264,2265], 'CPU=IPQ-5018 dual-core 800 MHz;RAM=512 MB;Ports=8 x Gigabit + 1 x 2.5G SFP;Wi-Fi=2.4 GHz Wi-Fi 6, 574 Mbit/s;OS=RouterOS v7, L5'),
 'RB3011UiAS-RM': ('RB3011', '10-Port Gigabit Rackmount Router with SFP and LCD', R, [1407,1101], 'CPU=IPQ-8064 dual-core 1.4 GHz;RAM=1 GB;Ports=10 x Gigabit + 1 x SFP;USB=USB 3.0;Form factor=1U rackmount with LCD'),
 'CSS326-24G-2S+RM': ('CSS326', '24-Port Gigabit Switch with 2 SFP+, SwOS', S, [1267,1268], 'Ports=24 x Gigabit + 2 x 10G SFP+;OS=SwitchOS;Form factor=1U rackmount;Max power=19 W'),
 'CRS318-16P-2S+OUT': ('netPower 16P', '16-Port Gigabit PoE Outdoor Switch with 2 SFP+', S, [1951,1953,1954], 'CPU=98DX226S dual-core 800 MHz;RAM=256 MB;Ports=16 x Gigabit PoE-out + 2 x 10G SFP+;Body=Outdoor weatherproof case;OS=RouterOS / SwitchOS'),
 'CRS309-1G-8S+IN': ('CRS309', '8 x SFP+ 10G Desktop / Rack Switch', S, [1730,1731,1732], 'CPU=98DX8208 dual-core 800 MHz;RAM=512 MB;Ports=1 x Gigabit + 8 x 10G SFP+;OS=RouterOS / SwitchOS;Max power=23 W'),
 'CCR2004-16G-2S+PC': ('CCR2004 PC', '16-Port Gigabit Passive-Cooling Cloud Core Router', R, [2634,2639,2644], 'CPU=AL32400 quad-core 1.2 GHz;RAM=4 GB;Ports=16 x Gigabit + 2 x 10G SFP+;Cooling=Passive, silent;OS=RouterOS v7, L6'),
 'CRS317-1G-16S+RM': ('CRS317', '16 x SFP+ 10G Managed Cloud Switch', S, [1324,2055], 'CPU=98DX8216 dual-core 800 MHz;RAM=1 GB;Ports=1 x Gigabit + 16 x 10G SFP+;Form factor=1U rackmount;OS=RouterOS / SwitchOS'),
 'CRS328-4C-20S-4S+RM': ('CRS328', '28-Port SFP Switch, 4 Combo + 4 SFP+', S, [1526,1528], 'CPU=98DX3236 dual-core 800 MHz;RAM=512 MB;Ports=20 x SFP + 4 x Combo (Gigabit/SFP) + 4 x 10G SFP+;Power=Dual PSU;OS=RouterOS / SwitchOS (dual boot)'),
 'CRS328-24P-4S+RM': ('CRS328', '24-Port Gigabit PoE Rackmount Switch with 4 SFP+', S, [1493,1494], 'CPU=98DX3236 800 MHz;RAM=512 MB;Ports=24 x Gigabit PoE-out + 4 x 10G SFP+;PoE budget=Up to 450 W;OS=RouterOS / SwitchOS'),
}
slug = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')
path = 'public/catalog.json'
d = json.load(open(path)); prods = d['products']
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
codes = {norm(m): m for m in P}
# older MikroTik entries for the same models are replaced (their photos are kept as extra views)
keep = {}
def model_of(p):
    n = norm(p['name'])
    for k in sorted(codes, key=len, reverse=True):
        if k in n: return codes[k]
rest = []
for p in prods:
    m = model_of(p) if 'mikrotik' in (p.get('brand', '') + p['name']).lower() else None
    if m: keep.setdefault(m, []).extend(p.get('images', []))
    else: rest.append(p)
prods[:] = rest
have = {p['id']: i for i, p in enumerate(prods)}
added = 0
for model, (mk, kind, sub, ids, specs) in reversed(list(P.items())):
    name = f'MikroTik {mk} {model} {kind}' if norm(mk) not in norm(model) else f'MikroTik {model} {kind}'
    s = slug(name)
    e = {'id': s, 'slug': s, 'name': name, 'brand': 'MikroTik', 'categoryId': 'network', 'subcategory': sub,
         'price': 0, 'originalPrice': 0, 'stock': 0, 'priceNote': NOTE, 'newArrival': True,
         'images': [X.format(i) for i in ids] + keep.get(model, []),
         'specs': [{'key': 'Model', 'value': model}] + [{'key': k, 'value': v} for k, v in (x.split('=', 1) for x in specs.split(';'))],
         'warranty': '1-Year Brand Warranty'}
    if s in have: prods[have[s]] = e
    else: prods.insert(0, e); added += 1
json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('added', added, 'replaced old', sum(1 for _ in keep), 'total', len(prods), 'models', len(P))
