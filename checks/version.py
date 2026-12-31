from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[1]
v=(root/'VERSION').read_text().strip()
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',v):
    sys.exit('Invalid version')
for p in [root/'game/index.html',root/'starter/index.html',root/'game/tests.html']:
    content=p.read_text(encoding='utf-8')
    updated,n=re.subn(r'<span id="version">[^<]*</span>',f'<span id="version">v{v}</span>',content)
    if n!=1:sys.exit('Missing version label in '+p.name)
    if updated!=content:
        if '--check' in sys.argv:sys.exit('Version mismatch in '+p.name)
        p.write_text(updated,encoding='utf-8')
print('v'+v)
