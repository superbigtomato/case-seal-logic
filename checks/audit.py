"""Independent data certificate and integrity check. Python 3 standard library."""
import json, hashlib, re
from pathlib import Path
from itertools import combinations, product

root = Path(__file__).resolve().parents[1]
def require(test, label):
    if not test:
        raise SystemExit('FAIL ' + label)

def file_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

version = (root / 'VERSION').read_text().strip()
def verify_packages():
    require((root/'starter/scans.json').read_bytes()==(root/'game/scans.json').read_bytes(),'scans')
    for name in ('starter','game'):
        base=root/name
        require((base/'vendor/LICENSE').read_bytes()==(root/'game/vendor/LICENSE').read_bytes(),'license')
        require("const REVISION = '180';" in (base/'vendor/three.core.js').read_text(encoding='utf-8'),'revision')
        for html in base.glob('*.html'):
            require('<span id="version">v'+version+'</span>' in html.read_text(encoding='utf-8'),html.name)
        for dep in ('three.core.js','three.module.js','LICENSE'):
            require(file_hash(base/'vendor'/dep)==file_hash(root/'game/vendor'/dep),dep)
    expected={'index.html','rack.js','scans.json','starter.js','vendor/LICENSE','vendor/three.core.js','vendor/three.module.js'}
    starter=root/'starter'
    require({p.relative_to(starter).as_posix() for p in starter.rglob('*') if p.is_file()}==expected,'starter inventory')
    for name in ['index.html','rack.js','starter.js']:
        src=(starter/name).read_text(encoding='utf-8')
        require(not re.search(r'\.\./|tests\.js|judge\(|reason\.js|https?://|\bwin\b',src),name)
    manifest=(root/'SHA256SUMS').read_text(encoding='utf-8').splitlines()
    listed=set()
    for line in manifest:
        digest,name=line.split('  ',1)
        target=root/name
        require(target.resolve().is_relative_to(root) and not target.is_symlink(),name)
        require(file_hash(target)==digest,name)
        listed.add(name)
    required={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and p.name!='SHA256SUMS'}
    require(required==listed,'manifest inventory')
    print('v'+version, 'r180',len(listed),'SHA-256 checks passed')

def independent():
    # Enumerate combinations allowed by each front ray. The game uses a
    # per-voxel branch search instead. No game logic is executed here.
    data=json.loads((root/'starter/scans.json').read_text(encoding='utf-8'))
    f,r,t=(data['faces'][k]['target'] for k in ('front','right','top'))
    options=[]
    for idx,(y,x) in enumerate(product('321','123')):
        options.append(list(combinations((x+y+z for z in '123'),f[idx])))
    fronts=rights=0
    answers=[]
    for rays in product(*options):
        marks=set().union(*rays)
        fronts+=1
        if [sum(x+y+z in marks for x in '123') for y,z in product('321','321')]!=r:
            continue
        rights+=1
        if [sum(x+y+z in marks for y in '123') for z,x in product('123','123')]!=t:
            continue
        answers.append(marks)
    require((fronts,rights,len(answers))==(6561,30,2),'projection counts')
    require(len(answers[0]^answers[1])==12,'symmetric difference')
    by_seal={len(a.intersection(data['seal'])):a for a in answers}
    require(set(by_seal)=={0,2},'seal cases')
    require('222' in by_seal[0] and '221' not in by_seal[0],'misplacement control')
    print('front',fronts,'right',rights,'top',len(answers))
    for k in sorted(by_seal):
        print('seal',k,' '.join(sorted(by_seal[k])))

if __name__=='__main__':
    verify_packages()
    independent()
