# Pages that moved or were renamed in the round of November 25 (third): old name -> how to reach it now
import json
MOVED = {'Grow lights': "S.su='lights';go('supplies')", 'Pots and mixes': "S.su='pots';go('supplies')"}
RENAMED = {'Photos': 'Unsorted photos', 'Labels': 'Print labels'}
async def subnav(pg, name):
    if name in MOVED: return await pg.evaluate(MOVED[name])
    n = RENAMED.get(name, name)
    ok = await pg.evaluate("(n => { for (const [k, , subs] of MAIN) if (subs.includes(n)) { go(k, { sub: n }); return true; } return false; })(%s)" % json.dumps(n))
    if not ok: raise Exception('no page called ' + n)
