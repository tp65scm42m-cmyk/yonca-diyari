"""Oyunun tek dosyalık sürümü: python3 tools/tek_dosya.py <pub klasörü> <margets-stories klasörü>
pub/index.html içindeki betikleri oyun.bin yükleyicisine göre düzenler, konuşma paketlerini yanına koyar.
oyun.bin yeniden yazılmaz; içindeki bir dosya değiştiyse durup söyler."""
import json,os,re,shutil,struct,sys
pub,out=sys.argv[1:3]; h=open(pub+'/index.html').read(); old=open(out+'/index.html').read()
def r(a,b,n=1):
    global h
    assert h.count(a)==n,(a,h.count(a)); h=h.replace(a,b)
B=open(out+'/oyun.bin','rb').read(); k=struct.unpack('<I',B[:4])[0]; H=json.loads(B[4:4+k])
for d,_,fs in os.walk(pub+'/assets'):
    for f in fs:
        q=os.path.relpath(os.path.join(d,f),pub)
        if q.startswith('assets/konus/'): continue
        if q not in H: print('pakette yok:',q); continue
        a,l=H[q]; assert B[4+k+a:4+k+a+l]==open(os.path.join(d,f),'rb').read(),'değişmiş: '+q
loader=old[old.rindex('<script>\n/* Bütün oyun dosyaları'):old.rindex('</script>')+9]
h=re.sub(r'<script>(?=var THREE|/\*)','<script type="text/oyun">',h)
r('<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">') if '<meta charset="utf-8">' in h else None
r('if (!window.READY) document',"if (!window.READY && e.target?.tagName !== 'LINK') document")
r('fetch(`assets/ses/${f}.mp3`)','fetch(PK(`assets/ses/${f}.mp3`))'); r("texL.load('assets/' + f,","texL.load(PK('assets/' + f),"); r('fetch(`assets/${name}.json`)','fetch(PK(`assets/${name}.json`))'); r('TL.load(`assets/tex/${k}.webp`,','TL.load(PK(`assets/tex/${k}.webp`),')
if 'rel="manifest"' not in h: r('<meta name="mobile-web-app-capable"','<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="icon-180.png">\n<meta name="mobile-web-app-capable"')
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-mask.png']: shutil.copy(K+'/'+f,out+'/'+f)
i=h.rindex('</script>')+9; h=h[:i]+'\n'+loader+h[i:]
open(out+'/index.html','w').write(h); shutil.copytree(pub+'/assets/konus',out+'/assets/konus',dirs_exist_ok=True)
print('betik',h.count('<script type="text/oyun">'),'robots',h.count('noindex'),len(h))
