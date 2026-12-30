#!/usr/bin/env python3
"""Keep the site under GitHub Pages' 1 GB: big .json files are stored gzipped and unpacked in the browser.

  python3 tools/pack.py            pack every game (or name folders: tools/pack.py last-skate dryline)
  python3 tools/pack.py --unpack last-skate     put a game's plain files back

For each game: x.json becomes x.json.gz (or one copy in shared/ when two games hold the same file), and the
game gets packed.js, which lists them and makes fetch('x.json') return the unpacked text. index.html must load
packed.js before the game's own scripts; this tool adds that line. Nothing in a game's code changes.

UPDATING A GAME: copy the plain files in, then run this tool. A plain x.json that lies beside its old packed copy
is NOT used until then.
"""
import sys,os,re,json,gzip,hashlib,glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
MIN,GAIN=250_000,100_000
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
def target(g,p):return os.path.normpath(f"{g}/{p.split('?')[0]}")
def unpack(g):
    for f,p in read(g).items():
        if not os.path.exists(f'{g}/{f}'):open(f'{g}/{f}','wb').write(gzip.open(target(g,p)).read())
def big(g):
    for r,_,fs in os.walk(g):
        for f in fs:
            p=f'{r}/{f}'
            if f.endswith('.json') and os.path.getsize(p)>=MIN:yield p
def h(b):return hashlib.sha1(b).hexdigest()[:10]
def tidy():
    used={target(g,p) for g in games() for p in read(g).values()}
    for f in glob.glob('shared/*.gz')+glob.glob('*/**/*.json.gz',recursive=True):
        if os.path.normpath(f) not in used:os.remove(f)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['--unpack']:
        for g in a[1:]:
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
        share=k in have or len({g for g,_ in L})>1
        if share:os.makedirs('shared',exist_ok=True);open(f'shared/{k}.json.gz','wb').write(z)
        for g,p in L:
            f=p[len(g)+1:]
            if not share:open(p+'.gz','wb').write(z)
            M[g][f]=f'../shared/{k}.json.gz' if share else f'{f}.gz?{k}'
            os.remove(p)
    for g in G:
        if not M[g]:continue
        open(g+'/packed.js','w').write(JS%json.dumps(M[g],sort_keys=True,separators=(',',':')))
        for q in glob.glob(g+'/*.html'):
            s=open(q).read()
            if 'src="packed.js"' in s:continue
            m=re.search(r'<script',s);s=s[:m.start()]+'<script src="packed.js"></script>\n'+s[m.start():]
            open(q,'w').write(s)
    tidy()
    t=sum(os.path.getsize(f'{r}/{f}') for r,_,fs in os.walk('.') if '/.git' not in r for f in fs)
    print(f'{sum(map(len,M.values()))} files packed, site {t/1e6:.0f} MB of 1000')
