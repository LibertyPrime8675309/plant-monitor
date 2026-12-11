import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid', timeout=8000)
        T = lambda s: pg.evaluate(f"document.querySelector({s!r})?.innerText")
        print('count', await T('#tools strong'), '| tiles', (await T('#tiles')).replace('\n', ' '))
        print('row1', (await T('table.grid tbody tr')).replace('\n', ' | ')); print('foot', (await T('#tfoot')).replace('\n', ' '))
        await pg.screenshot(path='/home/claude/work/shots/01-table.png')
        # sort by health, then tile cover
        await pg.click('[data-sort=health]'); print('sorted health row1', (await T('table.grid tbody tr')).replace('\n', ' | ')[:120])
        await pg.click('[data-tile=cover]'); print('cover', await T('#tools strong'), (await T('#tfoot')).replace('\n', ' '))
        # tick two and bulk water
        await pg.click('[data-tile=cover]'); await pg.click('[data-sort=plant]')
        await pg.locator('[data-tick]').nth(1).click(); await pg.locator('[data-tick]').nth(2).click(); print('focus on tick', await pg.evaluate("document.activeElement.dataset.tick"))
        print('tools', (await T('#tools')).replace('\n', ' '))
        await pg.click('[data-bulk=water]'); print('toast', await T('#toast')); print('row2', (await pg.evaluate("document.querySelectorAll('table.grid tbody tr')[1].innerText")).replace('\n', ' | '))
        await pg.click('#toast [data-act=undo]'); print('after undo row2', (await pg.evaluate("document.querySelectorAll('table.grid tbody tr')[1].innerText")).replace('\n', ' | '))
        # filters
        await pg.click('details[data-fk=winter] summary'); await pg.check('[data-f=winter][value="Hardy outside"]'); print('winter filter', await T('#tools strong'))
        await pg.fill('#q', 'fig'); print('plus name', await T('#tools strong')); await pg.fill('#q', ''); await pg.click('[data-act=clearf]'); print('cleared', await T('#tools strong'))
        await pg.fill('#q', 'philo'); print('search', await T('#tools strong')); focused = await pg.evaluate("document.activeElement.id"); print('focus kept', focused); await pg.fill('#q', '')
        # columns
        await pg.click('[data-pop=cols]'); await pg.check('[data-col=pets]'); await pg.uncheck('[data-col=code]'); await pg.keyboard.press('Escape'); print('head', (await T('table.grid thead')).replace('\n', ' '))
        await pg.click('[data-view=pictures]'); await pg.wait_for_timeout(600); await pg.screenshot(path='/home/claude/work/shots/02-pictures.png'); await pg.click('[data-view=table]')
        # move dialog
        await pg.locator('[data-tick]').nth(0).click(); await pg.click('[data-bulk=move]'); await pg.select_option('dialog select[name=area]', label='Downstairs Living Room (Indoors)'); await pg.select_option('dialog select[name=spot]', label='Tall Brown Shelf'); await pg.screenshot(path='/home/claude/work/shots/03-move.png'); await pg.click('dialog button[type=submit]'); print('toast', await T('#toast')); print('row1', (await T('table.grid tbody tr')).replace('\n', ' | '))
        # sidebar tuck + filters tuck + hover
        await pg.keyboard.press('Control+Backslash'); print('tucked', await pg.evaluate("document.querySelector('#app').className"))
        await pg.mouse.move(4, 400); await pg.wait_for_timeout(350); print('peek', await pg.evaluate("document.querySelector('#app').className")); await pg.screenshot(path='/home/claude/work/shots/04-peek.png')
        await pg.mouse.move(800, 400); await pg.wait_for_timeout(700); print('unpeek', await pg.evaluate("document.querySelector('#app').className"))
        await pg.keyboard.press('Control+Shift+Backslash'); print('filters open?', await pg.evaluate("!!document.querySelector('.filters')")); await pg.screenshot(path='/home/claude/work/shots/05-closed.png')
        await pg.keyboard.press('Control+Backslash'); await pg.keyboard.press('Control+Shift+Backslash')
        # test controls
        await pg.click('[data-act=test]'); await pg.select_option('[data-low]', '61'); print('mild tiles', (await T('#tiles')).replace('\n', ' ')); await pg.screenshot(path='/home/claude/work/shots/06-mild.png'); await pg.select_option('[data-low]', '32'); print('frost tiles', (await T('#tiles')).replace('\n', ' ')); await pg.select_option('[data-low]', '47'); await pg.click('[data-act=test]')
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
