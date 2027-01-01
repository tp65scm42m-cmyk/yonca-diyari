"""ham -> tts/ses2: kırp, ses düzeyi eşitle, mekân ve karakter efekti. Ses tek parça doğal kalsın diye hafif tutulur."""
import numpy as np,subprocess,soundfile as sf; from ortak import *
O=T+'ses2/'; os.makedirs(O,exist_ok=True)
PH='highpass=f=300,highpass=f=300,lowpass=f=3200,acompressor=threshold=-20dB:ratio=3:makeup=2,acrusher=bits=10:mix=0.12'
ODA='highpass=f=75,aecho=0.9:0.55:17|29|41:0.10|0.07|0.05'
def fx(r):
    w,g=r['who'],r['g']
    if w in('ellen','ruth','radio') or w=='nora' and g==4: return PH
    if w=='june': return 'highpass=f=180,lowpass=f=6500,aecho=0.85:0.7:60|130|260:0.28|0.2|0.12'
    if w=='you': return 'asetrate=22900,aresample=24000,highpass=f=80,aecho=0.9:0.6:13|31:0.25|0.15'
    if w=='mq4': return 'asetrate=20500,aresample=24000,lowpass=f=3800,aecho=0.8:0.7:90|190:0.35|0.2'
    if w=='caller': return 'asetrate=20500,aresample=24000,aecho=0.85:0.7:35|80:0.35|0.22'
    if w=='hank' and g==4: return 'highpass=f=200,lowpass=f=2600,aecho=0.8:0.8:180|340:0.3|0.18'
    if w=='me': return 'highpass=f=75'
    return ODA
def tepe(w): n=4800; e=np.sqrt(np.maximum(0,np.convolve(w*w,np.ones(n)/n,'same'))); return e.max()
def bosluk(w,sr,en=.5):
    """cümle içindeki uzun sessizlikleri en fazla `en` saniyeye indir (yumuşak geçişle)"""
    n=480; e=np.sqrt(np.maximum(0,np.convolve(w*w,np.ones(n)/n,'same'))); q=e<e.max()*.035; P=[]; i=0; son=0; L=len(w); m=int(en*sr)
    while i<L:
        if not q[i]: i+=1; continue
        j=i
        while j<L and q[j]: j+=1
        if j-i>m and i>0 and j<L:
            a=i+m//2; b=j-m//2; f=240; P.append(np.concatenate([w[son:a],w[a:a+f]*np.linspace(1,0,f)+w[b-f:b]*np.linspace(0,1,f)])); son=b
        i=j
    P.append(w[son:]); return np.concatenate(P).astype(np.float32)
def yap(r,L):
    f=f'{H}{L}_{key(r)}.flac'; o=f'{O}{L}_{key(r)}.mp3'
    if not os.path.exists(f): return None
    if os.path.exists(o): return o
    w,sr=sf.read(f,dtype='float32'); n=480; e=np.sqrt(np.convolve(w*w,np.ones(n)/n,'same')); k=np.where(e>e.max()*.03)[0]; w=w[max(0,k[0]-1200):k[-1]+2900].copy(); w[:240]*=np.linspace(0,1,240); w[-1500:]*=np.linspace(1,0,1500)
    w=bosluk(w,sr); w*=.1/max(1e-3,tepe(w)); F=fx(r); w=np.concatenate([w,np.zeros(11000 if 'aecho' in F and F!=ODA else 1500,np.float32)])
    ham=lambda x,a,out:subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-','-af',a]+out,input=x.astype(np.float32).tobytes(),check=True,stdout=subprocess.PIPE).stdout
    y=np.frombuffer(ham(w,'acompressor=threshold=-27dB:ratio=2.2:attack=8:release=140:makeup=1,'+F+',aresample=24000',['-f','f32le','-']),np.float32); y=y*.165/max(1e-3,tepe(y))
    ham(y,'alimiter=limit=0.9:level=0:attack=3:release=60',['-map_metadata','-1','-id3v2_version','0','-write_xing','0','-b:a','48k',o]); return o
if __name__=='__main__':
    for L in('en','tr'): print(L,sum(yap(r,L) is not None for r in S),len(S))
