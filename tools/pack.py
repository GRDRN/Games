#!/usr/bin/env python3
"""Keep the site under GitHub Pages' 1 GB: big .json files are stored gzipped in a second repository and unpacked in the browser.

  python3 tools/pack.py            pack every game (or name folders: tools/pack.py last-skate dryline)
  python3 tools/pack.py --unpack last-skate     put a game's plain files back

It needs a clone of GRDRN/Games-files beside this repository (../games-files). For each game: x.json becomes
m/<hash>.json.gz over there, which Pages serves at /Games-files/, the same address owner, so nothing is cross-site.
The game gets packed.js, which lists them and makes fetch('x.json') return the unpacked text. index.html must load
packed.js before the game's own scripts; this tool adds that line. Nothing in a game's code changes.
ORDER: push and merge Games-files first and wait until its page serves the new files, then merge this repository.
Without the clone, x.json.gz stays here beside the game, which works but fills this site.

It also keeps one copy of the three.js engine files that several games use: shared/three-<hash>/. The game's own
lib/three*.js becomes one line that re-exports the shared copy, so its imports stay the same.

UPDATING A GAME: copy the plain files in, then run this tool. A plain x.json that lies beside its old packed copy
is NOT used until then.
"""
import sys,os,re,json,gzip,hashlib,glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
MIN,GAIN=250_000,100_000
STORE,WEB=os.path.abspath('../games-files'),'/Games-files/' # the address is case-sensitive
HAS=os.path.isdir(STORE+'/.git')
JS='''// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P=%s;
const real=window.fetch.bind(window),here=new URL('.',document.currentScript.src).href;
const old=()=>window.gunzipOld?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('../gunzip-old.js',here);s.onload=()=>ok();s.onerror=()=>no(new Error('gunzip-old.js'));document.head.append(s);});
window.fetch=async(q,o)=>{
  let u;try{u=new URL(typeof q==='string'||q instanceof URL?q:q.url,document.baseURI);}catch(e){return real(q,o);}
  const k=u.origin+u.pathname,p=k.startsWith(here)&&P[k.slice(here.length)];
  if(!p)return real(q,o);
  const r=await real(new URL(p,here),o);if(!r.ok)return r;
  const h={headers:{'content-type':'application/json'}};
  if(typeof DecompressionStream==='function'&&r.body)return new Response(r.body.pipeThrough(new DecompressionStream('gzip')),h);
  const b=new Uint8Array(await r.arrayBuffer());await old();return new Response(window.gunzipOld(b),h);
};})();
'''
def games():return sorted(d for d in os.listdir('.') if os.path.isfile(d+'/index.html'))
def read(g):
    try:return json.loads(re.search(r'const P=(\{.*?\});\n',open(g+'/packed.js').read()).group(1))
    except FileNotFoundError:return {}
def target(g,p):
    p=p.split('?')[0]
    return f'{STORE}/{p[len(WEB):]}' if p.startswith(WEB) else os.path.normpath(f'{g}/{p}')
def put(k,z):
    f=f'{STORE}/m/{k}.json.gz';os.makedirs(STORE+'/m',exist_ok=True)
    if not os.path.exists(f):open(f,'wb').write(z)
    return f'{WEB}m/{k}.json.gz' 
def unpack(g):
    for f,p in read(g).items():
        if not os.path.exists(f'{g}/{f}'):open(f'{g}/{f}','wb').write(gzip.open(target(g,p)).read())
def big(g):
    for r,_,fs in os.walk(g):
        for f in fs:
            p=f'{r}/{f}'
            if f.endswith('.json') and os.path.getsize(p)>=MIN:yield p
def h(b):return hashlib.sha1(b).hexdigest()[:10]
def engine(g):
    # the modules import ./three.core.js, so files that belong together share a folder
    fs=[f for f in('three.module.js','three.core.js','three.min.js') if os.path.isfile(f'{g}/lib/{f}') and os.path.getsize(f'{g}/lib/{f}')>200_000]
    if fs:
        k=h(b''.join(open(f'{g}/lib/{f}','rb').read() for f in fs));return k,fs
