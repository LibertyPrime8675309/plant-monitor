# Weather data for the working test, from the running test copy of the app (mock server on 8080).
import json, urllib.request, datetime as dt
g = lambda u: json.load(urllib.request.urlopen('http://127.0.0.1:8080' + u, timeout=60))
W = g('/api/weather'); out = {}
out['days'] = W['forecast']['days']; out['fetched'] = W['forecast']['fetched_at']
out['info'] = {'db_mb': W['db_mb'], 'enabled': W['enabled'], 'background': W['background'], 'daily': W['daily'], 'status': W.get('status')}
out['places'] = [{k: p.get(k) for k in ('id', 'name', 'count', 'first', 'last', 'daily_count', 'daily_first', 'is_home', 'enabled', 'lat', 'lon', 'tz', 'last_ok', 'last_run', 'updated_at') if k in p} for p in W['places']]
print('place keys', sorted(W['places'][0].keys()))
out['runs'] = [{k: r[k] for k in ('ran_at', 'ok', 'kind', 'trigger', 'hourly_new', 'daily_new', 'error', 'range_start', 'range_end')} for r in g('/api/weather/runs')]
rows, page = [], 1
while True:
    d = g(f'/api/weather/table?per=1000&page={page}&order=asc'); rows += d['rows']; 
    if page >= d['pages']: break
    page += 1
rows.sort(key=lambda r: r['when']); print(len(rows), rows[0]['when'], rows[-1]['when'], d['total'])
t0 = dt.datetime.strptime(rows[0]['when'], '%Y-%m-%d %H:%M')
off = [int((dt.datetime.strptime(r['when'], '%Y-%m-%d %H:%M') - t0).total_seconds() // 3600) for r in rows]
print('contiguous', off == list(range(len(rows))), 'dups', len(off) - len(set(off)), 'humidity==temp', all(r['relative_humidity_2m'] == r['temperature_2m'] for r in rows), 'rain', {r['rain'] for r in rows}, {r['precipitation'] for r in rows}, 'par/temp', {round(r['par'] / r['temperature_2m'], 2) for r in rows[:50]})
out['hourly'] = {'t0': rows[0]['when'], 'off': None if off == list(range(len(rows))) else off, 'temp': [r['temperature_2m'] for r in rows], 'rh': None if all(r['relative_humidity_2m'] == r['temperature_2m'] for r in rows) else [r['relative_humidity_2m'] for r in rows], 'par': [r['par'] for r in rows], 'rain': [r['rain'] for r in rows] if any(r['rain'] for r in rows) else None}
cat = g('/api/weather/catalog'); out['catalog'] = {'hourly': sum(1 for c in cat if c['kind'] == 'hourly'), 'daily': sum(1 for c in cat if c['kind'] == 'daily'), 'groups': sorted({c['group'] for c in cat})}
out['monthly'] = g('/api/weather/monthly')
out['expected'] = [['Oct', 57, 82, 0.5, 68, 50], ['Nov', 47, 70, 1, 71, 53], ['Dec', 39, 62, 5, 72, 55], ['Jan', 38, 61, 8, 72, 55], ['Feb', 41, 65, 4, 72, 51], ['Mar', 48, 72, 1, 71, 48]]      # the 30-year averages the app's own page shows for Round Rock, TX
fd = g('/api/frost/dates'); out['frost'] = {'now': fd['now'], 'need': fd['need'], 'ready': fd['ready'], 'winters': fd['winters']}
m = g('/api/meta'); print('meta keys', [k for k in m if 'zone' in k.lower() or 'heat' in k.lower()], json.dumps(m.get('zone'))[:300], json.dumps(m.get('heat'))[:200])
out['zone'] = m.get('zone')
s = g('/api/sensors'); out['sensors'] = {'metrics': s['metrics'], 'quiet': s['quiet_default']}
json.dump({'wx': out}, open('data/extra5.json', 'w'), ensure_ascii=False, separators=(',', ':')); import os; print(os.path.getsize('data/extra5.json'))
print(json.dumps(out['days'])[:700]); print(out['info'], out['places'], out['runs'][:2], out['frost'], out['catalog'])
