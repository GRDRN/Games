"""Make browsers load a module game's changed code at once instead of up to ten minutes later (GitHub Pages lets them keep files that long),
and never mix old and new files.

  python3 tools/fresh.py red-line        run it last, after tools/pack.py

It stamps each script's content hash onto its address in the game's index.html: the import map gets one line per js/ file, and packed.js,
style.css and js/main.js get ?<hash>. Works for games that load js/main.js as a module and have an import map.
"""
import sys,os,re,json,hashlib,glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
h=lambda f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
for g in sys.argv[1:]:
    g=g.strip('/');p=g+'/index.html';s=open(p).read();old=json.loads(re.search(r'<script type="importmap">(.*?)</script>',s)[1])['imports']
    im={k:v for k,v in old.items() if not k.startswith('./js/')}
    for f in sorted(glob.glob(g+'/js/**/*.js',recursive=True)):
        r='.'+f[len(g):]
        if r!='./js/main.js':im[r]=f'{r}?{h(f)}'
    s=re.sub(r'(<script type="importmap">).*?(</script>)',lambda m:m[1]+json.dumps({'imports':im},separators=(',',':'))+m[2],s)
    for f in('packed.js','style.css','js/main.js'):
        s,n=re.subn(r'((?:src|href)="'+re.escape(f)+r')(?:\?[^"]*)?"',lambda m:f'{m[1]}?{h(g+"/"+f)}"',s);assert n==1,f
    open(p,'w').write(s);print(g,len(im),'addresses stamped')
