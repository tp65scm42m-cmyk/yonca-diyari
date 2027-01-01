import re,json,struct,os,sys; sys.argv=['x','0','1']; sys.path.insert(0,'.')
from uret import key
def b36(n):
    s=''; 
    while True:
        s='0123456789abcdefghijklmnopqrstuvwxyz'[n%36]+s; n//=36
        if not n: return s
def h(t):
    a,b=0x811c9dc5,0x1b873593
    for c in t.encode(): a=((a^c)*0x01000193)&0xffffffff; b=((b^c)*0x85ebca6b)&0xffffffff
    return b36(a)+b36(b)
D=dict(en=os.environ.get('EN','ses2'),tr='ses2')
R=json.load(open('satir.json')); O='/home/user/yonca-diyari/merget/assets/konus/'; os.makedirs(O,exist_ok=True); yok=0
for L in('en','tr'):
    for g in range(6):
        H,B={},b''
        for r in R:
            if r['g']!=g: continue
            f=f'{D[L]}/{L}_{key(r)}.mp3'
            if not os.path.exists(f): yok+=1; continue
            d=open(f,'rb').read(); k=h(r['who']+'|'+re.sub(r'^"|"$','',r['en'])); 
            if k in H: continue
            H[k]=[len(B),len(d)]; B+=d
        j=json.dumps(H,separators=(',',':')).encode(); open(f'{O}{L}{g}.bin','wb').write(struct.pack('<I',len(j))+j+B); print(L+str(g),len(H),(len(B)+len(j))//1024,'KB',end=' | ')
print('\neksik',yok)
