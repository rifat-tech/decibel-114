# Adds the Tipsoi attendance / access-control range (from the May 2026 Tipsoi device catalogue) to
# public/catalog.json. Prices are hidden ("Price will be shared soon"); photos are the official
# product images from tipsoi.pro.
import json, re, sys
IMG = 'https://tipsoi.pro/wp-content/uploads/2026/11/'
NOTE = 'Price will be shared soon'
DASH = 'Centralised dashboard with smart API integration'
P = [
  ('Tipsoi TF-80 Fingerprint & RFID Attendance Device (GPRS)', 'tipsoi-tf-80-2026.webp', [
    ('Authentication', 'Fingerprint, RFID card'), ('Fingerprint capacity', '3,000'), ('RFID capacity', '6,000 – 60,000'),
    ('Battery', 'Built-in battery, up to 4 hours backup'), ('Connectivity', 'GPRS (SIM) – real-time cloud sync'), ('Software', DASH)]),
  ('Tipsoi Prompt P40 Fingerprint & RFID Attendance Device', 'tipsoi-prompt-p40-2026.webp', [
    ('Authentication', 'Fingerprint, RFID card, PIN'), ('Fingerprint capacity', '1,000 / 1,500'), ('RFID capacity', '3,000'),
    ('Connectivity', 'USB host, Ethernet (LAN), Wi-Fi'), ('Software', DASH)]),
  ('Tipsoi Prompt P205 Face, Fingerprint & RFID Attendance Device', 'tipsoi-prompt-p205-2026.webp', [
    ('Authentication', 'Dynamic face, fingerprint, RFID card'), ('Face capacity', '1,500'), ('Fingerprint capacity', '1,500'), ('RFID capacity', '1,500'),
    ('Recognition speed', '≤ 0.6 sec'), ('Body', 'Slim body with touch keypad'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Prompt P310 Face, Fingerprint & RFID Attendance Device', 'tipsoi-prompt-p310-2026.webp', [
    ('Authentication', 'Dynamic face, fingerprint, RFID card'), ('Face capacity', '5,000'), ('Fingerprint capacity', '5,000'), ('RFID capacity', '5,000'),
    ('Recognition speed', '≤ 0.5 sec'), ('Body', 'Slim body with touch keypad'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 3 Pro Face Recognition Attendance Device', 'tipsoi-fastface-3-pro-2026.webp', [
    ('Authentication', 'Face, RFID card (13.56 MHz MIFARE)'), ('Face capacity', '2,000'), ('RFID capacity', '2,000'),
    ('Camera', 'Dual camera – infrared + RGB'), ('Display', '2.8-inch touchscreen'), ('Recognition speed', '< 0.1 sec'), ('Connectivity', 'Real-time sync with cloud server')]),
  ('Tipsoi Fastface 5 Lite Face Recognition Attendance Device', 'tipsoi-fastface-5-lite-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '10,000'), ('RFID capacity', '10,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Body', 'Sleek, slim, dark modern design'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 5 Face Recognition Attendance Device', 'tipsoi-fastface-5-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '50,000'), ('RFID capacity', '50,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Body', 'Premium-grade metal body'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 5 Pro Face Recognition Attendance & Access Control', 'tipsoi-fastface-5-pro-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('RFID capacity', '10,000 – 30,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.2 sec'), ('Body', 'Ultra-premium, modern design'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 5 Pro FP Face & Fingerprint Attendance & Access Control', 'tipsoi-fastface-5-pro-fp-d550.webp', [
    ('Authentication', 'Dynamic face, fingerprint, RFID card'), ('Fingerprint capacity', '3,000'), ('RFID capacity', '10,000 – 30,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.2 sec'), ('Body', 'Futuristic design'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 7 Face Recognition Attendance Device, 7-inch Display', 'tipsoi-fastface-7-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '30,000'), ('RFID capacity', '30,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.2 sec'), ('Display', '7-inch high-resolution display'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 7 Lite Face Recognition Attendance Device, 7-inch Display', 'tipsoi-fastface-7-lite-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '30,000'), ('RFID capacity', '30,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Display', '7-inch high-resolution display'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 8 Face Recognition Attendance Device, 8-inch Display', 'tipsoi-fastface-8-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face / RFID capacity', '50,000 – 100,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.2 sec'), ('Display', '8-inch high-resolution display'), ('Body', 'Robust metal body'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface 8 Lite Face Recognition Attendance Device, 8-inch Display', 'tipsoi-fastface-8-lite-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '30,000'), ('RFID capacity', '100,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Display', '8-inch high-resolution display'), ('Body', 'Sleek metal body'), ('Connectivity', 'Wi-Fi, LAN – direct cloud connectivity'), ('Software', DASH)]),
  ('Tipsoi Fastface Go Portable Face Attendance Device (GPRS)', 'tipsoi-fastface-go-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '50,000'), ('RFID capacity', '50,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Connectivity', 'GPRS (SIM) – real-time cloud sync'), ('Use', 'Works anywhere: offices, factories, remote sites, ships'), ('Software', DASH)]),
  ('Tipsoi Fastface Go Lite Portable Face Attendance Device (GPRS)', 'tipsoi-fastface-go-lite-2026.webp', [
    ('Authentication', 'Dynamic face, RFID card'), ('Face capacity', '10,000'), ('RFID capacity', '10,000'),
    ('Camera', 'Dual AI camera'), ('Recognition speed', '≤ 0.3 sec'), ('Connectivity', 'GPRS (SIM) – real-time cloud sync'), ('Use', 'Works anywhere: offices, factories, remote sites, ships'), ('Software', DASH)]),
]
slug = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')
path = 'public/catalog.json'
d = json.load(open(path))
prods = d['products']
# the old TF-80 entry (distributor photo, old price) is replaced by the new one
old = {'tipsoi-tf-80-smart-attendance-solution'}
prods[:] = [p for p in prods if p['id'] not in old]
have = {p['id'] for p in prods}
added = 0
for name, img, specs in P:
    s = slug(name)
    entry = {'id': s, 'slug': s, 'name': name, 'brand': 'Tipsoi', 'categoryId': 'security', 'subcategory': 'Access control',
             'price': 0, 'originalPrice': 0, 'stock': 0, 'priceNote': NOTE, 'newArrival': True,
             'images': [IMG + img], 'specs': [{'key': k, 'value': v} for k, v in specs], 'warranty': 'Official brand warranty'}
    if s in have: prods[:] = [entry if p['id'] == s else p for p in prods]
    else: prods.insert(0, entry); added += 1
json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('added', added, 'total', len(prods))