def share_engine(G):
    use={g:engine(g) for g in games()};n={}
    for v in use.values():
        if v:n[v[0]]=n.get(v[0],0)+1
    for g in G:
        if not use[g]:continue
        k,fs=use[g];d=f'shared/three-{k}'
        if n[k]<2 and not os.path.isdir(d):continue
        os.makedirs(d,exist_ok=True)
        for f in fs:
            os.replace(f'{g}/lib/{f}',f'{d}/{f}')
            open(f'{g}/lib/{f}','w').write(f"// three.js, MIT license, Copyright 2010-2026 three.js authors. One copy for all games, put here by tools/pack.py\nexport * from '../../{d}/{f}';\n")
def tidy():
    used={target(g,p) for g in games() for p in read(g).values()}
    for f in glob.glob('shared/*.gz')+glob.glob('*/**/*.json.gz',recursive=True):
        if os.path.normpath(f) not in used:os.remove(f)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['--unpack']:
        for g in a[1:]:
            for f in glob.glob(g+'/lib/three*.js'):
                m=re.search(r"export \* from '\.\./\.\./(shared/[^']+)';",open(f).read(400))
                if m:open(f,'wb').write(open(m[1],'rb').read())
            if not os.path.exists(g+'/packed.js'):continue
            unpack(g);os.remove(g+'/packed.js')
            for q in glob.glob(g+'/*.html'):
                s=open(q).read();open(q,'w').write(s.replace('<script src="packed.js"></script>\n',''))
        tidy();sys.exit()
    G=[x.strip('/') for x in a] or games();M={g:read(g) for g in games()}
    byhash={}
    for g in G:
        for p in big(g):byhash.setdefault(h(open(p,'rb').read()),[]).append((g,p))
    have={os.path.basename(f)[:10]:f for f in glob.glob('shared/*.gz')}
    for k,L in byhash.items():
        d=open(L[0][1],'rb').read();z=gzip.compress(d,9,mtime=0)
        if len(d)-len(z)<GAIN:continue
        if HAS:
            for g,p in L:M[g][p[len(g)+1:]]=put(k,z);os.remove(p)
            continue
        share=k in have or len({g for g,_ in L})>1
        if share:os.makedirs('shared',exist_ok=True);open(f'shared/{k}.json.gz','wb').write(z)
        for g,p in L:
            f=p[len(g)+1:]
            if not share:open(p+'.gz','wb').write(z)
            M[g][f]=f'../shared/{k}.json.gz' if share else f'{f}.gz?{k}'
            os.remove(p)
    if HAS: # packed files still stored here move over
        for g in G:
            for f,p in M[g].items():
                if not p.startswith(WEB):
                    z=open(target(g,p),'rb').read();M[g][f]=put(h(gzip.decompress(z)),z)
    elif any(p.startswith(WEB) for m in M.values() for p in m.values()):print('No clone of GRDRN/Games-files at',STORE,'- packed files stay in this repository')
    share_engine(G)
    for g in G:
        if not M[g]:continue
        open(g+'/packed.js','w').write(JS%json.dumps(M[g],sort_keys=True,separators=(',',':')))
        for q in glob.glob(g+'/*.html'):
            s=open(q).read()
            if 'src="packed.js"' in s:continue
            m=re.search(r'<script',s);s=s[:m.start()]+'<script src="packed.js"></script>\n'+s[m.start():]
            open(q,'w').write(s)
    if not os.environ.get('KEEP'):tidy() # KEEP=1 leaves the old copies for people whose browser still has the old page
    t=sum(os.path.getsize(f'{r}/{f}') for r,_,fs in os.walk('.') if '/.git' not in r for f in fs)
    print(f'{sum(map(len,M.values()))} files packed, site {t/1e6:.0f} MB of 1000')
    if HAS:print(f'Games-files {sum(os.path.getsize(f) for f in glob.glob(STORE+"/m/*"))/1e6:.0f} MB. Merge it first.')
