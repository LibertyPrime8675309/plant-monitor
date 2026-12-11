# Shopping's stores and kinds, for the working test, from the app's own test server (dev/test/mock_server.py on 8080, a fresh record).
import json, urllib.request
g = lambda u: json.load(urllib.request.urlopen('http://127.0.0.1:8080' + u, timeout=30))
d = g('/api/shops'); keep = ('key', 'name', 'url', 'website', 'online', 'local', 'kind', 'platform', 'home_id_eff', 'home_name', 'carries', 'address', 'phone', 'hours', 'email', 'maps', 'enabled', 'sort')
out = {'shop': {'kinds': d['kinds'], 'hours': d['hours'], 'stores': [{k: x.get(k) for k in keep} for x in d['shops']]}}
json.dump(out, open('data/extra7.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out['shop']['stores'])); [print(' ', x['key'], '|', x['name'], '|', x['kind'], x['platform'], '| online', x['online'], 'local', x['local'], '|', x['home_name'], '|', x['carries'], '|', (x['address'] or '')[:40], '|', x['phone'], '|', (x['hours'] or '')[:30], '|', x['url'][:40]) for x in out['shop']['stores']]
print(d['kinds'])
