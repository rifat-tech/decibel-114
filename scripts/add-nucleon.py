# Adds Nucleon Security EDR / MDR (nucleon-security.com) to public/catalog.json. Licensed per endpoint, price TBA.
import json, re
U = 'https://nucleon-security.com/'
P = [
 ('Nucleon EDR Zero Trust Endpoint Detection & Response (per endpoint licence)',
  [U + 'images/overview-edr.png', U + 'images/investigation.png', U + 'edr-paradigm-en.png'],
  [('Type', 'Endpoint Detection & Response (EDR), single agent'), ('Protection', 'Zero Trust engine that checks every process, network and data action in real time'),
   ('Malware detection', 'AI / machine-learning detection of unknown malware and ransomware'), ('Response', 'Remote isolation, process kill, file retrieval, memory dump'),
   ('Remediation', 'System clean-up and rollback of lost or encrypted data'), ('Vulnerability management', 'CVE alerts for vulnerable programs on endpoints'),
   ('Visibility', 'Network traffic analysis, process investigation, graphical attack view, SIEM export'),
   ('Platforms', 'Windows, Linux, macOS'), ('Deployment', 'Cloud or on-premise console'), ('Licensing', 'Annual subscription per endpoint')]),
 ('Nucleon CyclonShield MDR 24/7 Managed Detection & Response (per endpoint)',
  [U + 'images/network.gif', U + 'images/investigation.png'],
  [('Type', 'Managed Detection & Response (MDR) service on Nucleon EDR'), ('Monitoring', '24/7 by Nucleon security analysts with AI triage'),
   ('Response', 'Ultra-fast attack containment, remediation and system restore'), ('Reporting', 'Detailed incident reports and recommendations'),
   ('Includes', 'Zero Trust hardening, malware detection, vulnerability management, remote actions'), ('Licensing', 'Annual subscription per endpoint')]),
]
slug = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')
path = 'public/catalog.json'
d = json.load(open(path)); prods = d['products']; have = {p['id']: i for i, p in enumerate(prods)}
for name, imgs, specs in reversed(P):
    s = slug(name)
    e = {'id': s, 'slug': s, 'name': name, 'brand': 'Nucleon Security', 'categoryId': 'office', 'subcategory': 'Software',
         'price': 0, 'originalPrice': 0, 'stock': 0, 'priceNote': 'TBA', 'newArrival': True, 'images': imgs,
         'specs': [{'key': k, 'value': v} for k, v in specs], 'warranty': 'Subscription with vendor support'}
    if s in have: prods[have[s]] = e
    else: prods.insert(0, e)
json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', len(prods))
