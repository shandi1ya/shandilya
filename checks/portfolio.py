from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import re
site=Path(__file__).resolve().parents[1]
class Site(HTMLParser):
 def __init__(self):
  super().__init__()
  self.ids=set()
  self.local=set()
  self.anchors=[]
  self.pdf=[]
 def handle_starttag(self,tag,attrs):
  props=dict(attrs)
  if 'id' in props:self.ids.add(props['id'])
  if tag=='img':assert all(k in props for k in ['alt','width','height'])
  if props.get('target')=='_blank':assert {'noopener','noreferrer'}<=set(props['rel'].split())
  for a in ('href','src'):
   target=props.get(a,'')
   if not target:continue
   parsed=urlparse(target)
   if parsed.scheme:assert parsed.scheme in ('https','mailto')
   elif target.startswith('#'):self.anchors.append(target[1:])
   else:self.local.add(parsed.path)
   if target.endswith('.pdf'): self.pdf.append(props)
p=Site()
html=(site/'index.html').read_text()
p.feed(html)
assert set(p.anchors)<=p.ids
assert 'Request resume' not in html and 'subject=Engineering' not in html
p.local.update(re.findall(r'url\(([^)]+)\)',(site/'styles.css').read_text()))
for item in p.local:assert (site/item).is_file(),item
print('Local resources:',len(p.local),'Anchor links:',len(p.anchors))
assert len(p.pdf)==3 and sum('download' in link for link in p.pdf)==1
assert sum(link.get('target')=='_blank' and 'download' not in link for link in p.pdf)==2
assert len(set(link['href'] for link in p.pdf))==1
data=(site/p.pdf[0]['href']).read_bytes()
assert data.startswith(b'%PDF-') and data.rstrip().endswith(b'%%EOF')
assert not re.search(rb'/(JavaScript|Launch)\b',data)
print('Verified PDF actions and file format')
for name in ['index.html','styles.css','main.js']:
 code=(site/name).read_text()
 assert not re.search(r'-----BEGIN .*PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{30,}|AKIA[A-Z0-9]{16}',code)
print('No matches for common key patterns')
assert 'id="explode"' in html and 'role="switch"' in html
assert html.count('class="pin ')==3
assert 'prefers-reduced-motion' in (site/'styles.css').read_text()
assert 'id="motion"' in html
assert all('id="'+name+'"' in html for name in re.findall('data-project="([^"]+)"',html))
assert not re.search(r'<h[12]>[^\n]*<span>\.</span>',html)
assert len(set(re.findall('id="([^"]+)"',html.split('<template')[0])))==len(re.findall('id="([^"]+)"',html.split('<template')[0]))
print('Verified project destinations, layer controls, motion settings and headings')

# Cover lettering, layer labels and assembly controls.
heading=re.search(r'<h1>(.*?)</h1>',html,re.S).group(1)
assert re.sub('<[^>]+>', '', heading).strip() == 'Amritanshu Kumar Shandilya'
assert (site/'fonts/shandilya.woff').read_bytes()[:4] == b'wOFF'
assert re.findall(r'class="pin [^"]+"[^>]+><span></span>([^<]*)</button>',html)==['Lid','Die','Substrate']
assert 'id="separation" type="range"' in html
assert 'class="signature"' in html
print('Verified name, font, chip annotations and separation slider')
