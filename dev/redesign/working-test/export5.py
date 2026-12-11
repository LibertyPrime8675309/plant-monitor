# The Library's species, for the working test's search, from the running test copy of the app (mock server on 8080).
import json, urllib.request
g = lambda u: json.load(urllib.request.urlopen('http://127.0.0.1:8080' + u, timeout=30))
rows, off = [], 0
while True:
    d = g(f'/api/library/browse?limit=48&offset={off}'); rows += d['results']; off += len(d['results'])
    if not d['results'] or off >= d['total']: break
out = {'library': [{'n': x.get('common_name') or '', 's': x['scientific_name'], 'f': x.get('family') or '', 'k': x.get('kind') or '', 'kd': x.get('kingdom') or ''} for x in rows]}
json.dump(out, open('data/extra4.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(out['library']), out['library'][:3], sorted({x['k'] for x in out['library']}))
