# Screenshots of every screen with the sample tasks. Run from the repo: python3 tests/shots.py
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'tests', 'shots'); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--bind', '127.0.0.1'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
errors = []
n = [0]
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        def page(w=390, h=844, hash=''):
            pg = br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=False)
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and errors.append(m.text))
            pg.goto('http://127.0.0.1:8766/tests/view.html' + hash)
            pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(900)
            return pg
        def shot(pg, name, wait=500):
            pg.wait_for_timeout(wait); n[0] += 1
            pg.screenshot(path=f'{out}/{n[0]:02d}-{name}.png')
        def center(pg, sel):
            b = pg.locator(sel).first.bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        pg = page()
        shot(pg, 'today')
        # hold a task and slide to Tomorrow
        x, y = center(pg, '.row[data-id="t3"] .rb')
        pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(650)
        tx, ty = center(pg, '.pet[data-p="tomorrow"]'); pg.mouse.move(tx, ty, steps=6)
        shot(pg, 'hold-petals', 300)
        pg.mouse.up(); shot(pg, 'moved-tomorrow', 500)
        pg.click('[data-act="undo"]'); pg.wait_for_timeout(300)
        # swipe right to finish
        x, y = center(pg, '.row[data-id="t5"] .rb')
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 60, y, steps=4); pg.mouse.move(x + 150, y, steps=4)
        shot(pg, 'swipe', 100); pg.mouse.up(); shot(pg, 'swiped-done', 700)
        # check one off with its circle
        pg.click('.row[data-id="t4"] .chk'); shot(pg, 'checking', 200); shot(pg, 'checked', 900)
        # spin the outer ring
        x, y = center(pg, '.bub.l2[data-v="home"]')
        pg.mouse.move(x, y); pg.mouse.down()
        for i in range(1, 9): pg.mouse.move(x + i * 10, y - i * 16); pg.wait_for_timeout(16)
        pg.mouse.up(); shot(pg, 'wheel-spun', 500)
        pg.click('.hub'); shot(pg, 'add-empty')
        pg.fill('#addta', 'Call Jamie about the parts order tomorrow 9am #work !high'); shot(pg, 'add-typed')
        pg.click('#addgo'); shot(pg, 'added')
        pg.click('.bub[data-v="upcoming"]'); shot(pg, 'upcoming', 800)
        pg.click('.bub[data-v="today"]'); pg.wait_for_timeout(500)
        pg.click('.row[data-id="t1"] .rb'); shot(pg, 'detail')
        pg.evaluate("document.getElementById('ds').scrollTop = 400"); shot(pg, 'detail-lower', 200)
        pg.click('[data-act="focus"]'); shot(pg, 'focus', 1200)
        pg.click('[data-act="home"]'); pg.wait_for_timeout(400)
        pg.click('.bub[data-act="search"]'); shot(pg, 'search')
        pg.fill('#sq', 'quote'); shot(pg, 'search-quote')
        pg.click('[data-act="home"]'); pg.wait_for_timeout(400)
        pg.click('.prog'); shot(pg, 'week', 1300)
        pg.click('[data-act="home"]'); pg.wait_for_timeout(400)
        pg.click('[data-act="settings"]'); shot(pg, 'settings')
        pg.click('[data-act="colors"]'); shot(pg, 'colors')
        pg.click('[data-act="tmonth"][data-m="10"]'); pg.mouse.click(195, 20); shot(pg, 'october')
        pg.evaluate("App.open(JSON.stringify({ task: 't2', nag: true }))"); shot(pg, 'cant-miss', 700)
        pg.close()
        pg = page(hash='#fresh'); shot(pg, 'first-open'); pg.close()
        pg = page(360, 740); shot(pg, 'small-phone'); pg.close()
        br.close()
finally:
    srv.terminate()
print('errors:', errors if errors else 'none')
print(sorted(os.listdir(out)))
