import json, urllib.request, os, re
from PIL import Image, ImageOps
B = 'http://localhost:8080/api/'
def get(u): return json.load(urllib.request.urlopen(B + u))
PH = '/home/claude/work/data/photos/'
rv = get('review?year=2026'); fg = get('fungi'); pr = get('propagations'); todo = get('to-photograph'); un = get('photos/unassigned')
READY = dict(re.findall(r"'(\w+)':\s+dict\(label=.*?ready='([^']*)'\)", open('/home/claude/repo/plant-monitor/app/plantdb/propagation.py').read()))
loose = []
for i, x in enumerate(un, 1):
    im = ImageOps.exif_transpose(Image.open(PH + x['file'])).convert('RGB'); im.thumbnail((800, 800)); im.save(f'u/{i}.jpg', quality=70, optimize=True)
    loose.append({'u': i, 'cap': x.get('caption') or '', 'at': x['added_at'][:10]})
extra = {
  'review': {'year': rv['year'], 'totals': rv['totals'], 'weather': rv['weather'], 'place': rv['place'], 'plants': [{'code': p['code'], 'name': p['name'], 'trend': p['health']['trend'], 'hs': p['health']['start'], 'he': p['health']['end'], 'photos': p['photos']['n'], 'water': p['water'], 'fed': p['fed'], 'moves': [{'from': m['from'], 'to': m['to'], 'at': m['at'][:10]} for m in p['moves']], 'ans': p['requests']['answered'], 'asked': p['requests']['asked'], 'archived': p['archived'], 'new': p['new_this_year'], 'cold': p['cold_nights']} for p in rv['plants']]},
  'fungi': {'finds': [{k: f.get(k) or '' for k in ('code', 'name', 'scientific_name', 'id_status', 'found_on', 'place_kind', 'plant_code', 'place', 'substrate', 'underside', 'notes')} for f in fg['finds']], 'enums': {k: fg['enums'][k] for k in ('id_status', 'place_kind', 'substrate', 'underside')}},
  'props': {'items': [{'code': i['code'], 'parent': i['parent_code'], 'title': i['title'], 'species': i['species'], 'method': i['method'], 'count': i['count'], 'left': i['left'], 'lost': i['lost'], 'started': i['started_on'], 'every': i['check_every'], 'seen': i['last_seen'], 'status': i['status'], 'events': [], 'photos': [], 'notes': i['notes']} for i in pr['items']],
            'methods': {k: {'label': v['label'], 'check': v['check'], 'marks': [m['word'] for m in v['marks']], 'ready': READY.get(k, '')} for k, v in pr['methods'].items()}},
  'todo': [{'id': t['id'], 'label': t['label'], 'note': t.get('note') or ''} for t in todo if not t['done']],
  'loose': loose}
json.dump(extra, open('data/extra.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize('data/extra.json'), len(extra['todo']), len(loose), extra['props']['methods']['stem'], extra['fungi']['finds'][0])
sheet = Image.new('RGB', (7 * 260, 260), 'white')
for i in range(7): sheet.paste(ImageOps.fit(Image.open(f'u/{i + 1}.jpg'), (256, 256)), (i * 260 + 2, 2))
sheet.save('/home/claude/work/shots/loose.jpg', quality=80)
