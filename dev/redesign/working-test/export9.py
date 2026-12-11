# Settings, from the app's own test server on a fresh record (run: DATA_DIR=/tmp/pm2/data python3 dev/test/mock_server.py), into data/extra8.json as META.set
import json, re, urllib.request, time
B = 'http://127.0.0.1:8080/api/'
def get(u): return json.load(urllib.request.urlopen(B + u))
def post(u, body): r = urllib.request.Request(B + u, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'X-Editor': 'Ethan'}, method='POST'); return json.load(urllib.request.urlopen(r))
if not get('backups')['backups']:
    post('backups', {'photos': True, 'wait': True, 'note': 'Before repotting weekend'}); time.sleep(1.2); post('backups', {'photos': False, 'wait': True})
cut = lambda v, n=170: (v if len(v) <= n else v[:n].rstrip() + '…') if isinstance(v, str) else v
h = get('health'); j = get('jobs'); bk = get('backups'); pe = get('people'); pu = get('push'); fa = get('audit/facets'); iss = get('issues')
aud = [{k: cut(a[k]) for k in ('id', 'changed_at', 'changed_by', 'action', 'action_word', 'label', 'old_value', 'new_value', 'note', 'plant_code', 'plant_name', 'version')} for a in get('audit?limit=400')]
src = open('/home/claude/libertyprime8675309/plant-monitor/app/plantdb/audit.py').read()
kinds = [{'key': k, 'label': l, 'actions': re.findall(r"'([a-z_]+)'", acts)} for k, l, acts in re.findall(r"^    '([a-z]+)': \('((?:[^'\\]|\\.)*)', \(([^)]*)\)\),", src, re.M)]
kinds = [dict(k, label=k['label'].replace('\\"', '"')) for k in kinds] or [{'key': k['key'], 'label': k['label'], 'actions': []} for k in fa['kinds']]
w = open('/home/claude/libertyprime8675309/plant-monitor/app/static/js/words.js').read()
words = [[a, b, c.replace("\\'", "'")] for a, b, c in re.findall(r"\['([^']+)', '([^']+)', (?:'((?:[^'\\]|\\.)*)'|\"[^\"]*\"|null)\]", w)]
words += [[a, b, c] for a, b, c in re.findall(r"\['([^']+)', '([^']+)', \"([^\"]*)\"\]", w)]
out = {'set': {'health': {k: h[k] for k in ('version', 'plants', 'photos', 'readings', 'sensors', 'problems', 'data_bytes', 'db_bytes', 'disk_bytes', 'free_bytes', 'backup', 'weather', 'shops')},
  'schedule': j['schedule'], 'done': [{k: cut(d.get(k)) for k in d} for d in j['done']][:40],
  'backups': [{k: b[k] for k in ('file', 'bytes', 'kind', 'photos', 'weather', 'created_at', 'version', 'note', 'by', 'plants')} for b in bk['backups']], 'bk': {'settings': bk['settings'], 'freqs': bk['freqs'], 'photo_bytes': bk['photo_bytes'], 'db_bytes': bk['db_bytes'], 'free_bytes': bk['free_bytes'], 'keep_updates': bk['keep_updates']},
  'wx': {k: get('backups/weather')[k] for k in ('settings', 'freqs', 'combine_at', 'held_days')}, 'copy_keep': get('backups/copies')['keep'],
  'roles': pe['roles'], 'push': [{k: x[k] for k in ('key', 'label', 'help')} for x in pu['kinds']], 'issue_words': iss['status_words'],
  'audit': aud, 'aud': {'total': fa['total'], 'first': fa['first'], 'kinds': kinds, 'who': [[cut(x['name'], 90), x['count']] for x in fa['who']], 'fields': len(fa['fields'])}, 'words': words}}
# today in the working test is always November 21, 2026, and the test server stamps its made-up history with the hour it was started: move anything later than that day back by whole days, so nothing is dated in the future
import datetime
txt = json.dumps(out, ensure_ascii=False); late = sorted(set(re.findall(r'"(2026-1[12]-\d\dT\d\d:\d\d:\d\dZ)"', txt)))
shift = max(0, (datetime.date.fromisoformat(max(late)[:10]) - datetime.date(2026, 11, 20)).days) if late else 0
def back(m):
    d = datetime.datetime.strptime(m.group(1), '%Y-%m-%dT%H:%M:%SZ')
    return '"' + ((d - datetime.timedelta(days=shift)) if d.date() > datetime.date(2026, 11, 21) else d).strftime('%Y-%m-%dT%H:%M:%SZ') + '"'
out = json.loads(re.sub(r'"(2026-1[12]-\d\dT\d\d:\d\d:\d\dZ)"', back, txt)); print('moved back', shift, 'days')
json.dump(out, open('data/extra8.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(json.dumps(out)), len(aud), len(words), [k['key'] + ':' + str(len(k['actions'])) for k in kinds], out['set']['backups'], out['set']['done'][:2])
