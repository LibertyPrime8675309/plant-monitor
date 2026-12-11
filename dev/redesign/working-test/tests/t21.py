import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; pg = await b.new_page(viewport={'width': 1920, 'height': 1100}); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(500); E = pg.evaluate
        top = "Math.round(document.querySelector('.pop').scrollTop)"
        async def menu(name, opener, picks):
            await pg.click(opener); await pg.wait_for_timeout(150); out = []; n = await E("document.querySelectorAll('.pop input:not([disabled])').length")
            for i in picks:
                box = pg.locator('.pop input:not([disabled])').nth(i if i >= 0 else n + i); t = await box.evaluate("x => x.parentNode.innerText.trim()"); await box.scroll_into_view_if_needed(); await pg.wait_for_timeout(60); a = await E(top); await box.click(); await pg.wait_for_timeout(200); out.append((t, a, await E(top), await E("!!document.querySelector('.pop')")))
            print(f'   {name} ({n} boxes): scroll before -> after each choice, menu still open:', out)
            for i in picks: await pg.locator('.pop input:not([disabled])').nth(i if i >= 0 else n + i).click(); await pg.wait_for_timeout(120)
            print('     put back, scroll now', await E(top)); await pg.mouse.click(900, 40); await pg.wait_for_timeout(150)
        await pg.click('.nav a.m[data-go=weather]'); await pg.click('.nav a.s:has-text("History")'); await pg.wait_for_timeout(300)
        await menu('Measurements', '[data-pop=wxm]', [25, 44, -1])
        await pg.click('.tabs button:has-text("Every hour")'); await pg.wait_for_timeout(300); await menu('Every hour, Columns', 'main .tools [data-pop^=cols]', [30, -1])
        await pg.click('.nav a.m[data-go=plants]'); await pg.wait_for_timeout(300); await menu('Plants, Columns', '#tools [data-pop]', [9, -1])
        await pg.click('.nav a.m[data-go=care]'); await subnav(pg, 'Grow lights'); await pg.wait_for_timeout(300); await menu('Your lights, Columns', 'main .tools [data-pop^=cols]', [6, -1])
        print('ERRORS', errs); await b.close()
asyncio.run(main())
