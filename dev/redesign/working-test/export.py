import json, urllib.request, io, base64, os
from PIL import Image, ImageOps
B = 'http://localhost:8080/api/'
def get(u): return json.load(urllib.request.urlopen(B + u))
PH = '/home/claude/work/data/photos/'
plants = get('plants'); water = {w['code']: w for w in get('water')['plants']}; groups = get('groups')['groups']; reqs = get('requests'); where = get('where'); frost = get('frost')
KEEP = '''code common_name scientific_name aliases plant_type family genus status site location container area_id spot_id home_id pot_size height_in acquired_on notes
health_rating health_summary health_observations health_steps winter_plan winter_steps pet_safety danger_animals danger_humans id_confidence id_basis id_alternatives id_improve
light_summary light_hours light_notes dli_low dli_high par_low par_high water_every_days water_notes soil_medium soil_moisture_low soil_moisture_high soil_ph_low soil_ph_high
temp_ideal_low temp_ideal_high temp_damage_below temp_lethal_below temp_damage_above temp_notes humidity_low humidity_high humidity_notes
fertilizer fert_every_days fert_from_month fert_to_month fert_strength npk_ratio nutrients pests_watch pests_current pest_steps propagation sources
native_range growth_habit growth_rate lifespan bloom fruit height_pot width_pot height_ground width_ground zone_low zone_high heat_zone_low heat_zone_high indoor_setup created_at updated_at'''.split()
out = []; n = 0; pmap = {}
for p in plants:
    d = get('plants/' + p['code']); r = {k: d.get(k) for k in KEEP if d.get(k) not in (None, '')}
    w = water.get(p['code'], {}); r['water'] = {k: w.get(k) for k in ('state', 'every', 'next', 'overdue', 'last_water', 'why', 'weather') if w.get(k) is not None}
    tl = get('plants/' + p['code'] + '/timeline'); r['events'] = [{'at': e['at'][:10], 'title': e.get('title') or '', 'by': (e.get('by') or '').split(' (')[0], 'kind': e.get('kind')} for e in tl['events'][:10]]
    r['groups'] = [g['name'] for g in groups if p['code'] in g['codes']]
    r['requests'] = [{'id': q['id'], 'text': q['text'], 'kind': q['kind']} for q in reqs if q['plant_code'] == p['code'] and not q['done']]
    ph = sorted(d.get('photos') or [], key=lambda x: (-x.get('is_primary', 0), x['added_at'])); r['photos'] = []
    for i, x in enumerate(ph):
        f = PH + x['file']
        if not os.path.exists(f): continue
        im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        if x['file'] not in pmap:
            n += 1; pmap[x['file']] = n; big = im.copy(); big.thumbnail((800, 800)); big.save(f'p/{n}.jpg', quality=70, optimize=True)
        r['photos'].append({'n': pmap[x['file']], 'cap': x.get('caption') or '', 'at': x['added_at'][:10]})
        if i == 0:
            t = ImageOps.fit(im, (80, 80)); b = io.BytesIO(); t.save(b, 'JPEG', quality=62, optimize=True); r['thumb'] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    out.append(r)
meta = {'where': where, 'groups': [{'name': g['name'], 'codes': g['codes']} for g in groups], 'nights': [{'date': x['date'], 'low': x['low'], 'high': x['high']} for x in frost['nights']], 'place': frost.get('place'), 'margin': frost.get('margin'), 'today': '2026-11-21', 'version': '1.57.0'}
with open('data/plants.json', 'w') as f:
    f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in out) + '\n]\n')
json.dump(meta, open('data/meta.json', 'w'), ensure_ascii=False)
print(len(out), n, os.path.getsize('data/plants.json'), os.path.getsize('data/meta.json'))
