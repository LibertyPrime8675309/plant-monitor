import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid')
        T = lambda s: pg.evaluate(f"document.querySelector({s!r})?.innerText")
        S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/{n}.png')
        await pg.click('[data-open="P-012"]'); await pg.wait_for_selector('.hero'); await pg.wait_for_timeout(500); await S('10-overview'); print('crumb', (await T('.crumb')).replace('\n', ' | ')); print('status', [x.replace('\n', ' ') for x in await pg.evaluate("[...document.querySelectorAll('.status')].map(x => x.innerText)")])
        await pg.click('[data-pa=water]'); print('after water', (await T('.status')).replace('\n', ' '), '|', (await T('#toast')).replace('\n', ' '))
        await pg.click('[data-pa=feed]'); await pg.click('dialog button[type=submit]'); await pg.wait_for_timeout(200); await S('11-care'); print('tl', (await T('.tl')).replace('\n', ' | ')[:200])
        await pg.click('[data-tab=about]'); await pg.wait_for_timeout(200); await S('12-about')
        await pg.click('[data-tab=photos]'); await pg.wait_for_timeout(500); await pg.click('.gal [data-photo="2"]'); await pg.wait_for_timeout(300); await pg.click('[data-pa=main]'); await pg.wait_for_timeout(500); print('main changed', (await T('.gal button')).replace('\n', ' ')); await S('13-photos')
        await pg.fill('[data-cap]', 'A test caption'); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(200); print('cap', (await T('.gal button')).replace('\n', ' '))
        await pg.keyboard.press(']'); print('next via ]', await T('.hero h1')); await pg.keyboard.press('['); print('back via [', await T('.hero h1'))
        await pg.click('[data-tab=overview]'); await pg.click('[data-pop=more]'); await S('14-more'); await pg.click('[data-pa=looked]'); print('toast', (await T('#toast')).replace('\n', ' '))
        await pg.click('[data-pa=edit]'); await pg.wait_for_selector('.edit'); await S('15-edit'); print('groups', (await T('.edit nav')).replace('\n', ' | '))
        await pg.select_option('[data-k=pot_size]', 'Small: fits in a bucket'); await pg.click('[data-k=container_note]'); print('saved', await T('#saved'), '| nav0', await T('#gc-0'), '| focus', await pg.evaluate("document.activeElement.dataset.k"))
        await pg.select_option('[data-k=_area]', label='Covered porch (Covered porch)'); print('area now', await pg.evaluate("document.querySelector('[data-k=_area]').selectedOptions[0].text"))
        await pg.click('[data-group="9"]'); await pg.select_option('[data-k=health_rating]', 'Good'); print('health tag', (await T('.tags')).replace('\n', ' '))
        await pg.click('[data-act=undo]'); print('after undo tags', (await T('.tags')).replace('\n', ' '))
        await pg.click('.bar [data-open]'); print('back on plant', await T('.hero h1'), '| where', (await pg.evaluate("[...document.querySelectorAll('dl.facts')].pop().innerText")).replace('\n', ' ')[:120])
        # add
        await pg.click('.nav a.m[data-go=plants]'); await pg.click('main .head button:has-text("Add a plant")'); await pg.wait_for_selector('.step'); await S('16-add')
        await pg.click('[data-act=addopen]'); print('no name', (await T('#toast')).replace('\n', ' '))
        await pg.fill('[data-add=name]', 'Jade plant'); await pg.fill('[data-add=sci]', 'Crassula ovata'); await pg.select_option('[data-add=area]', label='Downstairs Living Room (Indoors)'); print('name kept', await pg.input_value('[data-add=name]')); await pg.select_option('[data-add=spot]', label='Side Table')
        await pg.set_input_files('[data-newphotos]', '/home/claude/work/data/photos/img_b9_p012_3.jpg'); await pg.wait_for_selector('.prev img'); await S('17-add-filled')
        await pg.click('[data-act=addopen]'); await pg.wait_for_selector('.hero'); await pg.wait_for_timeout(300); print('added', await T('.hero h1'), (await T('.tags')).replace('\n', ' '), '|', (await T('#toast')).replace('\n', ' ')); await S('18-new-plant')
        await pg.click('.crumb .back'); await pg.fill('#q', 'jade'); print('in table', (await T('table.grid tbody')).replace('\n', ' | ')[:160])
        # persistence
        await pg.reload(); await pg.wait_for_selector('table.grid'); await pg.fill('#q', 'jade'); print('after reload', await T('#tools strong'))
        # soon pages
        await pg.click('.nav [data-go=care]'); print('soon', (await T('main')).replace('\n', ' | ')[:200]); await S('19-soon')
        await pg.click('.nav a.m[data-go=display]'); print('display', (await T('main h1')))
        # reset
        await pg.click('[data-act=test]'); await pg.click('[data-act=reset]'); await pg.click('dialog button[type=submit]'); print('reset', await T('#tools strong'))
        print('ERRORS', errs); await b.close()
asyncio.run(main())
