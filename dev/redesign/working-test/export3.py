import json, urllib.request, os
B = 'http://localhost:8080/api/'
def get(u): return json.load(urllib.request.urlopen(B + u))
w = get('where'); ly = get('layouts'); one = get('layouts/1')
IT = ('id', 'kind', 'name', 'plant', 'shape', 'x', 'y', 'z', 'w', 'd', 'h', 'locked', 'need', 'hours', 'dim_pct', 'near_in', 'far_in', 'pts', 'light_id', 'owned')
def item(i): return {k: i[k] for k in IT if i.get(k) is not None}
out = {
 'places': {'homes': [{'id': h['home']['id'], 'name': h['home']['name'], 'country': h['home']['country'], 'tz': h['home']['tz'], 'season': h['home']['season'], 'main': bool(h['home']['is_home']),
    'areas': [{'id': a['id'], 'name': a['name'], 'site': a['site'], 'side': a['side'], 'sheltered': a['sheltered'], 'spots': [{'id': s['id'], 'name': s['name'], 'sheet': s['sheet']} for s in a['spots']]} for a in h['areas']]} for h in w['homes']]},
 'layouts': [{'id': L['id'], 'name': L['name'], 'pid': L['pid'], 'spot_id': L.get('spot_id'), 'area_id': L.get('area_id'), 'w': L['width_in'], 'd': L['depth_in'], 'h': L['height_in'], 'grid': L['grid_in'], 'snap': L['snap'], 'clear': L['clear_in'], 'changed': L['updated_at'][:10], 'items': [item(i) for i in L['items']]} for L in [get(f"layouts/{x['id']}") for x in ly['layouts']]],
 'layplaces': [{'kind': p['kind'], 'label': p['label'], 'home': p['home'], 'pid': p['pid'], 'words': p['words'], 'w': p['start']['width_in'], 'd': p['start']['depth_in'], 'h': p['start']['height_in'], 'items': [item(i) for i in p['start']['items']]} for p in ly['places']],
 'lamps': [{'id': l['id'], 'name': l['name'], 'w': l['w'], 'd': l['d'], 'h': l['h'], 'shape': l['shape'], 'hours': l['hours'], 'near_in': l['near_in'], 'far_in': l['far_in'], 'pts': l['item'].get('pts') or [], 'owned': l['item'].get('owned')} for l in one['lights']],
 'grids': ly['grids']}
json.dump(out, open('data/extra2.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize('data/extra2.json'), len(out['lamps']), [(l['name'], l['owned'], len(l['pts'])) for l in out['lamps']][:4], [(p['label'], p['pid'], len(p['items'])) for p in out['layplaces']][:6])
print(json.dumps(out['layplaces'][2]['items'][:2])[:600])
