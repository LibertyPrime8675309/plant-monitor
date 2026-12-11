# The other hourly measurements the app keeps, for the working test's table columns and charts, from the running test copy (mock server on 8080).
# In the test record each of them is either the hour's temperature again, the hour's rain, or nothing: the file records which, so the page can show them without 58 copies of one number.
import json, urllib.request
g = lambda u: json.load(urllib.request.urlopen('http://127.0.0.1:8080' + u, timeout=60))
rows, page = [], 1
while True:
    d = g(f'/api/weather/table?per=1000&page={page}'); rows += d['rows']
    if page >= d['pages']: break
    page += 1
cols = d['columns']; print(len(rows), len(cols))
out = []
for c in cols:
    k = c['key']; vals = [r.get(k) for r in rows]
    if all(v == r['temperature_2m'] for v, r in zip(vals, rows)): how = 't'
    elif all(v == r['rain'] for v, r in zip(vals, rows)): how = 'r'
    elif all(v == r['par'] for v, r in zip(vals, rows)): how = 'p'
    elif all(v is None for v in vals): how = 'n'
    elif all(v == 0 for v in vals): how = '0'
    else: how = '?' + json.dumps(vals[:5])
    unit = c['unit'] if c['unit'] in ('°F', 'inch') and not any(x in k for x in ('probability', 'hours')) else ''
    out.append({'k': k, 'l': c['label'], 'u': unit, 'g': c['group'], 'how': how})
import collections; print(collections.Counter(x['how'][0] for x in out)); print([x for x in out if x['how'][0] in '?np0r'])
print(collections.Counter(x['g'] for x in out)); print([(x['k'], x['l'], x['u']) for x in out][:14])
json.dump({'wxcat': out}, open('data/extra6.json', 'w'), ensure_ascii=False, separators=(',', ':'))
