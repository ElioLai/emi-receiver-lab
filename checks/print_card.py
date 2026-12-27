"""Render the original simulator, not vendor material, for the local A4 lab aid."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,pymupdf
root=Path(__file__).resolve().parents[1]
folder=root/'审阅'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(offline=True,viewport=dict(width=1580,height=950),device_scale_factor=1.8)
    p.goto((folder/'index.html').as_uri())
    p.evaluate("phase='idle';fraction=1;render()")
    img=p.locator('#front').screenshot(type='jpeg',quality=95)
    data='data:image/jpeg;base64,'+base64.b64encode(img).decode()
    f=(root/'src/card.html').read_text(encoding='utf8').replace('__ILLUSTRATION__',data)
    file=folder/'ESR上机对照卡.html'
    file.write_text(f,encoding='utf8')
    page=b.new_page(offline=True,viewport=dict(width=794,height=1123))
    page.goto(file.as_uri())
    page.emulate_media(media='print')
    print('height',page.locator('main').bounding_box()['height'])
    page.pdf(path=file.with_suffix('.pdf'),prefer_css_page_size=True,print_background=True)
    b.close()
d=pymupdf.open(file.with_suffix('.pdf'))
print(d.page_count,d[0].rect)
assert d.page_count==1
text=d[0].get_text()
assert all(k in text for k in ('候选','输入','接收机','Trace','CISPR'))
