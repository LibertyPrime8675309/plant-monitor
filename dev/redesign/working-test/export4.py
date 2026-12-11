# Care data for the working test, from the running test copy of the app (mock server on 8080).
import json, urllib.request
g = lambda u: json.load(urllib.request.urlopen('http://127.0.0.1:8080' + u, timeout=30))
out = {}
pr = g('/api/prep')
ratings = sorted({m['rating'] for p in pr['plants'] for m in p['methods']}); whys = []
def wi(t):
    if t not in whys: whys.append(t)
    return whys.index(t)
out['prep'] = {'keep_days': pr['keep_apart_days'], 'words': pr['status_words'], 'ratings': ratings, 'whys': whys, 'methods': [{'key': m['key'], 'title': m['title'], 'steps': m['steps']} for m in pr['methods']],
               'plants': {p['code']: {'status': p['status'], 'rate': [ratings.index(m['rating']) for m in p['methods']], 'why': [wi(m['reason']) if m['rating'] == 'Best' else -1 for m in p['methods']], 'moved_in': p['moved_in'], 'keep_until': p['keep_until']} for p in pr['plants']}}
t = g('/api/turning'); out['turn'] = {'every': t['every'], 'choices': t['choices'], 'why': {p['code']: p['why'] for p in t['plants']}}
r = g('/api/repotting'); out['repot'] = {'choices': r['choices'], 'words': r['season']['words'], 'from': r['season']['from'], 'to': r['season']['to'], 'year': r['season']['year'],
                                         'plants': {p['code']: {'months': p['months'], 'why': p['why'], 'growth': p['growth']} for p in r['plants']}, 'left_out': {p['code']: p['why'] for p in r['left_out']}}
rm = g('/api/reminders'); out['repeats'] = rm['repeats']
c = g('/api/checkup'); out['checkup'] = {'due_days': c['due_days'], 'poor_days': c['poor_days'], 'every': {p['code']: p['every'] for p in c['plants'] if p['every'] != c['due_days']}}
rh = g('/api/rhythm'); out['rhythm'] = {'window': rh['window'], 'min_gaps': rh['min_gaps'], 'max_gap': rh['max_gap'], 'codes': [p['code'] for p in rh['plants']]}
fn = g('/api/fertilizer/needs'); out['feed'] = {p['code']: [p['ratio_text'], p['strength']] for p in fn['needs']}
cmp_ = g('/api/lights/compare'); keep = ['id', 'name', 'brand', 'kind', 'count', 'watts', 'ppfd', 'area_sqft', 'dli', 'per_watt', 'direction', 'source', 'source_words', 'status', 'kelvin', 'cri', 'dimmable', 'timer', 'needs_socket', 'size', 'mount_kind', 'chart', 'price', 'lumens', 'beyond']
out['lights'] = {'rows': [{k: x.get(k) for k in keep} | {'doubt': next((v for k, v in x.items() if isinstance(v, str) and v.startswith('Doubtful')), None)} for x in cmp_['rows']], 'at': cmp_['choices'], 'hours': cmp_['hours_choices'], 'mounts': cmp_['mount_kinds'], 'directions': cmp_['directions']}
L = g('/api/lights')
out['lights']['plan'] = [{'name': s['name'], 'light': s['light'], 'light_id': s['light_id'], 'units': s['units'], 'band': s['band'], 'dli': s['dli'], 'ppfd': s['ppfd'], 'distance_in': s['distance_in'], 'hours': s['hours'], 'dim_pct': s['dim_pct'], 'area_sqft': s['area_sqft'], 'crowded': s['crowded'], 'timer': s['timer_note'],
                          'plants': [{'code': p['code'], 'lo': p['lo'], 'hi': p['hi'], 'verdict': p['verdict_word']} for p in s['plants']], 'steps': [{'when': x['when'], 'hours': x['hours'], 'distance_in': x['distance_in'], 'dli': x['dli']} for x in s['steps']]} for s in L['plan']]
out['lights']['unplaced'] = [{'code': p['code'], 'lo': p['lo'], 'hi': p['hi'], 'why': p['why']} for p in L['unplaced']]
out['lights']['candidates'] = [p['code'] for p in L['candidates']]
out['lights']['places'] = [{'id': p['id'], 'label': p['label']} for p in L['places']]
m = g('/api/mixes'); out['mixes'] = {'amendments': [{k: a.get(k) for k in ['id', 'name', 'role', 'holds_water', 'airy', 'lasts_months', 'feeds', 'weight', 'ph', 'notes']} for a in m['amendments']], 'roles': m['roles'], 'scale': m['scale'], 'feeds': m['feeds'], 'weight': m['weight'], 'ph': m['ph'], 'wants': m['mix_wants']}
ct = g('/api/containers'); out['pots'] = {'materials': ct['materials'], 'shapes': ct['shapes']}
out['winter'] = {'act': [['About 38°F, clear and calm', 'Frost possible in low spots. Cover tender plants with frost cloth, or move them under the porch roof.'], ['32°F or below', 'Move cold-sensitive pots under cover (garage or covered porch). Cover everything else with frost cloth to the ground.'], ['25°F or below, or a freeze of several days', 'Everything tender comes inside. Hardy plants get frost cloth and mulch.']],
                 'rules': ['Water the day before a freeze (moist soil holds heat), but do not water frozen soil.', 'Use frost cloth or fabric, never plastic touching leaves. Drape it to the ground over a frame, weigh down the edges, and take it off above 35°F.', 'Pots are the most at risk: group them against the south or east wall under the roof, pile mulch around them, and wrap them with burlap if needed.', 'Do not feed with nitrogen in winter. Do not prune frost-browned growth until after the last frost (mid-March).', 'Shut off drip lines and drain them before a hard freeze; cover spigots and unhook hoses.', 'Moving plants in: rinse the leaves, inspect for pests, keep them apart, put them by the brightest window or a grow light, expect some leaf drop, and do not repot or feed.']}
json.dump({'care': out}, open('data/extra3.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(json.dumps(out)), {k: len(json.dumps(v)) for k, v in out.items()})
print(out['lights']['rows'][0]); print(json.dumps(out['mixes']['amendments'][:2])); print([ (r['name'], r['doubt']) for r in out['lights']['rows'] if r['doubt']])
print(json.dumps(out['prep']['plants']['P-009'])[:600], ratings, len(whys))
