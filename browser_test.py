from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,os,tempfile
web=(Path(__file__).resolve().parent/'index.html').as_uri()
folder=tempfile.TemporaryDirectory()
root=Path(folder.name)
(root/'logs').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None)
 errors=[]
 def run(width,path,extra='',shots=False,fail=False):
    print('testing',width,path,extra,flush=True)
    c=b.new_context(viewport={'width':width,'height':935},device_scale_factor=1.45,accept_downloads=True)
    p=c.new_page()
    p.set_default_timeout(9000)
    p.on('pageerror',lambda msg: errors.append(str(msg)))
    p.goto(web+extra)
    def button(t): p.get_by_role('button',name=t,exact=True).first.click()
    def main(): p.locator('.primary').click()
    def frame(name=''):
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if shots and name: assert p.locator('section').is_visible()
    def enter(n,method=None):
        p.locator('#number').fill(str(n));main()
        if method:
            if n==50 and width==390: p.reload(); p.wait_for_selector(".locked")
            method={'P':'I pooled all the people.','S':'I averaged the two rates.'}.get(method,method)
            button(method);main()
    def getstate():
        return p.evaluate('JSON.parse(localStorage.getItem(Object.keys(localStorage)[0]))')
    follow='visit=2' in extra
    if extra:
        main()
    if not follow:
        frame('intro')
        enter(50)
        if path=='hold':
            enter(50,'P')
        elif path=='equal':
            enter(50,'S')
        else: enter(26,'P')
        p.reload();p.wait_for_selector('h1')
        frame('Q2')
        if path=='pool':enter(52,'P');enter(68,'P')
        else:
            enter(40,'S')
            if path=='equal':enter(60,'S')
        frame('lab')
        assert getstate()['diagnosis']==path,getstate()
        if 'arm=B' not in extra:
            main()
            assert p.locator('.odds').is_visible()
            for _ in range(2):button('Add an A ticket')
            main()
        frame('half')
        assert '9 times' in p.locator('.explain').inner_text()
        main()
        if 'arm=B' not in extra:
            for _ in range(4):button('Remove an A ticket')
            main()
        frame('people')
        assert '26%' in p.locator('.odds').inner_text()
        main()
    for _ in range(2):
        frame()
        id=getstate()['page']
        mapping={'T1':(6,'1 : 1' if fail else '20 : 60'),'T2':(4,'1 : 1'),'D1':(8,'15 : 5'),'D2':(7,'1 : 1')}
        enter(*mapping[id])
    if not follow:
        frame('audit')
        button('4 / 4 / 4' if fail else '2 / 8 / 2');main();p.reload();p.wait_for_selector('.locked')
        button('Tickets per person are equal across stores.')
        main()
    frame('end')
    state=getstate()
    assert str(1 if fail else 2)+' of 2' in p.locator('h1').inner_text()
    if not follow: assert ('Review' if fail else 'Pass') in p.locator('.audit').inner_text()
    with p.expect_download() as f: p.get_by_role('button',name='Save my results').click()
    download=f.value
    file=root/'logs'/download.suggested_filename
    download.save_as(file)
    assert state==json.loads(file.read_text())
    c.close()
 run(1140,'equal',shots=True)
 run(390,'equal',shots=True)
 run(320,'hold',fail=True)
 run(768,'pool')
 run(1140,'fit',extra='?code=Z88888&arm=A')
 run(390,'hold',extra='?code=Z88888&arm=A&visit=2')
 run(390,'equal',extra='?code=Z12345&arm=B',fail=True)
 assert not errors,errors
 print('PASS 7 runs, checked first-answer restoration after reload, receipt, download and overflow')
 b.close()
folder.cleanup()
